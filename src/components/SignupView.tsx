import React, { useState } from 'react';
import { Mail, Lock, Landmark, Loader2, User, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { UserProfile } from '../types';
import { registerBackend } from '../lib/api';

interface SignupViewProps {
  onLoginSuccess: (user: UserProfile) => void;
  onSwitchToLogin: () => void;
  onCancel: () => void;
}

export default function SignupView({ onLoginSuccess, onSwitchToLogin, onCancel }: SignupViewProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<'Premium Account' | 'Standard Account'>('Premium Account');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMessage(t('landing.authRequiredNameEmailPassword'));
      setLoading(false);
      return;
    }

    try {
      let user: UserProfile;
      try {
        user = await registerBackend(name.trim(), email.trim(), password.trim());
      } catch (apiErr: any) {
        const isNetworkErr = !apiErr.message || 
                             apiErr.message.includes('Failed to fetch') || 
                             apiErr.message.includes('network') || 
                             apiErr.message.includes('NetworkError') ||
                             apiErr instanceof TypeError;
                             
        if (!isNetworkErr) {
          throw apiErr;
        }

        console.warn('Backend endpoint unreachable. Activating offline custom sandbox profile for user:', name);

        const trimmedEmail = email.trim().toLowerCase();
        const mockUsersStr = localStorage.getItem('softcrm_mock_users') || '[]';
        let mockUsers = [];
        try {
          mockUsers = JSON.parse(mockUsersStr);
        } catch (e) {
          mockUsers = [];
        }

        if (trimmedEmail === 'alex@example.com' || mockUsers.some((u: any) => u.email.toLowerCase() === trimmedEmail)) {
          throw new Error(t('landing.authEmailTaken'));
        }

        mockUsers.push({
          name: name.trim(),
          email: email.trim(),
          password: password.trim(),
          accountType: accountType
        });
        localStorage.setItem('softcrm_mock_users', JSON.stringify(mockUsers));

        user = {
          name: name.trim(),
          email: email.trim(),
          accountType: accountType,
          avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU'
        };
        const dummyTokens = {
          accessToken: 'dummy-jwt-access-token-example',
          refreshToken: 'dummy-jwt-refresh-token-example',
          user: { id: 'local-sim-id', name: name.trim(), email: email.trim() }
        };
        localStorage.setItem('softcrm_auth_tokens', JSON.stringify(dummyTokens));
        localStorage.setItem('softcrm_session_user', JSON.stringify(user));
      }
      onLoginSuccess(user);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Authentication connection failed. Check credentials or wait for remote server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md animate-fade-in select-none">
      {/* BACK TO HOME LINK */}
      <button
        onClick={onCancel}
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-text-muted hover:text-success-emerald transition-colors cursor-pointer"
      >
        {t('landing.backToHome')}
      </button>

      {/* Branding Header Metadata */}
      <div className="flex flex-col items-center mb-6 text-center">
        <div className="w-12 h-12 bg-success-emerald/10 rounded-2xl flex items-center justify-center mb-3.5 border border-success-emerald/20">
          <Landmark className="text-success-emerald w-6 h-6" />
        </div>
        <h2 className="font-heading font-extrabold text-2xl text-text-primary tracking-tight">
          {t('landing.registerTitle')}
        </h2>
        <p className="text-xs text-text-muted mt-1 font-medium">
          {t('landing.registerSubtitle')}
        </p>
      </div>
      <div className="bg-bg-card rounded-3xl border border-border-subtle p-6 md:p-8 shadow-2xl relative">
        
        {errorMessage && (
          <div className="mb-4 p-3 bg-destructive-red/10 border border-destructive-red/30 text-destructive-red rounded-xl text-xs font-semibold leading-relaxed animate-pulse">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
              {t('landing.authFullName')}
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
              <input 
                type="text"
                required
                disabled={loading}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full bg-bg-primary focus:bg-bg-card border border-border-subtle focus:border-success-emerald rounded-xl py-2.5 pl-10 pr-4 text-xs text-text-primary outline-none transition-colors disabled:opacity-50"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
              {t('landing.authEmail')}
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
              <input 
                type="email"
                required
                disabled={loading}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full bg-bg-primary focus:bg-bg-card border border-border-subtle focus:border-success-emerald rounded-xl py-2.5 pl-10 pr-4 text-xs text-text-primary outline-none transition-colors font-mono disabled:opacity-50"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
              {t('landing.authPassword')} <span className="text-text-muted text-[9px] lowercase">(min 6 chars)</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
              <input 
                type="password"
                required
                disabled={loading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-bg-primary focus:bg-bg-card border border-border-subtle focus:border-success-emerald rounded-xl py-2.5 pl-10 pr-4 text-xs text-text-primary outline-none transition-colors disabled:opacity-50"
              />
            </div>
          </div>

          {/* Tier toggle inside register */}
          <div>
            <label className="block text-[10px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
              {t('landing.authTier')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccountType('Premium Account')}
                className={`p-3 rounded-xl border text-xs font-heading font-bold flex items-center justify-center transition-all cursor-pointer ${
                  accountType === 'Premium Account'
                    ? 'border-success-emerald bg-success-emerald/5 text-success-emerald'
                    : 'border-border-subtle bg-bg-primary text-text-muted'
                }`}
              >
                {t('landing.authTierPremium')}
              </button>
              <button
                type="button"
                className="p-3 rounded-xl border text-xs font-heading font-bold border-border-subtle bg-bg-primary text-text-muted opacity-40 cursor-not-allowed"
                disabled
              >
                {t('landing.legacyStandard')}
              </button>
            </div>
          </div>

          {/* Action Button trigger */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-success-emerald text-white dark:text-[#141414] hover:bg-success-emerald-light disabled:bg-success-emerald/50 rounded-xl text-xs font-heading font-extrabold transition-all shadow-lg shadow-success-emerald/10 cursor-pointer flex items-center justify-center gap-2 mt-4"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
            {t('landing.signUp')}
          </button>
        </form>

        {/* Info Text */}
        <div className="mt-5 p-3 rounded-xl bg-bg-primary/50 border border-border-subtle/40 flex items-start gap-2.5 text-left">
          <ShieldCheck className="w-4 h-4 text-[#61AFFE] shrink-0 mt-0.5" />
          <p className="text-[10px] leading-relaxed text-text-muted">
            {t('landing.securityNote')}
          </p>
        </div>

      </div>

      {/* Toggle Mode Link */}
      <div className="mt-6 text-center">
        <p className="text-xs text-text-muted">
          {t('landing.authHaveAccount')}
          <button
            onClick={onSwitchToLogin}
            className="text-success-emerald hover:text-success-emerald-light font-heading font-bold ml-1.5 cursor-pointer hover:underline bg-transparent border-0 outline-none"
          >
            {t('landing.signIn')}
          </button>
        </p>
      </div>
    </div>
  );
}

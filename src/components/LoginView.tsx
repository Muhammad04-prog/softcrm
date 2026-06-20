import React, { useState } from 'react';
import { Mail, Lock, Landmark, Loader2, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { UserProfile } from '../types';
import { loginBackend } from '../lib/api';

interface LoginViewProps {
  onLoginSuccess: (user: UserProfile) => void;
  onSwitchToSignup: () => void;
  onCancel: () => void;
}

export default function LoginView({ onLoginSuccess, onSwitchToSignup, onCancel }: LoginViewProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    if (!email.trim() || !password.trim()) {
      setErrorMessage(t('landing.authRequiredEmailPassword'));
      setLoading(false);
      return;
    }

    try {
      let user: UserProfile;
      try {
        user = await loginBackend(email.trim(), password.trim());
      } catch (apiErr: any) {
        const isNetworkErr = !apiErr.message || 
                             apiErr.message.includes('Failed to fetch') || 
                             apiErr.message.includes('network') || 
                             apiErr.message.includes('NetworkError') ||
                             apiErr instanceof TypeError;
                             
        if (!isNetworkErr) {
          throw apiErr;
        }

        console.warn('Backend endpoint unreachable. Validating locally in offline sandbox mode...');

        const trimmedEmail = email.trim().toLowerCase();
        const trimmedPassword = password.trim();

        let localUser: { name: string; email: string; accountType: 'Premium Account' | 'Standard Account' } | null = null;

        if (trimmedEmail === 'alex@example.com' && trimmedPassword === 'password123') {
          localUser = {
            name: 'Alex Morgan',
            email: 'alex@example.com',
            accountType: 'Premium Account'
          };
        } else {
          const mockUsersStr = localStorage.getItem('softcrm_mock_users') || '[]';
          let mockUsers = [];
          try {
            mockUsers = JSON.parse(mockUsersStr);
          } catch (e) {
            mockUsers = [];
          }

          const found = mockUsers.find((u: any) => u.email.toLowerCase() === trimmedEmail);
          if (found && found.password === trimmedPassword) {
            localUser = {
              name: found.name,
              email: found.email,
              accountType: found.accountType === 'Standard Account' ? 'Standard Account' : 'Premium Account'
            };
          }
        }

        if (!localUser) {
          throw new Error(t('landing.authInvalidCredentials'));
        }

        user = {
          name: localUser.name,
          email: localUser.email,
          accountType: localUser.accountType,
          avatarUrl: localUser.email === 'alex@example.com' ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU' : undefined
        };
        const dummyTokens = {
          accessToken: 'dummy-jwt-access-token-example',
          refreshToken: 'dummy-jwt-refresh-token-example',
          user: { id: 'local-sim-id', name: user.name, email: user.email }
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
          {t('landing.signInTitle')}
        </h2>
        <p className="text-xs text-text-muted mt-1 font-medium">
          {t('landing.signInSubtitle')}
        </p>
      </div>

      {/* Auth Form Card Container */}
      <div className="bg-bg-card rounded-3xl border border-border-subtle p-6 md:p-8 shadow-2xl relative">
        
        {errorMessage && (
          <div className="mb-4 p-3 bg-destructive-red/10 border border-destructive-red/30 text-destructive-red rounded-xl text-xs font-semibold leading-relaxed animate-pulse">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[10px] font-heading font-bold uppercase text-text-muted tracking-wider">
                {t('landing.authPassword')}
              </label>
              <button 
                type="button"
                onClick={() => alert(`Preset sandbox testing password is: "password123"`)} 
                className="text-[10px] font-heading font-semibold text-success-emerald hover:underline cursor-pointer bg-transparent border-none outline-none"
              >
                {t('landing.presetPassword')}
              </button>
            </div>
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

          {/* Action Button trigger */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-success-emerald text-white dark:text-[#141414] hover:bg-success-emerald-light disabled:bg-success-emerald/50 rounded-xl text-xs font-heading font-extrabold transition-all shadow-lg shadow-success-emerald/10 cursor-pointer flex items-center justify-center gap-2 mt-4"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
            {t('landing.signIn')}
          </button>
        </form>

        {/* Instant Presets link */}
        <div className="mt-4 pt-4 border-t border-border-subtle/50 text-center">
          <span className="text-[10px] text-text-muted font-heading font-bold uppercase tracking-wider block mb-2">
            {t('landing.testCredentials')}
          </span>
          <button
            onClick={() => {
              setEmail('alex@example.com');
              setPassword('password123');
            }}
            className="px-3 py-1.5 bg-bg-primary border border-border-subtle/80 text-text-muted hover:text-success-emerald hover:border-success-emerald rounded-md text-[10px] font-heading font-bold transition-all cursor-pointer hover:bg-bg-raised"
          >
            {t('landing.useAlexDemo')}
          </button>
        </div>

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
          {t('landing.authNoAccount')}
          <button
            onClick={onSwitchToSignup}
            className="text-success-emerald hover:text-success-emerald-light font-heading font-bold ml-1.5 cursor-pointer hover:underline bg-transparent border-0 outline-none"
          >
            {t('landing.signUp')}
          </button>
        </p>
      </div>
    </div>
  );
}

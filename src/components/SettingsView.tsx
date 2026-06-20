import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  ShieldAlert, 
  RotateCcw, 
  Image as ImageIcon, 
  Save, 
  CheckCircle2, 
  Globe, 
  Sun, 
  Moon, 
  Lock, 
  AlertTriangle,
  ChevronRight,
  LogOut,
  Edit2,
  Users,
  X,
  Languages,
  GitBranch,
  Phone,
  Send,
  Link
} from 'lucide-react';
import { UserProfile } from '../types';
import { useCustomApp } from '../context/CustomAppContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

interface SettingsViewProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onResetData: () => void;
  onLogout?: () => void;
}

export default function SettingsView({
  userProfile,
  onUpdateProfile,
  onResetData,
  onLogout
}: SettingsViewProps) {
  const { language, setLanguage, theme, toggleTheme, t } = useCustomApp();
  const navigate = useNavigate();

  // Modal open control state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);

  // Profile Form States
  const [name, setName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [avatarUrl, setAvatarUrl] = useState(userProfile.avatarUrl || '');
  const [accountType, setAccountType] = useState(userProfile.accountType);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Social Profile Form States
  const [telegram, setTelegram] = useState(userProfile.telegram || '');
  const [github, setGithub] = useState(userProfile.github || '');
  const [phone, setPhone] = useState(userProfile.phone || '');
  const [bio, setBio] = useState(userProfile.bio || '');
  const [socialSuccessMsg, setSocialSuccessMsg] = useState('');

  // Password / Security Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState('');

  // Sync state with userProfile updates
  React.useEffect(() => {
    setName(userProfile.name);
    setEmail(userProfile.email);
    setAvatarUrl(userProfile.avatarUrl || '');
    setAccountType(userProfile.accountType);
    setTelegram(userProfile.telegram || '');
    setGithub(userProfile.github || '');
    setPhone(userProfile.phone || '');
    setBio(userProfile.bio || '');
  }, [userProfile]);



  const getTelegramLink = (handle?: string) => {
    if (!handle) return '';
    const trimmed = handle.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
    const clean = trimmed.replace(/^@/, '');
    return `https://t.me/${clean}`;
  };

  const getGithubLink = (handle?: string) => {
    if (!handle) return '';
    const trimmed = handle.trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
    return `https://github.com/${trimmed}`;
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      name: name.trim(),
      email: email.trim(),
      avatarUrl: avatarUrl.trim() || undefined,
      accountType: accountType
    });

    setProfileSuccessMsg(t('settings.profileSuccess'));
    setTimeout(() => {
      setProfileSuccessMsg('');
      setIsEditModalOpen(false);
    }, 2000);
  };

  const handleSocialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...userProfile,
      telegram: telegram.trim(),
      github: github.trim(),
      phone: phone.trim(),
      bio: bio.trim()
    });

    setSocialSuccessMsg(t('settings.profileSuccess'));
    setTimeout(() => {
      setSocialSuccessMsg('');
      setIsSocialModalOpen(false);
    }, 2000);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErrorMsg('');
    setPasswordSuccessMsg('');

    if (newPassword.length < 6) {
      setPasswordErrorMsg(t('settings.passwordLengthError'));
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordErrorMsg(t('settings.passwordsDoNotMatch'));
      return;
    }

    // Simulate backend password update successfully
    setPasswordSuccessMsg(t('settings.passwordSuccess'));
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => {
      setPasswordSuccessMsg('');
      setIsEditModalOpen(false);
    }, 2500);
  };

  const handleReset = () => {
    const confirmationText = language === 'ru' 
      ? 'Вы уверены, что хотите сбросить все данные до значений по умолчанию? Все изменения будут потеряны.'
      : language === 'tg'
      ? 'Оё шумо мутмаин ҳастед, ки мехоҳед ҳамаи маълумотро ба ҳолати аввала баргардонед? Ҳамаи тағйирот нест мешаванд.'
      : 'Are you sure you want to reset all data back to the default demo values? All changes will be lost.';
    
    if (confirm(confirmationText)) {
      onResetData();
      const successText = language === 'ru'
        ? 'База данных успешно сброшена! Перезагрузка...'
        : language === 'tg'
        ? 'Базаи маълумот бо муваффақият барқарор шуд! Навсозӣ...'
        : 'Application dataset reset successfully! Refreshing dashboard...';
      alert(successText);
      window.location.reload();
    }
  };

  return (
    <div className="flex-grow p-4 md:p-8 flex flex-col justify-start max-w-2xl mx-auto w-full space-y-6" id="settings-view-container">
      
      {/* 1. Header Profile Box Card */}
      <div className="bg-bg-card border border-border-subtle rounded-3xl p-8 flex flex-col items-center justify-center shadow-lg shadow-black/5 relative overflow-hidden select-none">
        
        {/* Rounded Avatar with Blue Glow-Border */}
        <div 
          onClick={() => setIsViewModalOpen(true)}
          className="w-24 h-24 rounded-full border-4 border-info-blue flex items-center justify-center overflow-hidden bg-bg-primary shadow-md mb-4 relative group cursor-pointer hover:scale-[1.03] transition-transform duration-200"
          title={t('settings.viewProfile')}
        >
          {avatarUrl ? (
            <img 
              src={avatarUrl} 
              alt={userProfile.name} 
              className="w-full h-full object-cover"
              onError={(e) => {
                // fallback if avatar image is offline/unreachable
                (e.target as HTMLImageElement).src = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU';
              }}
            />
          ) : (
            <User className="w-12 h-12 text-text-muted" />
          )}
        </div>

        {/* Username Row with Pencil Edit Action Button */}
        <div className="flex items-center gap-2 mt-2">
          <h2 className="font-display font-extrabold text-lg text-text-primary tracking-tight">
            {userProfile.name}
          </h2>
          <button 
            type="button"
            onClick={() => setIsEditModalOpen(true)}
            className="text-text-muted hover:text-info-blue p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Edit Profile Details"
            title="Edit Profile"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic badge role */}
        <div className="mt-3">
          <span className="bg-[#3B82F6]/10 text-info-blue border border-[#3B82F6]/30 px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider select-none">
            {userProfile.accountType === 'Premium Account' ? 'Owner' : 'Member'}
          </span>
        </div>

      </div>

      {/* 2. Quick Navigation Options List */}
      <div className="space-y-3">
        
        {/* User Management Link */}
        <button
          type="button"
          onClick={() => navigate('/users')}
          className="w-full bg-bg-card border border-border-subtle hover:border-info-blue/30 hover:bg-bg-raised transition-all duration-200 rounded-2xl p-4 flex items-center justify-between text-left cursor-pointer group shadow-xs"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-success-emerald/10 text-success-emerald flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-heading font-extrabold text-text-primary tracking-tight">
                {t('sidebar.users')}
              </h3>
              <p className="text-[10px] text-text-muted mt-0.5">
                {t('settings.usersDesc')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-text-muted group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Contact Management Link */}
        <button
          type="button"
          onClick={() => navigate('/contacts')}
          className="w-full bg-bg-card border border-border-subtle hover:border-info-blue/30 hover:bg-bg-raised transition-all duration-200 rounded-2xl p-4 flex items-center justify-between text-left cursor-pointer group shadow-xs"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-info-blue/10 text-info-blue flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-heading font-extrabold text-text-primary tracking-tight">
                {t('sidebar.contacts')}
              </h3>
              <p className="text-[10px] text-text-muted mt-0.5">
                {t('settings.contactsDesc')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-text-muted group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* View Profile Link */}
        <button
          type="button"
          onClick={() => setIsViewModalOpen(true)}
          className="w-full bg-bg-card border border-border-subtle hover:border-info-blue/30 hover:bg-bg-raised transition-all duration-200 rounded-2xl p-4 flex items-center justify-between text-left cursor-pointer group shadow-xs"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 text-info-blue flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-heading font-extrabold text-text-primary tracking-tight">
                {t('settings.viewProfile')}
              </h3>
              <p className="text-[10px] text-text-muted mt-0.5">
                {t('settings.viewProfileDesc')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-text-muted group-hover:translate-x-0.5 transition-transform" />
        </button>

        {/* Social Profile Link */}
        <button
          type="button"
          onClick={() => setIsSocialModalOpen(true)}
          className="w-full bg-bg-card border border-border-subtle hover:border-info-blue/30 hover:bg-bg-raised transition-all duration-200 rounded-2xl p-4 flex items-center justify-between text-left cursor-pointer group shadow-xs"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-heading font-extrabold text-text-primary tracking-tight">
                {t('settings.socialProfile')}
              </h3>
              <p className="text-[10px] text-text-muted mt-0.5">
                {t('settings.socialProfileDesc')}
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-text-muted group-hover:translate-x-0.5 transition-transform" />
        </button>

      </div>

      {/* 3. Settings Controls block */}
      <div className="bg-bg-card border border-border-subtle rounded-3xl p-5 md:p-6 shadow-md shadow-black/5 space-y-5">
        
        <h3 className="text-xs font-heading font-extrabold text-text-muted uppercase tracking-wider">
          {t('sidebar.settings')}
        </h3>

        {/* Theme Toggle row using standard switch toggle knob */}
        <div className="flex items-center justify-between pb-4 border-b border-border-subtle/30">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 text-indigo-500 fill-indigo-500/10" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500 fill-amber-500/20" />
            )}
            <span className="text-xs font-heading font-extrabold text-text-primary tracking-tight">
              {theme === 'dark' ? t('settings.darkMode') : t('settings.lightMode')}
            </span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className={`w-11 h-6 rounded-full transition-colors relative outline-none border-none cursor-pointer flex items-center ${
              theme === 'dark' ? 'bg-info-blue' : 'bg-[#E2E8F0] dark:bg-bg-primary'
            }`}
            aria-label="Toggle Dark Mode Theme"
          >
            <span
              className={`absolute left-0.5 w-5 h-5 rounded-full bg-white transition-transform shadow-xs ${
                theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Language Selection row */}
        <div>
          <div className="flex items-center gap-3 mb-3.5">
            <Languages className="w-4 h-4 text-info-blue" />
            <span className="text-xs font-heading font-extrabold text-text-primary tracking-tight">
              {t('settings.language')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { code: 'en', label: 'EN English' },
              { code: 'ru', label: 'RU Русский' },
              { code: 'tg', label: 'TJ Тоҷикӣ' }
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code as any)}
                className={`p-3 rounded-xl border text-[10px] font-heading font-extrabold transition-all cursor-pointer text-center ${
                  language === lang.code
                    ? 'border-info-blue bg-info-blue/10 text-info-blue shadow-xs'
                    : 'border-border-subtle bg-bg-primary text-text-muted hover:border-text-muted/30'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* 4. Logout full width button */}
      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="w-full py-3 bg-[#EF4444]/10 hover:bg-[#EF4444]/15 border border-[#EF4444]/20 hover:border-[#EF4444] text-[#EF4444] font-heading font-bold text-xs rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs shadow-destructive-red/5"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{t('sidebar.logout')}</span>
        </button>
      )}

      {/* 5. Animated Edit Details Overlay Modal Popup */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
            
            {/* Modal backdrop closer */}
            <div onClick={() => setIsEditModalOpen(false)} className="absolute inset-0" />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 22, stiffness: 260 }}
              className="bg-bg-card border border-border-subtle w-full max-w-lg rounded-3xl p-6 shadow-2xl relative z-10 overflow-y-auto max-h-[90vh] space-y-6"
            >
              
              {/* Header block */}
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle/50">
                <div>
                  <h4 className="font-heading font-bold text-sm text-text-primary">
                    {t('settings.profileInfo')}
                  </h4>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    {t('settings.subtitle')}
                  </p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-1 text-text-muted hover:text-success-emerald rounded-lg transition-colors cursor-pointer border-none outline-none"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Status Banner messages */}
              {profileSuccessMsg && (
                <div className="p-3 bg-success-emerald/15 border border-success-emerald/30 text-success-emerald text-xs font-semibold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{profileSuccessMsg}</span>
                </div>
              )}

              {passwordSuccessMsg && (
                <div className="p-3 bg-success-emerald/15 border border-success-emerald/30 text-success-emerald text-xs font-semibold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{passwordSuccessMsg}</span>
                </div>
              )}

              {passwordErrorMsg && (
                <div className="p-3 bg-destructive-red/15 border border-destructive-red/30 text-destructive-red text-xs font-semibold rounded-xl flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 animate-pulse" />
                  <span>{passwordErrorMsg}</span>
                </div>
              )}

              {/* Profile Details Edit Form */}
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                
                <h5 className="text-[11px] font-heading font-extrabold uppercase text-success-emerald tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5" />
                  <span>{t('settings.profileInfo')}</span>
                </h5>

                {/* Display Name input */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.fullName')}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Email Address input */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.emailAddress')}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Avatar Image URL input */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.avatarUrl')}
                  </label>
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                    <input 
                      type="url" 
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://example.com/avatar.jpg"
                      className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Save Changes button */}
                <div className="pt-1">
                  <button
                    type="submit"
                    className="py-2 px-4 bg-success-emerald text-white dark:text-bg-primary hover:scale-[1.01] hover:brightness-110 font-heading font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-success-emerald/10 border-none"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t('settings.saveChanges')}</span>
                  </button>
                </div>

              </form>

              <hr className="border-border-subtle/50" />

              {/* Password / Security Form */}
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                
                <h5 className="text-[11px] font-heading font-extrabold uppercase text-info-blue tracking-wider flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{t('settings.securityTitle')}</span>
                </h5>

                {/* Current Password */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.currentPassword')}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                    <input 
                      type="password" 
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder={t('settings.passwordPlaceholder')}
                      className="w-full bg-bg-primary border border-border-subtle focus:border-info-blue rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                    />
                  </div>
                </div>

                {/* New Credentials Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                      {t('settings.newPassword')}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                      <input 
                        type="password" 
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={t('settings.passwordPlaceholder')}
                        className="w-full bg-bg-primary border border-border-subtle focus:border-info-blue rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                      {t('settings.confirmPassword')}
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                      <input 
                        type="password" 
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={t('settings.passwordPlaceholder')}
                        className="w-full bg-bg-primary border border-border-subtle focus:border-info-blue rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Password submit */}
                <div className="pt-1">
                  <button
                    type="submit"
                    className="py-2 px-4 bg-info-blue text-white hover:scale-[1.01] hover:brightness-110 font-heading font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-info-blue/10 border-none"
                  >
                    <Lock className="w-4 h-4" />
                    <span>{t('settings.updatePassword')}</span>
                  </button>
                </div>

              </form>

              <hr className="border-border-subtle/50" />

              {/* Danger reset panel */}
              <div className="p-4 bg-destructive-red/5 border border-destructive-red/20 rounded-2xl space-y-3">
                
                <div className="flex items-center gap-2 text-destructive-red">
                  <ShieldAlert className="w-4.5 h-4.5 shrink-0 animate-pulse" />
                  <h6 className="text-[10px] font-heading font-extrabold uppercase tracking-wider">
                    {t('settings.resetDatabase')}
                  </h6>
                </div>
                
                <p className="text-[10px] text-text-muted leading-relaxed">
                  {t('settings.resetDescription')}
                </p>

                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full py-2 bg-destructive-red text-white hover:brightness-110 transition-all text-[11px] font-heading font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs border-none"
                >
                  <RotateCcw className="w-3.5 h-3.5 animate-spin-reverse" />
                  <span>{t('settings.wipeTrigger')}</span>
                </button>

              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

      {/* View Profile Overlay Modal */}
      <AnimatePresence>
        {isViewModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
            
            {/* Modal backdrop closer */}
            <div onClick={() => setIsViewModalOpen(false)} className="absolute inset-0" />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 22, stiffness: 260 }}
              className="bg-bg-card border border-border-subtle w-full max-w-md rounded-3xl p-6 shadow-2xl relative z-10 overflow-y-auto max-h-[90vh] space-y-6"
            >
              
              {/* Header block */}
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle/50">
                <div>
                  <h4 className="font-heading font-bold text-sm text-text-primary">
                    {t('settings.viewProfile')}
                  </h4>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    {t('settings.viewProfileDesc')}
                  </p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsViewModalOpen(false)}
                  className="p-1 text-text-muted hover:text-success-emerald rounded-lg transition-colors cursor-pointer border-none outline-none"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Centered Avatar and Name Block */}
              <div className="flex flex-col items-center justify-center py-4 border-b border-border-subtle/30">
                <div className="w-20 h-20 rounded-full border-4 border-info-blue flex items-center justify-center overflow-hidden bg-bg-primary shadow-md mb-3 relative group">
                  {userProfile.avatarUrl ? (
                    <img 
                      src={userProfile.avatarUrl} 
                      alt={userProfile.name} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU';
                      }}
                    />
                  ) : (
                    <User className="w-10 h-10 text-text-muted" />
                  )}
                </div>
                
                <h3 className="font-display font-extrabold text-md text-text-primary tracking-tight">
                  {userProfile.name}
                </h3>
                
                <span className="mt-2 bg-[#3B82F6]/10 text-info-blue border border-[#3B82F6]/30 px-3.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider select-none">
                  {userProfile.accountType === 'Premium Account' ? 'Owner' : 'Member'}
                </span>
              </div>

              {/* Coordinates List */}
              <div className="space-y-4 text-xs">
                
                {/* Email Row */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-bg-primary border border-border-subtle flex items-center justify-center text-text-muted shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] font-heading font-bold uppercase text-text-muted tracking-wider">
                      {t('settings.emailAddress')}
                    </span>
                    <span className="block text-text-primary font-medium truncate">
                      {userProfile.email}
                    </span>
                  </div>
                </div>

                {/* Phone Row */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-bg-primary border border-border-subtle flex items-center justify-center text-text-muted shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] font-heading font-bold uppercase text-text-muted tracking-wider">
                      {t('settings.phone')}
                    </span>
                    <span className="block text-text-primary font-medium truncate">
                      {userProfile.phone || (
                        <span className="text-text-muted/60 italic text-[10px]">
                          {language === 'ru' ? 'Не указан' : language === 'tg' ? 'Муайян нашудааст' : 'Not specified'}
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Telegram Row */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-bg-primary border border-border-subtle flex items-center justify-center text-text-muted shrink-0">
                    <Send className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] font-heading font-bold uppercase text-text-muted tracking-wider">
                      {t('settings.telegram')}
                    </span>
                    {userProfile.telegram ? (
                      <a 
                        href={getTelegramLink(userProfile.telegram)} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-flex items-center gap-1 text-info-blue hover:underline font-bold"
                      >
                        {userProfile.telegram.startsWith('@') ? userProfile.telegram : `@${userProfile.telegram}`}
                        <Link className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="block text-text-muted/60 italic text-[10px]">
                        {language === 'ru' ? 'Не указан' : language === 'tg' ? 'Муайян нашудааст' : 'Not specified'}
                      </span>
                    )}
                  </div>
                </div>

                {/* GitHub Row */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-bg-primary border border-border-subtle flex items-center justify-center text-text-muted shrink-0">
                    <GitBranch className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[9px] font-heading font-bold uppercase text-text-muted tracking-wider">
                      {t('settings.github')}
                    </span>
                    {userProfile.github ? (
                      <a 
                        href={getGithubLink(userProfile.github)} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-flex items-center gap-1 text-info-blue hover:underline font-bold"
                      >
                        {userProfile.github}
                        <Link className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ) : (
                      <span className="block text-text-muted/60 italic text-[10px]">
                        {language === 'ru' ? 'Не указан' : language === 'tg' ? 'Муайян нашудааст' : 'Not specified'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bio Block */}
                <div className="pt-2 border-t border-border-subtle/30">
                  <span className="block text-[9px] font-heading font-bold uppercase text-text-muted tracking-wider mb-1.5">
                    {t('settings.bio')}
                  </span>
                  <div className="bg-bg-primary border border-border-subtle rounded-2xl p-3.5 text-text-primary text-[11px] leading-relaxed max-h-32 overflow-y-auto">
                    {userProfile.bio ? (
                      <p className="whitespace-pre-wrap">{userProfile.bio}</p>
                    ) : (
                      <span className="text-text-muted/60 italic text-[10px]">
                        {language === 'ru' ? 'Биография не добавлена.' : language === 'tg' ? 'Тарҷумаи ҳол илова нашудааст.' : 'No biography added yet.'}
                      </span>
                    )}
                  </div>
                </div>

              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

      {/* Social Profile Edit Modal */}
      <AnimatePresence>
        {isSocialModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
            
            {/* Modal backdrop closer */}
            <div onClick={() => setIsSocialModalOpen(false)} className="absolute inset-0" />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 22, stiffness: 260 }}
              className="bg-bg-card border border-border-subtle w-full max-w-lg rounded-3xl p-6 shadow-2xl relative z-10 overflow-y-auto max-h-[90vh] space-y-6"
            >
              
              {/* Header block */}
              <div className="flex items-center justify-between pb-3 border-b border-border-subtle/50">
                <div>
                  <h4 className="font-heading font-bold text-sm text-text-primary">
                    {t('settings.socialProfile')}
                  </h4>
                  <p className="text-[10px] text-text-muted mt-0.5">
                    {t('settings.socialProfileDesc')}
                  </p>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsSocialModalOpen(false)}
                  className="p-1 text-text-muted hover:text-success-emerald rounded-lg transition-colors cursor-pointer border-none outline-none"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Status Message */}
              {socialSuccessMsg && (
                <div className="p-3 bg-success-emerald/15 border border-success-emerald/30 text-success-emerald text-xs font-semibold rounded-xl flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{socialSuccessMsg}</span>
                </div>
              )}

              {/* Form details */}
              <form onSubmit={handleSocialSubmit} className="space-y-4">
                
                {/* Telegram handle */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.telegram')}
                  </label>
                  <div className="relative">
                    <Send className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                    <input 
                      type="text" 
                      value={telegram}
                      onChange={(e) => setTelegram(e.target.value)}
                      placeholder="@username or t.me/username"
                      className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                    />
                  </div>
                </div>

                {/* GitHub handle */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.github')}
                  </label>
                  <div className="relative">
                    <GitBranch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                    <input 
                      type="text" 
                      value={github}
                      onChange={(e) => setGithub(e.target.value)}
                      placeholder="username or github.com/username"
                      className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Phone number */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.phone')}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4" />
                    <input 
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+992 900 00 0000"
                      className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-xl py-2 pl-10 pr-4 text-xs text-text-primary outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Biography textarea */}
                <div>
                  <label className="block text-[9px] font-heading font-bold uppercase text-text-muted mb-1.5 tracking-wider">
                    {t('settings.bio')}
                  </label>
                  <textarea 
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={4}
                    placeholder={language === 'ru' ? 'Расскажите о себе...' : language === 'tg' ? 'Дар бораи худ нависед...' : 'Tell us about yourself...'}
                    className="w-full bg-bg-primary border border-border-subtle focus:border-success-emerald rounded-xl py-2 px-3 text-xs text-text-primary outline-none transition-all resize-none"
                  />
                </div>

                {/* Submit button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="py-2 px-4 bg-success-emerald text-white dark:text-bg-primary hover:scale-[1.01] hover:brightness-110 font-heading font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-success-emerald/10 border-none"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t('settings.saveChanges')}</span>
                  </button>
                </div>

              </form>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

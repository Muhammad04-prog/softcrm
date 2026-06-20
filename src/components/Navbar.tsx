import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  Sun, 
  Moon, 
  Languages, 
  Search, 
  Bell, 
  Users2, 
  CheckCircle, 
  ExternalLink,
  Laptop,
  X,
  Edit2,
  User,
  LogOut,
  HelpCircle,
  Lock,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { useCustomApp } from '../context/CustomAppContext';
import { LanguageType } from '../lib/translations';
import { useAppStore } from '../store/useAppStore';
import CurrencySelector from './CurrencySelector';

interface NavbarProps {
  currentTab: string;
  setSidebarOpen: (open: boolean) => void;
  searchVal: string;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSetTab: (tab: string) => void;
  userProfile: any;
  onLogout?: () => void;
}

export default function Navbar({
  currentTab,
  setSidebarOpen,
  searchVal,
  onSearchChange,
  onSetTab,
  userProfile,
  onLogout
}: NavbarProps) {
  const { language, setLanguage, t, theme, toggleTheme } = useCustomApp();
  const setThemeState = useAppStore((state) => state.setTheme);
  const [isProfilePopupOpen, setIsProfilePopupOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [activePopupTab, setActivePopupTab] = useState<'profile' | 'setting'>('profile');
  const popupRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Auto-hide popup/dropdowns on outer click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setIsProfilePopupOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Toggle browser fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  };

  // Determine page title based on translated values
  const getPageTitle = () => {
    switch (currentTab) {
      case 'dashboard':
        return t('dashboard.title');
      case 'debts':
        return t('debts.title');
      case 'contacts':
        return t('contacts.title');
      case 'folders':
        return t('sidebar.folders');
      case 'archive':
        return 'Archive';
      case 'users':
        return 'Users';
      case 'settings':
        return t('settings.title');
      default:
        return t('sidebar.dashboard');
    }
  };

  return (
    <header 
      id="global-navigation-bar"
      className="bg-bg-raised border-b border-border-subtle flex items-center justify-between w-full px-4 md:px-8 py-3 h-16 sticky top-0 z-30 shadow-xs transition-colors duration-250 select-none"
    >
      {/* Left: Mobile Trigger & Dynamic Title */}
      <div className="flex items-center gap-3">
        {/* Hamburger hidden on mobile — bottom nav bar handles mobile navigation */}
        <button 
          id="btn-nav-hamburger"
          onClick={() => setSidebarOpen(true)}
          className="hidden text-text-muted hover:text-success-emerald transition-colors p-1.5 rounded-lg hover:bg-bg-card/50 cursor-pointer"
          aria-label="Open navigation drawer"
          title="Open drawer menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          {/* Logo element for mobile visibility */}
          {currentTab !== 'dashboard' && (
            <div className="w-7 h-7 rounded md:hidden bg-success-emerald/10 flex items-center justify-center text-success-emerald border border-success-emerald/25">
              <Users2 className="w-4 h-4" />
            </div>
          )}
          {currentTab !== 'dashboard' && (
            <h2 
              id="nav-section-title"
              className="text-sm md:text-base font-heading font-extrabold text-text-primary tracking-tight"
            >
              {getPageTitle()}
            </h2>
          )}
        </div>
      </div>

      {/* Center: Search Field */}
      <div className="hidden lg:flex items-center relative w-80 xl:w-96 mx-4">
        <Search className="absolute left-3.5 text-text-muted w-4 h-4 pointer-events-none" />
        <input 
          id="global-search-input"
          type="text"
          value={searchVal}
          onChange={onSearchChange}
          placeholder={t('dashboard.searchPlaceholder')}
          className="w-full bg-bg-primary/60 border border-border-subtle rounded-full py-1.5 pl-10 pr-4 text-xs font-sans text-text-primary placeholder:text-text-muted focus:outline-none focus:border-success-emerald focus:ring-1 focus:ring-success-emerald transition-all"
        />
      </div>

      {/* Right: Dynamic badges, lang switcher, theme switch, notifications */}
      <div className="flex items-center gap-2 sm:gap-3.5">
        
        {/* Sync Status Checkmark matching mockup */}
        <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 bg-success-emerald/10 border border-success-emerald/20 text-success-emerald rounded-full text-[10px] font-mono leading-none font-bold">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Syncing status</span>
        </div>

        {/* Beautiful Custom Language Selection Dropdown */}
        <div className="relative flex items-center" ref={langRef}>
          <button
            type="button"
            onClick={() => setIsLangOpen(!isLangOpen)}
            className="flex items-center gap-1.5 bg-bg-primary/55 hover:bg-bg-primary border border-border-subtle hover:border-success-emerald/50 px-2.5 py-1 rounded-full text-[10px] font-heading font-extrabold text-text-primary tracking-tight transition-all cursor-pointer select-none outline-none"
            aria-expanded={isLangOpen}
            aria-label="Toggle Language List"
          >
            <Languages className="w-3.5 h-3.5 text-text-muted shrink-0" />
            <span>
              {language === 'en' ? 'EN' : language === 'ru' ? 'РУ' : 'ТҶ'}
            </span>
            <ChevronDown className={`w-3 h-3 text-text-muted transition-transform duration-300 ${isLangOpen ? 'rotate-180 text-success-emerald' : ''}`} />
          </button>

          <AnimatePresence>
            {isLangOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.95 }}
                transition={{ type: 'spring', damping: 20, stiffness: 220 }}
                className="absolute top-8 right-0 w-36 bg-bg-card border border-border-subtle rounded-2xl shadow-xl p-1.5 z-55 text-text-primary origin-top-right select-none whitespace-normal"
              >
                {[
                  { code: 'en', label: 'EN', fullName: 'English', flag: '🇺🇸' },
                  { code: 'ru', label: 'РУ', fullName: 'Русский', flag: '🇷🇺' },
                  { code: 'tg', label: 'ТҶ', fullName: 'Тоҷикӣ', flag: '🇹🇯' }
                ].map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLanguage(item.code as LanguageType);
                      setIsLangOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-[11px] font-heading font-bold cursor-pointer transition-all ${
                      language === item.code
                        ? 'bg-success-emerald/10 text-success-emerald'
                        : 'text-text-primary hover:bg-bg-primary/50 hover:text-success-emerald'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm leading-none">{item.flag}</span>
                      <span>{item.fullName}</span>
                    </div>
                    <span className="text-[9px] font-mono text-text-muted">{item.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Currency Switcher */}
        <CurrencySelector />



        {/* Notification Bell with Badge count matching image */}
        <button 
          id="btn-nav-bell"
          onClick={() => alert('SoftCRM Cloud Notification: Your peer ledger has 0 active disputes. Fully synchronized with Render cloud postgres Database.')}
          className="relative p-1.5 rounded-full bg-bg-primary/50 border border-border-subtle text-text-muted hover:text-success-emerald hover:bg-bg-primary/80 transition-colors cursor-pointer" 
          title="CRM Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 bg-success-emerald text-white font-mono text-[8px] font-extrabold w-3.5 h-3.5 rounded-full flex items-center justify-center border border-bg-raised">
            1
          </span>
        </button>

        {/* Expand / Maximize Icon Toggle */}
        <button
          id="btn-nav-expand"
          onClick={toggleFullscreen}
          className="hidden sm:flex p-1.5 rounded-full bg-bg-primary/50 border border-border-subtle text-text-muted hover:text-success-emerald transition-colors cursor-pointer"
          title="Toggle Fullscreen"
        >
          <ExternalLink className="w-4 h-4" />
        </button>

        {/* Profile Avatar Wrapper with hover to pop-up / down menu */}
        <div 
          className="relative flex items-center gap-2" 
          ref={popupRef}
          onMouseEnter={() => setIsProfilePopupOpen(true)}
          onMouseLeave={() => setIsProfilePopupOpen(false)}
        >
          <button 
            id="btn-nav-settings-profile"
            onClick={() => setIsProfilePopupOpen(!isProfilePopupOpen)}
            className="w-8 h-8 rounded-full overflow-hidden border border-border-subtle hover:border-success-emerald transition-all shrink-0 cursor-pointer"
            aria-label="View settings profile"
          >
            <img 
              src={userProfile.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU'} 
              alt="User profile avatar image" 
              className="w-full h-full object-cover"
            />
          </button>

          <AnimatePresence>
            {isProfilePopupOpen && (
              <motion.div 
                id="navbar-profile-dropdown"
                initial={{ opacity: 0, y: -16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ type: "spring", damping: 18, stiffness: 180 }}
                className="absolute top-10 right-0 w-64 bg-bg-card border border-border-subtle rounded-3xl shadow-2xl p-4 z-55 text-text-primary origin-top-right whitespace-normal"
              >
                {/* Top Identity banner */}
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-border-subtle/40">
                  <div className="flex items-center gap-2.5">
                    <img 
                      src={userProfile.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU'} 
                      alt={userProfile.name} 
                      className="w-9 h-9 rounded-full object-cover border border-border-subtle"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-heading font-extrabold text-text-primary truncate">{userProfile.name}</h4>
                      <p className="text-[9px] text-text-muted font-bold font-mono tracking-wide uppercase">Owner</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsProfilePopupOpen(false)}
                    className="p-1 rounded bg-bg-primary hover:bg-bg-raised text-text-muted cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Custom Tab selectors */}
                <div className="grid grid-cols-2 gap-1 mb-3.5 bg-bg-primary p-1 rounded-xl border border-border-subtle/50 text-[11px] font-heading font-bold font-extrabold select-none">
                  <button
                    type="button"
                    onClick={() => setActivePopupTab('profile')}
                    className={`py-1 rounded-lg text-center cursor-pointer transition-all ${
                      activePopupTab === 'profile' 
                        ? 'bg-bg-card text-info-blue shadow-xs border border-border-subtle/30' 
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePopupTab('setting')}
                    className={`py-1 rounded-lg text-center cursor-pointer transition-all ${
                      activePopupTab === 'setting' 
                        ? 'bg-bg-card text-info-blue shadow-xs border border-border-subtle/30' 
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    Setting
                  </button>
                </div>

                {/* Tab bodies */}
                {activePopupTab === 'profile' ? (
                  <div className="space-y-1 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        onSetTab('settings');
                        setIsProfilePopupOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-bg-primary rounded-xl text-text-primary text-left cursor-pointer transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-text-muted" />
                      <span>Edit Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSetTab('settings');
                        setIsProfilePopupOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-bg-primary rounded-xl text-text-primary text-left cursor-pointer transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-text-muted" />
                      <span>View Profile</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSetTab('settings');
                        setIsProfilePopupOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-bg-primary rounded-xl text-text-primary text-left cursor-pointer transition-colors"
                    >
                      <Users2 className="w-3.5 h-3.5 text-text-muted" />
                      <span>Social Profile</span>
                    </button>
                    {onLogout && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfilePopupOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-destructive-red/10 text-destructive-red rounded-xl text-left cursor-pointer transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 text-xs">
                    {/* Segmented Theme toggles */}
                    <div>
                      <span className="block text-[9px] font-heading font-extrabold text-[#737373] tracking-wider uppercase mb-1.5">Theme Mode</span>
                      <div className="grid grid-cols-3 gap-1 bg-bg-primary p-0.5 rounded-lg border border-border-subtle/50 text-[10px] font-heading font-bold select-none text-center">
                        <button
                          type="button"
                          onClick={() => setThemeState('light')}
                          className={`py-1 px-1 rounded-md transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                            theme === 'light' 
                              ? 'bg-bg-card border border-border-subtle/40 text-amber-500 font-extrabold shadow-2xs' 
                              : 'text-text-muted hover:text-text-primary'
                          }`}
                        >
                          <Sun className="w-3 h-3" />
                          <span>Light</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setThemeState('dark')}
                          className={`py-1 px-1 rounded-md transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                            theme === 'dark' 
                              ? 'bg-bg-card border border-border-subtle/40 text-indigo-400 font-extrabold shadow-2xs' 
                              : 'text-text-muted hover:text-text-primary'
                          }`}
                        >
                          <Moon className="w-3 h-3" />
                          <span>Dark</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            // Let Auto mode align with system
                            const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                            setThemeState(systemDark ? 'dark' : 'light');
                          }}
                          className="py-1 px-1 rounded-md text-text-muted hover:text-text-primary transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5"
                        >
                          <Laptop className="w-3 h-3" />
                          <span>Auto</span>
                        </button>
                      </div>
                    </div>

                    {/* Sub services */}
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => alert('Support operates 24/7! Contact muhammadmustafo0404@gmail.com for database repairs.')}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-bg-primary rounded-xl text-text-primary text-left cursor-pointer transition-colors text-[11px]"
                      >
                        <HelpCircle className="w-3.5 h-3.5 text-text-muted" />
                        <span>Support</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => alert('SoftCRM runs secure offline encryption vectors. Financial sheets are never shared.')}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-bg-primary rounded-xl text-text-primary text-left cursor-pointer transition-colors text-[11px]"
                      >
                        <Lock className="w-3.5 h-3.5 text-text-muted" />
                        <span>Privacy Center</span>
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
}

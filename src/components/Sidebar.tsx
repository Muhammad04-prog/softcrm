import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Folder, 
  Users2, 
  ReceiptText, 
  Plus, 
  Settings, 
  LogOut,
  Archive,
  Users,
  ChevronRight,
  User,
  Shield,
  Sun,
  Moon,
  Laptop,
  HelpCircle,
  Lock,
  Edit2,
  X,
  Sparkles,
  ExternalLink,
  Scale
} from 'lucide-react';
import { UserProfile } from '../types';
import { useCustomApp } from '../context/CustomAppContext';
import { useAppStore } from '../store/useAppStore';

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  userProfile: UserProfile;
  onOpenAddDebtModal: () => void;
  onLogout: () => void;
}

export default function Sidebar({
  currentTab,
  setTab,
  userProfile,
  onOpenAddDebtModal,
  onLogout
}: SidebarProps) {
  const { t, theme } = useCustomApp();
  const setThemeState = useAppStore((state) => state.setTheme);
  const [isProfilePopupOpen, setIsProfilePopupOpen] = useState(false);
  const [activePopupTab, setActivePopupTab] = useState<'profile' | 'setting'>('profile');
  const popupRef = useRef<HTMLDivElement>(null);

  // Auto-hide popup on outer click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setIsProfilePopupOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const menuItems = [
    { id: 'dashboard', labelKey: 'sidebar.dashboard', icon: LayoutDashboard },
    { id: 'debts', labelKey: 'sidebar.debts', icon: ReceiptText },
    { id: 'archive', label: 'Archive', labelKey: 'sidebar.archive', icon: Archive },
    { id: 'contacts', labelKey: 'sidebar.contacts', icon: Users2 },
    { id: 'folders', labelKey: 'sidebar.folders', icon: Folder },
    { id: 'users', label: 'Users', labelKey: 'sidebar.users', icon: Users },
  ];

  return (
    <aside 
      id="main-sidebar"
      className="flex flex-col bg-bg-raised text-text-primary h-full w-full border-r border-dashed border-border-subtle py-6 px-4 space-y-5 select-none"
    >
      {/* Brand Circular Header - Matching image logo style */}
      <div className="flex flex-col items-center justify-center pb-5 border-b border-border-subtle/30">
        <div className="w-12 h-12 rounded-full bg-white dark:bg-[#1C1C1E] flex items-center justify-center border-2 border-success-emerald shadow-sm hover:rotate-6 transition-transform mb-1.5 cursor-pointer">
          <Scale className="w-6 h-6 text-success-emerald" />
        </div>
        <span className="text-sm font-display font-extrabold tracking-widest bg-gradient-to-r from-success-emerald via-success-emerald-light to-info-blue bg-clip-text text-transparent uppercase select-none" id="sidebar-brand-title">
          SoftCRM
        </span>
      </div>

      {/* Navigation Links */}
      <nav id="sidebar-nav-list" className="flex-grow space-y-1 overflow-y-auto pr-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-link-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                isActive 
                  ? 'bg-[#EBF3FF] dark:bg-info-blue/15 text-info-blue font-bold' 
                  : 'text-text-muted hover:text-text-primary hover:bg-bg-primary/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 shrink-0 stroke-[2px] ${isActive ? 'text-info-blue' : 'text-text-muted'}`} />
                <span className="text-xs font-heading font-semibold">
                  {item.labelKey ? t(item.labelKey) : item.label}
                </span>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Action CTA Button */}
      <div className="px-1 pt-2">
        <button 
          id="btn-sidebar-add-debt"
          onClick={onOpenAddDebtModal}
          className="w-full bg-success-emerald text-bg-primary hover:bg-success-emerald-light transition-all cursor-pointer py-2.5 rounded-xl flex items-center justify-center gap-2 font-heading text-xs font-extrabold shadow-lg shadow-success-emerald/10 hover:scale-[1.01]"
        >
          <Plus className="w-4 h-4" />
          {t('sidebar.addNewDebt')}
        </button>
      </div>

      {/* Stateful Floating Profile Popover wrapper */}
      <div 
        className="relative pt-4 border-t border-border-subtle/40" 
        ref={popupRef}
        onMouseEnter={() => setIsProfilePopupOpen(true)}
        onMouseLeave={() => setIsProfilePopupOpen(false)}
      >
        {/* Floating card menu (matches image popup style) */}
        <AnimatePresence>
          {isProfilePopupOpen && (
            <motion.div 
              id="sidebar-profile-dropdown"
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={{ type: "spring", damping: 18, stiffness: 180 }}
              className="absolute bottom-16 left-0 w-64 bg-bg-card border border-border-subtle rounded-2xl shadow-2xl p-4 z-55 text-text-primary origin-bottom"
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
                      setTab('settings');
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
                      setTab('settings');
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
                      setTab('settings');
                      setIsProfilePopupOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-bg-primary rounded-xl text-text-primary text-left cursor-pointer transition-colors"
                  >
                    <Users2 className="w-3.5 h-3.5 text-text-muted" />
                    <span>Social Profile</span>
                  </button>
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

        {/* Clicking this triggers profile popup menu */}
        <div 
          onClick={() => setIsProfilePopupOpen(!isProfilePopupOpen)}
          className="flex items-center justify-between gap-2.5 px-2 py-2.5 bg-bg-card/45 hover:bg-bg-card rounded-2xl border border-border-subtle hover:border-info-blue/30 cursor-pointer shadow-sm transition-all select-none"
          id="sidebar-bottom-profile-trigger"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <img 
              src={userProfile.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU'} 
              alt={userProfile.name} 
              className="w-8 h-8 rounded-full object-cover border border-border-subtle/50 shrink-0"
            />
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-heading font-extrabold truncate text-text-primary" id="sidebar-username">
                {userProfile.name}
              </p>
              <p className="text-[9px] text-text-muted font-bold font-mono uppercase">
                Owner
              </p>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-text-muted shrink-0" />
        </div>
      </div>
    </aside>
  );
}

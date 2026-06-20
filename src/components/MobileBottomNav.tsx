import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  ReceiptText,
  Users2,
  Folder,
  Plus,
} from 'lucide-react';
import { useCustomApp } from '../context/CustomAppContext';
import { UserProfile } from '../types';

interface MobileBottomNavProps {
  currentTab: string;
  setTab: (tab: string) => void;
  onOpenAddDebt: () => void;
  userProfile: UserProfile;
}

// The 4 nav items split evenly around the center FAB
const LEFT_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, labelKey: 'sidebar.dashboard' },
  { id: 'debts',     icon: ReceiptText,     labelKey: 'sidebar.debts' },
];

const RIGHT_ITEMS = [
  { id: 'contacts', icon: Users2,  labelKey: 'sidebar.contacts' },
  { id: 'folders',  icon: Folder,  labelKey: 'sidebar.folders' },
];

export default function MobileBottomNav({
  currentTab,
  setTab,
  onOpenAddDebt,
  userProfile,
}: MobileBottomNavProps) {
  const { t } = useCustomApp();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-50"
      id="mobile-bottom-nav"
    >
      {/* Frosted glass bar */}
      <div
        className="relative border-t border-border-subtle/50 backdrop-blur-2xl"
        style={{ background: 'color-mix(in srgb, var(--color-bg-raised) 95%, transparent)' }}
      >
        <div className="flex items-center h-16 px-2">

          {/* Left two tabs */}
          {LEFT_ITEMS.map((item) => (
            <NavTab
              key={item.id}
              id={item.id}
              icon={item.icon}
              label={t(item.labelKey)}
              isActive={currentTab === item.id}
              onClick={() => setTab(item.id)}
            />
          ))}

          {/* Center FAB — raised above the bar */}
          <div className="flex flex-col items-center justify-center flex-1">
            <motion.button
              whileTap={{ scale: 0.86 }}
              whileHover={{ scale: 1.06 }}
              onClick={onOpenAddDebt}
              className="w-14 h-14 -mt-7 rounded-2xl bg-success-emerald flex items-center justify-center border-none outline-none cursor-pointer shadow-lg"
              style={{ boxShadow: '0 4px 24px rgba(52,211,153,0.45), 0 0 0 4px var(--color-bg-raised)' }}
              id="mobile-fab-add"
              aria-label="Add transaction"
            >
              <Plus className="w-7 h-7 text-white stroke-[2.5px]" />
            </motion.button>
          </div>

          {/* Right two tabs */}
          {RIGHT_ITEMS.map((item) => (
            <NavTab
              key={item.id}
              id={item.id}
              icon={item.icon}
              label={t(item.labelKey)}
              isActive={currentTab === item.id}
              onClick={() => setTab(item.id)}
            />
          ))}

        </div>

        {/* Safe area spacer for devices with home indicator */}
        <div className="h-safe-bottom" style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
      </div>
    </nav>
  );
}

// Reusable tab button
function NavTab({
  id,
  icon: Icon,
  label,
  isActive,
  onClick,
}: {
  id: string;
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.82 }}
      onClick={onClick}
      className="flex flex-col items-center justify-center gap-1 flex-1 h-full py-2 cursor-pointer border-none bg-transparent outline-none relative"
      id={`mobile-nav-${id}`}
    >
      {/* Animated active indicator dot at top */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            layoutId="mobile-tab-dot"
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0, scaleX: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="absolute top-0 w-8 h-0.5 rounded-full bg-success-emerald"
          />
        )}
      </AnimatePresence>

      <Icon
        className={`w-[22px] h-[22px] transition-all duration-200 ${
          isActive
            ? 'text-success-emerald stroke-[2.5px]'
            : 'text-text-muted stroke-[1.8px]'
        }`}
      />
      <span
        className={`text-[10px] font-heading font-semibold leading-none transition-colors duration-200 ${
          isActive ? 'text-success-emerald' : 'text-text-muted'
        }`}
      >
        {label}
      </span>
    </motion.button>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', flag: '🇺🇸' },
  { code: 'ru', label: 'Русский', short: 'РУ', flag: '🇷🇺' },
  { code: 'tg', label: 'Тоҷикӣ', short: 'ТҶ', flag: '🇹🇯' },
] as const;

/**
 * --- LanguageSwitcher Component (Styled with Premium UI Patterns) ---
 * 
 * Demonstrates:
 * - Simple pop-up dropdown popup states with responsive design.
 * - Auto dismissing dropdown popup when a user clicks outside.
 * - Staggered entrance animations.
 */
export default function LanguageSwitcher() {
  const { language, setLanguage } = useAppStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Auto-dismiss the dropdown menu popup if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const activeLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Selector Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 border border-border-subtle bg-bg-card backdrop-blur-md hover:bg-bg-raised text-text-primary text-xs font-semibold rounded-full shadow-xs focus:outline-none transition-all cursor-pointer outline-none select-none"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <div className="w-5 h-5 rounded-full bg-success-emerald/10 flex items-center justify-center border border-success-emerald/20 text-success-emerald">
          <Globe className="w-3 h-3" />
        </div>
        <span className="text-sm leading-none">{activeLang.flag}</span>
        <span className="truncate">{activeLang.label}</span>
        <ChevronDown className={`w-3.5 h-3.5 text-text-muted transition-transform duration-300 ${isOpen ? 'rotate-180 text-success-emerald' : ''}`} />
      </button>

      {/* Styled Dropdown items overlay - appears as elegant floating card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.95 }}
            transition={{ type: 'spring', damping: 18, stiffness: 200 }}
            className="absolute right-0 mt-2 w-40 origin-top-right rounded-2xl bg-bg-card border border-border-subtle shadow-2xl z-55 py-1.5 focus:outline-none whitespace-normal select-none"
          >
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`w-full text-left flex items-center justify-between px-3 py-2 text-xs hover:bg-success-emerald/10 hover:text-success-emerald transition-all duration-200 cursor-pointer rounded-xl font-heading font-medium ${
                  language === lang.code 
                    ? 'font-bold text-success-emerald bg-success-emerald/5' 
                    : 'text-text-primary'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm leading-none">{lang.flag}</span>
                  <span>{lang.label}</span>
                </div>
                {language === lang.code ? (
                  <Check className="w-3.5 h-3.5 text-success-emerald" />
                ) : (
                  <span className="text-[10px] font-mono text-text-muted">{lang.short}</span>
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

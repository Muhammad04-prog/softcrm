import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coins, ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

export default function CurrencySelector() {
  const currency = useAppStore((state) => state.currency);
  const setCurrency = useAppStore((state) => state.setCurrency);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative flex items-center" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 bg-bg-primary/55 hover:bg-bg-primary border border-border-subtle hover:border-success-emerald/50 px-2.5 py-1 rounded-full text-[10px] font-heading font-extrabold text-text-primary tracking-tight transition-all cursor-pointer select-none outline-none"
        aria-expanded={isOpen}
        aria-label="Toggle Currency List"
      >
        <Coins className="w-3.5 h-3.5 text-text-muted shrink-0" />
        <span>{currency}</span>
        <ChevronDown 
          className={`w-3 h-3 text-text-muted transition-transform duration-300 ${
            isOpen ? 'rotate-180 text-success-emerald' : ''
          }`} 
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20, stiffness: 220 }}
            className="absolute top-8 right-0 w-28 bg-bg-card border border-border-subtle rounded-2xl shadow-xl p-1.5 z-55 text-text-primary origin-top-right select-none"
          >
            {[
              { code: 'TJS', fullName: 'Сомонӣ', flag: '🇹🇯' },
              { code: 'USD', fullName: 'Dollar', flag: '🇺🇸' },
              { code: 'RUB', fullName: 'Рубль', flag: '🇷🇺' }
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  setCurrency(item.code as 'TJS' | 'USD' | 'RUB');
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-[11px] font-heading font-bold cursor-pointer transition-all ${
                  currency === item.code
                    ? 'bg-success-emerald/10 text-success-emerald'
                    : 'text-text-primary hover:bg-bg-primary/50 hover:text-success-emerald'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm leading-none">{item.flag}</span>
                  <span>{item.code}</span>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

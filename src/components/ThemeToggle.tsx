import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

/**
 * --- ThemeToggle Component (Styled in the Spirit of shadcn/ui) ---
 * 
 * Why build it this way?
 * - No bloated heavy packages needed.
 * - Straightforward to comprehend, debug, and expand.
 * - Simple Zustand integration: `const { theme, toggleTheme } = useAppStore();`
 */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useAppStore();

  return (
    <button
      onClick={toggleTheme}
      className="relative flex items-center justify-center w-9 h-9 border border-border-subtle bg-bg-card text-text-primary rounded-lg shadow-sm hover:bg-bg-raised focus:outline-none focus:ring-2 focus:ring-success-emerald/50 transition-all cursor-pointer"
      title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      aria-label="Toggle application theme"
    >
      {/* 
        Tailwind Animated Icons:
        When light mode is on, Sun scales up and Moon disappears.
        When dark mode is on, Sun scales down and spins out, while Moon zooms into view!
      */}
      <Sun className={`w-4 h-4 transition-all duration-300 absolute text-yellow-500 ${
        theme === 'dark' ? 'scale-0 rotate-90 opacity-0' : 'scale-100 rotate-0 opacity-100'
      }`} />
      <Moon className={`w-4 h-4 transition-all duration-300 absolute text-success-emerald ${
        theme === 'dark' ? 'scale-100 rotate-0 opacity-100' : 'scale-0 -rotate-90 opacity-0'
      }`} />
    </button>
  );
}

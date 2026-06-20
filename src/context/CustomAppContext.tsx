import React, { createContext, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LanguageType } from '../lib/translations';
import { useAppStore } from '../store/useAppStore';
import { Toaster } from 'sonner';


interface CustomAppContextType {
  language: LanguageType;
  setLanguage: (lang: LanguageType) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  t: (keyPath: string) => string;
}

const CustomAppContext = createContext<CustomAppContextType | undefined>(undefined);

export const CustomAppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, i18n } = useTranslation();
  
  const language = useAppStore((state) => state.language);
  const setLanguageState = useAppStore((state) => state.setLanguage);
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  const setLanguage = (lang: LanguageType) => {
    if (lang === 'en' || lang === 'ru' || lang === 'tg') {
      setLanguageState(lang);
    }
  };

  useEffect(() => {
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [language, i18n]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const tWrapper = (keyPath: string): string => {
    return t(keyPath);
  };

  return (
    <CustomAppContext.Provider value={{ language, setLanguage, theme, toggleTheme, t: tWrapper }}>
      {children}
      <Toaster
        theme={theme}
        position="bottom-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            fontFamily: 'var(--font-body, Inter, sans-serif)',
            fontSize: '13px',
          },
        }}
      />
    </CustomAppContext.Provider>
  );
};

export const useCustomApp = () => {
  const context = useContext(CustomAppContext);
  if (context === undefined) {
    throw new Error('useCustomApp must be used within a CustomAppProvider');
  }
  return context;
};

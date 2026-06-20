import { create } from 'zustand';


export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  accountType: 'Premium Account' | 'Standard Account';
}

/**
 * Authentication Store State Profile
 */
interface AuthSlice {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string, refreshToken: string) => void;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
}

/**
 * Dark/Light Mode Theme Management Slice
 */
interface ThemeSlice {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

/**
 * Global translation language state slices
 */
interface LanguageSlice {
  language: 'en' | 'ru' | 'tg';
  setLanguage: (lang: 'en' | 'ru' | 'tg') => void;
}

export interface CurrencySlice {
  currency: 'TJS' | 'USD' | 'RUB';
  setCurrency: (currency: 'TJS' | 'USD' | 'RUB') => void;
}

export const useAppStore = create<AuthSlice & ThemeSlice & LanguageSlice & CurrencySlice>((set) => ({
  user: {
    id: 'user_alex_saas',
    name: 'Alex Johnson',
    email: 'alex@example.com',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAgNISWNJ5IDZULfIM4D4JBzUyYVHnROSKsjh68h2nnHOoeJc1sRkzAMfM-H2sJ67EntZKQ16kks8LKdSe_fZC-oyAM0gaw7Jz5TXDuJ82TZAfNeTOA-Sf8RtXTuwfz8M6VitbwyOhTc3F-fkoXrTqqJnc5Y7xIJ3Yu2HY51jNsu1kRoW_iDdP0YVBokiPc8YlwUYD_JsdOYK3p_AB3klSXurwi6CaXPNDVlpc7iQm4902g4pQsDzs6e_8Fow98hHYSE3CSF9bl8YU',
    accountType: 'Premium Account'
  },
  token: localStorage.getItem('softcrm_access_token') || 'dummy-jwt-access-token-example',
  refreshToken: localStorage.getItem('softcrm_refresh_token') || 'dummy-jwt-refresh-token-example',
  isAuthenticated: true,

  login: (user, token, refreshToken) => {
    localStorage.setItem('softcrm_access_token', token);
    localStorage.setItem('softcrm_refresh_token', refreshToken);
    set({ user, token, refreshToken, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem('softcrm_access_token');
    localStorage.removeItem('softcrm_refresh_token');
    set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
  },

  updateUser: (updatedFields) => {
    set((state) => {
      const nextUser = state.user ? { ...state.user, ...updatedFields } : null;
      return { user: nextUser };
    });
  },

  theme: (localStorage.getItem('softcrm_theme') as 'light' | 'dark') || 'dark',

  toggleTheme: () => set((state) => {
    const nextTheme = state.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('softcrm_theme', nextTheme);
    
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    
    return { theme: nextTheme };
  }),

  setTheme: (theme) => {
    localStorage.setItem('softcrm_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    set({ theme });
  },

  language: (localStorage.getItem('softcrm_lang') as 'en' | 'ru' | 'tg') || 'en',
  setLanguage: (language) => {
    localStorage.setItem('softcrm_lang', language);
    set({ language });
  },

  currency: (localStorage.getItem('softcrm_currency') as 'TJS' | 'USD' | 'RUB') || 'TJS',
  setCurrency: (currency) => {
    localStorage.setItem('softcrm_currency', currency);
    set({ currency });
  },
}));

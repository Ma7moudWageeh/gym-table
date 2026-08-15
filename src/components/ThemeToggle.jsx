import React from 'react';
import { useTheme } from '../hooks/useTheme.jsx';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all border ${
        theme === 'light'
          ? 'bg-white hover:bg-slate-100 border-slate-200 text-amber-500 shadow-xs'
          : 'bg-[#1a1a1a] hover:bg-[#242424] border-[#2c2c2c] text-amber-400'
      } active:scale-95 ${className}`}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

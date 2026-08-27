
import React from 'react';
import { Language, Theme, AppMode } from '../types';
import { t } from '../translations';
import { Menu, Search, Sun, Moon, Contrast, ShieldAlert } from 'lucide-react';
import { cn } from '../lib/utils';
import { getIsDemoMode } from '../geminiService';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  onMenuClick: () => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  currentMode: AppMode;
  onSearchClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ language, setLanguage, onMenuClick, theme, setTheme, currentMode, onSearchClick }) => {
  
  const cycleTheme = () => {
    if (theme === 'light') setTheme('dark');
    else if (theme === 'dark') setTheme('high-contrast');
    else setTheme('light');
  };

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Contrast;
  const isDemo = getIsDemoMode();

  const getModeLabel = () => {
    switch (currentMode) {
      case AppMode.UPLOAD: return t('upload_data', language);
      case AppMode.ANALYSIS_RESULTS:
      case AppMode.SNAPSHOT:
      case AppMode.INGREDIENT_ANALYSIS:
      case AppMode.PRODUCT_DESCRIPTION:
      case AppMode.USAGE_SAFETY:
      case AppMode.MARKETING_COPY:
      case AppMode.SELLING_TACTICS: return t('analysis_results', language);
      case AppMode.POSTER_STUDIO: return t('poster_studio', language);
      case AppMode.SOCIAL_MEDIA: return t('social_studio', language);
      case AppMode.CONTENT_VERIFICATION: return t('content_verification', language);
      case AppMode.VOICE_STUDIO: return t('voice_studio', language);
      default: return 'Dashboard';
    }
  };

  return (
    <header className="pt-safe sticky top-0 z-30 transition-all bg-white/90 dark:bg-[#0a0a0a]/90 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50">
      <div className="h-14 flex items-center justify-between px-4 md:px-6 max-w-[1600px] mx-auto">
        <div className="flex items-center gap-4">
          <button 
            onClick={onMenuClick}
            className="lg:hidden w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-400 select-none">
            <span className="text-slate-900 dark:text-slate-200">AI Studio</span>
            <span className="text-slate-300 dark:text-slate-700">/</span>
            <span className="text-indigo-600 dark:text-indigo-400">{getModeLabel()}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          
          {isDemo && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/30 rounded-xl text-amber-600 dark:text-amber-400 text-[10px] font-black uppercase tracking-widest animate-pulse">
              <ShieldAlert className="w-3 h-3" />
              <span>Demo Version</span>
            </div>
          )}

          {/* Search Button */}
          <button 
            onClick={onSearchClick}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-sm font-medium"
          >
            <Search className="w-4 h-4" />
            <span>Search...</span>
            <kbd className="hidden md:inline-flex items-center justify-center ml-2 px-1.5 h-5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded shadow-sm font-mono text-[10px] text-slate-500">⌘K</kbd>
          </button>

          {/* Mobile Search Icon */}
          <button 
            onClick={onSearchClick}
            className="sm:hidden w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Controls Pill */}
          <div className="flex items-center bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 p-1 rounded-xl">
            
            {/* Language */}
            <div className="flex items-center">
                <button 
                onClick={() => setLanguage('en')}
                className={cn(
                  "w-8 h-7 rounded-lg text-[10px] font-bold transition-all",
                  language === 'en' ? "bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
                >
                EN
                </button>
                <button 
                onClick={() => setLanguage('kh')}
                className={cn(
                  "w-8 h-7 rounded-lg text-[10px] font-bold transition-all font-khmer",
                  language === 'kh' ? "bg-white dark:bg-slate-800 shadow-sm text-indigo-600 dark:text-indigo-400" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                )}
                >
                ខ្មែរ
                </button>
            </div>

            <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-1"></div>

            {/* Theme */}
            <button 
                onClick={cycleTheme}
                className="w-8 h-7 flex items-center justify-center rounded-lg text-slate-500 hover:text-amber-500 hover:bg-white dark:hover:bg-slate-800 transition-all"
            >
                <ThemeIcon className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};

export default Header;

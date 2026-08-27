
import React from 'react';
import { AppMode, MasterData, Language } from '../types';
import { generateFullReport } from '../utils/formatters';
import { t } from '../translations';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import { Home, Activity, Palette, Share2, ShieldCheck, Mic, Trash2, Download, LogOut, X, Microscope, FileText, Layers, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  currentMode: AppMode;
  setCurrentMode: (mode: AppMode) => void;
  hasData: boolean;
  data?: MasterData | null;
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  onClearSession?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, setCurrentMode, hasData, data, language, isOpen, onClose, onClearSession }) => {
  
  // Unified Pipeline Items
  const pipelineItems = [
    { mode: AppMode.ANALYSIS_RESULTS, icon: Activity, labelKey: 'analysis_results' as const, alwaysEnabled: false, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  ];

  const toolItems = [
    { mode: AppMode.UPLOAD, icon: Microscope, labelKey: 'upload_data' as const, alwaysEnabled: true, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { mode: AppMode.POSTER_STUDIO, icon: Palette, labelKey: 'poster_studio' as const, alwaysEnabled: true, color: 'text-violet-400', bg: 'bg-violet-500/10' },
    { mode: AppMode.SOCIAL_MEDIA, icon: Share2, labelKey: 'social_studio' as const, alwaysEnabled: true, color: 'text-pink-400', bg: 'bg-pink-500/10' },
    { mode: AppMode.CONTENT_VERIFICATION, icon: ShieldCheck, labelKey: 'content_verification' as const, alwaysEnabled: true, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { mode: AppMode.VOICE_STUDIO, icon: Mic, labelKey: 'voice_studio' as const, alwaysEnabled: true, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { mode: AppMode.FILE_TO_TEXT, icon: FileText, labelKey: 'file_to_text' as const, alwaysEnabled: true, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  ];

  const handleExportFullReport = () => {
    if (!data) return;
    const fullReport = generateFullReport(data, language);
    const element = document.createElement("a");
    const file = new Blob([fullReport], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${(data.product_identity.name || 'audit').replace(/\s+/g, '_')}_master_report_${language}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const renderNavItem = (item: typeof pipelineItems[number] | typeof toolItems[number], index: number, isPipeline: boolean = false) => {
    const isDisabled = !item.alwaysEnabled && !hasData;
    
    const isResultMode = [
        AppMode.ANALYSIS_RESULTS, 
        AppMode.SNAPSHOT, 
        AppMode.INGREDIENT_ANALYSIS, 
        AppMode.PRODUCT_DESCRIPTION, 
        AppMode.USAGE_SAFETY, 
        AppMode.MARKETING_COPY, 
        AppMode.SELLING_TACTICS
    ].includes(currentMode);

    const isActive = item.mode === AppMode.ANALYSIS_RESULTS ? isResultMode : currentMode === item.mode;
    const Icon = item.icon;

    return (
      <div key={item.mode} className="relative px-2 mb-1.5 animate-in fade-in duration-300">
        <button
          onClick={() => {
            if (!isDisabled) {
              setCurrentMode(item.mode);
              onClose(); 
            }
          }}
          disabled={isDisabled}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-300 relative group overflow-hidden",
            isActive
              ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-white"
              : isDisabled
                ? "text-slate-400 dark:text-slate-700 opacity-50 cursor-not-allowed hidden"
                : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/[0.04] dark:hover:text-slate-200"
          )}
        >
          {/* Luminous left status bar */}
          {isActive && (
            <div className={cn(
              "absolute left-0 top-3 bottom-3 w-1 rounded-r-full",
              item.color.replace('text-', 'bg-')
            )} />
          )}

          <div className={cn(
            "w-8.5 h-8.5 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 border",
            isActive 
              ? `${item.bg} border-indigo-200/50 dark:border-white/10 scale-100` 
              : "bg-slate-100 dark:bg-white/[0.02] border-transparent group-hover:bg-slate-200 dark:group-hover:bg-white/[0.06] group-hover:scale-105"
          )}>
            <Icon className={cn("w-4.5 h-4.5 transition-colors duration-300", isActive ? item.color : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200")} />
          </div>
          <span className="truncate tracking-widest transition-transform duration-300 group-hover:translate-x-1 pl-1">{t(item.labelKey, language)}</span>
        </button>
      </div>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 transition-opacity duration-500 lg:hidden",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Sidebar Container */}
      <aside className={cn(
        "fixed lg:sticky top-0 left-0 h-[100dvh] w-64 bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 z-50 transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] lg:translate-x-0 flex flex-col text-slate-700 dark:text-slate-200 shadow-2xl lg:shadow-none",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 relative overflow-hidden">
           {/* Subtle atmosphere flare */}
           <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-xl pointer-events-none"></div>

           <div className="flex items-center gap-3.5 relative z-10">
             <div className="w-9 h-9 rounded-2xl flex items-center justify-center shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden bg-white shrink-0 p-1 hover:scale-105 transition-transform duration-500">
                <img src="/logo.png" alt="AI Studio Logo" className="w-full h-full object-contain" />
             </div>
             <div>
                <h1 className="font-display font-black text-sm tracking-tight text-slate-900 dark:text-white leading-none flex items-center gap-1.5 mt-0.5">
                    SkinSense AI
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                </h1>
                <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500/80 dark:text-indigo-400/80 font-mono mt-1 block">Studio v2.5</span>
             </div>
           </div>
           <button onClick={onClose} className="lg:hidden absolute top-7 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors p-1.5 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg">
             <X className="w-4 h-4" />
           </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto px-2 space-y-8 custom-scrollbar py-6">
            
            {/* Core Pipeline Section */}
            {hasData && (
              <div className="space-y-1">
                  <div className="px-4 mb-3 flex items-center justify-between">
                    <h3 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Results
                    </h3>
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
                  </div>
                  {pipelineItems.map((item, idx) => renderNavItem(item, idx, true))}
              </div>
            )}

            {/* Utilities Section */}
            <div className="space-y-1">
                <div className="px-4 mb-3">
                  <h3 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Tools
                  </h3>
                </div>
                {toolItems.map((item, idx) => renderNavItem(item, idx, false))}
            </div>

        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 pb-safe space-y-2">
            {hasData && (
                <>
                  <button 
                    onClick={handleExportFullReport}
                    className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 group"
                  >
                    <Download className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
                    {t('export_full', language)}
                  </button>
                </>
            )}

            <button 
              onClick={handleLogout}
              className="w-full py-2.5 hover:bg-slate-200 dark:hover:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 group"
            >
              <LogOut className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              Sign Out
            </button>

            <div className="flex justify-between px-2 pt-2 items-center text-[10px] font-medium text-slate-600">
               <span>v2.5.0</span>
               <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Online
               </span>
            </div>
        </div>

        <style dangerouslySetInnerHTML={{ __html: `
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }
          .custom-scrollbar { -ms-overflow-style: none; scrollbar-width: thin; }
        `}} />
      </aside>
    </>
  );
};

export default Sidebar;

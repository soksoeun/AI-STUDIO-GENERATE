
import React from 'react';
import { AppMode, MasterData, Language } from '../types';
import { generateFullReport } from '../utils/formatters';
import { t } from '../translations';
import { Upload, PieChart, Atom, FileSignature, FlaskConical, Feather, Target, Network, Download, PackageOpen } from 'lucide-react';

interface RightSidebarProps {
  currentMode: AppMode;
  setCurrentMode: (mode: AppMode) => void;
  hasData: boolean;
  data?: MasterData | null;
  language: Language;
}

const RightSidebar: React.FC<RightSidebarProps> = ({ currentMode, setCurrentMode, hasData, data, language }) => {
  const pipelineItems = [
    { mode: AppMode.UPLOAD, icon: Upload, labelKey: 'upload_data' as const, alwaysEnabled: true },
    { mode: AppMode.SNAPSHOT, icon: PieChart, labelKey: 'product_snapshot' as const },
    { mode: AppMode.INGREDIENT_ANALYSIS, icon: Atom, labelKey: 'ingredient_analysis' as const },
    { mode: AppMode.PRODUCT_DESCRIPTION, icon: FileSignature, labelKey: 'product_description' as const },
    { mode: AppMode.USAGE_SAFETY, icon: FlaskConical, labelKey: 'usage_safety' as const },
    { mode: AppMode.MARKETING_COPY, icon: Feather, labelKey: 'marketing_copy' as const },
    { mode: AppMode.SELLING_TACTICS, icon: Target, labelKey: 'selling_tactics' as const },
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

  const renderNavItem = (item: typeof pipelineItems[number], index: number) => {
    const isDisabled = !item.alwaysEnabled && !hasData;
    const isActive = currentMode === item.mode;

    return (
      <div key={item.mode} className="relative pl-6 py-1">
        {/* Connector Line */}
        {index < pipelineItems.length - 1 && (
          <div className={`absolute left-[39px] top-10 bottom-[-10px] w-[2px] z-0 ${hasData ? 'bg-indigo-500/20' : 'bg-slate-800'}`}></div>
        )}

        <button
          onClick={() => !isDisabled && setCurrentMode(item.mode)}
          disabled={isDisabled}
          className={`group w-full flex items-center gap-4 p-3 rounded-2xl text-[12px] font-bold transition-all relative z-10 text-left ${
            isActive
              ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-900/20 ring-1 ring-white/10'
              : isDisabled
                ? 'text-slate-600 opacity-50 cursor-not-allowed'
                : 'text-slate-400 hover:bg-white/5 hover:text-indigo-300'
          }`}
        >
          <div className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all flex-shrink-0 ${
             isActive ? 'bg-white/20' : isDisabled ? 'bg-slate-800' : 'bg-slate-800 group-hover:bg-indigo-500/20'
          }`}>
             <item.icon className={`w-4 h-4 ${isActive ? 'text-white' : isDisabled ? 'text-slate-700' : 'text-slate-400 group-hover:text-indigo-300'}`} />
          </div>
          
          <div className="flex-1 min-w-0">
             <span className="truncate tracking-wide block">{t(item.labelKey, language)}</span>
             {isActive && <span className="text-[9px] font-normal opacity-70 block mt-0.5">Active Module</span>}
          </div>
          
          {isActive && (
             <div className="w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)] mr-2"></div>
          )}
        </button>
      </div>
    );
  };

  return (
    <aside className="hidden xl:flex fixed right-0 top-0 h-screen w-80 bg-[#020617] border-l border-white/5 z-40 flex-col shadow-2xl">
      {/* Header */}
      <div className="p-8 pb-6 border-b border-white/5 bg-gradient-to-b from-[#0A0F1E] to-[#020617]">
         <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-900/50">
                <Network className="w-5 h-5 text-white" />
             </div>
             <div>
                <h2 className="text-white font-black text-sm uppercase tracking-widest">Analysis Core</h2>
                <div className="flex items-center gap-2 mt-1">
                   <div className={`w-1.5 h-1.5 rounded-full ${hasData ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></div>
                   <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      {hasData ? 'Session Active' : 'Idle'}
                   </span>
                </div>
             </div>
         </div>
      </div>

      {/* Pipeline Navigation */}
      <div className="flex-1 overflow-y-auto py-8 pr-4 custom-scrollbar">
         <div className="px-6 mb-4">
            <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500 flex items-center gap-3">
               <div className="w-1 h-1 bg-indigo-500 rounded-full"></div>
               Project Pipeline
            </h3>
         </div>
         <div className="space-y-2">
            {pipelineItems.map((item, idx) => renderNavItem(item, idx))}
         </div>
      </div>

      {/* Action Footer */}
      <div className="p-6 border-t border-white/5 bg-[#050914] space-y-4">
         {hasData ? (
             <div className="space-y-4">
                <div className="p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
                   <div className="flex justify-between items-end mb-2">
                      <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Audit Progress</span>
                      <span className="text-[10px] font-bold text-white">100%</span>
                   </div>
                   <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 w-full"></div>
                   </div>
                </div>
                <button 
                  onClick={handleExportFullReport}
                  className="w-full py-4 bg-white text-slate-900 hover:bg-indigo-50 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl flex items-center justify-center gap-3 group active:scale-95"
                >
                  <Download className="w-4 h-4 text-indigo-600" />
                  {t('export_full', language)}
                </button>
             </div>
         ) : (
             <div className="p-6 bg-slate-800/30 rounded-2xl border border-white/5 text-center">
                <PackageOpen className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">
                   Upload data to initialize the analysis pipeline.
                </p>
             </div>
         )}
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
          .custom-scrollbar::-webkit-scrollbar { width: 3px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.1); }
      `}} />
    </aside>
  );
};

export default RightSidebar;

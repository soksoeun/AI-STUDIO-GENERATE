
import React, { useState, useMemo } from 'react';
import { MasterData, AppMode, Ingredient, Language } from '../types';
import { generateReport } from '../utils/formatters';
import { t } from '../translations';
import { ChevronDown, FlaskConical, Leaf, AlertTriangle, Atom, Search, Check, Copy, Download, CheckCircle2 } from 'lucide-react';

interface IngredientViewProps {
  data: MasterData;
  language: Language;
}

const IngredientCard: React.FC<{ ing: Ingredient; index: number; language: Language }> = ({ ing, index, language }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const riskColor = ing.claim_risk === 'High' ? 'rose' : ing.claim_risk === 'Medium' ? 'amber' : 'emerald';
  const riskLabel = ing.claim_risk || 'Standard';

  return (
    <div 
      className={`group bg-white dark:bg-slate-900 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-300 hover:shadow-lg ${isExpanded ? 'shadow-lg ring-1 ring-indigo-500/10' : ''}`}
    >
      <div 
        className="p-5 cursor-pointer flex items-center gap-6"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-black transition-colors ${
           isExpanded ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-indigo-500'
        }`}>
           {String(index + 1).padStart(2, '0')}
        </div>

        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
           <div className="flex-1 min-w-0">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate tracking-tight font-mono">{ing.inci}</h3>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate block sm:hidden mt-1">
                 {ing.function || 'Functional Agent'}
              </span>
           </div>
           
           <div className="hidden sm:block flex-1 min-w-0">
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate block">
                 {ing.function || 'Functional Agent'}
              </span>
           </div>

           <div className="shrink-0">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                 ing.claim_risk === 'High' ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-900/20 dark:border-rose-800' :
                 ing.claim_risk === 'Medium' ? 'bg-amber-50 border-amber-200 text-amber-600 dark:bg-amber-900/20 dark:border-amber-800' :
                 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-900/20 dark:border-emerald-800'
              }`}>
                 <div className={`w-1.5 h-1.5 rounded-full ${
                    ing.claim_risk === 'High' ? 'bg-rose-500' :
                    ing.claim_risk === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'
                 }`}></div>
                 {riskLabel} Risk
              </span>
           </div>
        </div>
        
        <div className={`w-8 h-8 flex items-center justify-center rounded-lg transition-transform duration-300 ${isExpanded ? 'rotate-180 bg-slate-100 dark:bg-slate-800' : ''}`}>
            <ChevronDown className="w-4 h-4 text-slate-400" />
        </div>
      </div>

      {/* Expanded Details */}
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden">
           <div className="px-5 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-2">
                 {/* Detail Blocks */}
                 <div className="space-y-2">
                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] flex items-center gap-2">
                       <FlaskConical className="w-3 h-3" /> {t('role', language)}
                    </span>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                       {ing.function || t('na', language)}
                    </p>
                 </div>
                 
                 <div className="space-y-2">
                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em] flex items-center gap-2">
                       <Leaf className="w-3 h-3" /> {t('benefit', language)}
                    </span>
                    <p className="text-sm font-medium italic text-slate-600 dark:text-slate-400 leading-relaxed bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                       "{ing.benefit}"
                    </p>
                 </div>
              </div>

              {ing.sensitivity_notes && (
                 <div className="mt-4 mx-2 p-4 bg-rose-50 dark:bg-rose-900/10 rounded-xl border border-rose-100 dark:border-rose-800 flex gap-4 items-center">
                    <div className="w-8 h-8 rounded-lg bg-rose-200 dark:bg-rose-800 text-rose-700 dark:text-rose-200 flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                       <span className="text-[9px] font-black text-rose-700 dark:text-rose-300 uppercase tracking-wider block mb-0.5">Precaution</span>
                       <p className="text-xs font-bold text-rose-600 dark:text-rose-400">{ing.sensitivity_notes}</p>
                    </div>
                 </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

const IngredientView: React.FC<IngredientViewProps> = ({ data, language }) => {
  const { ingredients = [], product_identity } = data;
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredIngredients = useMemo(() => {
    return (ingredients || []).filter(ing => 
      (ing.inci || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ing.function || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [ingredients, searchQuery]);

  const copyReadyText = generateReport(data, AppMode.INGREDIENT_ANALYSIS, language);

  const handleCopy = () => {
    navigator.clipboard.writeText(copyReadyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const element = document.createElement("a");
    const file = new Blob([copyReadyText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${(product_identity.name || 'audit').replace(/\s+/g, '_')}_inci_audit.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-24 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-8 border-b border-slate-200/60 dark:border-slate-800">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 px-3 py-1 bg-slate-900 dark:bg-white rounded-lg shadow-xl shadow-slate-200 dark:shadow-none">
             <Atom className="w-3 h-3 text-indigo-400 dark:text-indigo-600" />
             <h2 className="text-[10px] font-black text-white dark:text-slate-900 uppercase tracking-[0.2em]">{t('ingredient_analysis', language)}</h2>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tighter">Molecular Audit</h1>
          <div className="flex items-center gap-3">
             <span className="text-slate-400 font-bold uppercase text-[11px] tracking-[0.2em]">Total Compounds:</span>
             <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs font-black text-slate-700 dark:text-white">{ingredients?.length || 0}</span>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
           {/* Search Bar */}
           <div className="relative group w-full md:w-64">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              </div>
              <input 
                type="text"
                placeholder="Search compounds..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-3.5 pl-10 pr-4 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-medium text-sm shadow-sm"
              />
           </div>

           <div className="flex gap-2">
              <button 
                onClick={handleCopy}
                className={`px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border flex items-center justify-center gap-2 shadow-sm ${
                  copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
              <button 
                onClick={handleExport}
                className="px-6 py-3.5 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 active:scale-95"
              >
                <Download className="w-4 h-4" /> Export
              </button>
           </div>
        </div>
      </div>

      <div className="space-y-3">
        {filteredIngredients.length > 0 ? filteredIngredients.map((ing, i) => (
          <IngredientCard key={i} ing={ing} index={i} language={language} />
        )) : (
          <div className="py-20 text-center rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
             <div className="w-16 h-16 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
               <FlaskConical className="w-8 h-8" />
             </div>
             <p className="text-slate-500 dark:text-slate-400 font-bold text-sm">No matching compounds found.</p>
          </div>
        )}
      </div>

      {/* Footer Summary */}
      <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-6 text-slate-500 text-xs font-medium">
         <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>INCI Standards Verified</span>
         </div>
         <p className="text-center md:text-right max-w-lg opacity-80">
            * This audit is generated by AI based on visible packaging data. Always verify with official lab documentation for regulatory compliance.
         </p>
      </div>
    </div>
  );
};

export default IngredientView;

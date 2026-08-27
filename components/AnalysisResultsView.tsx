
import React, { useState } from 'react';
import { MasterData, Language } from '../types';
import SnapshotView from './SnapshotView';
import IngredientView from './IngredientView';
import ProductDescriptionView from './ProductDescriptionView';
import UsageSafetyView from './UsageSafetyView';
import MarketingCopyView from './MarketingCopyView';
import SellingTacticsView from './SellingTacticsView';
import { t } from '../translations';
import { PieChart, Atom, FileSignature, ShieldAlert, Feather, Target, ChevronDown } from 'lucide-react';

interface AnalysisResultsViewProps {
  data: MasterData;
  language: Language;
  productImageUrls?: string[];
  onUpdate?: (updates: Partial<MasterData>) => void;
}

const AnalysisResultsView: React.FC<AnalysisResultsViewProps> = ({ data, language, productImageUrls, onUpdate }) => {
  const [activeTab, setActiveTab] = useState('snapshot');

  const tabs = [
    { id: 'snapshot', labelKey: 'product_snapshot', icon: PieChart },
    { id: 'ingredients', labelKey: 'ingredient_analysis', icon: Atom },
    { id: 'description', labelKey: 'product_description', icon: FileSignature },
    { id: 'safety', labelKey: 'usage_safety', icon: ShieldAlert },
    { id: 'marketing', labelKey: 'marketing_copy', icon: Feather },
    { id: 'strategy', labelKey: 'selling_tactics', icon: Target },
  ];

  const renderContent = (tabId: string) => {
    switch (tabId) {
      case 'snapshot':
        return <SnapshotView data={data} language={language} productImageUrls={productImageUrls} />;
      case 'ingredients':
        return <IngredientView data={data} language={language} />;
      case 'description':
        return <ProductDescriptionView data={data} language={language} onUpdate={onUpdate} />;
      case 'safety':
        return <UsageSafetyView data={data} language={language} />;
      case 'marketing':
        return <MarketingCopyView data={data} language={language} />;
      case 'strategy':
        return <SellingTacticsView data={data} language={language} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent animate-in fade-in duration-700 pb-20">
      
      {/* Desktop Tabs (Hidden on mobile) */}
      <div className="hidden md:block sticky top-0 z-30 pt-4 pb-4 px-4 -mx-4 md:-mx-8 lg:-mx-12 backdrop-blur-xl bg-white/80 dark:bg-slate-950/80 border-b border-slate-200/60 dark:border-slate-800 transition-all shadow-sm">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1 overflow-x-auto custom-scrollbar pb-1 -mb-1">
                <div className="flex gap-2">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        group relative flex items-center gap-2.5 px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all duration-300
                        ${activeTab === tab.id 
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm scale-100 ring-1 ring-black/5 dark:ring-white/10' 
                          : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10'
                        }
                      `}
                    >
                      <tab.icon className={`w-4 h-4 transition-colors ${activeTab === tab.id ? 'text-indigo-400 dark:text-indigo-600' : 'text-slate-400 group-hover:text-indigo-500'}`} />
                      {t(tab.labelKey as any, language)}
                    </button>
                  ))}
                </div>
            </div>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800">
               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Analysis Active</span>
               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area (Desktop) */}
      <div className="hidden md:block flex-1 py-8 relative">
        <div className="max-w-[1600px] mx-auto">
          {renderContent(activeTab)}
        </div>
      </div>

      {/* Mobile Accordion (Hidden on desktop) */}
      <div className="md:hidden flex-1 py-4 space-y-4 max-w-full">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <div key={tab.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-all duration-300">
              <button
                onClick={() => setActiveTab(isActive ? '' : tab.id)}
                className={`w-full flex items-center justify-between p-4 transition-colors ${
                  isActive ? 'bg-indigo-50/50 dark:bg-indigo-900/10 border-b border-slate-100 dark:border-slate-800' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                    isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}>
                    <tab.icon className="w-5 h-5" />
                  </div>
                  <span className={`text-sm font-bold uppercase tracking-wider ${
                    isActive ? 'text-indigo-900 dark:text-indigo-100' : 'text-slate-700 dark:text-slate-300'
                  }`}>
                    {t(tab.labelKey as any, language)}
                  </span>
                </div>
                <div className={`w-8 h-8 flex items-center justify-center rounded-full transition-transform duration-300 ${isActive ? 'rotate-180 bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                  <ChevronDown className="w-5 h-5" />
                </div>
              </button>
              
              <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${isActive ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <div className="p-4 bg-slate-50/30 dark:bg-slate-950/30">
                    {renderContent(tab.id)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnalysisResultsView;


import React, { useState } from 'react';
import { MasterData, AppMode, Language } from '../types';
import { generateReport } from '../utils/formatters';
import { t } from '../translations';
import { Check, Copy, TrendingUp, Eye, Gift, Quote, Target } from 'lucide-react';

interface SellingTacticsViewProps {
  data: MasterData;
  language: Language;
}

const SellingTacticsView: React.FC<SellingTacticsViewProps> = ({ data, language }) => {
  const { selling_tactics, product_identity } = data;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'hooks' | 'seo' | 'trust'>('hooks');

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const fullText = generateReport(data, AppMode.SELLING_TACTICS, language);

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-12 duration-1000 pb-24 max-w-[1400px] mx-auto">
      {/* Header Suite */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-slate-200/60 pb-10">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 px-3 py-1 bg-slate-900 rounded-full text-white">
             <Target className="w-3 h-3 text-amber-400" />
             <h2 className="text-[10px] font-black uppercase tracking-[0.4em]">{t('selling_tactics', language)}</h2>
          </div>
          <h2 className="text-5xl font-extrabold text-slate-900 tracking-tighter leading-none">Market Intelligence</h2>
          <p className="text-slate-400 font-bold uppercase text-[11px] tracking-[0.3em] flex items-center gap-3">
            {t('selling_tactics_subtitle', language)}
            <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
            Algorithmic Conversion Logic
          </p>
        </div>
        <button 
          onClick={() => handleCopy(fullText, 'all')}
          className={`px-10 py-5 rounded-full font-black text-[11px] uppercase tracking-[0.2em] transition-soft border flex items-center gap-4 shadow-2xl ${
            copiedId === 'all' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          {copiedId === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copiedId === 'all' ? t('copied', language) : t('copy_strategy', language)}
        </button>
      </div>

      {/* Logic Tab Switcher */}
      <div className="flex p-1.5 bg-slate-200/40 backdrop-blur-xl rounded-full w-full max-w-lg mx-auto md:mx-0 border border-slate-200/50 shadow-inner">
        <button
          onClick={() => setActiveTab('hooks')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'hooks' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Conversion Hooks
        </button>
        <button
          onClick={() => setActiveTab('seo')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'seo' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          SEO Taxonomy
        </button>
        <button
          onClick={() => setActiveTab('trust')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'trust' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Trust Anchors
        </button>
      </div>

      <div className="animate-in fade-in duration-1000">
        {activeTab === 'hooks' && (
          <div className="glass-panel clinical-shadow rounded-[4rem] border border-white/40 overflow-hidden flex flex-col p-12 md:p-16 space-y-12">
            <div className="flex items-center gap-6">
               <div className="w-16 h-16 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-2xl shadow-xl border border-indigo-100 text-indigo-600 animate-float">
                  <Quote className="w-6 h-6" />
               </div>
               <div>
                  <h4 className="text-3xl font-extrabold text-slate-900 tracking-tighter leading-none">Viral Narrative Hooks</h4>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] block mt-2">DTC Performance Assets</span>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {(selling_tactics.hook_captions || []).map((hook, i) => (
                <div 
                  key={i} 
                  onClick={() => handleCopy(hook, `hook-${i}`)}
                  className="group p-10 bg-white/60 backdrop-blur-sm rounded-[3rem] border border-white hover:bg-white hover:border-indigo-400 transition-soft cursor-pointer relative shadow-sm hover:shadow-2xl"
                >
                  <p className="text-slate-900 font-extrabold text-2xl leading-[1.2] tracking-tighter pr-10 italic">"{hook}"</p>
                  <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-soft">
                    {copiedId === `hook-${i}` ? <Check className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5 text-indigo-400" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'seo' && (
          <div className="glass-panel clinical-shadow rounded-[4rem] border border-white/40 p-16 md:p-24 relative overflow-hidden text-center space-y-16">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[120px]"></div>
            
            <div className="space-y-6 relative z-10">
              <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 text-4xl shadow-2xl border border-emerald-100 animate-float">
                <TrendingUp className="w-10 h-10" />
              </div>
              <h3 className="text-5xl font-extrabold text-slate-900 tracking-tighter">{t('hashtags_keywords_title', language)}</h3>
              <p className="text-slate-400 font-bold uppercase text-[11px] tracking-[0.4em] max-w-md mx-auto leading-relaxed">
                Strategic keywords mapped to beauty commerce search intent. Optimized for SERP dominance.
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-4 relative z-10 max-w-4xl mx-auto">
              {(selling_tactics.strategic_keywords || []).map((kw, i) => (
                <span 
                  key={i} 
                  className="px-10 py-5 bg-white text-slate-900 rounded-3xl text-[11px] font-black uppercase tracking-[0.2em] border border-slate-200 shadow-xl hover:border-emerald-400 hover:scale-105 transition-soft cursor-default"
                >
                  #{kw}
                </span>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'trust' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Trust Anchors Card */}
            <div className="glass-panel clinical-shadow rounded-[4rem] border border-white/40 overflow-hidden flex flex-col p-12 space-y-10 transition-soft hover:scale-[1.01]">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-amber-50 rounded-[2rem] flex items-center justify-center text-2xl shadow-xl border border-amber-100 text-amber-600">
                  <Eye className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-2xl font-extrabold text-slate-900 tracking-tighter leading-none">{t('transparency_highlights_title', language)}</h4>
                   <span className="text-[10px] font-black text-amber-600 uppercase tracking-[0.4em] block mt-2">Verified Trust Anchors</span>
                </div>
              </div>
              <div className="space-y-6">
                {(selling_tactics.transparency_highlights || []).map((item, i) => (
                  <div key={i} className="flex gap-6 items-start p-8 bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white shadow-sm transition-soft hover:bg-amber-50/40 hover:translate-x-2">
                    <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black text-[10px] shadow-lg shadow-amber-500/30">
                      {i + 1}
                    </div>
                    <p className="text-slate-700 text-lg font-bold italic leading-relaxed tracking-tight">"{item}"</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Commercial Growth Card */}
            <div className="bg-slate-900 rounded-[4rem] border border-white/5 shadow-3xl overflow-hidden flex flex-col p-12 space-y-10 transition-soft hover:scale-[1.01]">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-indigo-600 rounded-[2rem] flex items-center justify-center text-2xl shadow-3xl shadow-indigo-600/30 border border-white/10 text-white">
                  <Gift className="w-6 h-6" />
                </div>
                <div>
                   <h4 className="text-2xl font-extrabold text-white tracking-tighter leading-none">{t('unique_promotions_title', language)}</h4>
                   <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] block mt-2">Conversion Accelerators</span>
                </div>
              </div>
              <div className="space-y-6">
                {(selling_tactics.unique_promotions || []).map((promo, i) => (
                  <div key={i} className="p-8 bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 group hover:border-indigo-500 transition-soft hover:translate-x-[-8px]">
                    <p className="text-white font-extrabold text-lg leading-relaxed mb-2 tracking-tight">"{promo}"</p>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.3em] opacity-80">{t('creative_concept_active', language)}</span>
                       <div className="h-[1px] w-8 bg-indigo-500/20"></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-auto p-8 bg-white/5 rounded-[2rem] border border-white/5">
                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] leading-relaxed">
                   Logic Core derived unique promotional levers by analyzing category-specific purchase friction points.
                 </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellingTacticsView;

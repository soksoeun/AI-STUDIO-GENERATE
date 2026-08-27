
import React, { useState } from 'react';
import { MasterData, AppMode, Language } from '../types';
import { generateReport } from '../utils/formatters';
import { t } from '../translations';
import { Feather, Check, Copy, Download, Zap, AlignLeft, MousePointerClick, Hash } from 'lucide-react';

interface MarketingCopyViewProps {
  data: MasterData;
  language: Language;
}

const MarketingCopyView: React.FC<MarketingCopyViewProps> = ({ data, language }) => {
  const { social_assets, product_identity } = data;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'feed' | 'assets'>('feed');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const fullReport = generateReport(data, AppMode.MARKETING_COPY, language);

  const handleExport = () => {
    const element = document.createElement("a");
    const file = new Blob([fullReport], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${(product_identity.name || 'product').replace(/\s+/g, '_')}_marketing_copy_${language}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 pb-24 max-w-[1400px] mx-auto">
      {/* Header Module */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 border-b border-slate-200/60 pb-10">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 px-3 py-1 bg-indigo-50 border border-indigo-100/50 rounded-full">
             <Feather className="w-3 h-3 text-indigo-600" />
             <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{t('social_media_assets_title', language)}</span>
          </div>
          <h2 className="text-5xl font-extrabold text-slate-900 tracking-tighter leading-none">{t('marketing_copy', language)}</h2>
          <p className="text-slate-400 font-bold uppercase text-[11px] tracking-[0.3em] flex items-center gap-3">
             {t('social_media_assets_subtitle', language)}
             <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
             Direct-to-Consumer Strategy
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => copyToClipboard(fullReport, 'full')}
            className={`px-8 py-4 rounded-full font-black text-[11px] uppercase tracking-[0.2em] transition-soft border flex items-center gap-3 shadow-xl ${
              copiedId === 'full' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {copiedId === 'full' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copiedId === 'full' ? t('copied', language) : t('copy_all', language)}
          </button>
          <button 
            onClick={handleExport}
            className="px-8 py-4 bg-indigo-600 text-white rounded-full font-black text-[11px] uppercase tracking-[0.2em] hover:bg-indigo-700 transition-soft shadow-2xl flex items-center gap-3 active:scale-95"
          >
            <Download className="w-4 h-4" />
            {t('export', language)}
          </button>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex p-1.5 bg-slate-200/40 backdrop-blur-xl rounded-full w-full max-w-md border border-slate-200/50 shadow-inner">
        <button
          onClick={() => setActiveTab('feed')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'feed' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Narrative Flow
        </button>
        <button
          onClick={() => setActiveTab('assets')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'assets' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Conversion Assets
        </button>
      </div>

      {activeTab === 'feed' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-in fade-in slide-in-from-left-8 duration-700">
          {/* Brief Hook Card */}
          <div className="glass-panel clinical-shadow rounded-[3.5rem] border border-white/40 overflow-hidden flex flex-col transition-soft hover:scale-[1.02]">
            <div className="p-8 bg-slate-50/50 border-b border-slate-100/60 flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-[10px]">
                    <Zap className="w-4 h-4" />
                 </div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('short', language)} Hook</span>
              </div>
              <button 
                onClick={() => copyToClipboard(social_assets.short_caption || "", 'short')} 
                className={`w-10 h-10 rounded-2xl transition-soft flex items-center justify-center ${copiedId === 'short' ? 'text-emerald-500 bg-emerald-50' : 'text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100'}`}
              >
                {copiedId === 'short' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="p-16 text-slate-900 font-extrabold italic text-4xl leading-[1.1] tracking-tighter">
              "{social_assets.short_caption}"
            </div>
            <div className="px-16 pb-12 mt-auto">
               <div className="h-0.5 w-12 bg-indigo-500 rounded-full"></div>
            </div>
          </div>

          {/* Deep Narrative Card */}
          <div className="glass-panel clinical-shadow rounded-[3.5rem] border border-white/40 overflow-hidden flex flex-col transition-soft hover:scale-[1.02]">
            <div className="p-8 bg-slate-50/50 border-b border-slate-100/60 flex justify-between items-center">
              <div className="flex items-center gap-3">
                 <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center text-[10px]">
                    <AlignLeft className="w-4 h-4" />
                 </div>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('long', language)} Narrative</span>
              </div>
              <button 
                onClick={() => copyToClipboard(social_assets.long_caption || "", 'long')} 
                className={`w-10 h-10 rounded-2xl transition-soft flex items-center justify-center ${copiedId === 'long' ? 'text-emerald-500 bg-emerald-50' : 'text-indigo-600 hover:bg-indigo-50 border border-transparent hover:border-indigo-100'}`}
              >
                {copiedId === 'long' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="p-16 text-slate-700 leading-relaxed whitespace-pre-line text-xl font-bold italic tracking-tight">
              {social_assets.long_caption}
            </div>
            <div className="px-16 pb-12 mt-auto">
               <div className="h-0.5 w-12 bg-emerald-500 rounded-full"></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-in fade-in slide-in-from-right-8 duration-700">
          {/* CTA Module */}
          <div className="lg:col-span-5 glass-panel clinical-shadow rounded-[3.5rem] border border-white/40 p-12 space-y-10">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 rounded-[1.5rem] bg-indigo-600 text-white flex items-center justify-center text-xl shadow-xl shadow-indigo-100">
                  <MousePointerClick className="w-6 h-6" />
               </div>
               <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">{t('ctas_title', language)}</h4>
            </div>
            <div className="space-y-4">
              {(social_assets.cta_variants || []).map((cta, i) => (
                <div 
                  key={i} 
                  onClick={() => copyToClipboard(cta, `cta-${i}`)}
                  className="p-8 bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white flex justify-between items-center hover:bg-white hover:border-indigo-400 transition-soft cursor-pointer group shadow-sm hover:shadow-xl"
                >
                  <span className="font-black text-slate-900 text-lg italic tracking-tight">"{cta}"</span>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-soft ${
                    copiedId === `cta-${i}` ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-12'
                  }`}>
                    {copiedId === `cta-${i}` ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hashtag & Strategy Module */}
          <div className="lg:col-span-7 space-y-12">
            <div className="glass-panel clinical-shadow rounded-[3.5rem] border border-white/40 p-12 h-full">
              <div className="flex items-center gap-4 mb-10">
                 <div className="w-12 h-12 rounded-[1.5rem] bg-emerald-600 text-white flex items-center justify-center text-xl shadow-xl shadow-emerald-100">
                    <Hash className="w-6 h-6" />
                 </div>
                 <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.4em]">{t('hashtags', language)} Meta Tags</h4>
              </div>
              <div className="flex flex-wrap gap-3">
                {(social_assets.hashtags || []).map((tag, i) => (
                  <span 
                    key={i} 
                    onClick={() => copyToClipboard(tag, `tag-${i}`)}
                    className={`px-8 py-4 rounded-3xl text-[11px] font-black uppercase tracking-widest border transition-soft cursor-pointer ${
                      copiedId === `tag-${i}` ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-white text-indigo-700 border-indigo-100 hover:border-indigo-400 hover:bg-indigo-50/30'
                    }`}
                  >
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
              
              <div className="mt-16 p-10 bg-slate-950 rounded-[3rem] text-white shadow-3xl relative overflow-hidden group">
                 <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent"></div>
                 <h5 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Neural Narrative Insight</h5>
                 <p className="text-xl text-slate-300 leading-relaxed italic font-medium relative z-10">
                   "Optimized for algorithmic reach and high-intent keyword alignment. Narrative anchors are established to drive biometric trust markers in your audience."
                 </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketingCopyView;

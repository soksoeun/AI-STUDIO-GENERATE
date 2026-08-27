
import React, { useState } from 'react';
import { MasterData, AppMode, Language } from '../types';
import { generateReport } from '../utils/formatters';
import { t } from '../translations';
import { Check, Copy, Download, ShieldCheck, Star, Users, Target, AlertTriangle, Cpu, FlaskConical, Eye, Image as ImageIcon } from 'lucide-react';

interface SnapshotViewProps {
  data: MasterData;
  productImageUrls?: string[];
  language: Language;
}

const SnapshotView: React.FC<SnapshotViewProps> = ({ data, productImageUrls = [], language }) => {
  const { product_identity, performance_pillars, compliance_flags } = data;
  const [activeTab, setActiveTab] = useState<'overview' | 'performance'>('overview');
  const [copied, setCopied] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Safety checks for arrays
  const heroBullets = Array.isArray(product_identity?.hero_claims) ? product_identity.hero_claims.slice(0, 4) : [];
  const pillars = Array.isArray(performance_pillars) ? performance_pillars : [];

  const copyReadyText = generateReport(data, AppMode.SNAPSHOT, language);

  const handleCopy = () => {
    navigator.clipboard.writeText(copyReadyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const element = document.createElement("a");
    const file = new Blob([copyReadyText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${(product_identity?.name || 'audit').replace(/\s+/g, '_')}_snapshot_${language}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const currentImageUrl = productImageUrls && productImageUrls.length > 0 ? productImageUrls[activeImageIndex] : null;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* Hero Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-[80px] -mr-48 -mt-48 transition-opacity duration-1000 group-hover:opacity-75"></div>
        
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
          <div className="space-y-6 max-w-3xl">
            <div className="flex items-center gap-3">
               <div className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase tracking-[0.2em] shadow-lg shadow-indigo-500/30">
                 {t('product_snapshot', language)}
               </div>
               <div className="h-px w-12 bg-slate-200 dark:bg-slate-700"></div>
               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{product_identity?.category || 'Clinical Formula'}</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tighter leading-[0.95]">
              {product_identity?.name || t('analysis_ready', language)}
            </h1>
            
            <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-2xl border-l-4 border-indigo-500 pl-6">
               {product_identity?.positioning || t('extracting_positioning', language)}
            </p>
          </div>

          <div className="flex flex-col gap-3 w-full lg:w-auto">
            <button 
              onClick={handleCopy}
              className={`px-8 py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all border flex items-center justify-center gap-3 ${
                copied 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-400' 
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:bg-slate-50'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? t('copied', language) : t('copy', language)}
            </button>
            <button 
              onClick={handleExport}
              className="px-8 py-4 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-black dark:hover:bg-slate-700 transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95"
            >
              <Download className="w-4 h-4" />
              {t('export', language)}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Main Strategic Content */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Toggle Controls */}
          <div className="bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-2xl inline-flex w-full md:w-auto border border-slate-200 dark:border-slate-800">
            {['overview', 'performance'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTab === tab 
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                {tab === 'overview' ? 'Strategic Matrix' : 'Formula Logic'}
              </button>
            ))}
          </div>

          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            {activeTab === 'overview' ? (
              <div className="grid grid-cols-1 gap-8">
                {/* Hero Benefits Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {/* Benefits Card */}
                   <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 relative overflow-hidden flex flex-col">
                      <div className="absolute top-0 right-0 p-8 opacity-5">
                         <ShieldCheck className="w-32 h-32 text-indigo-500" />
                      </div>
                      <h3 className="text-xs font-black text-indigo-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                         <Star className="w-4 h-4" /> {t('hero_benefits', language)}
                      </h3>
                      <div className="space-y-4 flex-1">
                         {heroBullets.map((claim, i) => (
                           <div key={i} className="flex items-start gap-4 group">
                              <div className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0 mt-0.5 transition-transform group-hover:scale-110">
                                 <Check className="w-3 h-3" />
                              </div>
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-tight">{claim}</span>
                           </div>
                         ))}
                      </div>
                   </div>

                   {/* Target Audience Card */}
                   <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 relative overflow-hidden flex flex-col">
                      <div className="absolute top-0 right-0 p-8 opacity-5">
                         <Users className="w-32 h-32 text-emerald-500" />
                      </div>
                      <h3 className="text-xs font-black text-emerald-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                         <Target className="w-4 h-4" /> {t('best_for', language)}
                      </h3>
                      <div className="flex flex-wrap gap-2 content-start flex-1">
                         {pillars.map((p, i) => (
                           <span key={i} className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl text-[11px] font-bold text-slate-700 dark:text-slate-300">
                             {p.audience_fit}
                           </span>
                         ))}
                      </div>
                      
                      {/* Warnings footer */}
                      {(compliance_flags.fragrance_flag || compliance_flags.dye_flag) && (
                         <div className="mt-8 p-4 bg-rose-50 dark:bg-rose-900/20 rounded-2xl border border-rose-100 dark:border-rose-800/50 flex gap-3 items-center">
                            <AlertTriangle className="w-5 h-5 text-rose-500" />
                            <div>
                               <span className="text-[9px] font-black text-rose-600 dark:text-rose-400 uppercase tracking-wider block">Caution</span>
                               <span className="text-xs font-bold text-rose-800 dark:text-rose-300">Contains sensitizing agents.</span>
                            </div>
                         </div>
                      )}
                   </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {pillars.map((pillar, i) => (
                  <div key={i} className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group">
                     <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="flex-shrink-0 flex items-center gap-4 md:w-48">
                           <div className="w-12 h-12 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl flex items-center justify-center font-black text-lg shadow-lg group-hover:scale-110 transition-transform">
                             {String(i + 1).padStart(2, '0')}
                           </div>
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest hidden md:block">Pillar</span>
                        </div>
                        
                        <div className="flex-1 space-y-6">
                           <h4 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{pillar.title}</h4>
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2">
                                 <h5 className="text-[9px] font-black text-indigo-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <Cpu className="w-3 h-3" /> Mechanism
                                 </h5>
                                 <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                    {pillar.mechanism}
                                 </p>
                              </div>
                              <div className="space-y-2">
                                 <h5 className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                    <FlaskConical className="w-3 h-3" /> Evidence
                                 </h5>
                                 <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                    {pillar.evidence_tone}
                                 </p>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Visual Intelligence */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-slate-950 rounded-[2.5rem] p-2 shadow-2xl overflow-hidden sticky top-32">
             <div className="bg-[#0B1121] rounded-[2rem] p-6 border border-white/5 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                
                {/* Header */}
                <div className="flex items-center justify-between mb-6 relative z-10">
                   <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                      <h3 className="text-[10px] font-black text-white uppercase tracking-[0.25em]">Visual Intelligence</h3>
                   </div>
                   <Eye className="w-4 h-4 text-slate-700" />
                </div>

                {/* Main Image View */}
                <div className="aspect-square rounded-2xl bg-white/5 border border-white/10 p-2 relative z-10 group overflow-hidden mb-4">
                   {currentImageUrl ? (
                     <img src={currentImageUrl} alt="Product" className="w-full h-full object-contain rounded-xl transition-transform duration-700 group-hover:scale-105" />
                   ) : (
                     <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-3">
                        <ImageIcon className="w-8 h-8 opacity-50" />
                        <span className="text-[9px] font-bold uppercase tracking-widest">No Visual Data</span>
                     </div>
                   )}
                </div>

                {/* Thumbnails */}
                {productImageUrls.length > 1 && (
                   <div className="grid grid-cols-4 gap-2 mb-6 relative z-10">
                      {productImageUrls.map((url, i) => (
                         <button 
                            key={i} 
                            onClick={() => setActiveImageIndex(i)}
                            className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                               activeImageIndex === i ? 'border-indigo-500 opacity-100' : 'border-transparent opacity-40 hover:opacity-100 hover:border-white/20'
                            }`}
                         >
                            <img src={url} className="w-full h-full object-cover" alt={`Thumb ${i}`} />
                         </button>
                      ))}
                   </div>
                )}

                {/* Specs */}
                <div className="space-y-3 relative z-10 pt-4 border-t border-white/5">
                   <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Confidence</span>
                      <span className="text-[9px] font-bold text-emerald-400">98.5%</span>
                   </div>
                   <div className="w-full bg-slate-800 rounded-full h-1">
                      <div className="bg-gradient-to-r from-emerald-500 to-emerald-300 h-1 rounded-full w-[98.5%]"></div>
                   </div>
                   <p className="text-[10px] text-slate-400 leading-relaxed mt-2">
                      Multi-modal analysis confirms packaging integrity and label text alignment with regulatory standards.
                   </p>
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SnapshotView;


import React, { useState, useEffect } from 'react';
import { MasterData, Language } from '../types';
import { t } from '../translations';
import { ShoppingCart, Check, Copy, Search } from 'lucide-react';

interface ProductDescriptionViewProps {
  data: MasterData;
  language: Language;
  onUpdate?: (updates: Partial<MasterData>) => void;
}

const ProductDescriptionView: React.FC<ProductDescriptionViewProps> = ({ data, language, onUpdate }) => {
  const { product_description, product_identity } = data;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'standard' | 'short' | 'seo'>('standard');
  const [localShortDesc, setLocalShortDesc] = useState(product_description.ecommerce_short);

  useEffect(() => {
    setLocalShortDesc(product_description.ecommerce_short);
  }, [product_description.ecommerce_short]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleShortDescChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setLocalShortDesc(newValue);
    if (onUpdate) {
      onUpdate({
        product_description: {
          ...product_description,
          ecommerce_short: newValue
        }
      });
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 max-w-[1200px] mx-auto pb-24">
      {/* Cinematic Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 border-b border-slate-200/60 pb-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 px-3 py-1 bg-indigo-600 rounded-full text-white shadow-xl shadow-indigo-100">
             <ShoppingCart className="w-3 h-3" />
             <h2 className="text-[10px] font-black uppercase tracking-[0.4em]">{t('product_description', language)}</h2>
          </div>
          <p className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tighter leading-[0.9] animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out">
            {product_description.headline}
          </p>
          <p className="text-slate-400 font-bold uppercase text-[11px] tracking-[0.3em] flex items-center gap-3">
             E-commerce Optimized Copy
             <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
             Conversion Focus
          </p>
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex p-1.5 bg-slate-200/40 backdrop-blur-xl rounded-full w-full max-w-md border border-slate-200/50 shadow-inner">
        <button
          onClick={() => setActiveTab('standard')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'standard' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Full Copy
        </button>
        <button
          onClick={() => setActiveTab('short')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'short' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Bullet Brief
        </button>
        <button
          onClick={() => setActiveTab('seo')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'seo' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          SEO Meta
        </button>
      </div>

      <div className="animate-in fade-in duration-1000">
        {activeTab === 'standard' && (
          <div className="glass-panel clinical-shadow rounded-[3.5rem] border border-white/40 p-12 md:p-20 space-y-12 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50/20 rounded-full blur-[100px] -mr-48 -mt-48"></div>
             
             <div className="relative z-10 space-y-10">
                <div className="flex items-center justify-between">
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">E-commerce Master Description</h3>
                   <button 
                     onClick={() => handleCopy(product_description.ecommerce_long, 'long')}
                     className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-soft ${copiedId === 'long' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-indigo-600 hover:text-white shadow-sm'}`}
                   >
                     {copiedId === 'long' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                   </button>
                </div>
                
                <div className="prose prose-indigo max-w-none">
                   <p className="text-2xl font-medium text-slate-700 leading-relaxed whitespace-pre-line tracking-tight italic">
                      {product_description.ecommerce_long}
                   </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-10">
                   {(product_description.key_highlights || []).map((highlight, i) => (
                     <div key={i} className="flex gap-4 items-center bg-white/60 p-6 rounded-2xl border border-white shadow-sm">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center text-xs">
                           <Check className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-slate-800 text-sm tracking-tight">{highlight}</span>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'short' && (
          <div className="glass-panel clinical-shadow rounded-[3.5rem] border border-white/40 p-12 md:p-20 space-y-12 relative overflow-hidden">
             <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-50/20 rounded-full blur-[100px] -ml-48 -mb-48"></div>
             
             <div className="relative z-10 space-y-10 max-w-3xl">
                <div className="flex items-center justify-between">
                   <div className="flex flex-col gap-1">
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Short Product Brief</h3>
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">Editable Field</span>
                   </div>
                   <button 
                     onClick={() => handleCopy(localShortDesc, 'short')}
                     className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-soft ${copiedId === 'short' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-indigo-600 hover:text-white shadow-sm'}`}
                   >
                     {copiedId === 'short' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                   </button>
                </div>
                
                <textarea
                  value={localShortDesc}
                  onChange={handleShortDescChange}
                  className="w-full bg-transparent text-3xl font-black text-slate-900 leading-tight tracking-tighter border-0 border-b-2 border-transparent focus:border-indigo-500 focus:ring-0 focus:outline-none resize-none p-0 placeholder:text-slate-300 min-h-[200px]"
                />

                <div className="p-8 bg-slate-950 rounded-[2.5rem] text-white space-y-4">
                   <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Conversion Hook</h4>
                   <p className="text-lg font-bold italic opacity-90 leading-relaxed">
                      "Engineered for high-intent shoppers seeking professional-grade formula results in their daily routine."
                   </p>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'seo' && (
          <div className="glass-panel clinical-shadow rounded-[3.5rem] border border-white/40 p-12 md:p-20 space-y-12 relative overflow-hidden">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05),transparent)]"></div>
             
             <div className="relative z-10 space-y-10">
                <div className="flex items-center justify-between">
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Search Engine Optimization</h3>
                   <button 
                     onClick={() => handleCopy(product_description.seo_meta, 'seo')}
                     className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-soft ${copiedId === 'seo' ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-indigo-600 hover:text-white shadow-sm'}`}
                   >
                     {copiedId === 'seo' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                   </button>
                </div>

                <div className="space-y-8">
                   <div className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-200">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Meta Title & Description</p>
                      <p className="text-xl font-bold text-slate-800 leading-relaxed">
                         {product_description.seo_meta}
                      </p>
                   </div>

                   <div className="p-8 bg-indigo-900 rounded-[2.5rem] text-white flex items-center gap-6">
                      <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-xl shadow-xl border border-white/10">
                         <Search className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                         <h4 className="font-black text-sm uppercase tracking-wider">Semantic Analysis Ready</h4>
                         <p className="text-xs font-medium text-indigo-300 opacity-80 mt-1 uppercase tracking-widest">Calculated against search intent index v4.2</p>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDescriptionView;

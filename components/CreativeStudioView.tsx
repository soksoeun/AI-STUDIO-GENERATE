
import React, { useState } from 'react';
import { MasterData, AppMode, Language } from '../types';
import { generateReport } from '../utils/formatters';
import { t } from '../translations';
import { Wand2, Check, Copy, Download, Terminal, Ban, Maximize, Palette, Info } from 'lucide-react';

interface CreativeStudioViewProps {
  data: MasterData;
  language: Language;
  modelImageUrl?: string | null;
}

const CreativeStudioView: React.FC<CreativeStudioViewProps> = ({ data, language, modelImageUrl }) => {
  const { product_identity, social_assets, selling_tactics } = data;
  const [activeConcept, setActiveConcept] = useState(0);
  const [copied, setCopied] = useState(false);

  // Derive concepts from social_assets and selling_tactics
  const hooks = selling_tactics.hook_captions || [];
  const creativeConcepts = hooks.map((hook, i) => ({
    theme: `Concept ${i + 1}`,
    headline: hook,
    visual_description: `A visually striking scene highlighting ${product_identity?.positioning || 'product aesthetics'}. Featuring ${product_identity?.hero_claims?.[0] || 'the product benefits'} with a clinical yet aesthetic tone.`,
    prompt: `High-end commercial photography of ${product_identity?.name || 'skincare product'}, ${product_identity?.category || 'beauty'} packaging, ${(selling_tactics.strategic_keywords || []).slice(0, 3).join(', ')}, professional lighting, 8k resolution, minimalist background.`,
    negative_prompt: "blurry, low quality, distorted text, messy, crowded, dark, grainy"
  }));

  if (creativeConcepts.length === 0) {
    return (
       <div className="text-center p-12 bg-white rounded-3xl border border-slate-200">
         <Wand2 className="w-10 h-10 text-indigo-300 mb-4 animate-pulse mx-auto" />
         <p className="text-slate-500 font-medium">{t('processing', language)}</p>
       </div>
    );
  }

  const current = creativeConcepts[activeConcept];
  const fullReport = generateReport(data, AppMode.MARKETING_COPY, language);

  const handleCopy = () => {
    navigator.clipboard.writeText(fullReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const element = document.createElement("a");
    const file = new Blob([fullReport], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${(product_identity?.name || 'product').replace(/\s+/g, '_')}_creative_studio_${language}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">{t('creative_studio', language)}</h2>
          <p className="text-slate-500 font-medium">{t('creative_studio_subtitle', language)}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-200/50 backdrop-blur-sm p-1.5 rounded-2xl gap-1">
            {creativeConcepts.map((c, i) => (
              <button
                key={i}
                onClick={() => setActiveConcept(i)}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
                  activeConcept === i 
                    ? 'bg-white text-indigo-700 shadow-md ring-1 ring-slate-200' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {c.theme}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleCopy}
              className={`p-3 rounded-2xl border transition-all ${
                copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:shadow-md'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
            <button 
              onClick={handleExport}
              className="p-3 bg-indigo-600 text-white rounded-2xl border border-indigo-600 transition-all hover:bg-indigo-700 hover:shadow-lg shadow-indigo-100"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="aspect-[9/16] bg-slate-900 rounded-[2.5rem] overflow-hidden relative group border-8 border-slate-950 shadow-[0_35px_60px_-15px_rgba(0,0,0,0.3)]">
             <div className="absolute inset-0 bg-indigo-900/10 mix-blend-overlay z-10"></div>
             <img 
               src={`https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=1080&auto=format&fit=crop&seed=${current.theme}`} 
               alt="Concept Visual" 
               className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-[2000ms]"
             />
             <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 flex flex-col justify-end p-12 text-white z-20">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-0.5 w-8 bg-indigo-500 rounded-full"></div>
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">{t('concept_narrative', language)}</span>
                </div>
                <h3 className="text-4xl font-black leading-tight mb-6 drop-shadow-lg">{current.headline}</h3>
                <p className="text-sm text-slate-300 font-medium leading-relaxed opacity-80 mb-8 italic">
                  "{current.visual_description}"
                </p>
                <div className="flex items-center justify-between pt-6 border-t border-white/10">
                   <div className="flex -space-x-2">
                     <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-indigo-500 flex items-center justify-center text-[10px] font-bold">GG</div>
                     <div className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-700 flex items-center justify-center text-[10px] font-bold">AI</div>
                   </div>
                   <span className="text-[10px] font-bold opacity-50 uppercase tracking-widest">GlowGen Studio v2.5</span>
                </div>
             </div>
             <div className="absolute top-4 left-1/2 -translate-x-1/2 w-20 h-5 bg-slate-950 rounded-full z-30"></div>
          </div>

          {modelImageUrl && (
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
               <div className="w-16 h-16 rounded-2xl overflow-hidden border border-slate-100 flex-shrink-0">
                 <img src={modelImageUrl} className="w-full h-full object-cover" alt="Model Ref" />
               </div>
               <div>
                 <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{t('model_ref_active', language)}</h4>
                 <p className="text-xs text-slate-500 font-medium leading-tight mt-1">
                   {t('model_ref_note', language)}
                 </p>
               </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-10">
            <div className="flex items-center gap-4 border-b border-slate-50 pb-8">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-xl shadow-inner">
                <Wand2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-800">Prompt Engineering</h4>
                <p className="text-xs text-slate-400 font-medium">Optimized for high-fidelity image synthesis models.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h5 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Terminal className="w-3 h-3 text-indigo-500" /> {t('primary_gen_prompt', language)}
                </h5>
                <button 
                  onClick={() => navigator.clipboard.writeText(current.prompt)}
                  className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors uppercase flex items-center gap-1.5"
                >
                  <Copy className="w-3 h-3" /> {t('copy_prompt', language)}
                </button>
              </div>
              <div className="p-8 bg-slate-950 rounded-3xl text-slate-300 text-sm leading-relaxed border border-slate-800 font-mono shadow-inner group relative">
                {current.prompt}
              </div>
            </div>

            <div className="space-y-4">
              <h5 className="text-[11px] font-black text-rose-400 uppercase tracking-widest flex items-center gap-2">
                <Ban className="w-3 h-3" /> {t('exclusion_filters', language)}
              </h5>
              <div className="p-6 bg-rose-50/50 rounded-2xl text-rose-700 text-xs font-bold leading-relaxed border border-rose-100 italic">
                {current.negative_prompt}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 pt-6">
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-colors">
                <span className="text-[9px] font-black text-slate-400 uppercase block mb-2 tracking-[0.15em]">{t('rendering_specs', language)}</span>
                <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Maximize className="w-4 h-4 text-indigo-400" /> 1080 x 1920 (9:16)
                </span>
              </div>
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-indigo-200 transition-colors">
                <span className="text-[9px] font-black text-slate-400 uppercase block mb-2 tracking-[0.15em]">{t('atmospheric_key', language)}</span>
                <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <Palette className="w-4 h-4 text-indigo-400" /> {current.theme}
                </span>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl flex gap-5 items-start">
              <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 flex-shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h6 className="text-sm font-bold text-amber-900">{t('compliance_integrity', language)}</h6>
                <p className="text-xs text-amber-700 leading-relaxed">
                  {t('compliance_note', language)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreativeStudioView;

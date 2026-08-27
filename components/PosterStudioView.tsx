import React, { useState, useRef, useEffect } from 'react';
import { Language, PosterAnalysisResult } from '../types';
import { generatePosterConcepts, generatePosterVariations, synthesizePoster, getAI, getIsDemoMode } from '../geminiService';
import { Palette, UploadCloud, Loader2, Wand2, PieChart, ChevronDown, Check, Copy, Ban, Sparkles, Image as ImageIcon, Camera, Bath, Leaf, Sun, Gem, Minus, ShieldAlert, Download } from 'lucide-react';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}

interface PosterStudioViewProps {
  language: Language;
}

const environmentDescriptions: Record<string, string> = {
  Studio: 'high-end professional studio backdrop with soft commercial studio lighting',
  Bathroom: 'luxurious light-filled spa bathroom vanity background with water ripples and marble tiles',
  Nature: 'lush organic botanical environment filled with real plants, soft moss, and natural shadow play',
  Outdoor: 'sun-drenched outdoor terrain with soft golden hour natural sunlight and subtle sky backdrop',
  Luxury: 'opulent premium display with natural warm stone, brass gold accents, and geometric columns',
  Minimal: 'minimalist clean monochrome aesthetic flat lay base with delicate soft shadow diffusion'
};

const modelDescriptions: Record<string, string> = {
  Asian: 'stunning elegant East Asian model with healthy glowing skin',
  Korean: 'radiant, pristine Korean model with hyper-realistic glass skin portrait style',
  Japanese: 'graceful, cinematic Japanese fashion model with natural soft beauty features',
  'SE Asian': 'beautiful, warm-toned Southeast Asian model with luminous polished complexion',
  Chinese: 'glamorous high-fashion Chinese beauty campaign model',
  Mixed: 'striking elegant multi-ethnic modern commercial beauty model'
};

const getDynamicPrompt = (
  basePrompt: string, 
  env: string, 
  incModel: boolean, 
  eth: string
): string => {
  let prompt = basePrompt;

  const envDesc = environmentDescriptions[env] || `${env} setting`;
  const modelDesc = incModel ? (modelDescriptions[eth] || `${eth} model`) : null;

  const envWords = ['Studio', 'Bathroom', 'Bath', 'Nature', 'Outdoor', 'Sun', 'Luxury', 'Lux', 'Minimal', 'Min', 'clinical', 'lifestyle', 'natural', 'indoor', 'spa'];
  const envRegexStr = `\\b(${envWords.join('|')})\\s+(setting|environment|scene|space|landscape|studio|backdrop|background|vanity|setup)\\b`;
  const envRegex = new RegExp(envRegexStr, 'gi');

  if (envRegex.test(prompt)) {
    prompt = prompt.replace(envRegex, envDesc);
  } else {
    const isolatedEnvRegex = new RegExp(`\\b(${envWords.join('|')})\\b`, 'i');
    if (isolatedEnvRegex.test(prompt)) {
      prompt = prompt.replace(isolatedEnvRegex, envDesc);
    } else {
      prompt = `${prompt.trim().replace(/\.$/, '')} set in a ${envDesc}.`;
    }
  }

  const ethnicitiesList = ['Asian', 'Korean', 'Japanese', 'SE Asian', 'Southeast Asian', 'Chinese', 'Mixed', 'caucasian', 'latina', 'african', 'east asian'];
  const modelRegexStr = `\\b(${ethnicitiesList.join('|')})?\\s*model\\b`;
  const modelRegex = new RegExp(modelRegexStr, 'gi');

  if (incModel && modelDesc) {
    if (modelRegex.test(prompt)) {
      prompt = prompt.replace(modelRegex, modelDesc);
    } else {
      if (/\bmodel\b/i.test(prompt)) {
        prompt = prompt.replace(/\bmodel\b/gi, modelDesc);
      } else {
        prompt = `${prompt.trim().replace(/\.$/, '')} featuring a ${modelDesc} seamlessly integrated into the composition.`;
      }
    }
    prompt = prompt.replace(/product-focused scene/gi, '');
  } else {
    if (modelRegex.test(prompt)) {
      prompt = prompt.replace(modelRegex, 'product-focused scene with central hero placement');
    } else if (/\bmodel\b/i.test(prompt)) {
      prompt = prompt.replace(/\bmodel\b/gi, 'product-focused scene with central hero placement');
    }
  }

  return prompt
    .replace(/\s+/g, ' ')
    .replace(/\.+/g, '.')
    .replace(/,\s*\./g, '.')
    .trim();
};

const PosterStudioView: React.FC<PosterStudioViewProps> = ({ language }) => {
  const [productPreview, setProductPreview] = useState<string | null>(null);
  const [productPayload, setProductPayload] = useState<{ data: string, mimeType: string } | null>(null);
  const [userContext, setUserContext] = useState("");
  
  // Settings State
  const [aspectRatio, setAspectRatio] = useState<"1:1" | "9:16" | "16:9" | "4:3" | "3:4">("9:16");
  const [editablePrompts, setEditablePrompts] = useState<Record<string, string>>({}); 
  const [editableNegativePrompts, setEditableNegativePrompts] = useState<Record<string, string>>({});
  const [conceptAspectRatios, setConceptAspectRatios] = useState<Record<string, "1:1" | "9:16" | "16:9" | "4:3" | "3:4">>({}); 
  
  const [includeModel, setIncludeModel] = useState(false);
  const [modelEthnicity, setModelEthnicity] = useState('Asian');
  const [environment, setEnvironment] = useState('Studio');
  const [autoSyncPrompt, setAutoSyncPrompt] = useState(true);

  const [analysis, setAnalysis] = useState<PosterAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorData, setErrorData] = useState<{title: string, message: string} | null>(null);
  
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedStates, setCopiedStates] = useState<Record<string, string>>({}); // 'id-type': 'copied'
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const [isGeneratingImage, setIsGeneratingImage] = useState<Record<string, boolean>>({});

  const productInputRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Automatically update the editable text prompts when user updates the configuration settings
  useEffect(() => {
    if (analysis?.prompt_packages) {
      setEditablePrompts(prev => {
        const next = { ...prev };
        analysis.prompt_packages.forEach(pkg => {
          if (autoSyncPrompt) {
            const basePrompt = pkg.image_prompt;
            next[pkg.id] = getDynamicPrompt(basePrompt, environment, includeModel, modelEthnicity);
          } else if (next[pkg.id] === undefined) {
            next[pkg.id] = pkg.image_prompt;
          }
        });
        return next;
      });

      setEditableNegativePrompts(prev => {
        const next = { ...prev };
        analysis.prompt_packages.forEach(pkg => {
          if (next[pkg.id] === undefined) {
            next[pkg.id] = pkg.negative_prompt;
          }
        });
        return next;
      });

      setConceptAspectRatios(prev => {
        const next = { ...prev };
        analysis.prompt_packages.forEach(pkg => {
          if (next[pkg.id] === undefined) {
            next[pkg.id] = aspectRatio;
          }
        });
        return next;
      });
    }
  }, [environment, includeModel, modelEthnicity, analysis, autoSyncPrompt, aspectRatio]);

  useEffect(() => {
    if (analysis?.prompt_packages?.[0]) {
      setExpandedId(analysis.prompt_packages[0].id);
    }
  }, [analysis]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const fullBase64 = event.target?.result as string;
        const base64String = fullBase64.split(',')[1];
        setProductPreview(fullBase64);
        setProductPayload({ data: base64String, mimeType: file.type });
        setAnalysis(null);
        setErrorData(null);
        setExpandedId(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const startProgress = () => {
    setProgress(0);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 2, 92));
    }, 200);
  };

  const finishProgress = () => {
    if (progressRef.current) clearInterval(progressRef.current);
    setProgress(100);
  };

  const handleGenerate = async () => {
    if (!productPayload) return;
    setIsLoading(true);
    startProgress();
    setErrorData(null);
    setAnalysis(null);
    
    try {
      const result = await generatePosterConcepts(
        productPayload, 
        userContext,
        {
          includeModel,
          ethnicity: modelEthnicity,
          environment: environment
        }
      );
      if (!result || !result.analysis_summary) {
         throw new Error("Received incomplete data from AI.");
      }
      setAnalysis(result);
    } catch (e: any) {
      console.error(e);
      setErrorData({
        title: "Generation Failed",
        message: e.message || "Failed to generate concepts."
      });
    } finally {
      finishProgress();
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const handleGenerateVisualGallery = async () => {
    if (!productPayload) return;
    setIsLoading(true);
    startProgress();
    setErrorData(null);
    setAnalysis(null);
    setGeneratedImages({});
    
    try {
      const result = await generatePosterConcepts(
        productPayload, 
        userContext,
        {
          includeModel,
          ethnicity: modelEthnicity,
          environment: environment
        }
      );
      if (!result || !result.analysis_summary) {
         throw new Error("Received incomplete data from AI.");
      }
      setAnalysis(result);
      
      // Auto-trigger image generation for all concepts
      if (result.prompt_packages) {
        result.prompt_packages.forEach(pkg => {
          handleGenerateImage(pkg);
        });
      }
      
    } catch (e: any) {
      console.error(e);
      setErrorData({
        title: "Generation Failed",
        message: e.message || "Failed to generate visual gallery."
      });
    } finally {
      finishProgress();
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const handleGenerateVariations = async (pkg: any) => {
    if (!productPayload) return;
    setIsLoading(true);
    startProgress();
    setErrorData(null);
    
    try {
      const result = await generatePosterVariations(
        productPayload, 
        pkg,
        {
          includeModel,
          ethnicity: modelEthnicity,
          environment: environment
        }
      );
      if (!result || !result.analysis_summary) {
         throw new Error("Received incomplete data from AI.");
      }
      setAnalysis(result);
      if (result.prompt_packages?.[0]) {
        setExpandedId(result.prompt_packages[0].id);
      }
    } catch (e: any) {
      console.error(e);
      setErrorData({
        title: "Generation Failed",
        message: e.message || "Failed to generate variations."
      });
    } finally {
      finishProgress();
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const handleGenerateImage = async (pkg: any) => {
    if (!productPayload) return;
    
    setIsGeneratingImage(prev => ({ ...prev, [pkg.id]: true }));
    try {
      const promptToUse = editablePrompts[pkg.id] ?? pkg.image_prompt;
      const negativePromptToUse = editableNegativePrompts[pkg.id] ?? pkg.negative_prompt;
      const ratioToUse = conceptAspectRatios[pkg.id] ?? aspectRatio;

      const imageUrl = await synthesizePoster(promptToUse, productPayload, {
        usePro: true,
        aspectRatio: ratioToUse,
        negativePrompt: negativePromptToUse
      });
      setGeneratedImages(prev => ({ ...prev, [pkg.id]: imageUrl }));
    } catch (e: any) {
      console.error(e);
      // Could set error state here if needed
    } finally {
      setIsGeneratingImage(prev => ({ ...prev, [pkg.id]: false }));
    }
  };

  const handleCopy = (text: string, type: 'positive' | 'negative', id: string) => {
    navigator.clipboard.writeText(text);
    const key = `${id}-${type}`;
    setCopiedStates(prev => ({ ...prev, [key]: 'copied' }));
    setTimeout(() => setCopiedStates(prev => ({ ...prev, [key]: '' })), 2000);
  };

  const ratios = [
    { label: "1:1", value: "1:1", class: "aspect-square" },
    { label: "9:16", value: "9:16", class: "aspect-[9/16]" },
    { label: "16:9", value: "16:9", class: "aspect-[16/9]" },
    { label: "3:4", value: "3:4", class: "aspect-[3/4]" },
    { label: "4:3", value: "4:3", class: "aspect-[4/3]" }
  ];

  const environments = [
    { id: 'Studio', label: 'Studio', icon: Camera },
    { id: 'Bathroom', label: 'Bath', icon: Bath },
    { id: 'Nature', label: 'Nature', icon: Leaf },
    { id: 'Outdoor', label: 'Sun', icon: Sun },
    { id: 'Luxury', label: 'Lux', icon: Gem },
    { id: 'Minimal', label: 'Min', icon: Minus }
  ];

  const ethnicities = ['Asian', 'Korean', 'Japanese', 'SE Asian', 'Chinese', 'Mixed'];

  return (
    <div className="space-y-8 pb-24 max-w-[1600px] mx-auto animate-in fade-in duration-700">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-8 border-b border-slate-200/60 dark:border-slate-800">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100/50 dark:border-indigo-800/50 rounded-full">
             <Palette className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
             <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">Visual Core</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
            AI Generate Prompt
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Generate commercial-grade product photography concepts and prompts.</p>
        </div>
      </div>

      {getIsDemoMode() && (
        <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800/40 rounded-[2rem] p-6 flex gap-5 items-center animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm">
                <ShieldAlert className="w-6 h-6 text-indigo-500" />
            </div>
            <div className="space-y-1">
                <h4 className="text-base font-black text-indigo-900 dark:text-indigo-100 uppercase tracking-tight">Active: Demo Simulation Mode</h4>
                <p className="text-xs text-indigo-700/80 dark:text-indigo-300/80 leading-relaxed font-medium">
                    Photography and prompt synthesis are currently simulated. Concepts are mapped to optimized visual archetypes, and image previews use high-quality placeholders to demonstrate the creative orchestration of the engine.
                </p>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Controls */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-8">
              
              {/* Product Upload */}
              <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Reference Product</label>
                    {productPreview && (
                        <button onClick={() => productInputRef.current?.click()} className="text-[10px] font-bold text-indigo-500 hover:text-indigo-600">Change</button>
                    )}
                 </div>
                 <div 
                    onClick={() => !productPreview && productInputRef.current?.click()}
                    className={`aspect-square rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center transition-all relative overflow-hidden group ${
                        productPreview 
                        ? 'border-indigo-500/50 bg-slate-50 dark:bg-slate-800' 
                        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer'
                    }`}
                 >
                    {productPreview ? (
                        <img src={productPreview} alt="Reference" className="w-full h-full object-contain p-8" />
                    ) : (
                        <div className="text-center space-y-3 p-6">
                            <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                                <UploadCloud className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Upload Product Image</span>
                        </div>
                    )}
                    <input ref={productInputRef} type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                 </div>
              </div>

              {/* Context Input */}
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Campaign Context (Optional)</label>
                 <textarea 
                    value={userContext} 
                    onChange={(e) => setUserContext(e.target.value)}
                    placeholder="e.g. Summer sale, minimalist luxury, targeting gen-z..."
                    className="w-full h-24 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:border-indigo-500 resize-none"
                 />
              </div>

              {/* Aspect Ratio Selector */}
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Canvas Format</label>
                 <div className="grid grid-cols-5 gap-3">
                    {ratios.map((r) => (
                        <button
                            key={r.value}
                            onClick={() => setAspectRatio(r.value as any)}
                            className={`flex flex-col items-center gap-2 group ${aspectRatio === r.value ? 'opacity-100' : 'opacity-50 hover:opacity-80'}`}
                        >
                            <div className={`w-full rounded-md border-2 transition-all ${r.class} ${aspectRatio === r.value ? 'bg-indigo-600 border-indigo-600' : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600'}`}></div>
                            <span className={`text-[8px] font-bold ${aspectRatio === r.value ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>{r.label}</span>
                        </button>
                    ))}
                 </div>
              </div>

              {/* Environment Grid */}
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Environment</label>
                 <div className="grid grid-cols-3 gap-2">
                    {environments.map((env) => (
                        <button
                            key={env.id}
                            onClick={() => setEnvironment(env.id)}
                            className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                                environment === env.id 
                                ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 shadow-sm' 
                                : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-400 hover:border-slate-300'
                            }`}
                        >
                            <env.icon className="w-4 h-4" />
                            <span className="text-[9px] font-bold uppercase">{env.label}</span>
                        </button>
                    ))}
                 </div>
              </div>

              {/* Model Toggle */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                 <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Include Model</label>
                    <button 
                        onClick={() => setIncludeModel(!includeModel)}
                        className={`w-10 h-6 rounded-full relative transition-colors ${includeModel ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                    >
                        <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${includeModel ? 'translate-x-4' : 'translate-x-0'}`}></div>
                    </button>
                 </div>
                 {includeModel && (
                    <div className="flex flex-wrap gap-2 animate-in slide-in-from-top-1">
                        {ethnicities.map(eth => (
                            <button
                                key={eth}
                                onClick={() => setModelEthnicity(eth)}
                                className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase border transition-all ${
                                    modelEthnicity === eth 
                                    ? 'bg-indigo-600 text-white border-indigo-600' 
                                    : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                                }`}
                            >
                                {eth}
                            </button>
                        ))}
                    </div>
                 )}
              </div>

               <div className="flex flex-col gap-3">
                <button 
                  onClick={handleGenerateVisualGallery}
                  disabled={isLoading || !productPayload}
                  className="w-full py-5 bg-indigo-600 dark:bg-indigo-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3 relative overflow-hidden"
                >
                   {isLoading ? (
                     <>
                       <Loader2 className="w-4 h-4 animate-spin" />
                       <span>Processing Gallery... {Math.round(progress)}%</span>
                     </>
                   ) : (
                     <>
                       <Sparkles className="w-4 h-4" />
                       <span>Generate Poster Gallery</span>
                     </>
                   )}
                   {isLoading && <div className="absolute bottom-0 left-0 h-1 bg-white/30 transition-all duration-300" style={{ width: `${progress}%` }}></div>}
                </button>

                <button 
                  onClick={handleGenerate}
                  disabled={isLoading || !productPayload}
                  className="w-full py-4 bg-slate-900 dark:bg-slate-800 text-white dark:text-slate-100 rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-30 flex items-center justify-center gap-2"
                >
                   <Wand2 className="w-3.5 h-3.5" />
                   <span>Analyze Prompts Only</span>
                </button>
              </div>
              
              {errorData && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-xl border border-rose-100 dark:border-rose-800 text-center">
                      {errorData.message}
                  </div>
              )}
           </div>
        </div>

        {/* Right: Results */}
        <div className="lg:col-span-8 space-y-6">
           {analysis ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                 {/* Summary Card */}
                 <div className="bg-gradient-to-r from-slate-900 to-slate-800 dark:from-indigo-900 dark:to-slate-900 rounded-[2.5rem] p-8 text-white shadow-xl flex flex-col md:flex-row gap-8 items-start">
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-white/10 rounded-lg"><PieChart className="w-4 h-4 text-emerald-400" /></div>
                            <h3 className="font-black uppercase tracking-widest text-xs">Aesthetic Analysis</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase">Theme</span>
                                <p className="text-sm font-bold">{analysis.analysis_summary.color_theme}</p>
                            </div>
                            <div>
                                <span className="text-[9px] font-bold text-slate-400 uppercase">Style</span>
                                <p className="text-sm font-bold">{analysis.analysis_summary.category}</p>
                            </div>
                        </div>
                    </div>
                 </div>

                 {/* Concepts */}
                 <div className="grid grid-cols-1 gap-6">
                    {analysis.prompt_packages?.map((pkg, idx) => {
                        const isExpanded = expandedId === pkg.id;
                        return (
                            <div key={idx} className={`bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden transition-all ${isExpanded ? 'shadow-xl ring-1 ring-indigo-500/20' : 'shadow-sm hover:shadow-md'}`}>
                                <div onClick={() => setExpandedId(isExpanded ? null : pkg.id)} className="p-6 cursor-pointer flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${isExpanded ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>{idx + 1}</div>
                                        <div>
                                            <h4 className="font-extrabold text-slate-800 dark:text-white text-lg">{pkg.creative_direction}</h4>
                                            {!isExpanded && <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate max-w-md">{pkg.image_prompt}</p>}
                                        </div>
                                    </div>
                                    <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''} text-slate-400`} />
                                </div>

                                {isExpanded && (
                                    <div className="p-6 pt-0 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col gap-6 animate-in slide-in-from-top-4">
                                        
                                        {/* Positive Prompt */}
                                        <div className="space-y-3 pt-6">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-indigo-500 flex items-center gap-2">
                                                    <Wand2 className="w-3 h-3" /> Positive Prompt
                                                </label>
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    {/* Auto Sync Toggle */}
                                                    <button 
                                                        onClick={() => setAutoSyncPrompt(!autoSyncPrompt)}
                                                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl font-bold text-[9px] uppercase tracking-wider transition-all border ${
                                                            autoSyncPrompt 
                                                            ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-950/40 dark:border-indigo-900/40 dark:text-indigo-400 font-extrabold shadow-sm' 
                                                            : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 dark:bg-slate-800 dark:border-slate-700'
                                                        }`}
                                                        title="Auto-incorporate chosen environment & model into prompts"
                                                    >
                                                        <Sparkles className={`w-3 h-3 ${autoSyncPrompt ? 'animate-pulse text-indigo-500' : ''}`} />
                                                        Dynamic Sync: {autoSyncPrompt ? 'ACTIVE' : 'PAUSED'}
                                                    </button>

                                                    <button 
                                                        onClick={() => handleCopy(editablePrompts[pkg.id] ?? pkg.image_prompt, 'positive', pkg.id)}
                                                        className={`text-[10px] font-bold uppercase flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
                                                            copiedStates[`${pkg.id}-positive`] 
                                                            ? 'bg-emerald-50 text-emerald-600' 
                                                            : 'text-slate-400 hover:text-indigo-600 hover:bg-white'
                                                        }`}
                                                    >
                                                        {copiedStates[`${pkg.id}-positive`] ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
                                                    </button>
                                                </div>
                                            </div>
                                            <textarea 
                                                className="w-full h-40 p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors resize-none font-medium leading-relaxed"
                                                value={editablePrompts[pkg.id] ?? pkg.image_prompt}
                                                onChange={(e) => {
                                                    if (autoSyncPrompt) setAutoSyncPrompt(false);
                                                    setEditablePrompts(prev => ({ ...prev, [pkg.id]: e.target.value }));
                                                }}
                                            />
                                            {/* Live Prompt Status Banner */}
                                            {autoSyncPrompt && (
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2 bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/30 dark:border-indigo-900/10 rounded-xl text-[10px] font-medium text-indigo-700/80 dark:text-indigo-400/80 animate-in fade-in duration-300">
                                                    <span className="flex items-center gap-1">
                                                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                                                        <b>Dynamic Settings Synced:</b> Environment ({environment})
                                                    </span>
                                                    <span>•</span>
                                                    <span>
                                                        Model: <b>{includeModel ? `${modelEthnicity} ethnicity` : 'Product-Focus Only'}</b>
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Negative Prompt */}
                                        <div className="space-y-3">
                                            <div className="flex justify-between items-center px-1">
                                                <label className="text-[10px] font-black uppercase tracking-widest text-rose-500 flex items-center gap-2">
                                                    <Ban className="w-3 h-3" /> Negative Prompt
                                                </label>
                                                <button 
                                                    onClick={() => handleCopy(editableNegativePrompts[pkg.id] ?? pkg.negative_prompt, 'negative', pkg.id)}
                                                    className={`text-[10px] font-bold uppercase flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
                                                        copiedStates[`${pkg.id}-negative`] 
                                                        ? 'bg-emerald-50 text-emerald-600' 
                                                        : 'text-slate-400 hover:text-rose-600 hover:bg-white'
                                                    }`}
                                                >
                                                    {copiedStates[`${pkg.id}-negative`] ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
                                                </button>
                                            </div>
                                            <textarea 
                                                className="w-full h-24 p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-300 focus:outline-none focus:border-rose-500 transition-colors resize-none font-medium leading-relaxed font-mono"
                                                value={editableNegativePrompts[pkg.id] ?? pkg.negative_prompt}
                                                onChange={(e) => {
                                                    setEditableNegativePrompts(prev => ({ ...prev, [pkg.id]: e.target.value }));
                                                }}
                                                placeholder="Add negative prompt keywords (e.g. text, watermark, blurry)"
                                            />
                                        </div>

                                        {/* Custom Aspect Ratio */}
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 block px-1">Concept Aspect Ratio (Override)</label>
                                            <div className="grid grid-cols-5 gap-3 max-w-sm">
                                                {ratios.map((r) => {
                                                    const currentRatio = conceptAspectRatios[pkg.id] ?? aspectRatio;
                                                    const isSelected = currentRatio === r.value;
                                                    return (
                                                        <button
                                                            key={r.value}
                                                            onClick={() => setConceptAspectRatios(prev => ({ ...prev, [pkg.id]: r.value as any }))}
                                                            className={`flex flex-col items-center gap-1.5 group ${isSelected ? 'opacity-100' : 'opacity-40 hover:opacity-80'}`}
                                                        >
                                                            <div className={`w-full rounded-md border-2 transition-all ${r.class} ${isSelected ? 'bg-indigo-600 border-indigo-600' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'}`}></div>
                                                            <span className={`text-[8px] font-bold ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>{r.label}</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Props & Details */}
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {pkg.props.map((prop, i) => (
                                                <span key={i} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider border border-slate-200 dark:border-slate-700">
                                                    {prop}
                                                </span>
                                            ))}
                                            <span className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider border border-indigo-100 dark:border-indigo-800">
                                                {pkg.lighting.mood} Light
                                            </span>
                                        </div>

                                        <div className="pt-4 border-t border-slate-200/50 dark:border-slate-700/50 flex justify-end gap-3">
                                            <button 
                                                onClick={() => handleGenerateVariations(pkg)}
                                                disabled={isLoading || isGeneratingImage[pkg.id]}
                                                className="px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors flex items-center gap-2 disabled:opacity-50"
                                            >
                                                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                                                Generate Variations
                                            </button>
                                            <button 
                                                onClick={() => handleGenerateImage(pkg)}
                                                disabled={isGeneratingImage[pkg.id]}
                                                className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                                            >
                                                {isGeneratingImage[pkg.id] ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImageIcon className="w-3.5 h-3.5" />}
                                                Generate Image
                                            </button>
                                        </div>

                                        {/* Generated Image Preview */}
                                        {(generatedImages[pkg.id] || isGeneratingImage[pkg.id]) && (
                                            <div className="mt-4 border-t border-slate-200/50 dark:border-slate-700/50 pt-6">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="flex items-center gap-2">
                                                        <ImageIcon className="w-4 h-4 text-indigo-500" />
                                                        <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Generated Visual</h5>
                                                    </div>
                                                    {generatedImages[pkg.id] && !isGeneratingImage[pkg.id] && (
                                                        <a 
                                                            href={generatedImages[pkg.id]} 
                                                            download={`${pkg.creative_direction.toLowerCase().replace(/\s+/g, '_')}_poster.jpg`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all border border-indigo-100/50 dark:border-indigo-800/30 hover:scale-[1.02]"
                                                        >
                                                            <Download className="w-3 h-3" /> Download Poster
                                                        </a>
                                                    )}
                                                </div>
                                                <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden flex items-center justify-center min-h-[300px] relative">
                                                    {isGeneratingImage[pkg.id] ? (
                                                        <div className="flex flex-col items-center gap-3 text-slate-400">
                                                            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                                                            <span className="text-xs font-bold uppercase tracking-widest">Synthesizing Image...</span>
                                                        </div>
                                                    ) : generatedImages[pkg.id] ? (
                                                        <img src={generatedImages[pkg.id]} alt="Generated Concept" className="w-full h-auto object-contain animate-in fade-in zoom-in-95 duration-500" />
                                                    ) : null}
                                                </div>
                                            </div>
                                        )}

                                    </div>
                                )}
                            </div>
                        );
                    })}
                 </div>
              </div>
           ) : (
              <div className="h-full min-h-[500px] rounded-[2.5rem] bg-gradient-to-b from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center p-8 relative overflow-hidden shadow-sm text-slate-400 dark:text-slate-400 gap-6 animate-in fade-in duration-500">
                 <Wand2 className="w-16 h-16 text-indigo-500 dark:text-indigo-400 opacity-80 animate-pulse" />
                 <p className="font-display font-black uppercase tracking-widest text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">Upload product image & context to compose studio campaign visuals</p>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default PosterStudioView;
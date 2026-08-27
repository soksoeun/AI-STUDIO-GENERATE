
import React, { useState, useRef } from 'react';
import { Language, SocialPostResult } from '../types';
import { t } from '../translations';
import { generateSocialPost, getIsDemoMode } from '../geminiService';
import { Share2, PenTool, File, X, Image as ImageIcon, Loader2, Wand2, AlertTriangle, MessageSquare, Camera, Users, Briefcase, Hash, Music, Check, Copy, ShieldAlert } from 'lucide-react';

interface SocialMediaViewProps {
  language: Language;
}

const SocialMediaView: React.FC<SocialMediaViewProps> = ({ language }) => {
  const [context, setContext] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [tone, setTone] = useState('Professional');
  
  const [result, setResult] = useState<SocialPostResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const [mediaFile, setMediaFile] = useState<{data: string, mimeType: string, previewUrl?: string, name: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startProgress = () => {
    setProgress(0);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 5, 95));
    }, 200);
  };

  const finishProgress = () => {
    if (progressRef.current) clearInterval(progressRef.current);
    setProgress(100);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const fullBase64 = event.target?.result as string;
        const base64String = fullBase64.split(',')[1];
        let previewUrl: string | undefined = undefined;
        if (file.type.startsWith('image/')) {
          previewUrl = fullBase64;
        }
        setMediaFile({
          data: base64String,
          mimeType: file.type,
          previewUrl,
          name: file.name
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMediaFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!context.trim() && !mediaFile) return;
    setIsLoading(true);
    setError(null);
    setResult(null);
    startProgress();

    try {
      const mediaData = mediaFile ? { data: mediaFile.data, mimeType: mediaFile.mimeType } : undefined;
      const post = await generateSocialPost(context, platform, tone, language, mediaData);
      setResult(post);
    } catch (e: any) {
      console.error(e);
      setError(e.message || "Failed to generate post");
    } finally {
      finishProgress();
      setTimeout(() => setIsLoading(false), 500);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const platforms = [
    { id: 'Instagram', icon: Camera, color: 'text-fuchsia-600', bg: 'bg-fuchsia-50' },
    { id: 'TikTok', icon: Music, color: 'text-black dark:text-white', bg: 'bg-slate-100 dark:bg-slate-800' },
    { id: 'Facebook', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'LinkedIn', icon: Briefcase, color: 'text-sky-700', bg: 'bg-sky-50' },
    { id: 'Twitter', icon: Hash, color: 'text-slate-900 dark:text-white', bg: 'bg-slate-100 dark:bg-slate-800' }
  ];

  const tones = ['Professional', 'Viral', 'Educational', 'Minimalist', 'Friendly'];

  return (
    <div className="space-y-12 pb-24 max-w-[1400px] mx-auto animate-in fade-in duration-700">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-6 border-b border-slate-200/60 dark:border-slate-800">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-fuchsia-50 to-pink-50 dark:from-fuchsia-900/20 dark:to-pink-900/20 border border-fuchsia-100 dark:border-fuchsia-800 rounded-full">
             <Share2 className="w-3 h-3 text-fuchsia-600 dark:text-fuchsia-400" />
             <span className="text-[10px] font-black text-fuchsia-600 dark:text-fuchsia-400 uppercase tracking-widest font-mono">Social Studio</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
            Content Generator
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Create platform-optimized posts with AI-driven engagement logic.</p>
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
                    This studio is currently operating without an active API key. Generation logic is bypassed, and inputs are mapped to high-conversion marketing archetypes to demonstrate the platform's optimization capabilities.
                </p>
            </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Input Panel */}
        <div className="lg:col-span-5 space-y-8">
           <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm space-y-8">
              
              {/* Context Input */}
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1 flex items-center gap-2">
                    <PenTool className="w-3 h-3 text-indigo-500" /> Source Content
                 </label>
                 <textarea 
                   value={context}
                   onChange={(e) => setContext(e.target.value)}
                   placeholder={t('post_context_placeholder', language)}
                   className="w-full p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 text-sm font-medium text-slate-800 dark:text-slate-200 h-40 resize-none shadow-inner transition-all placeholder:text-slate-400"
                 />
                 
                 <div 
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-4 flex items-center justify-center gap-3 transition-all cursor-pointer relative overflow-hidden ${
                        mediaFile 
                        ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/20 dark:bg-indigo-900/10' 
                        : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                 >
                    {mediaFile ? (
                       <div className="flex items-center gap-3 w-full">
                          {mediaFile.previewUrl ? (
                             <img src={mediaFile.previewUrl} className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700" alt="Thumb" />
                          ) : (
                             <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center text-indigo-500 dark:text-indigo-400"><File className="w-4 h-4" /></div>
                          )}
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate flex-1">{mediaFile.name}</span>
                          <button onClick={clearFile} className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-full"><X className="w-4 h-4" /></button>
                       </div>
                    ) : (
                       <div className="text-slate-400 text-xs font-bold flex items-center gap-2">
                          <ImageIcon className="w-4 h-4" /> Add Visual (Optional)
                       </div>
                    )}
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
                 </div>
              </div>

              {/* Visual Platform Selector */}
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Target Platform</label>
                 <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                    {platforms.map(p => {
                       const Icon = p.icon;
                       return (
                          <button
                             key={p.id}
                             onClick={() => setPlatform(p.id)}
                             className={`flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${
                                platform === p.id 
                                ? `${p.bg} ${p.color} ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900 shadow-md` 
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-400'
                             }`}
                             title={p.id}
                          >
                             <Icon className="w-6 h-6" />
                          </button>
                       );
                    })}
                 </div>
              </div>

              {/* Visual Tone Selector */}
              <div className="space-y-4">
                 <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 pl-1">Tone of Voice</label>
                 <div className="flex flex-wrap gap-2">
                    {tones.map(t_item => (
                       <button
                          key={t_item}
                          onClick={() => setTone(t_item)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                             tone === t_item 
                             ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-md' 
                             : 'bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                          }`}
                       >
                          {t_item}
                       </button>
                    ))}
                 </div>
              </div>

              <button 
                onClick={handleGenerate}
                disabled={isLoading || (!context.trim() && !mediaFile)}
                className="w-full py-5 bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:shadow-xl hover:shadow-fuchsia-200 dark:hover:shadow-fuchsia-900/20 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3 relative overflow-hidden active:scale-95"
              >
                 {isLoading ? (
                   <div className="flex items-center gap-3">
                     <Loader2 className="w-4 h-4 animate-spin" />
                     <span>Crafting Post... {Math.round(progress)}%</span>
                   </div>
                 ) : (
                   <div className="flex items-center gap-3">
                     <Wand2 className="w-4 h-4" />
                     <span>Generate</span>
                   </div>
                 )}
                 {isLoading && (
                   <div className="absolute bottom-0 left-0 h-1 bg-white/30 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                 )}
              </button>

              {error && (
                <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-2xl text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                   <AlertTriangle className="w-4 h-4" /> {error}
                </div>
              )}
           </div>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-7 space-y-8">
           {!result && !isLoading && (
              <div className="h-full min-h-[500px] border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] flex flex-col items-center justify-center text-slate-300 dark:text-slate-600 gap-4">
                 <Share2 className="w-16 h-16 opacity-50" />
                 <p className="font-bold uppercase tracking-widest text-sm">Ready to generate</p>
              </div>
           )}

           {isLoading && (
              <div className="h-full min-h-[500px] bg-white dark:bg-slate-900 rounded-[3rem] shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center p-12 text-center gap-8">
                 <div className="relative">
                    <div className="w-20 h-20 border-4 border-fuchsia-100 dark:border-fuchsia-900 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-fuchsia-500 border-t-transparent rounded-full animate-spin"></div>
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">Analyzing Trends</h3>
                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Optimizing for {platform} algorithm...</p>
                 </div>
              </div>
           )}

           {result && (
             <div className="space-y-8 animate-in slide-in-from-bottom-8">
                
                {/* Result Card */}
                <div className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden relative group">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/5 rounded-full blur-[80px] -mr-32 -mt-32"></div>
                   
                   <div className="p-10 space-y-8 relative z-10">
                      
                      {/* Headline */}
                      <div className="flex items-start gap-4">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700 flex-shrink-0 bg-white dark:bg-slate-800 ${
                            platforms.find(p => p.id === platform)?.color || 'text-slate-800'
                         }`}>
                            {(() => {
                               const PlatformIcon = platforms.find(p => p.id === platform)?.icon;
                               return PlatformIcon ? <PlatformIcon className="w-6 h-6" /> : null;
                            })()}
                         </div>
                         <div>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Headline</span>
                            <h3 className="text-xl font-black text-slate-900 dark:text-white leading-tight">{result.headline}</h3>
                         </div>
                      </div>

                      {/* Caption Body */}
                      <div className="p-8 bg-slate-50 dark:bg-slate-950 rounded-[2rem] border border-slate-100 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap relative group/caption">
                         {result.caption}
                         <button 
                           onClick={() => handleCopy(result.caption, 'caption')}
                           className="absolute top-4 right-4 opacity-0 group-hover/caption:opacity-100 transition-opacity w-8 h-8 flex items-center justify-center bg-white dark:bg-slate-800 rounded-lg shadow-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                         >
                            {copiedId === 'caption' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                         </button>
                      </div>

                      {/* Hashtags */}
                      <div>
                         <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('hashtags_title', language)}</span>
                            <button 
                              onClick={() => handleCopy(result.hashtags.join(' '), 'hashtags')}
                              className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 uppercase tracking-wider"
                            >
                               {copiedId === 'hashtags' ? 'Copied' : 'Copy All'}
                            </button>
                         </div>
                         <div className="flex flex-wrap gap-2">
                            {(result.hashtags || []).map((tag, i) => (
                               <span key={i} className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:text-indigo-600 transition-colors cursor-pointer">
                                  {tag}
                               </span>
                            ))}
                         </div>
                      </div>

                      {/* Engagement Question */}
                      <div className="p-6 bg-gradient-to-r from-fuchsia-50 to-indigo-50 dark:from-fuchsia-900/20 dark:to-indigo-900/20 rounded-2xl border border-fuchsia-100 dark:border-fuchsia-800 flex items-start gap-4">
                         <div className="w-8 h-8 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-fuchsia-500 shadow-sm flex-shrink-0 text-xs">
                            <MessageSquare className="w-4 h-4" />
                         </div>
                         <div>
                            <span className="text-[10px] font-black text-fuchsia-800 dark:text-fuchsia-300 uppercase tracking-widest block mb-1">{t('engagement_question', language)}</span>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 italic">"{result.engagement_question}"</p>
                         </div>
                      </div>

                   </div>
                </div>

             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default SocialMediaView;

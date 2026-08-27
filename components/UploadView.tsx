
import React, { useState, useRef } from 'react';
import { Language, AppMode } from '../types';
import { t } from '../translations';
import { Sparkles, Microscope, Palette, Share2, ShieldCheck, Mic, UploadCloud, AlertCircle, X, FileText, BrainCircuit, AlignLeft, ChevronDown, Loader2, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface UploadViewProps {
  onUpload: (
    text: string, 
    productImages?: { data: string, mimeType: string }[], 
    productPreviews?: string[],
    thinkingMode?: boolean,
    forcedLanguage?: Language,
    documentData?: { data: string, mimeType: string }
  ) => void;
  isLoading?: boolean;
  language: Language;
  isThinkingEnabled?: boolean;
  setIsThinkingEnabled?: (val: boolean) => void;
  setCurrentMode: (mode: AppMode) => void;
  onClearSession?: () => void;
}

const UploadView: React.FC<UploadViewProps> = ({ 
  onUpload, 
  isLoading = false, 
  language,
  isThinkingEnabled = false,
  setIsThinkingEnabled,
  setCurrentMode,
  onClearSession
}) => {
  const [inputText, setInputText] = useState('');
  const [productPreviews, setProductPreviews] = useState<string[]>([]);
  const [productPayloads, setProductPayloads] = useState<{ data: string, mimeType: string }[]>([]);
  const [attachedDoc, setAttachedDoc] = useState<{ name: string, data: string, mimeType: string } | null>(null);
  const [isTextInputOpen, setIsTextInputOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const unifiedInputRef = useRef<HTMLInputElement>(null);
  const analysisRef = useRef<HTMLDivElement>(null);

  const handleSubmit = () => {
    console.log('Submit triggered. hasContent:', !!(inputText.trim() || productPayloads.length > 0 || attachedDoc));
    if (inputText.trim() || productPayloads.length > 0 || attachedDoc) {
      setUploadError(null);
      console.log('Calling onUpload with:', {
        textLength: inputText.length,
        imagesCount: productPayloads.length,
        hasDoc: !!attachedDoc,
        isThinking: isThinkingEnabled
      });
      onUpload(
        inputText, 
        productPayloads.length > 0 ? productPayloads : undefined, 
        productPreviews.length > 0 ? productPreviews : undefined,
        isThinkingEnabled,
        undefined,
        attachedDoc ? { data: attachedDoc.data, mimeType: attachedDoc.mimeType } : undefined
      );
    }
  };

  const handleClearForm = () => {
    setInputText('');
    setProductPreviews([]);
    setProductPayloads([]);
    setAttachedDoc(null);
    setUploadError(null);
    if (unifiedInputRef.current) unifiedInputRef.current.value = '';
    
    // Also clear global session if provided
    if (onClearSession) {
      onClearSession();
    }
  };

  const handleUnifiedUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      await processFiles(files);
      if (unifiedInputRef.current) unifiedInputRef.current.value = '';
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processFiles(files);
    }
  };

  const processFiles = async (files: FileList | File[]) => {
    console.log('Files to process:', files.length);
    setUploadError(null);
    
    for (const file of Array.from(files) as File[]) {
      console.log(`Processing file: ${file.name}, type: ${file.type}, size: ${file.size}`);
      
      const isImage = file.type.startsWith('image/');
      const extension = file.name.split('.').pop()?.toLowerCase();
      
      const isPdf = file.type === 'application/pdf' || extension === 'pdf';
      const isTxt = file.type === 'text/plain' || extension === 'txt';

      console.log(`File detection: isImage=${isImage}, isPdf=${isPdf}, isTxt=${isTxt}`);

      if (!isImage && !isPdf && !isTxt) {
          console.warn(`Unsupported file type: ${file.type} (${file.name})`);
          setUploadError(`File type not supported: ${file.name}. Please upload Images, PDF, or TXT.`);
          continue;
      }

      const limit = isImage ? 15 * 1024 * 1024 : 35 * 1024 * 1024;
      
      if (file.size > limit) {
          console.error(`File too large: ${file.name} (${file.size} bytes)`);
          setUploadError(`File "${file.name}" is too large. Limit: ${isImage ? '15MB' : '35MB'}`);
          continue;
      }

      if (isImage) {
        try {
          console.log(`Compressing image: ${file.name}`);
          const { data, preview } = await compressImage(file);
          setProductPreviews(prev => [...prev, preview]);
          setProductPayloads(prev => [...prev, { data, mimeType: 'image/jpeg' }]);
        } catch (err) {
          console.error(`Error compressing ${file.name}:`, err);
          setUploadError(`Error processing image: ${file.name}`);
        }
      } else if (isPdf || isTxt) {
        const reader = new FileReader();
        if (!isTxt) {
           reader.onload = (event) => {
             console.log(`Document loaded: ${file.name}`);
             const fullBase64 = event.target?.result as string;
             if (!fullBase64) {
                 console.error(`Failed to get result for ${file.name}`);
                 return;
             }
             const base64String = fullBase64.split(',')[1];
             let mimeType = file.type;
             if (!mimeType) {
               if (isPdf) mimeType = 'application/pdf';
             }
             setAttachedDoc({ name: file.name, data: base64String, mimeType: mimeType || 'application/octet-stream' });
           };
           reader.readAsDataURL(file);
        } else {
          reader.onload = (event) => {
            console.log(`Text file loaded: ${file.name}`);
            const text = event.target?.result as string;
            setInputText(prev => (prev ? prev + '\n\n' : '') + text);
            setIsTextInputOpen(true);
          };
          reader.readAsText(file);
        }
      }
    }
  };

  const compressImage = (file: File, maxWidth = 1600, maxHeight = 1600): Promise<{ data: string, preview: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          const preview = canvas.toDataURL('image/jpeg', 0.8);
          const data = preview.split(',')[1];
          resolve({ data, preview });
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  const removeImage = (index: number) => {
    setProductPreviews(prev => prev.filter((_, i) => i !== index));
    setProductPayloads(prev => prev.filter((_, i) => i !== index));
  };

  const removeDoc = () => {
    setAttachedDoc(null);
  };

  const hasContent = productPayloads.length > 0 || attachedDoc || inputText.length > 0;

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20 max-w-[1400px] mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-8 border-b border-slate-200/60 dark:border-slate-800">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100/50 dark:border-indigo-800/50 rounded-full">
             <Microscope className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
             <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest font-mono">Analysis Engine</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
            Product Analysis
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg max-w-xl">
            Upload product packaging, ingredient lists, or marketing briefs to generate a comprehensive strategic audit.
          </p>
        </div>
      </div>

      <div ref={analysisRef} className="pt-4 scroll-mt-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Column: Input */}
        <div className="space-y-6">
            {/* Enhanced Dropzone */}
            <div 
              onClick={() => unifiedInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                "bg-slate-50 dark:bg-slate-900 rounded-3xl border-2 border-dashed transition-all duration-300 cursor-pointer h-80 flex flex-col items-center justify-center gap-6 group relative overflow-hidden",
                isDragging 
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 scale-[1.01] shadow-xl" 
                : "border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/80 hover:bg-white dark:hover:bg-slate-900/65"
              )}
            >
               {/* Subtle background glow on hover */}
               <div className={cn(
                 "absolute inset-0 bg-indigo-50/50 dark:bg-indigo-900/10 opacity-70 transition-opacity duration-300",
                 isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"
               )}></div>
               
               {/* Decorative light beam glow sphere */}
               <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/10 dark:group-hover:bg-indigo-500/15 transition-all duration-500 pointer-events-none"></div>

               {/* Ambient Ring Grid in dropzone backing */}
               <div className="absolute inset-0 pointer-events-none opacity-[0.02] dark:opacity-[0.04] bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]"></div>

               {/* Modern Double Glassmorphic Circle Layout */}
               <div className="relative z-10 flex items-center justify-center">
                 {/* Outer Rotating/Pulse Accent Border */}
                 <div className={cn(
                   "absolute w-24 h-24 rounded-full border border-dashed border-indigo-200 dark:border-indigo-500/20 group-hover:border-indigo-300 dark:group-hover:border-indigo-500/40 transition-all duration-500",
                   isDragging ? "scale-110 border-indigo-400 dark:border-indigo-500/50" : ""
                 )}></div>
                 
                 {/* Middle Ring */}
                 <div className={cn(
                   "absolute w-20 h-20 rounded-full border border-indigo-100 dark:border-indigo-500/10 transition-all duration-500",
                   isDragging ? "scale-105" : "group-hover:scale-105"
                 )}></div>

                 {/* Core Icon Container */}
                 <div className={cn(
                   "w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-sm border border-slate-100 dark:border-slate-700 relative z-10",
                   isDragging 
                     ? "scale-110 bg-indigo-500 dark:bg-indigo-600 text-white border-indigo-400" 
                     : "text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-500"
                 )}>
                   <UploadCloud className={cn("w-7 h-7 transition-all duration-300", isDragging ? "animate-pulse" : "group-hover:-translate-y-1")} />
                 </div>
               </div>
               
               <div className="text-center relative z-10 space-y-2 max-w-[220px]">
                 <span className="text-sm font-bold tracking-tight text-slate-800 dark:text-slate-100 block">
                   {isDragging ? 'Drop your asset here' : 'Drop model photo or brand brief'}
                 </span>
                 <p className="text-[10px] font-semibold text-slate-400 block uppercase tracking-widest leading-relaxed">
                   {isDragging ? 'Synthesized extraction active' : 'Click to browse images or PDF / TXT'}
                 </p>
               </div>
               
               <input 
                 type="file" 
                 ref={unifiedInputRef} 
                 className="hidden" 
                 accept="image/*,application/pdf,text/plain,.pdf,.txt" 
                 multiple 
                 onChange={handleUnifiedUpload} 
               />
            </div>

            {/* Error Message */}
            {uploadError && (
              <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-2xl flex items-start gap-3 animate-in slide-in-from-top-2">
                <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{uploadError}</p>
              </div>
            )}

            {/* File List */}
            <div className="space-y-2">
                {productPreviews.map((preview, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm">
                    <img src={preview} alt="Upload" className="w-10 h-10 rounded-lg object-cover bg-slate-100" />
                    <div className="flex-1 min-w-0">
                       <p className="text-[10px] font-semibold text-slate-500 truncate uppercase tracking-wider">Image Source {idx + 1}</p>
                    </div>
                    <button onClick={() => removeImage(idx)} className="w-8 h-8 flex items-center justify-center text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
                  </div>
                ))}
                {attachedDoc && (
                   <div className="flex items-center gap-4 p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm">
                    <div className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500"
                    )}>
                      {<FileText className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                       <p className="text-[10px] font-semibold text-slate-500 truncate uppercase tracking-wider">{attachedDoc.name}</p>
                    </div>
                    <button onClick={removeDoc} className="w-8 h-8 flex items-center justify-center text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
                   </div>
                )}
            </div>
        </div>

        {/* Right Column: Config */}
        <div className="space-y-6">
            
            {/* Logic Engine Toggle */}
            <div 
              onClick={() => setIsThinkingEnabled?.(!isThinkingEnabled)}
              className={cn(
                "p-5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group",
                isThinkingEnabled 
                ? 'bg-violet-50 dark:bg-violet-900/10 border-violet-200 dark:border-violet-800' 
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-violet-200'
              )}
            >
               <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                    isThinkingEnabled ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                  )}>
                     <BrainCircuit className="w-5 h-5" />
                  </div>
                  <div>
                     <h4 className={cn(
                       "text-sm font-semibold tracking-wide",
                       isThinkingEnabled ? 'text-violet-700 dark:text-violet-300' : 'text-slate-600 dark:text-slate-400'
                     )}>Deep Reasoning</h4>
                     <p className="text-[10px] text-slate-400 mt-0.5">Enhanced logic for complex tasks</p>
                  </div>
               </div>
               <div className={cn(
                 "w-10 h-5 rounded-full p-0.5 transition-colors",
                 isThinkingEnabled ? 'bg-violet-600' : 'bg-slate-200 dark:bg-slate-700'
               )}>
                  <div className={cn(
                    "w-4 h-4 bg-white rounded-full shadow-sm transition-transform",
                    isThinkingEnabled ? 'translate-x-5' : 'translate-x-0'
                  )}></div>
               </div>
            </div>

            {/* Text Input Accordion */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
               <button 
                 onClick={() => setIsTextInputOpen(!isTextInputOpen)}
                 className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
               >
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                        <AlignLeft className="w-4 h-4" />
                     </div>
                     <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Add Context / Notes</span>
                  </div>
                  <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", isTextInputOpen ? "rotate-180" : "")} />
               </button>
               {isTextInputOpen && (
                  <div className="p-5 pt-0 animate-in slide-in-from-top-2">
                     <textarea
                       value={inputText}
                       onChange={(e) => setInputText(e.target.value)}
                       placeholder="Brand guidelines, specific claims to verify, or formula notes..."
                       className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 h-32 resize-none font-medium"
                     />
                  </div>
               )}
            </div>

            <div className="pt-4 space-y-3">
               <button
                 onClick={handleSubmit}
                 disabled={!hasContent || isLoading}
                 className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs uppercase tracking-widest hover:shadow-lg hover:scale-[1.01] transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2 relative overflow-hidden"
               >
                 {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                 {isLoading ? 'Processing...' : 'Initialize Analysis'}
               </button>

               <button
                 onClick={handleClearForm}
                 disabled={!hasContent}
                 className="w-full py-3 bg-transparent border border-slate-200 dark:border-slate-800 text-slate-400 rounded-xl font-semibold text-[10px] uppercase tracking-wider hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 transition-colors disabled:opacity-30"
               >
                 Reset Session
               </button>
            </div>

        </div>

      </div>
      </div>
    </div>
  );
};

export default UploadView;

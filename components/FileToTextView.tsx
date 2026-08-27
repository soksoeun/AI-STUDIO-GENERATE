import React, { useState, useRef } from 'react';
import { Language } from '../types';
import { t } from '../translations';
import { extractTextFromMedia, translateText } from '../geminiService';
import { UploadCloud, FileText, FileImage, File, Loader2, Copy, Download, AlertCircle, Maximize, CheckCircle2, Languages, Globe } from 'lucide-react';

interface FileToTextViewProps {
  language: Language;
}

const targetLanguages = [
  'English', 'Khmer', 'French', 'Spanish', 'Chinese (Simplified)', 
  'Japanese', 'Korean', 'Thai', 'Vietnamese', 'German', 'Italian'
];

const FileToTextView: React.FC<FileToTextViewProps> = ({ language }) => {
  const [selectedMedia, setSelectedMedia] = useState<{data: string, mimeType: string, name: string} | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const [targetLanguage, setTargetLanguage] = useState(language === 'kh' ? 'Khmer' : 'English');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [copiedTranslated, setCopiedTranslated] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 35 * 1024 * 1024) {
          setError("File too large. Maximum size is 35MB.");
          return;
      }
      
      const isImage = file.type.startsWith('image/');
      const isPdf = file.type === 'application/pdf';
      if (!isImage && !isPdf) {
          setError(`File type not supported: ${file.name}. Please upload Images or PDF documents.`);
          return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const fullBase64 = event.target?.result as string;
        const base64String = fullBase64.split(',')[1];
        
        if (isImage) {
            setPreviewUrl(fullBase64);
        } else {
            setPreviewUrl(null);
        }
        
        setSelectedMedia({ data: base64String, mimeType: file.type, name: file.name });
        setError(null);
        setExtractedText(null); // Reset on new file
        setTranslatedText(null); 
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExtractText = async () => {
    if (!selectedMedia) return;
    setIsExtracting(true);
    setError(null);
    setTranslatedText(null);
    try {
        const extracted = await extractTextFromMedia(selectedMedia.data, selectedMedia.mimeType);
        setExtractedText(extracted);
    } catch (e: any) {
        console.error(e);
        setError("Failed to extract text. Please try again.");
    } finally {
        setIsExtracting(false);
    }
  };

  const handleCopy = (text: string, isTranslation: boolean = false) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (isTranslation) {
        setCopiedTranslated(true);
        setTimeout(() => setCopiedTranslated(false), 2000);
    } else {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleExport = (text: string, prefix: string) => {
    if (!text) return;
    const element = document.createElement("a");
    const file = new Blob([text], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${prefix}_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleTranslate = async () => {
    if (!extractedText) return;
    setIsTranslating(true);
    setError(null);
    try {
        const result = await translateText(extractedText, targetLanguage);
        setTranslatedText(result);
    } catch (e: any) {
        console.error(e);
        setError("Failed to translate text. Please try again.");
    } finally {
        setIsTranslating(false);
    }
  };

  const clearMedia = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewUrl(null);
    setSelectedMedia(null);
    setExtractedText(null);
    setTranslatedText(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/60 dark:border-slate-800">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800 rounded-full">
             <FileText className="w-4 h-4 text-orange-600 dark:text-orange-400" />
             <span className="text-[10px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-widest font-mono">OCR Engine</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
             Convert File to Text
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">Extract raw text from images or PDF documents seamlessly.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {/* LEFT: Media Input */}
         <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full min-h-[500px]">
           <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-orange-500" /> Source File
              </h3>
              {selectedMedia && (
                <button onClick={clearMedia} className="text-xs font-bold text-rose-500 hover:text-rose-700 uppercase tracking-wider">Clear</button>
              )}
           </div>

           <div 
             onClick={() => fileInputRef.current?.click()}
             className={`flex-1 border-2 border-dashed rounded-[2rem] relative overflow-hidden group cursor-pointer transition-all flex flex-col items-center justify-center ${
                selectedMedia 
                ? 'border-orange-500/30 bg-orange-50/10' 
                : 'border-slate-200 dark:border-slate-700 hover:border-orange-400 hover:bg-slate-50/50 dark:hover:bg-slate-800'
             }`}
           >
              {previewUrl ? (
                <div className="absolute inset-0 p-4 flex items-center justify-center">
                  <img src={previewUrl} className="w-full h-full object-contain rounded-xl shadow-sm" alt="Preview" />
                </div>
              ) : selectedMedia && selectedMedia.mimeType === 'application/pdf' ? (
                <div className="flex flex-col items-center justify-center text-emerald-600 space-y-4">
                   <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/20 rounded-3xl flex items-center justify-center shadow-lg border border-emerald-200 dark:border-emerald-800">
                      <File className="w-10 h-10" />
                   </div>
                   <span className="font-bold text-sm bg-white dark:bg-slate-800 px-6 py-3 rounded-xl border border-emerald-100 dark:border-slate-700 shadow-sm">{selectedMedia.name}</span>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-6 text-slate-400 group-hover:text-orange-500 transition-colors">
                  <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center shadow-inner border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform group-hover:shadow-lg group-hover:bg-white dark:group-hover:bg-slate-700">
                     <FileImage className="w-10 h-10" />
                  </div>
                  <div className="text-center space-y-2">
                     <p className="text-base font-bold text-slate-700 dark:text-slate-200">Upload Image / PDF</p>
                     <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">Neural OCR Ready</p>
                  </div>
                </div>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
           </div>

           {error && (
             <div className="mt-6 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-2 shadow-sm">
               <AlertCircle className="w-5 h-5" />
               <span className="font-bold text-sm">{error}</span>
             </div>
           )}

           {selectedMedia && !extractedText && (
              <button
                onClick={handleExtractText}
                disabled={isExtracting}
                className="mt-6 w-full py-5 bg-orange-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 dark:shadow-none flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Maximize className="w-4 h-4" />}
                {isExtracting ? 'Extracting Text...' : `Convert to Text`}
              </button>
           )}
         </div>

         {/* RIGHT: Results */}
         <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full min-h-[500px]">
           <div className="flex items-center justify-between mb-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-500" /> Extracted Text
              </h3>
              {extractedText && (
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleCopy(extractedText, false)} 
                    className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-emerald-600 transition-colors bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg uppercase tracking-wider"
                  >
                    {copied ? <CheckCircle2 className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button 
                    onClick={() => handleExport(extractedText, 'extracted_text')} 
                    className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-600 transition-colors bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg uppercase tracking-wider"
                  >
                    <Download className="w-3 h-3" />
                    Export
                  </button>
                </div>
              )}
           </div>

           {isExtracting ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4">
                <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
                <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Processing...</span>
              </div>
           ) : extractedText ? (
              <div className="flex-1 flex flex-col min-h-0 gap-4">
                  <textarea
                    value={extractedText}
                    readOnly
                    className="w-full flex-1 min-h-[150px] p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:outline-none resize-none font-medium text-sm text-slate-700 dark:text-slate-300 leading-relaxed custom-scrollbar"
                  />
                  
                  {translatedText && (
                     <div className="flex-1 flex flex-col min-h-[150px] animate-in slide-in-from-bottom-4">
                        <div className="flex items-center justify-between mb-3 mt-2">
                           <h4 className="text-xs font-black text-indigo-500 uppercase tracking-widest flex items-center gap-2">
                              <Globe className="w-4 h-4" /> Translated ({targetLanguage})
                           </h4>
                           <div className="flex gap-2">
                              <button 
                               onClick={() => handleCopy(translatedText, true)} 
                               className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-600 transition-colors bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg uppercase tracking-wider"
                              >
                               {copiedTranslated ? <CheckCircle2 className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                               {copiedTranslated ? 'Copied' : 'Copy'}
                              </button>
                              <button 
                               onClick={() => handleExport(translatedText, 'translated_text')} 
                               className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-indigo-600 transition-colors bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-slate-700 px-3 py-1.5 rounded-lg uppercase tracking-wider"
                              >
                               <Download className="w-3 h-3" /> Export
                              </button>
                           </div>
                        </div>
                        <textarea
                           value={translatedText}
                           readOnly
                           className="w-full flex-1 p-6 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-[1.5rem] focus:outline-none resize-none font-medium text-sm text-indigo-900 dark:text-indigo-200 leading-relaxed custom-scrollbar"
                        />
                     </div>
                  )}

                  <div className="mt-2 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
                     <div className="relative flex-1">
                        <select
                           value={targetLanguage}
                           onChange={(e) => setTargetLanguage(e.target.value)}
                           className="w-full appearance-none bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        >
                           {targetLanguages.map(lang => (
                              <option key={lang} value={lang}>{lang}</option>
                           ))}
                        </select>
                        <Languages className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                     </div>
                     <button
                        onClick={handleTranslate}
                        disabled={isTranslating}
                        className="py-3 px-6 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 dark:shadow-none flex items-center gap-2 disabled:opacity-50"
                     >
                        {isTranslating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
                        {isTranslating ? 'Translating...' : 'Translate'}
                     </button>
                  </div>
              </div>
           ) : (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-400">
                 <FileText className="w-16 h-16 opacity-20" />
                 <span className="text-sm font-medium">Text output will appear here</span>
              </div>
           )}
         </div>
      </div>
    </div>
  );
};

export default FileToTextView;

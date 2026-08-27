
import React, { useState, useRef, useMemo } from 'react';
import { MasterData, Language, GrammarResult } from '../types';
import { t } from '../translations';
import { verifyContent, extractTextFromMedia, checkGrammar } from '../geminiService';
import { 
  FileSignature, Check, Copy, Download, RotateCcw, ShieldCheck, Wand2, Layers, 
  Scan, FileText, UploadCloud, Loader2, Maximize, AlignLeft, AlertCircle, 
  FileSearch, AlertTriangle, ArrowRight, FileX, FileCheck, ListChecks, 
  HelpCircle, Tags, History, ClipboardCheck 
} from 'lucide-react';

interface ContentVerificationViewProps {
  data?: MasterData | null;
  standaloneResult?: string | null;
  language: Language;
}

const ContentVerificationView: React.FC<ContentVerificationViewProps> = ({ 
  data, 
  standaloneResult, 
  language
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'grammar'>('audit');
  const [copied, setCopied] = useState(false);
  const [inputText, setInputText] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<{data: string, mimeType: string, name?: string} | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [localIsLoading, setLocalIsLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [localAuditResult, setLocalAuditResult] = useState<string | null>(null);
  const [localGrammarResult, setLocalGrammarResult] = useState<GrammarResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const verificationReport = localAuditResult || standaloneResult || data?.content_verification;

  const cleanMarkdown = (text: string) => {
    if (!text) return '';
    return text
      .replace(/#{1,6}\s?/g, '')
      .replace(/\*\*/g, '')
      .replace(/^[\s]*[*+-][\s]+/gm, '• ')
      .replace(/\*/g, '')
      .trim();
  };

  const startProgress = () => {
    setProgress(0);
    if (progressRef.current) clearInterval(progressRef.current);
    progressRef.current = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 5, 95));
    }, 300);
  };

  const finishProgress = () => {
    if (progressRef.current) clearInterval(progressRef.current);
    setProgress(100);
  };

  const handleCopy = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(cleanMarkdown(text));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const content = activeTab === 'audit' 
      ? cleanMarkdown(verificationReport as string) 
      : localGrammarResult ? JSON.stringify(localGrammarResult, null, 2) : '';
      
    if (!content) return;
    const element = document.createElement("a");
    const file = new Blob([content as string], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `verification_report_${activeTab}_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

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
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExtractText = async () => {
    if (!selectedMedia) return;
    setIsExtracting(true);
    setError(null);
    try {
        const extracted = await extractTextFromMedia(selectedMedia.data, selectedMedia.mimeType);
        setInputText(extracted);
    } catch (e: any) {
        console.error(e);
        setError("Failed to extract text. Please try again.");
    } finally {
        setIsExtracting(false);
    }
  };

  const handleAnalysis = async () => {
    if (!inputText && !selectedMedia) return;
    
    setLocalIsLoading(true);
    startProgress();
    setError(null);
    try {
      if (activeTab === 'audit') {
        const result = await verifyContent(inputText, selectedMedia, language);
        setLocalAuditResult(result);
      } else {
        let textToAnalyze = inputText;
        if (!textToAnalyze && selectedMedia) {
           textToAnalyze = await extractTextFromMedia(selectedMedia.data, selectedMedia.mimeType);
           setInputText(textToAnalyze);
        }
        const result = await checkGrammar(textToAnalyze, language);
        setLocalGrammarResult(result);
      }
    } catch (e: any) {
      console.error(e);
      setError("Analysis failed. " + (e.message || "Please check your inputs and try again."));
    } finally {
      finishProgress();
      setTimeout(() => setLocalIsLoading(false), 500);
    }
  };

  const resetView = () => {
    setLocalAuditResult(null);
    setLocalGrammarResult(null);
    setInputText('');
    setPreviewUrl(null);
    setSelectedMedia(undefined);
    setError(null);
    setProgress(0);
  };

  const clearMedia = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewUrl(null);
    setSelectedMedia(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const structuredReport = useMemo(() => {
    if (activeTab !== 'audit' || !verificationReport || typeof verificationReport !== 'string') return null;

    const sections: { title: string; content: string; icon: any; color: string }[] = [];
    const sectionConfig: Record<string, { icon: any; color: string }> = {
      "1. Extracted Text": { icon: FileText, color: "indigo" },
      "2. Issues Detected": { icon: AlertTriangle, color: "rose" },
      "3. Missing or Incomplete Information": { icon: HelpCircle, color: "amber" },
      "4. Keyword & Tag List": { icon: Tags, color: "emerald" },
      "5. RESULT – BEFORE": { icon: History, color: "slate" },
      "6. RESULT – AFTER": { icon: Wand2, color: "indigo" },
      "7. Final Summary": { icon: ClipboardCheck, color: "indigo" },
    };

    const rawSections = verificationReport.split(/\n(?=\d\.\s)/g);
    
    rawSections.forEach(sec => {
      const match = sec.match(/^(\d\.\s[^:\n]+)/);
      if (match) {
        const title = cleanMarkdown(match[1]); 
        const rawContent = sec.replace(match[0], '').trim(); 
        const content = cleanMarkdown(rawContent); 
        
        const originalTitleKey = Object.keys(sectionConfig).find(k => k.includes(title) || title.includes(k.replace(/^\d\.\s/, '')));
        const config = (originalTitleKey ? sectionConfig[originalTitleKey] : null) || { icon: FileText, color: "slate" };
        
        sections.push({ title, content, ...config });
      }
    });

    return sections.length > 0 ? sections : null;
  }, [verificationReport, activeTab]);

  const complianceStatus = useMemo(() => {
    if (!verificationReport || typeof verificationReport !== 'string') return null;
    const lower = verificationReport.toLowerCase();
    if (lower.includes('critical') || lower.includes('high risk') || lower.includes('violation')) return 'critical';
    if (lower.includes('warning') || lower.includes('issue') || lower.includes('missing')) return 'warning';
    return 'safe';
  }, [verificationReport]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-24 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200/60 dark:border-slate-800">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-full">
             <FileSignature className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
             <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest font-mono">Policy Engine</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">{t('content_verification', language)}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">{t('cv_subtitle', language)}</p>
        </div>
        
        <div className="flex items-center gap-3">
          {(localAuditResult || localGrammarResult) && (
            <>
              <button 
                onClick={() => handleCopy(activeTab === 'audit' ? (verificationReport as string) : localGrammarResult?.corrected_text || '')}
                className={`px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border flex items-center gap-2 shadow-sm ${
                  copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? t('copied', language) : t('copy', language)}
              </button>
              <button 
                onClick={handleExport}
                className="px-6 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs uppercase tracking-wider hover:scale-[1.02] transition-transform shadow-xl flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {t('export', language)}
              </button>
              <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-2"></div>
            </>
          )}
          
          <button 
            onClick={resetView}
            className="w-12 h-12 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-2xl font-bold hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-900/20 dark:hover:text-rose-400 transition-colors flex items-center justify-center shadow-sm border border-slate-200 dark:border-slate-700"
            title="Reset"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex p-1.5 bg-slate-100/80 dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-3 px-6 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
            activeTab === 'audit' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-white shadow-sm ring-1 ring-black/5' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Compliance Audit
        </button>
        <button
          onClick={() => setActiveTab('grammar')}
          className={`flex-1 py-3 px-6 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
            activeTab === 'grammar' ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-white shadow-sm ring-1 ring-black/5' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Wand2 className="w-4 h-4" />
          Grammar Check
        </button>
      </div>

      {/* INPUT AREA */}
      {!localAuditResult && !localGrammarResult && !data?.content_verification && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in slide-in-from-bottom-4">
           
           {/* LEFT: Media Input */}
           <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col h-full min-h-[500px]">
             <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-500" /> Source Document
                </h3>
                {selectedMedia && (
                  <button onClick={clearMedia} className="text-xs font-bold text-rose-500 hover:text-rose-700 uppercase tracking-wider">Clear</button>
                )}
             </div>

             <div 
               onClick={() => fileInputRef.current?.click()}
               className={`flex-1 border-2 border-dashed rounded-[2rem] relative overflow-hidden group cursor-pointer transition-all flex flex-col items-center justify-center ${
                  selectedMedia 
                  ? 'border-indigo-500/30 bg-indigo-50/10' 
                  : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-slate-50/50 dark:hover:bg-slate-800'
               }`}
             >
                {previewUrl ? (
                  <div className="absolute inset-0 p-4 flex items-center justify-center">
                    <img src={previewUrl} className="w-full h-full object-contain rounded-xl shadow-sm" alt="Preview" />
                    {isExtracting && (
                      <div className="absolute inset-0 bg-white/80 dark:bg-slate-900/80 z-10 backdrop-blur-sm flex items-center justify-center flex-col gap-4">
                         <Scan className="w-10 h-10 text-indigo-500 animate-spin" />
                         <span className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Extracting Text...</span>
                      </div>
                    )}
                  </div>
                ) : selectedMedia && selectedMedia.mimeType === 'application/pdf' ? (
                  <div className="flex flex-col items-center justify-center text-emerald-600 space-y-4">
                     <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/20 rounded-3xl flex items-center justify-center shadow-lg border border-emerald-200 dark:border-emerald-800">
                        <FileText className="w-10 h-10" />
                     </div>
                     <span className="font-bold text-sm bg-white dark:bg-slate-800 px-6 py-3 rounded-xl border border-emerald-100 dark:border-slate-700 shadow-sm">{selectedMedia.name}</span>
                     {isExtracting && <div className="text-xs font-black uppercase tracking-widest text-emerald-500 animate-pulse">Scanning Document...</div>}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-6 text-slate-400 group-hover:text-indigo-500 transition-colors">
                    <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center shadow-inner border border-slate-100 dark:border-slate-700 group-hover:scale-110 transition-transform group-hover:shadow-lg group-hover:bg-white dark:group-hover:bg-slate-700">
                       <UploadCloud className="w-10 h-10" />
                    </div>
                    <div className="text-center space-y-2">
                       <p className="text-base font-bold text-slate-700 dark:text-slate-200">Upload Image / PDF</p>
                       <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">Neural OCR Ready</p>
                    </div>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*,.pdf" onChange={handleFileUpload} />
             </div>

             {selectedMedia && !inputText && (
                <button
                  onClick={handleExtractText}
                  disabled={isExtracting}
                  className="mt-6 w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.15em] hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isExtracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Maximize className="w-4 h-4" />}
                  {isExtracting ? 'Scanning...' : `Extract Text Layer`}
                </button>
             )}
           </div>

           {/* RIGHT: Text Input & Controls */}
           <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex-1">
                 <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <AlignLeft className="w-4 h-4 text-indigo-500" /> Text Content
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-lg">
                      {inputText.length} chars
                    </span>
                 </div>
                 <textarea
                   value={inputText}
                   onChange={(e) => setInputText(e.target.value)}
                   className="w-full h-80 lg:h-[calc(100%-4rem)] p-6 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-indigo-500/10 resize-none font-medium text-sm text-slate-700 dark:text-slate-300 placeholder:text-slate-400/70 leading-relaxed"
                   placeholder={selectedMedia ? "Extracted text will appear here. You can also edit or paste text manually..." : t('type_here', language)}
                 ></textarea>
              </div>

              {error && (
                 <div className="p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-2xl flex items-center gap-3 text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-2 shadow-sm">
                   <AlertCircle className="w-5 h-5" />
                   <span className="font-bold text-sm">{error}</span>
                 </div>
              )}

              <button 
                onClick={handleAnalysis}
                disabled={localIsLoading || (!inputText && !selectedMedia)}
                className={`w-full py-6 rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] shadow-xl hover:shadow-2xl hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:shadow-none disabled:scale-100 transition-all flex items-center justify-center gap-4 relative overflow-hidden group ${
                  activeTab === 'audit' 
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' 
                    : 'bg-indigo-600 text-white shadow-indigo-200 dark:shadow-none'
                }`}
              >
                <span className="relative z-10 flex items-center gap-4">
                  {localIsLoading ? (
                     <>
                       <Loader2 className="w-4 h-4 animate-spin" />
                       {t('processing', language)} {Math.round(progress)}%
                     </>
                  ) : (
                     <>
                       {activeTab === 'audit' ? <FileSearch className="w-4 h-4" /> : <Wand2 className="w-4 h-4" />}
                       {activeTab === 'audit' ? 'Execute Compliance Audit' : 'Run Grammar Correction'}
                     </>
                  )}
                </span>
                {localIsLoading && (
                  <div 
                    className="absolute bottom-0 left-0 h-1.5 bg-indigo-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                )}
              </button>
           </div>
        </div>
      )}

      {/* RESULTS AREA */}
      {(localAuditResult || data?.content_verification || localGrammarResult) && (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          
          {/* Audit Mode Results */}
          {activeTab === 'audit' && (
             <div className="space-y-8">
                {/* Status Dashboard */}
                {complianceStatus && (
                  <div className={`rounded-[2.5rem] p-10 flex flex-col md:flex-row items-start md:items-center gap-8 border relative overflow-hidden ${
                    complianceStatus === 'critical' ? 'bg-rose-50 border-rose-100 dark:bg-rose-900/20 dark:border-rose-800' : 
                    complianceStatus === 'warning' ? 'bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800' : 
                    'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/20 dark:border-emerald-800'
                  }`}>
                     <div className={`w-24 h-24 rounded-[2rem] flex items-center justify-center text-4xl shadow-xl border-4 border-white dark:border-white/10 ${
                        complianceStatus === 'critical' ? 'bg-rose-500 text-white' : 
                        complianceStatus === 'warning' ? 'bg-amber-500 text-white' : 
                        'bg-emerald-500 text-white'
                     }`}>
                        {complianceStatus === 'critical' ? <AlertTriangle className="w-10 h-10" /> : 
                         complianceStatus === 'warning' ? <AlertCircle className="w-10 h-10" /> : 
                         <ShieldCheck className="w-10 h-10" />}
                     </div>
                     <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                           <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                              complianceStatus === 'critical' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300' : 
                              complianceStatus === 'warning' ? 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300' : 
                              'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300'
                           }`}>Status Report</span>
                        </div>
                        <h3 className={`text-3xl font-black tracking-tight ${
                          complianceStatus === 'critical' ? 'text-rose-900 dark:text-rose-200' : 
                          complianceStatus === 'warning' ? 'text-amber-900 dark:text-amber-200' : 
                          'text-emerald-900 dark:text-emerald-200'
                        }`}>
                          {complianceStatus === 'critical' ? 'Critical Issues Detected' : 
                           complianceStatus === 'warning' ? 'Warning: Review Required' : 
                           'Compliance Verified: Safe'}
                        </h3>
                        <p className={`font-bold mt-2 text-lg opacity-80 ${
                          complianceStatus === 'critical' ? 'text-rose-800 dark:text-rose-300' : 
                          complianceStatus === 'warning' ? 'text-amber-800 dark:text-amber-300' : 
                          'text-emerald-800 dark:text-emerald-300'
                        }`}>
                          {complianceStatus === 'critical' ? 'Content contains high-risk claims or prohibited terminology.' : 
                           complianceStatus === 'warning' ? 'Potential missing information or ambiguous claims found.' : 
                           'All compliance checks passed successfully.'}
                        </p>
                     </div>
                  </div>
                )}

                {/* Report Grid */}
                {structuredReport ? (
                  <div className="grid grid-cols-1 gap-6">
                    {structuredReport.map((sec, i) => {
                      const isIssues = sec.title.toLowerCase().includes("issue");
                      const isMissing = sec.title.toLowerCase().includes("missing");
                      const isResult = sec.title.toLowerCase().includes("result");

                      let cardStyle = "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800";
                      let headerStyle = "bg-slate-50/80 dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-800 dark:text-white";
                      let iconBg = `bg-${sec.color}-100 text-${sec.color}-600 dark:bg-${sec.color}-900/30 dark:text-${sec.color}-300`;

                      if (isIssues) {
                        cardStyle = "bg-rose-50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-800 shadow-md shadow-rose-100 dark:shadow-none";
                        headerStyle = "bg-rose-100/50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200";
                        iconBg = "bg-rose-200 text-rose-700 dark:bg-rose-800 dark:text-rose-300";
                      } else if (isMissing) {
                        cardStyle = "bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800";
                        headerStyle = "bg-amber-100/50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200";
                        iconBg = "bg-amber-200 text-amber-700 dark:bg-amber-800 dark:text-amber-300";
                      }

                      return (
                        <div key={i} className={`rounded-[2rem] border shadow-sm overflow-hidden transition-all hover:scale-[1.005] ${cardStyle}`}>
                           <div className={`px-8 py-5 border-b flex items-center gap-4 ${headerStyle}`}>
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm shadow-sm ${iconBg}`}>
                                <sec.icon className="w-5 h-5" />
                              </div>
                              <h4 className="text-xs font-black uppercase tracking-widest">{sec.title}</h4>
                           </div>
                           <div className="p-8 md:p-10">
                              <div className="prose prose-sm dark:prose-invert max-w-none">
                                <pre className="whitespace-pre-wrap font-sans text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-300">
                                    {sec.content}
                                </pre>
                              </div>
                           </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm p-12 text-center">
                    <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-700 dark:text-slate-300 text-left max-w-full">
                      {cleanMarkdown(verificationReport as string)}
                    </pre>
                  </div>
                )}
             </div>
          )}

          {/* Grammar Mode Results */}
          {activeTab === 'grammar' && localGrammarResult && (
             <div className="space-y-8">
                {/* Stats Row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                   <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center gap-1 hover:border-indigo-200 transition-colors">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tone Shift</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">{localGrammarResult.tone_shift}</span>
                   </div>
                   <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center gap-1 hover:border-emerald-200 transition-colors">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Improvements</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{localGrammarResult.improvements.length} Fixes</span>
                   </div>
                   <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center gap-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Character Count</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300 text-sm">{localGrammarResult.corrected_text.length}</span>
                   </div>
                   <div className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col items-center justify-center text-center gap-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Language</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300 text-sm uppercase">{language}</span>
                   </div>
                </div>

                {/* Comparison View */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
                   {/* Arrow Connector for Desktop */}
                   <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 items-center justify-center z-10 shadow-lg text-slate-400">
                      <ArrowRight className="w-5 h-5" />
                   </div>

                   {/* Original */}
                   <div className="bg-rose-50/50 dark:bg-rose-900/5 rounded-[2.5rem] p-8 border border-rose-100 dark:border-rose-800/50 flex flex-col h-full min-h-[400px]">
                      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-rose-100 dark:border-rose-800/50">
                         <div className="w-10 h-10 bg-rose-100 dark:bg-rose-900 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center text-sm shadow-sm">
                            <FileX className="w-5 h-5" />
                         </div>
                         <div>
                            <h4 className="text-xs font-black uppercase tracking-widest text-rose-800 dark:text-rose-300">Original Text</h4>
                            <span className="text-[10px] font-bold text-rose-400">Before Optimization</span>
                         </div>
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <p className="text-slate-600 dark:text-slate-400 text-base leading-relaxed whitespace-pre-wrap font-medium">
                            {localGrammarResult.original_text}
                        </p>
                      </div>
                   </div>

                   {/* Rewritten */}
                   <div className="bg-emerald-50/50 dark:bg-emerald-900/5 rounded-[2.5rem] p-8 border border-emerald-100 dark:border-emerald-800/50 flex flex-col h-full min-h-[400px] shadow-xl shadow-emerald-50 dark:shadow-none">
                      <div className="flex items-center justify-between mb-6 pb-4 border-b border-emerald-100 dark:border-emerald-800/50">
                         <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center text-sm shadow-lg shadow-emerald-200 dark:shadow-none">
                               <FileCheck className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-xs font-black uppercase tracking-widest text-emerald-800 dark:text-emerald-300">Polished Output</h4>
                                <span className="text-[10px] font-bold text-emerald-500">Ready for Use</span>
                            </div>
                         </div>
                         <button 
                           onClick={() => handleCopy(localGrammarResult.corrected_text)} 
                           className="w-10 h-10 bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center hover:bg-emerald-50 dark:hover:bg-slate-700 transition-colors shadow-sm border border-emerald-100 dark:border-slate-700"
                           title="Copy Result"
                         >
                            <Copy className="w-5 h-5" />
                         </button>
                      </div>
                      <div className="flex-1 overflow-y-auto custom-scrollbar">
                        <p className="text-slate-800 dark:text-white text-lg leading-relaxed whitespace-pre-wrap font-bold">
                            {localGrammarResult.corrected_text}
                        </p>
                      </div>
                   </div>
                </div>

                {/* Change Log */}
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
                   <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                      <ListChecks className="w-4 h-4 text-indigo-500" /> Optimization Changelog
                   </h4>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {localGrammarResult.improvements.map((imp, i) => (
                         <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                            <div className="w-5 h-5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] font-bold">
                               {i + 1}
                            </div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 leading-snug">{imp}</span>
                         </div>
                      ))}
                   </div>
                </div>
             </div>
          )}
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}} />
    </div>
  );
};

export default ContentVerificationView;

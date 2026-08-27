
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AppMode, MasterData, Language, Theme } from './types';
import { parseProductData, detectLanguage, setDemoMode, getIsDemoMode, hasApiKey } from './geminiService';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import UploadView from './components/UploadView';
import VoiceStudioView from './components/VoiceStudioView';
import ContentVerificationView from './components/ContentVerificationView';
import PosterStudioView from './components/PosterStudioView';
import SocialMediaView from './components/SocialMediaView';
import AnalysisResultsView from './components/AnalysisResultsView';
import FileToTextView from './components/FileToTextView';
import LoginView from './components/LoginView';
import GlobalSearchModal from './components/GlobalSearchModal';
import { t } from './translations';
import { auth, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDocFromServer, setDoc, serverTimestamp, collection } from 'firebase/firestore';
import { Brain, Atom, AlertTriangle, Loader2, Database, Microscope, Sparkles, CheckCircle, History } from 'lucide-react';
import { handleFirestoreError, OperationType } from './firebase';

const LoadingScreen: React.FC<{ stage: string; language: Language; isThinking?: boolean; progress: number }> = ({ stage, language, isThinking, progress }) => {
  
  // Determine dynamic stage based on progress if not explicitly thinking
  let currentStage = stage;
  let Icon = Atom;
  let colorClass = 'bg-indigo-600';
  let shadowClass = 'shadow-[0_0_50px_rgba(79,70,229,0.35)]';
  let barClass = 'bg-gradient-to-r from-indigo-500 to-indigo-600';
  let textClass = 'text-indigo-600 dark:text-indigo-400';
  let badgeText = 'Core Engine Loaded';
  let stageLabel = t(`processing_${stage}` as any, language);

  if (isThinking) {
    Icon = Brain;
    colorClass = 'bg-gradient-to-tr from-violet-600 to-indigo-600';
    shadowClass = 'shadow-[0_0_50px_rgba(139,92,246,0.35)]';
    barClass = 'bg-gradient-to-r from-violet-500 to-indigo-500';
    textClass = 'text-violet-600 dark:text-violet-400';
    badgeText = 'Reasoning Matrix Engaged';
    stageLabel = t('processing_thinking', language);
  } else {
    if (progress < 30) {
      Icon = Database;
      colorClass = 'bg-gradient-to-tr from-blue-600 to-cyan-500';
      shadowClass = 'shadow-[0_0_50px_rgba(37,99,235,0.3)]';
      barClass = 'bg-gradient-to-r from-blue-500 to-cyan-500';
      textClass = 'text-blue-600 dark:text-blue-400';
      badgeText = 'OCR & OCR Parsing';
      stageLabel = 'Extracting Structure & Data...';
    } else if (progress < 60) {
      Icon = Microscope;
      colorClass = 'bg-gradient-to-tr from-emerald-600 to-teal-500';
      shadowClass = 'shadow-[0_0_50px_rgba(5,150,105,0.3)]';
      barClass = 'bg-gradient-to-r from-emerald-500 to-teal-500';
      textClass = 'text-emerald-600 dark:text-emerald-400';
      badgeText = 'Ingredient Toxicology DB';
      stageLabel = 'Analyzing Formula Ingredients...';
    } else if (progress < 85) {
      Icon = Sparkles;
      colorClass = 'bg-gradient-to-tr from-amber-500 to-orange-500';
      shadowClass = 'shadow-[0_0_50px_rgba(245,158,11,0.35)]';
      barClass = 'bg-gradient-to-r from-amber-500 to-orange-500';
      textClass = 'text-amber-600 dark:text-amber-400';
      badgeText = 'Synthesizing Strategies';
      stageLabel = 'Generating Creative Strategy...';
    } else {
      Icon = CheckCircle;
      colorClass = 'bg-gradient-to-tr from-indigo-600 to-violet-600';
      shadowClass = 'shadow-[0_0_50px_rgba(79,70,229,0.35)]';
      barClass = 'bg-gradient-to-r from-indigo-505 to-violet-500';
      textClass = 'text-indigo-600 dark:text-indigo-400';
      badgeText = 'Finalizing Outputs';
      stageLabel = 'Finalizing Audit Results...';
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] p-4 md:p-8 text-center animate-in fade-in duration-700 relative overflow-hidden">
      {/* Dynamic blurred radial backdrop flare */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-20 dark:opacity-30">
        <div className="w-[30rem] h-[30rem] rounded-full bg-gradient-to-tr from-indigo-500/10 to-violet-500/5 blur-[100px]"></div>
      </div>

      <div className="relative z-10 max-w-lg w-full bg-white/70 dark:bg-slate-950/60 backdrop-blur-xl border border-slate-200/50 dark:border-slate-800/50 p-8 md:p-12 rounded-3xl shadow-xl dark:shadow-2xl flex flex-col items-center gap-8">

        
        {/* Step Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/40 dark:border-slate-700/40 rounded-full shadow-sm animate-bounce">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 font-mono">{badgeText}</span>
        </div>

        {/* Orbit Visualization Sphere */}
        <div className="relative w-36 h-36 flex items-center justify-center">
          {/* Outer rotating dashed ring */}
          <div className="absolute inset-0 border border-dashed border-slate-200 dark:border-slate-800 rounded-full animate-[spin_16s_linear_infinite]"></div>
          
          {/* Secondary dotted orbit ring */}
          <div className="absolute inset-3 border border-dotted border-indigo-500/20 rounded-full animate-[spin_10s_linear_infinite_reverse]"></div>

          {/* Glowing active sector ring */}
          <div className={`absolute -inset-1 border-2 border-transparent border-t-indigo-500 dark:border-t-indigo-400 rounded-full animate-[spin_3s_cubic-bezier(0.4,0,0.2,1)_infinite] opacity-60`}></div>

          {/* Inner sphere */}
          <div className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-700 z-10 text-white ${colorClass} ${shadowClass} border border-white/20`}>
            <div className="absolute inset-0 bg-white/10 animate-ping rounded-full opacity-10"></div>
            <Icon className="text-white w-9 h-9 animate-pulse transition-all duration-500" />
          </div>
        </div>

        {/* Labels & Progress Meter */}
        <div className="space-y-5 w-full">
          <div className="space-y-1">
            <h3 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-500">
              {stageLabel}
            </h3>
            <p className="text-xs text-slate-400 font-semibold tracking-wide uppercase">AI Audit Pipeline Running</p>
          </div>
          
          <div className="space-y-2">
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800/80 rounded-full overflow-hidden relative border border-slate-100/50 dark:border-slate-700/10">
              <div 
                className={`absolute top-0 left-0 h-full transition-all duration-500 ease-out rounded-full ${barClass}`}
                style={{ width: `${progress}%` }}
              ></div>
              {/* Animated shimmer sweep */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
            </div>
            
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest px-1">
              <span className="text-slate-400">Optimization Progress</span>
              <span className={textClass}>{Math.round(progress)}% Complete</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isDemoModeApp, setIsDemoModeApp] = useState(false);
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.UPLOAD);
  const [data, setData] = useState<MasterData | null>(null);
  const [productImageUrls, setProductImageUrls] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [processingStage, setProcessingStage] = useState<'extracting' | 'validating' | 'refining' | 'verification' | 'thinking' | null>(null);
  const [progress, setProgress] = useState(0);
  
  const [errorData, setErrorData] = useState<{
    title: string;
    message: string;
    suggestion: string;
    isQuota: boolean;
  } | null>(null);

  const [language, setLanguage] = useState<Language>('en');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isThinkingEnabled, setIsThinkingEnabled] = useState(false);
  const [theme, setTheme] = useState<Theme>('light');

  const [rawInputText, setRawInputText] = useState<string>('');
  const [rawInputImages, setRawInputImages] = useState<{ data: string, mimeType: string }[]>([]);
  const [rawDocumentData, setRawDocumentData] = useState<{ data: string, mimeType: string } | undefined>(undefined);

  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);

      if (currentUser && db) {
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          await setDoc(userRef, {
            email: currentUser.email,
            displayName: currentUser.displayName,
            lastActive: serverTimestamp()
          }, { merge: true });
        } catch (err) {
          console.error("Failed to update user profile:", err);
        }
      }
    });

    async function testConnection() {
      if (!db) return;
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        console.warn("Firestore connection check failed. This is common if the database is not yet provisioned.");
      }
    }
    testConnection();

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const savedLang = localStorage.getItem('glowgen_lang') as Language;
    if (savedLang) setLanguage(savedLang);

    const savedTheme = localStorage.getItem('glowgen_theme_mode') as Theme;
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'high-contrast');
    if (theme === 'dark') root.classList.add('dark');
    else if (theme === 'high-contrast') {
      root.classList.add('dark');
      root.classList.add('high-contrast');
    }
    localStorage.setItem('glowgen_theme_mode', theme);
  }, [theme]);

  const handleDataUpdate = useCallback((updates: Partial<MasterData>) => {
    if (data) setData(prev => prev ? { ...prev, ...updates } : null);
  }, [data]);

  const handleClearSession = useCallback(() => {
    setData(null);
    setRawInputText('');
    setRawInputImages([]);
    setProductImageUrls([]);
    setRawDocumentData(undefined);
    setErrorData(null);
    setCurrentMode(AppMode.UPLOAD);
    setDemoMode(false); 
  }, []);

  const startProgressSimulation = () => {
    setProgress(0);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    progressIntervalRef.current = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev;
        return Math.min(prev + (90 - prev) / 50 + 0.5, 90);
      });
    }, 100);
  };

  const stopProgressSimulation = () => {
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    setProgress(100);
  };

  const handleUpload = useCallback(async (
    text: string, 
    productImages?: { data: string, mimeType: string }[], 
    productPreviews?: string[],
    thinkingMode?: boolean,
    forcedLanguage?: Language,
    documentData?: { data: string, mimeType: string }
  ) => {
    setIsLoading(true);
    startProgressSimulation();
    setErrorData(null);
    
    const isDemoTrigger = text === "DEMO_MODE_TRIGGER";
    if (isDemoTrigger) setDemoMode(true);

    if (!isDemoTrigger) {
        if (text !== undefined) setRawInputText(text);
        if (productImages !== undefined) setRawInputImages(productImages);
        if (productPreviews !== undefined) setProductImageUrls(productPreviews);
        if (documentData !== undefined) setRawDocumentData(documentData);
    } else {
        setRawInputText("DEMO_MODE_TRIGGER");
        setRawInputImages([]);
        setProductImageUrls([]);
        setRawDocumentData(undefined);
    }
    
    if (thinkingMode !== undefined) setIsThinkingEnabled(thinkingMode);

    const targetLang = forcedLanguage || language;
    const docToUse = documentData || rawDocumentData;

    try {
      if (text && text.length > 20 && !isDemoTrigger) {
        const detected = await detectLanguage(text);
        if (detected !== language) {
          setLanguage(detected);
          localStorage.setItem('glowgen_lang', detected);
        }
      }

      setProcessingStage(thinkingMode ? 'thinking' : 'extracting');
      setProgress(10); 

      const effectiveText = isDemoTrigger ? text : (text || rawInputText);

      // We've merged the extraction and validation into a single comprehensive call
      // to reduce latency and round-trips.
      const parsedData = await parseProductData(
        effectiveText, 
        productImages || rawInputImages, 
        targetLang, 
        thinkingMode, 
        docToUse
      );
      
      setProgress(95);
      setData(parsedData);
      setCurrentMode(AppMode.ANALYSIS_RESULTS);

      // Save to Firestore if user is logged in
      if (user && db) {
        try {
          const analysisId = `analysis_${Date.now()}`;
          const analysisRef = doc(db, 'analyses', analysisId);
          await setDoc(analysisRef, {
            userId: user.uid,
            createdAt: serverTimestamp(),
            data: parsedData,
            productName: parsedData.product_identity.name || 'Untitled Product',
            category: parsedData.product_identity.category || 'Uncategorized'
          });
          console.log("Analysis saved to Firestore:", analysisId);
        } catch (err) {
          console.error("Failed to save analysis:", err);
          // Don't interrupt flow if save fails, but log it
        }
      }
    } catch (err: any) {
      console.error("Pipeline Error:", err);
      
      if (err.friendlyData) {
        setErrorData(err.friendlyData);
      } else {
        const msg = err.message || '';
        const isSizeLimit = msg.includes('size exceeds') || msg.includes('Document size');
        const isQuota = msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED');
        
        setErrorData({
          title: isSizeLimit ? "File Size Limit Exceeded" : isQuota ? "Usage Quota Exceeded" : "Analysis Interrupted",
          message: isSizeLimit 
            ? "File too large (Max 50MB)."
            : isQuota 
              ? "API rate limit reached."
              : (msg || t('error_parsing', language)),
          suggestion: isQuota
              ? "Please try Demo Mode."
              : "Check your inputs and try again.",
          isQuota: isQuota
        });
      }
    } finally {
      stopProgressSimulation();
      setTimeout(() => {
        setIsLoading(false);
        setProcessingStage(null);
      }, 500);
    }
  }, [language, rawInputText, rawInputImages, rawDocumentData]);

  const handleRetry = () => {
    handleUpload(
        rawInputText, 
        rawInputImages, 
        productImageUrls, 
        isThinkingEnabled, 
        language, 
        rawDocumentData
    );
  };

  const renderContent = () => {
    if (isLoading && currentMode !== AppMode.UPLOAD) {
      return <LoadingScreen stage={processingStage || 'refining'} language={language} isThinking={processingStage === 'thinking' || isThinkingEnabled} progress={progress} />;
    }

    if (errorData) {
      return (
        <div className="flex items-center justify-center min-h-[60vh] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-rose-100 dark:border-rose-900/30 p-10 max-w-lg w-full text-center shadow-2xl">
            <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/20 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{errorData.title}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">{errorData.message}</p>
            
            <div className="flex flex-col gap-3">
              <button onClick={handleRetry} className="w-full py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs uppercase tracking-widest hover:scale-[1.02] transition-transform">
                Try Again
              </button>
              <button onClick={() => setCurrentMode(AppMode.UPLOAD)} className="mt-2 text-xs font-bold text-slate-400 hover:text-slate-600">
                Cancel
              </button>
            </div>
          </div>
        </div>
      );
    }

    // Router Logic
    return (
      <div className="animate-in fade-in duration-700 slide-in-from-bottom-2 h-full">
        {(() => {
          switch (currentMode) {
            case AppMode.UPLOAD: 
                return <UploadView 
                    onUpload={handleUpload} 
                    isLoading={isLoading} 
                    language={language} 
                    isThinkingEnabled={isThinkingEnabled} 
                    setIsThinkingEnabled={setIsThinkingEnabled} 
                    setCurrentMode={setCurrentMode}
                    onClearSession={handleClearSession}
                />;
            
            // Unified Results View (Handles all analysis tabs)
            case AppMode.ANALYSIS_RESULTS:
            case AppMode.SNAPSHOT:
            case AppMode.INGREDIENT_ANALYSIS:
            case AppMode.PRODUCT_DESCRIPTION:
            case AppMode.USAGE_SAFETY:
            case AppMode.MARKETING_COPY:
            case AppMode.SELLING_TACTICS:
                return data ? <AnalysisResultsView data={data} language={language} productImageUrls={productImageUrls} onUpdate={handleDataUpdate} /> : null;

            // Utilities
            case AppMode.VOICE_STUDIO: return <VoiceStudioView language={language} />;
            case AppMode.CONTENT_VERIFICATION: return <ContentVerificationView language={language} />;
            case AppMode.POSTER_STUDIO: return <PosterStudioView language={language} />;
            case AppMode.SOCIAL_MEDIA: return <SocialMediaView language={language} />;
            case AppMode.FILE_TO_TEXT: return <FileToTextView language={language} />;
            
            default: return null;
          }
        })()}
      </div>
    );
  };

  if (!isAuthReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!user && !isDemoModeApp) {
    return <LoginView onLoginSuccess={() => isDemoModeApp ? null : setIsDemoModeApp(true)} />;
  }

  return (
    <div className={`flex h-[100dvh] selection:bg-indigo-100 dark:selection:bg-indigo-900 selection:text-indigo-900 dark:selection:text-indigo-100 ${language === 'kh' ? 'font-khmer' : ''} bg-white dark:bg-slate-950 overflow-hidden transition-colors duration-500`}>
      <Sidebar 
        currentMode={currentMode} 
        setCurrentMode={(mode) => { setCurrentMode(mode); setIsSidebarOpen(false); }} 
        hasData={!!data} 
        data={data} 
        language={language} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        onClearSession={handleClearSession}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden relative">
        <Header 
          language={language} 
          setLanguage={(l) => { setLanguage(l); localStorage.setItem('glowgen_lang', l); }} 
          onMenuClick={() => setIsSidebarOpen(true)}
          theme={theme}
          setTheme={setTheme}
          currentMode={currentMode}
          onSearchClick={() => setIsSearchOpen(true)}
        />
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-6 w-full mx-auto max-w-[1600px] overflow-x-hidden pb-safe">
          {renderContent()}
        </main>
      </div>

      <GlobalSearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        data={data} 
        rawInputText={rawInputText} 
        onNavigate={(mode) => setCurrentMode(mode)}
        language={language}
      />
    </div>
  );
};

export default App;

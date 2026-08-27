import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { Sparkles, AlertCircle, Loader2, ShieldAlert } from 'lucide-react';
import { setDemoMode } from '../geminiService';

interface LoginViewProps {
  onLoginSuccess: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setIsLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      onLoginSuccess();
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing.');
      } else if (err.code === 'auth/network-request-failed') {
        setError('Network request failed. This often happens if third-party cookies are blocked or when running inside a preview iframe. Try opening the app in a new tab, or use Demo Mode below.');
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoMode = () => {
    setDemoMode(true);
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#02040a] p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-8 animate-in fade-in zoom-in duration-500">
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            GlowGen AI Studio
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Welcome! Please sign in to continue.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-100 dark:border-rose-800 rounded-2xl flex flex-col items-start gap-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>
            </div>
            {error.includes("new tab") && (
              <button 
                onClick={() => window.open(window.location.href, '_blank')}
                className="ml-7 mt-1 px-3 py-1.5 bg-rose-100 hover:bg-rose-200 dark:bg-rose-800 dark:hover:bg-rose-700 text-rose-700 dark:text-rose-200 rounded-lg text-xs font-bold transition-colors"
                type="button"
              >
                Open in New Tab
              </button>
            )}
          </div>
        )}

        <div className="space-y-5">
          <button
            onClick={handleGoogleLogin}
            disabled={isLoading}
            className="w-full py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-white rounded-xl font-bold text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-sm"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
            )}
            Sign in with Google
          </button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center text-slate-200 dark:text-slate-800"><span className="w-full border-t border-current"></span></div>
            <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400"><span className="bg-white dark:bg-slate-900 px-4">Limited Access</span></div>
          </div>
          
          <button
            onClick={handleDemoMode}
            className="group w-full py-4 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 border border-indigo-100 dark:border-indigo-800/30 shadow-sm"
          >
            <ShieldAlert className="w-4 h-4 group-hover:scale-110 transition-transform" />
            Explore Version (No API Key)
          </button>
        </div>

      </div>
    </div>
  );
};

export default LoginView;

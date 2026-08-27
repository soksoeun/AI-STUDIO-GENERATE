
import React, { useState, useRef, useEffect } from 'react';
import { Language } from '../types';
import { t } from '../translations';
import { transcribeAudio, transcribeAudioStream, generateSpeech, generateMultiSpeakerSpeech, getIsDemoMode } from '../geminiService';
import { Mic, Trash2, Download, UploadCloud, Copy, AlertCircle, User, CheckCircle2, Loader2, Activity, Plus, X, Play, Square, Settings2, Sparkles, ShieldAlert } from 'lucide-react';

interface VoiceStudioViewProps {
  language: Language;
}

interface TranscriptionItem {
  id: string;
  file: File;
  status: 'idle' | 'processing' | 'completed' | 'error';
  text: string | null;
  detectedLanguage?: string;
  progress: number;
  errorMsg?: string;
  isExpanded: boolean;
  timestamp: number;
}

const VoiceStudioView: React.FC<VoiceStudioViewProps> = ({ language }) => {
  const [activeTab, setActiveTab] = useState<'v2t' | 't2v' | 'clone'>('v2t');
  
  const [transcriptionQueue, setTranscriptionQueue] = useState<TranscriptionItem[]>([]);
  
  // T2V State
  const [synthesisMode, setSynthesisMode] = useState<'single' | 'conversation'>('single');
  const [inputText, setInputText] = useState('');
  const [conversationLines, setConversationLines] = useState<{id: string, speaker: string, text: string}[]>([
    { id: '1', speaker: 'Srey Neang', text: 'Hello, welcome to our studio.' },
    { id: '2', speaker: 'Dara', text: 'Thank you! It is great to be here.' }
  ]);

  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(0);
  const [selectedVoice, setSelectedVoice] = useState('Srey Neang');
  
  const [importError, setImportError] = useState<{title: string, message: string} | null>(null);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cloning State
  const [customVoices, setCustomVoices] = useState<{name: string, id: string, sampleBlob?: Blob, sampleUrl?: string}[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [cloneVoiceName, setCloneVoiceName] = useState('');
  const [cloneVoiceTranscript, setCloneVoiceTranscript] = useState('');
  const [isCloning, setIsCloning] = useState(false);
  const [isGeneratingTranscript, setIsGeneratingTranscript] = useState(false);
  
  // Clone testing states
  const [cloneTTSInput, setCloneTTSInput] = useState<{ [id: string]: string }>({});
  const [cloneTTSAudio, setCloneTTSAudio] = useState<{ [id: string]: string }>({});
  const [cloneTTSLoading, setCloneTTSLoading] = useState<{ [id: string]: boolean }>({});
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const recordingIntervalRef = useRef<any>(null);
  const cloneFileInputRef = useRef<HTMLInputElement>(null);

  const MAX_FILE_SIZE_MB = 20;

  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) clearInterval(recordingIntervalRef.current);
      customVoices.forEach(v => {
        if (v.sampleUrl) URL.revokeObjectURL(v.sampleUrl);
      });
      if (generatedAudioUrl) URL.revokeObjectURL(generatedAudioUrl);
    };
  }, []);

  // --- V2T Handlers ---
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newItems: TranscriptionItem[] = [];
      Array.from(files).forEach((file: File) => {
        if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setImportError({ title: "File too large", message: `File ${file.name} skipped (Limit 20MB)` });
            return;
        }
        newItems.push({
            id: crypto.randomUUID(),
            file,
            status: 'idle',
            text: null,
            progress: 0,
            isExpanded: false,
            timestamp: Date.now()
        });
      });
      setTranscriptionQueue(prev => [...prev, ...newItems]);
    }
    // Clear input so same files can be selected again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleTranscribeItem = async (id: string) => {
    const item = transcriptionQueue.find(i => i.id === id);
    if (!item) return;
    setTranscriptionQueue(prev => prev.map(i => i.id === id ? { ...i, status: 'processing', text: '' } : i));

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = (event.target?.result as string).split(',')[1];
        try {
          const result = await transcribeAudioStream(base64Data, item.file.type, (chunk) => {
             setTranscriptionQueue(prev => prev.map(i => i.id === id ? { ...i, text: (i.text || '') + chunk } : i));
          });
          setTranscriptionQueue(prev => prev.map(i => i.id === id ? { ...i, status: 'completed', text: result.text, detectedLanguage: result.language, isExpanded: true } : i));
        } catch (error: any) {
          setTranscriptionQueue(prev => prev.map(i => i.id === id ? { ...i, status: 'error', errorMsg: "Failed to process audio." } : i));
        }
      };
      reader.readAsDataURL(item.file);
    } catch (e) {
      console.error(e);
    }
  };

  const handleExportAll = () => {
    const completedItems = transcriptionQueue.filter(i => i.status === 'completed');

    if (completedItems.length === 0) return;

    const content = completedItems.map((item, index) => {
      const textContent = item.text || '(No transcription generated)';
      const dateStr = new Date(item.timestamp).toLocaleString();
      return `[RECORDING ${index + 1}]\nFile: ${item.file.name}\nDate: ${dateStr}\nLanguage: ${item.detectedLanguage || 'Auto'}\n----------------------------------------\n${textContent}\n\n`;
    }).join('========================================\n\n');

    try {
        const element = document.createElement("a");
        const file = new Blob([content], {type: 'text/plain;charset=utf-8'});
        element.href = URL.createObjectURL(file);
        element.download = `transcriptions_export_${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    } catch (e: any) {
        console.error("Export failed:", e);
        setImportError({ title: "Export Failed", message: e.message || "Failed to create export file." });
    }
  };

  const handleClearAll = () => {
    if (transcriptionQueue.length === 0) return;
    setShowConfirmClear(true);
  };

  const confirmClearAll = () => {
    setTranscriptionQueue([]);
    // Reset the file input to ensure clean state
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setShowConfirmClear(false);
  };

  // --- T2V Handlers ---
  const handleGenerateAudio = async () => {
    if (synthesisMode === 'single' && !inputText) return;
    if (synthesisMode === 'conversation' && conversationLines.length === 0) return;

    setIsGenerating(true);
    setGenProgress(0);
    setGeneratedAudioUrl(null);
    setImportError(null);
    const interval = setInterval(() => setGenProgress(prev => Math.min(prev + 5, 90)), 200);

    try {
      let base64Audio = '';
      
      if (synthesisMode === 'single') {
        base64Audio = await generateSpeech(inputText, selectedVoice);
      } else {
        // Filter out empty lines
        const validLines = conversationLines.filter(l => l.text.trim().length > 0);
        if (validLines.length === 0) throw new Error("Please enter some text for the conversation.");
        
        base64Audio = await generateMultiSpeakerSpeech(validLines.map(l => ({
            speaker: l.speaker,
            text: l.text
        })));
      }

      clearInterval(interval);
      setGenProgress(100);
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'audio/mp3' });
      setGeneratedAudioUrl(URL.createObjectURL(blob));
    } catch (e: any) {
      clearInterval(interval);
      setImportError({ title: "Error", message: e.message || "Speech synthesis failed." });
    } finally {
      setIsGenerating(false);
    }
  };

  const addConversationLine = () => {
    setConversationLines(prev => [
        ...prev, 
        { id: crypto.randomUUID(), speaker: prev.length > 0 ? (prev[prev.length-1].speaker === 'Srey Neang' ? 'Dara' : 'Srey Neang') : 'Srey Neang', text: '' }
    ]);
  };

  const removeConversationLine = (id: string) => {
    setConversationLines(prev => prev.filter(l => l.id !== id));
  };

  const updateConversationLine = (id: string, field: 'speaker' | 'text', value: string) => {
    setConversationLines(prev => prev.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  // --- Cloning Handlers ---
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => Object.keys(event.data).length > 0 && event.data.size > 0 ? audioChunksRef.current.push(event.data) : null;
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      setRecordedAudio(null);
      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      setImportError({ title: "Microphone Access Denied", message: err.message || "Cannot access microphone properties. Allow permissions carefully." });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(recordingIntervalRef.current);
    }
  };

  const handleCloneFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRecordedAudio(file);
      if (cloneFileInputRef.current) cloneFileInputRef.current.value = '';
    }
  };

  const handleCloneTextUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result && typeof event.target.result === 'string') {
          setCloneVoiceTranscript(event.target.result);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleGenerateTranscript = async () => {
    if (!recordedAudio) return;
    setIsGeneratingTranscript(true);
    setImportError(null);
    try {
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          resolve(base64String.split(',')[1]); 
        };
        reader.onerror = reject;
        reader.readAsDataURL(recordedAudio);
      });
      
      const mimeType = recordedAudio.type || 'audio/webm';
      const result = await transcribeAudio(base64Data, mimeType);
      
      if (result && result.text) {
          setCloneVoiceTranscript(result.text);
      }
    } catch (err: any) {
      console.error(err);
      setImportError({ title: "Transcription Failed", message: err.message || "Failed to generate transcript from the audio sample." });
    } finally {
      setIsGeneratingTranscript(false);
    }
  };

  const handleCreateClone = async () => {
    // If they provided text but no valid name, auto-generate a name
    const finalVoiceName = cloneVoiceName.trim() || `Cloned Voice ${customVoices.length + 1}`;
    if (!recordedAudio) return;
    
    setIsCloning(true);
    setImportError(null);
    try {
      // Simulate cloning process setup
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const newVoiceId = crypto.randomUUID();
      const newVoice = {
        id: newVoiceId,
        name: finalVoiceName,
        sampleBlob: recordedAudio,
        sampleUrl: URL.createObjectURL(recordedAudio),
        transcript: cloneVoiceTranscript.trim()
      };
      
      setCustomVoices(prev => [...prev, newVoice]);
      
      // If there is text to speak, generate it immediately
      if (cloneVoiceTranscript.trim()) {
        setCloneTTSLoading(prev => ({ ...prev, [newVoiceId]: true }));
        // Just directly call generateSpeech. 
        // In a real API, the sampleBlob would be sent. For this demo, we use the name and text.
        const audioUrl = await generateSpeech(cloneVoiceTranscript.trim(), finalVoiceName);
        
        const binaryString = atob(audioUrl);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const blob = new Blob([bytes], { type: 'audio/mp3' });
        const objectUrl = URL.createObjectURL(blob);
        
        setCloneTTSAudio(prev => ({ ...prev, [newVoiceId]: objectUrl }));
        setCloneTTSInput(prev => ({ ...prev, [newVoiceId]: cloneVoiceTranscript.trim() }));
        setCloneTTSLoading(prev => ({ ...prev, [newVoiceId]: false }));
      }
      
      setCloneVoiceName('');
      setCloneVoiceTranscript('');
      setRecordedAudio(null);
      setSelectedVoice(newVoice.name); // Auto select the new clone
    } catch (e: any) {
      console.error(e);
      setImportError({ title: "Failed to Clone & Generate", message: e.message || "An error occurred during voice cloning." });
    } finally {
      setIsCloning(false);
    }
  };

  const handleDeleteClone = (id: string) => {
    setCustomVoices(prev => {
      const filtered = prev.filter(v => v.id !== id);
      const toDelete = prev.find(v => v.id === id);
      if (toDelete?.sampleUrl) URL.revokeObjectURL(toDelete.sampleUrl);
      if (selectedVoice === toDelete?.name) setSelectedVoice(voices[0].name);
      return filtered;
    });
  };

  const handleTestCloneVoice = async (voiceId: string, voiceName: string) => {
    const text = cloneTTSInput[voiceId] || "Hello, this is a test of my cloned voice.";
    setCloneTTSLoading(prev => ({ ...prev, [voiceId]: true }));
    try {
      const audioUrl = await generateSpeech(text, voiceName);
      
      const binaryString = atob(audioUrl);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
      const blob = new Blob([bytes], { type: 'audio/mp3' });
      const objectUrl = URL.createObjectURL(blob);
      
      setCloneTTSAudio(prev => ({ ...prev, [voiceId]: objectUrl }));
    } catch (e: any) {
      console.error(e);
      setImportError({ title: "Synthesis Failed", message: e.message || "Failed to generate speech." });
    } finally {
      setCloneTTSLoading(prev => ({ ...prev, [voiceId]: false }));
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const voices = [
    { name: 'Srey Neang', gender: 'Female', style: 'Polite' },
    { name: 'Srey Sopha', gender: 'Female', style: 'Soft' },
    { name: 'Dara', gender: 'Male', style: 'Formal' },
    { name: 'Vannak', gender: 'Male', style: 'Warm' },
    { name: 'Pich', gender: 'Boy', style: 'Young' },
    { name: 'Mala', gender: 'Girl', style: 'Young' }
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-24 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-8 border-b border-slate-200/60 dark:border-slate-800">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-violet-50 dark:bg-violet-900/20 border border-violet-100 dark:border-violet-800 rounded-full">
             <Mic className="w-3 h-3 text-violet-600 dark:text-violet-400" />
             <span className="text-[10px] font-black text-violet-600 dark:text-violet-400 uppercase tracking-widest font-mono">Audio Engine</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
            {t('voice_studio', language)}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">{t('voice_studio_subtitle', language)}</p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
            {activeTab === 'v2t' && transcriptionQueue.length > 0 && (
                <button 
                    onClick={handleClearAll}
                    className="px-6 py-3.5 bg-white dark:bg-slate-800 text-rose-500 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-rose-50 dark:hover:bg-rose-900/20 hover:border-rose-200 transition-all shadow-sm flex items-center gap-3"
                >
                    <Trash2 className="w-4 h-4" />
                    Clear All
                </button>
            )}

            {activeTab === 'v2t' && transcriptionQueue.some(i => i.status === 'completed') && (
                <button 
                    onClick={handleExportAll}
                    className="px-6 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] transition-transform shadow-xl flex items-center gap-3"
                >
                    <Download className="w-4 h-4" />
                    Export All
                </button>
            )}
        </div>
      </div>

      {/* Mode Toggle */}
      {showConfirmClear && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
           <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
              <h3 className="text-xl font-bold mb-2">Clear All Recordings?</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">This will permanently delete all transcription history in this session.</p>
              <div className="flex gap-3">
                 <button onClick={() => setShowConfirmClear(false)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-200 transition-colors">Cancel</button>
                 <button onClick={confirmClearAll} className="flex-1 py-3 bg-rose-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-rose-700 transition-colors">Clear All</button>
              </div>
           </div>
        </div>
      )}

      <div className="flex p-1.5 bg-slate-100/80 dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl w-full max-w-2xl border border-slate-200 dark:border-slate-800 flex-wrap">
        <button
          onClick={() => setActiveTab('v2t')}
          className={`flex-[1_0_30%] min-w-0 py-3 px-3 md:px-6 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap overflow-hidden text-ellipsis ${
            activeTab === 'v2t' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-white ring-1 ring-black/5' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Transcription
        </button>
        <button
          onClick={() => setActiveTab('t2v')}
          className={`flex-[1_0_30%] min-w-0 py-3 px-3 md:px-6 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap overflow-hidden text-ellipsis ${
            activeTab === 't2v' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-white ring-1 ring-black/5' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Synthesis
        </button>
        <button
          onClick={() => setActiveTab('clone')}
          className={`flex-[1_0_30%] min-w-0 py-3 px-3 md:px-6 rounded-xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap overflow-hidden text-ellipsis ${
            activeTab === 'clone' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-white ring-1 ring-black/5' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          Voice Cloning
        </button>
      </div>

      <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'v2t' ? (
          <div className="grid grid-cols-1 gap-8">
            <div 
                onClick={() => fileInputRef.current?.click()}
                className="bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800 p-16 flex flex-col items-center justify-center gap-6 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer group"
            >
                <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 rounded-3xl flex items-center justify-center text-4xl group-hover:scale-110 transition-transform shadow-sm">
                    <UploadCloud className="w-10 h-10" />
                </div>
                <div className="text-center space-y-2">
                    <h4 className="text-xl font-bold text-slate-800 dark:text-slate-100">Upload Audio Files</h4>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">MP3, WAV, M4A (Max 20MB)</p>
                </div>
                <input ref={fileInputRef} type="file" accept="audio/*" multiple className="hidden" onChange={handleAudioUpload} />
            </div>

            {/* Queue */}
            {transcriptionQueue.length > 0 && (
                <div className="space-y-4">
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Processing Queue</h3>
                    {transcriptionQueue.map(item => (
                        <div key={item.id} className="bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-5">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg ${
                                        item.status === 'completed' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                                        item.status === 'processing' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30' :
                                        'bg-slate-100 text-slate-500 dark:bg-slate-800'
                                    }`}>
                                        {item.status === 'processing' ? <Loader2 className="w-5 h-5 animate-spin" /> : 
                                         item.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : 
                                         <Mic className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-base text-slate-800 dark:text-white">{item.file.name}</h4>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${
                                                item.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                                            }`}>{item.status}</span>
                                            {item.detectedLanguage && <span className="text-[9px] font-bold text-slate-400 uppercase">Detect: {item.detectedLanguage}</span>}
                                        </div>
                                    </div>
                                </div>
                                {item.status === 'idle' && (
                                    <button 
                                        onClick={() => handleTranscribeItem(item.id)} 
                                        className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 dark:shadow-none"
                                    >
                                        Start
                                    </button>
                                )}
                            </div>
                            {item.text && (
                                <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800/50">
                                    <p className="text-sm text-slate-600 dark:text-slate-300 font-medium leading-relaxed whitespace-pre-wrap font-sans">
                                        {item.text}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
          </div>
        ) : activeTab === 't2v' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
             {/* Left: Controls */}
             <div className="lg:col-span-4 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8">
                    {/* Synthesis Mode Switch */}
                    <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                        <button 
                            onClick={() => setSynthesisMode('single')}
                            className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                                synthesisMode === 'single' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-white' : 'text-slate-400'
                            }`}
                        >
                            Single Voice
                        </button>
                        <button 
                            onClick={() => setSynthesisMode('conversation')}
                            className={`flex-1 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                                synthesisMode === 'conversation' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-white' : 'text-slate-400'
                            }`}
                        >
                            Conversation
                        </button>
                    </div>

                    {synthesisMode === 'single' && (
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
                                <User className="w-4 h-4 text-indigo-500" /> Voice Persona
                            </h3>
                            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                                {/* Custom Voices First */}
                                {customVoices.map(v => (
                                    <button
                                        key={v.id}
                                        onClick={() => setSelectedVoice(v.name)}
                                        className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden group ${
                                            selectedVoice === v.name 
                                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none' 
                                            : 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-100 dark:border-indigo-800/30 text-indigo-900 dark:text-indigo-200 hover:bg-white hover:border-indigo-300 dark:hover:border-indigo-600'
                                        }`}
                                    >
                                        <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-indigo-500/20 to-transparent rounded-bl-3xl"></div>
                                        <div className="flex justify-between items-start mb-2 relative z-10">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                                                selectedVoice === v.name ? 'bg-white/20 text-white' : 'bg-white dark:bg-slate-800 shadow-sm text-indigo-500'
                                            }`}>
                                                <Settings2 className="w-4 h-4" />
                                            </div>
                                            {selectedVoice === v.name && <CheckCircle2 className="w-4 h-4 text-white" />}
                                        </div>
                                        <span className={`text-[10px] font-black uppercase block tracking-wider relative z-10 truncate ${selectedVoice === v.name ? 'text-white' : 'text-indigo-900 dark:text-indigo-300'}`}>{v.name}</span>
                                        <span className={`text-[9px] font-medium relative z-10 ${selectedVoice === v.name ? 'text-indigo-200' : 'text-indigo-600/70 dark:text-indigo-400/80'}`}>Custom Clone</span>
                                        
                                        <div 
                                            onClick={(e) => { e.stopPropagation(); handleDeleteClone(v.id); }}
                                            className={`absolute bottom-3 right-3 p-1.5 rounded-lg transition-colors z-20 opacity-0 group-hover:opacity-100 ${
                                                selectedVoice === v.name 
                                                ? 'bg-indigo-500/50 hover:bg-indigo-500 text-white' 
                                                : 'bg-indigo-200/50 dark:bg-indigo-800/50 text-indigo-600 dark:text-indigo-300 hover:bg-rose-100 dark:hover:bg-rose-900/30 hover:text-rose-500'
                                            }`}
                                            title="Delete Voice"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </div>
                                    </button>
                                ))}
                                {/* Default Voices */}
                                {voices.map(v => (
                                    <button
                                        key={v.name}
                                        onClick={() => setSelectedVoice(v.name)}
                                        className={`p-4 rounded-2xl border text-left transition-all ${
                                            selectedVoice === v.name 
                                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none' 
                                            : 'bg-slate-50 dark:bg-slate-800/50 border-transparent text-slate-500 hover:bg-white hover:border-slate-200 dark:hover:border-slate-700'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs ${
                                                selectedVoice === v.name ? 'bg-white/20 text-white' : 'bg-white dark:bg-slate-700 shadow-sm'
                                            }`}>
                                                <User className="w-4 h-4" />
                                            </div>
                                            {selectedVoice === v.name && <CheckCircle2 className="w-4 h-4 text-white" />}
                                        </div>
                                        <span className="text-[10px] font-black uppercase block tracking-wider">{v.name}</span>
                                        <span className={`text-[9px] font-medium ${selectedVoice === v.name ? 'text-indigo-200' : 'text-slate-400'}`}>{v.style}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    
                    {synthesisMode === 'conversation' && (
                        <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-3xl border border-indigo-100 dark:border-indigo-800/30">
                            <h3 className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2">
                                Multi-Speaker Mode
                            </h3>
                            <p className="text-xs text-indigo-800 dark:text-indigo-200 leading-relaxed">
                                Create a dialogue between multiple characters. The AI will generate a seamless conversation using different voices for each speaker.
                            </p>
                        </div>
                    )}

                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                        <button 
                            onClick={handleGenerateAudio}
                            disabled={isGenerating || (synthesisMode === 'single' ? !inputText : conversationLines.length === 0)}
                            className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-200 dark:hover:shadow-none transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:shadow-none active:scale-95"
                        >
                            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                            Generate Speech
                        </button>
                    </div>
                    {importError && (
                        <p className="text-xs text-rose-500 font-bold text-center bg-rose-50 dark:bg-rose-900/20 p-3 rounded-xl border border-rose-100">{importError.message}</p>
                    )}
                </div>
             </div>

             {/* Right: Input & Player */}
             <div className="lg:col-span-8 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm h-full flex flex-col">
                    
                    {synthesisMode === 'single' ? (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Script Input</label>
                                <span className="text-[10px] font-bold text-slate-300">{inputText.length} chars</span>
                            </div>
                            <textarea 
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                                placeholder="Enter text to synthesize..."
                                className="w-full flex-1 min-h-[300px] p-0 bg-transparent border-none focus:ring-0 text-xl md:text-2xl font-medium text-slate-700 dark:text-slate-200 resize-none placeholder:text-slate-300 leading-relaxed"
                            />
                        </>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Conversation Script</label>
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => setConversationLines([])}
                                        className="text-[10px] font-bold text-rose-500 hover:text-rose-600 uppercase tracking-wider flex items-center gap-1"
                                    >
                                        <Trash2 className="w-3 h-3" /> Clear
                                    </button>
                                    <button 
                                        onClick={addConversationLine}
                                        className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-wider flex items-center gap-1"
                                    >
                                        <Plus className="w-3 h-3" /> Add Line
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                {conversationLines.map((line, index) => (
                                    <div key={line.id} className="flex gap-3 group">
                                        <div className="w-32 flex-shrink-0">
                                            <select 
                                                value={line.speaker}
                                                onChange={(e) => updateConversationLine(line.id, 'speaker', e.target.value)}
                                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                            >
                                                {customVoices.map(v => (
                                                    <option key={v.id} value={v.name}>🔮 {v.name} (Clone)</option>
                                                ))}
                                                {voices.map(v => (
                                                    <option key={v.name} value={v.name}>{v.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="flex-1 relative">
                                            <textarea
                                                value={line.text}
                                                onChange={(e) => updateConversationLine(line.id, 'text', e.target.value)}
                                                placeholder="Enter dialogue..."
                                                rows={2}
                                                className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
                                            />
                                            {conversationLines.length > 1 && (
                                                <button 
                                                    onClick={() => removeConversationLine(line.id)}
                                                    className="absolute -right-2 -top-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:scale-110"
                                                >
                                                    <X className="w-3 h-3" />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <button 
                                onClick={addConversationLine}
                                className="w-full py-3 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs font-bold uppercase tracking-widest hover:border-indigo-400 hover:text-indigo-500 transition-colors flex items-center justify-center gap-2"
                            >
                                <Plus className="w-3 h-3" /> Add Dialogue Line
                            </button>
                        </div>
                    )}
                </div>

                {generatedAudioUrl && (
                    <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 flex items-center gap-8 shadow-2xl animate-in slide-in-from-bottom-4">
                        <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center text-3xl shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-pulse">
                            <Play className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1 space-y-2">
                            <h4 className="font-black text-xl tracking-tight">Synthesis Complete</h4>
                            <div className="w-full bg-white/10 rounded-full h-12 flex items-center px-4">
                                <audio controls src={generatedAudioUrl} className="w-full h-8 accent-emerald-400 custom-audio" />
                            </div>
                        </div>
                        <a href={generatedAudioUrl} download="audio.mp3" className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center hover:bg-white/20 transition-colors border border-white/5">
                            <Download className="w-5 h-5" />
                        </a>
                    </div>
                )}
             </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-12 mb-6">
                {getIsDemoMode() ? (
                    <div className="bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800/40 rounded-[2rem] p-6 flex gap-5 items-center animate-in fade-in zoom-in duration-500">
                        <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm">
                            <ShieldAlert className="w-6 h-6 text-indigo-500" />
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-base font-black text-indigo-900 dark:text-indigo-100 uppercase tracking-tight">Active: Demo Simulation Mode</h4>
                            <p className="text-xs text-indigo-700/80 dark:text-indigo-300/80 leading-relaxed font-medium">
                                No Gemini API key was detected. To allow you to explore the interface, we've activated a <b>latency-matched simulation</b>. Speech generation will return high-fidelity silent samples, and transcription uses pre-defined context mapping.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 rounded-2xl p-4 flex gap-4 items-start">
                        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                            <h4 className="text-sm font-bold text-amber-800 dark:text-amber-200">Production Limitation: Voice Cloning</h4>
                            <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                                True zero-shot voice cloning is not currently supported by the public Gemini TTS API. Custom profiles created here map to the highest quality pre-built voices for the synthesis engine.
                            </p>
                        </div>
                    </div>
                )}
            </div>
            {/* Voice Cloning Mode Tab Content */}
            <div className="lg:col-span-5 space-y-6">
               <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm h-full flex flex-col gap-6">
                  <div>
                      <h3 className="text-xl font-black text-slate-800 dark:text-white mb-2">Clone a New Voice</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                          Provide at least 30 seconds of clear audio speaking without background noise for the best cloning result.
                      </p>
                  </div>

                  <div className="space-y-4">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500">Voice Name</label>
                      <input 
                          type="text" 
                          placeholder="e.g., John's Podcast Voice"
                          value={cloneVoiceName}
                          onChange={(e) => setCloneVoiceName(e.target.value)}
                          className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                  </div>

                  <div className="space-y-4">
                      <div className="flex justify-between items-center flex-wrap gap-2">
                          <label className="text-xs font-black uppercase tracking-widest text-slate-500">Text to Speak</label>
                          <div className="flex items-center gap-3">
                              <label className="cursor-pointer text-xs font-bold text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400">
                                 Upload .txt
                                 <input type="file" accept=".txt" className="hidden" onChange={handleCloneTextUpload} />
                              </label>
                          </div>
                      </div>
                      <textarea
                          placeholder="Type or upload the text you want the cloned voice to speak..."
                          value={cloneVoiceTranscript}
                          onChange={(e) => setCloneVoiceTranscript(e.target.value)}
                          rows={4}
                          className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                      />
                  </div>

                  <div className="space-y-4 flex-1">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-500">Source Audio</label>
                      <div className="grid grid-cols-2 gap-4">
                          <button 
                              onClick={isRecording ? stopRecording : startRecording}
                              className={`p-6 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${
                                  isRecording 
                                  ? 'border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:border-rose-500/50' 
                                  : 'border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-500'
                              }`}
                          >
                              {isRecording ? <Square className="w-8 h-8 fill-current" /> : <Mic className="w-8 h-8" />}
                              <span className="text-xs font-bold uppercase tracking-wider text-center">
                                  {isRecording ? formatTime(recordingTime) : 'Record Audio'}
                              </span>
                          </button>
                          <button 
                              onClick={() => cloneFileInputRef.current?.click()}
                              className="p-6 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center gap-3 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all text-slate-500"
                          >
                              <UploadCloud className="w-8 h-8" />
                              <span className="text-xs font-bold uppercase tracking-wider text-center">Upload File</span>
                              <input ref={cloneFileInputRef} type="file" accept="audio/*" className="hidden" onChange={handleCloneFileUpload} />
                          </button>
                      </div>
                      {recordedAudio && (
                          <div className="mt-4 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/30 rounded-xl flex flex-col gap-2">
                             <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                                 <CheckCircle2 className="w-4 h-4" />
                                 <span className="text-xs font-bold">Audio Sample Ready</span>
                             </div>
                             <audio src={URL.createObjectURL(recordedAudio)} controls className="h-8 w-full mt-2 custom-audio" />
                          </div>
                      )}
                  </div>

                  {importError && (
                      <p className="text-xs text-rose-500 font-bold text-center bg-rose-50 dark:bg-rose-900/20 p-3 rounded-xl border border-rose-100 dark:border-rose-900/30">{importError.message}</p>
                  )}

                  <button
                      onClick={handleCreateClone}
                      disabled={!recordedAudio || isCloning}
                      className="w-full py-4 mt-auto bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
                  >
                      {isCloning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      {isCloning ? 'Generating Voice...' : (cloneVoiceTranscript.trim() ? 'Clone & Generate Audio' : 'Save Voice Profile')}
                  </button>
               </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
                <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-200 dark:border-slate-800 shadow-sm h-full flex flex-col">
                    <h3 className="text-xl font-black text-slate-800 dark:text-white mb-6">Your Cloned Voices</h3>
                    
                    {customVoices.length === 0 ? (
                        <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-3xl bg-slate-50 dark:bg-slate-900/30">
                            <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-sm mb-4">
                                <Settings2 className="w-6 h-6 text-slate-300 dark:text-slate-500" />
                            </div>
                            <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400">No Custom Voices Yet</h4>
                            <p className="text-xs text-slate-400 mt-2 max-w-[250px]">Record or upload an audio sample to create your first voice clone.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {customVoices.map(voice => (
                                <div key={voice.id} className="p-5 border border-slate-200 dark:border-slate-700 rounded-2xl hover:border-indigo-300 dark:hover:border-indigo-700 transition-all bg-slate-50/50 dark:bg-slate-800/50 flex flex-col gap-4">
                                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
                                                <User className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{voice.name}</h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-0.5 rounded-md inline-block">Active Clone</span>
                                                    {(voice as any).transcript && (
                                                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-md inline-block" title="Includes text transcript alignment">Transcript</span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                            <div className="flex items-center gap-4 w-full md:w-auto">
                                                {voice.sampleUrl && (
                                                    <div className="flex items-center gap-2">
                                                        <audio src={voice.sampleUrl} controls className="h-8 max-w-[150px] custom-audio" />
                                                        <a 
                                                            href={voice.sampleUrl} 
                                                            download={`${voice.name.replace(/\s+/g, '_')}_sample.webm`}
                                                            className="p-2 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors shrink-0"
                                                            title="Download Original Sample"
                                                        >
                                                            <Download className="w-4 h-4" />
                                                        </a>
                                                    </div>
                                                )}
                                                <button 
                                                    onClick={() => handleDeleteClone(voice.id)}
                                                    className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-colors ml-auto md:ml-0 shrink-0"
                                                    title="Delete Voice"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <div className="mt-2 pt-4 border-t border-slate-200 dark:border-slate-700/50 flex flex-col gap-3 w-full">
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="text"
                                                    placeholder="Type text to test clone..."
                                                    value={cloneTTSInput[voice.id] || ''}
                                                    onChange={(e) => setCloneTTSInput(prev => ({ ...prev, [voice.id]: e.target.value }))}
                                                    className="flex-1 p-3 bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-300 focus:ring-1 focus:ring-indigo-500 outline-none"
                                                />
                                                <button
                                                    onClick={() => handleTestCloneVoice(voice.id, voice.name)}
                                                    disabled={cloneTTSLoading[voice.id]}
                                                    className="p-3 bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 rounded-xl transition-colors disabled:opacity-50 shrink-0 flex items-center justify-center gap-2"
                                                    title="Generate Test Audio"
                                                >
                                                    {cloneTTSLoading[voice.id] ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                                </button>
                                            </div>
                                            {cloneTTSAudio[voice.id] && (
                                                <div className="flex items-center gap-3 animate-in fade-in zoom-in duration-300">
                                                    <audio src={cloneTTSAudio[voice.id]} controls autoPlay className="h-8 flex-1 custom-audio" />
                                                    <a 
                                                        href={cloneTTSAudio[voice.id]} 
                                                        download={`${voice.name.replace(/\s+/g, '_')}_generated.mp3`}
                                                        className="p-2 text-indigo-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors shrink-0"
                                                        title="Download Generated Audio"
                                                    >
                                                        <Download className="w-4 h-4" />
                                                    </a>
                                                </div>
                                            )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceStudioView;

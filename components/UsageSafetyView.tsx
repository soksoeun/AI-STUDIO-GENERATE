
import React, { useState } from 'react';
import { MasterData, AppMode, Language } from '../types';
import { generateReport } from '../utils/formatters';
import { t } from '../translations';
import { ClipboardCheck, Check, Copy, Download, AlertTriangle, Hand } from 'lucide-react';

interface UsageSafetyViewProps {
  data: MasterData;
  language: Language;
}

const UsageSafetyView: React.FC<UsageSafetyViewProps> = ({ data, language }) => {
  const { usage, cautions, compliance_flags, product_identity } = data;
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'protocol' | 'precautions'>('protocol');
  const showPatchTestLine = compliance_flags.acid_flag || compliance_flags.fragrance_flag || compliance_flags.dye_flag;

  const copyReadyText = generateReport(data, AppMode.USAGE_SAFETY, language);

  const handleCopy = () => {
    navigator.clipboard.writeText(copyReadyText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const element = document.createElement("a");
    const file = new Blob([copyReadyText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${(product_identity.name || 'audit').replace(/\s+/g, '_')}_usage_protocol_${language}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-12 animate-in slide-in-from-right-12 duration-1000 max-w-[1200px] mx-auto pb-24">
      {/* Visual Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10 border-b border-slate-200/60 pb-12">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-3 px-3 py-1 bg-indigo-600 rounded-full text-white shadow-xl shadow-indigo-100">
             <ClipboardCheck className="w-3 h-3" />
             <h2 className="text-[10px] font-black uppercase tracking-[0.4em]">{t('usage_safety', language)}</h2>
          </div>
          <p className="text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tighter leading-[0.9]">{t('how_to_use', language)}</p>
          <p className="text-slate-400 font-bold uppercase text-[11px] tracking-[0.3em] flex items-center gap-3">
             {t('safety_protocol_subtitle', language)}
             <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
             ISO-Verified Protocol
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleCopy}
            className={`px-8 py-4 rounded-full font-black text-[11px] uppercase tracking-[0.2em] transition-soft border flex items-center gap-3 shadow-xl ${
              copied ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? t('copied', language) : t('copy', language)}
          </button>
          <button 
            onClick={handleExport}
            className="px-8 py-4 bg-slate-900 text-white rounded-full font-black text-[11px] uppercase tracking-[0.2em] hover:bg-black transition-soft shadow-2xl flex items-center gap-3"
          >
            <Download className="w-4 h-4" />
            {t('export', language)}
          </button>
        </div>
      </div>

      {/* Modern Switcher */}
      <div className="flex p-1.5 bg-slate-200/40 backdrop-blur-xl rounded-full w-full max-w-md mx-auto border border-slate-200/50 shadow-inner">
        <button
          onClick={() => setActiveTab('protocol')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'protocol' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Application Cycle
        </button>
        <button
          onClick={() => setActiveTab('precautions')}
          className={`flex-1 py-4 px-6 rounded-full text-[10px] font-black uppercase tracking-widest transition-soft ${
            activeTab === 'precautions' ? 'bg-white text-indigo-600 shadow-xl border border-slate-100' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Safety Logic
        </button>
      </div>

      <div className="animate-in fade-in duration-1000">
        {activeTab === 'protocol' ? (
          <div className="glass-panel clinical-shadow rounded-[4rem] p-12 md:p-20 border border-white/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-50/20 rounded-full blur-[120px] -mr-48 -mt-48"></div>
            
            <div className="relative space-y-16">
              {/* Vertical Guide Line */}
              <div className="absolute left-[31px] top-6 bottom-6 w-[2px] bg-indigo-100 opacity-50"></div>
              
              {(usage?.steps || []).map((step, i) => (
                <div key={i} className="flex gap-12 items-start relative z-10 group">
                  <div className="flex-shrink-0 w-16 h-16 rounded-[2rem] bg-indigo-600 text-white flex items-center justify-center font-black text-2xl shadow-2xl shadow-indigo-200/50 ring-8 ring-white transition-soft group-hover:scale-110 group-hover:rotate-6">
                    {i + 1}
                  </div>
                  <div className="bg-white/60 backdrop-blur-md p-10 rounded-[3rem] border border-white/80 flex-1 shadow-sm transition-soft group-hover:shadow-2xl group-hover:bg-white group-hover:translate-x-2">
                    <p className="text-slate-900 text-2xl leading-[1.3] font-extrabold tracking-tighter">{step}</p>
                    <div className="mt-6 flex items-center gap-3">
                       <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Protocol Step {i+1}</span>
                       <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                       <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Validated</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-12 max-w-5xl mx-auto">
            <div className="glass-panel clinical-shadow p-12 md:p-20 rounded-[4rem] border border-white/40 space-y-12 relative overflow-hidden">
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-50/20 rounded-full blur-[100px] -ml-48 -mb-48"></div>
              
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-rose-50 rounded-[2rem] flex items-center justify-center text-3xl shadow-xl border border-rose-100 text-rose-600 animate-float">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <div>
                   <h3 className="text-4xl font-extrabold text-slate-900 tracking-tighter leading-none">{t('cautions_title', language)}</h3>
                   <span className="text-[10px] font-black text-rose-500 uppercase tracking-[0.4em] block mt-2">Dermatological Constraints</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                {(cautions?.items || []).map((item, i) => (
                  <div key={i} className="flex gap-8 text-slate-900 text-lg leading-relaxed bg-white/60 backdrop-blur-sm p-10 rounded-[3rem] border border-white shadow-sm font-extrabold items-center transition-soft hover:bg-rose-50/40 hover:border-rose-200 hover:translate-y-[-4px]">
                    <div className="w-3 h-3 rounded-full bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.8)] flex-shrink-0 animate-pulse"></div>
                    {item}
                  </div>
                ))}
              </div>

              {showPatchTestLine && (
                <div className="mt-16 p-12 bg-slate-950 rounded-[3.5rem] text-white shadow-3xl relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(244,63,94,0.1),transparent)]"></div>
                  <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
                    <div className="w-24 h-24 bg-rose-600 rounded-[2.5rem] flex items-center justify-center text-4xl shadow-3xl border border-white/10 transition-soft group-hover:scale-110 group-hover:-rotate-3">
                       <Hand className="w-10 h-10 text-white" />
                    </div>
                    <div className="flex-1 space-y-4 text-center md:text-left">
                       <div className="flex items-center gap-3 justify-center md:justify-start">
                          <span className="text-[11px] font-black uppercase tracking-[0.5em] text-rose-400">{t('mandatory_safety_note', language)}</span>
                          <div className="h-0.5 w-12 bg-rose-500/20 rounded-full"></div>
                       </div>
                       <h4 className="text-3xl font-black tracking-tighter">Clinical Pre-Use Protocol</h4>
                       <p className="text-xl text-slate-400 leading-relaxed italic font-medium max-w-2xl">
                        "{t('safety_protocol_note', language)}"
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UsageSafetyView;

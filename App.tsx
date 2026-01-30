
import React, { useState, useRef, useEffect } from 'react';
import { Language, DetectionResponse } from './types';
import Header from './components/Header';
import LanguageSelector from './components/LanguageSelector';
import AudioRecorder from './components/AudioRecorder';
import DetectionResult from './components/DetectionResult';
import { analyzeVoice } from './services/geminiService';
import { analyzeAudioHealth } from './utils/audioDiagnostic';

const App: React.FC = () => {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('English');
  const [apiKey, setApiKey] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDiagnostic, setIsDiagnostic] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState('Standby');
  const [result, setResult] = useState<DetectionResponse | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const activeRequestId = useRef<number>(0);
  const progressIntervalRef = useRef<number | null>(null);

  const forensicSteps = ["Hashing Biometrics", "Spectral Audit", "Prosody Scanning", "Pitch Profiling", "Neural Mapping"];

  useEffect(() => {
    if (isProcessing) {
      progressIntervalRef.current = window.setInterval(() => {
        setAnalysisProgress(p => p >= 98 ? p : p + (isDiagnostic ? 4 : Math.random() * 3));
        if (isDiagnostic) {
          setAnalysisStatus("Diagnostic: Signal Integrity Check");
        } else {
          setAnalysisStatus(forensicSteps[Math.floor((Date.now() / 1000) % forensicSteps.length)]);
        }
      }, 300);
    } else {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
      setAnalysisProgress(0);
    }
    return () => { if (progressIntervalRef.current) clearInterval(progressIntervalRef.current); };
  }, [isProcessing, isDiagnostic]);

  const handleStopAnalysis = () => {
    activeRequestId.current++;
    setIsProcessing(false);
    setIsDiagnostic(false);
    setAnalysisProgress(0);
    setAnalysisStatus('Standby');
    setResult(null);
    setError(null);
  };

  const handleAudioInput = async (base64: string, url: string) => {
    if (!apiKey.trim()) {
      setError('An API key is required for forensic processing.');
      return;
    }
    setError(null);
    setResult(null);
    setAudioUrl(url);
    setIsProcessing(true);
    setIsDiagnostic(true);
    setAnalysisProgress(10);
    const requestId = ++activeRequestId.current;
    try {
      const health = await analyzeAudioHealth(base64);
      if (requestId !== activeRequestId.current) return;
      if (!health.isValid) throw new Error(health.error || "Signal integrity check failed.");
      setIsDiagnostic(false);
      const res = await analyzeVoice(base64, selectedLanguage, apiKey);
      if (requestId === activeRequestId.current) {
        setResult(res);
        setIsProcessing(false);
      }
    } catch (err: any) {
      if (requestId === activeRequestId.current) {
        setError(err.message);
        setIsProcessing(false);
        setIsDiagnostic(false);
      }
    }
  };

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setApiKey(e.target.value);
    if (error) setError(null);
  };

  const isKeyEntered = apiKey.length > 15;
  const isOpenAI = apiKey.startsWith('sk-');
  const isQuotaError = error?.includes("QUOTA") || error?.includes("429");

  return (
    <div className="min-h-screen pb-32 text-white selection:bg-orange-500/30">
      <Header />
      
      <main className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-20 animate-in fade-in slide-in-from-top-10 duration-1000">
          <div className="inline-block px-5 py-2 mb-8 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[10px] font-black tracking-[0.5em] uppercase">
            Forensic Intelligence Engine v2.0
          </div>
          <h2 className="text-6xl md:text-7xl font-black mb-8 tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-slate-500">
            VOXVERIFY LABS
          </h2>
          <p className="text-slate-400 text-xl max-w-3xl mx-auto font-medium leading-relaxed opacity-80">
            Professional AI voice decomposition and biometric audit across global languages.
          </p>
        </div>

        {/* API Control Hub */}
        <div className="max-w-xl mx-auto mb-20 group">
          <div className={`glass rounded-[2rem] p-1.5 shadow-2xl border transition-all duration-700 ${isKeyEntered ? 'border-emerald-500/40 shadow-emerald-500/10' : 'border-white/10 focus-within:border-orange-500/40 focus-within:shadow-orange-500/5'}`}>
            <div className="relative flex items-center bg-slate-950/40 rounded-[1.8rem] overflow-hidden">
              <input
                type="password"
                value={apiKey}
                onChange={handleApiKeyChange}
                placeholder="ENTER API KEY (GEMINI / OPENAI)"
                className="block w-full px-8 py-6 bg-transparent border-none text-slate-100 placeholder-slate-700 focus:ring-0 transition-all text-[11px] font-black tracking-[0.2em]"
              />
              <div className="absolute right-6 flex items-center">
                {isKeyEntered ? (
                  <div className="bg-emerald-500 p-1.5 rounded-full text-white animate-in zoom-in duration-500 shadow-lg shadow-emerald-500/30">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                ) : (
                  <div className="text-orange-500/20 group-hover:text-orange-500/40 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500">
            Secure processing via <span className="text-orange-500/80">Gemini Flash 1.5</span> or <span className="text-sky-500/80">GPT-4o Audio</span>
          </p>
        </div>

        <LanguageSelector selected={selectedLanguage} onSelect={setSelectedLanguage} />

        {/* Action Center */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-20">
          <div className="animate-in slide-in-from-left-10 duration-700">
             <AudioRecorder onRecordingComplete={handleAudioInput} isProcessing={isProcessing} />
          </div>
          
          <div className="relative flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-800/50 rounded-[3rem] bg-slate-900/20 hover:bg-slate-900/40 hover:border-emerald-500/30 transition-all group overflow-hidden animate-in slide-in-from-right-10 duration-700">
            <input 
              type="file" 
              accept="audio/*" 
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    const base64 = (reader.result as string).split(',')[1];
                    handleAudioInput(base64, URL.createObjectURL(file));
                  };
                  reader.readAsDataURL(file);
                }
              }} 
              className="absolute inset-0 opacity-0 cursor-pointer z-10" 
              disabled={isProcessing}
            />
            <div className="w-16 h-16 rounded-3xl bg-slate-800/50 flex items-center justify-center mb-6 group-hover:bg-emerald-500 group-hover:text-white transition-all group-hover:scale-110 duration-500 shadow-xl">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500 group-hover:text-white transition-colors">Import Evidence File</p>
            <p className="mt-2 text-[9px] text-slate-700 uppercase font-bold tracking-widest">WAV / MP3 / AAC SUPPORTED</p>
          </div>
        </div>

        {isProcessing && (
          <div className="glass rounded-[3rem] p-20 text-center border border-white/5 mb-20 relative overflow-hidden group shadow-orange-500/5 animate-in zoom-in duration-500">
             <div className="absolute top-0 left-0 w-full h-1 bg-slate-900">
               <div 
                 className={`h-full transition-all duration-500 ${isDiagnostic ? 'bg-emerald-500' : 'bg-orange-500'}`} 
                 style={{ width: `${analysisProgress}%` }} 
               />
             </div>
             
             <div className="flex flex-col items-center">
                <div className={`w-16 h-16 rounded-full border-4 border-t-transparent animate-spin mb-10 ${isDiagnostic ? 'border-emerald-500' : 'border-orange-500'}`}></div>
                <h4 className={`text-2xl font-black uppercase tracking-[0.6em] mb-4 ${isDiagnostic ? 'text-emerald-500' : 'text-orange-500'}`}>
                  {analysisStatus}
                </h4>
                <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.3em] mb-12">
                  {isDiagnostic ? "Protocol Phase 1: Local Integrity Audit" : `Protocol Phase 2: Neural Decomposition (${isOpenAI ? 'OpenAI' : 'Gemini'})`}
                </p>

                <button
                  onClick={handleStopAnalysis}
                  className="flex items-center space-x-3 px-10 py-4 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[11px] font-black uppercase tracking-[0.5em] hover:bg-red-500 hover:text-white transition-all duration-500 active:scale-95 shadow-2xl shadow-red-500/10"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                  <span>ABORT ANALYSIS</span>
                </button>
             </div>
          </div>
        )}

        {error && (
          <div className="p-12 rounded-[3rem] glass border-red-500/20 text-red-500 mb-16 text-center animate-in fade-in zoom-in duration-500">
            <div className="flex items-center justify-center space-x-4 mb-4">
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
               <span className="text-xl font-black uppercase tracking-[0.3em]">Forensic Interruption</span>
            </div>
            <p className="text-lg font-bold opacity-80 mb-10 max-w-2xl mx-auto">{error}</p>
            {isQuotaError && (
              <div className="mt-6 p-8 rounded-3xl bg-slate-950/80 border border-white/5 inline-block mx-auto">
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">System Troubleshooting</p>
                 <div className="flex flex-wrap justify-center gap-6">
                   <button 
                     onClick={() => setApiKey('')}
                     className="px-8 py-3 rounded-2xl bg-orange-500 text-white text-[11px] font-black uppercase tracking-widest hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/20"
                   >
                     Switch Engine Key
                   </button>
                   <a 
                     href={isOpenAI ? "https://platform.openai.com/account/billing" : "https://aistudio.google.com/"}
                     target="_blank"
                     className="px-8 py-3 rounded-2xl bg-white/5 text-white border border-white/10 text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                   >
                     Check Provider Status
                   </a>
                 </div>
              </div>
            )}
          </div>
        )}

        {result && !isProcessing && <DetectionResult result={result} audioUrl={audioUrl} />}
      </main>

      <footer className="py-20 text-center opacity-30 border-t border-white/5 mt-20">
        <p className="text-[11px] font-black uppercase tracking-[0.8em]">VOXVERIFY FORENSIC IDENTITY PROTECTION • SECURE ARCHIVE 2025</p>
      </footer>
    </div>
  );
};

export default App;

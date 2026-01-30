
import React, { useState, useRef, useEffect } from 'react';
import { DetectionResponse, Classification } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, Tooltip } from 'recharts';

interface DetectionResultProps {
  result: DetectionResponse;
  audioUrl: string | null;
}

const DetectionResult: React.FC<DetectionResultProps> = ({ result, audioUrl }) => {
  const isAi = result.classification === Classification.AI_GENERATED;
  const score = result.confidenceScore * 100;
  
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const pieData = [
    { name: 'Confidence', value: score },
    { name: 'Remainder', value: 100 - score },
  ];

  const radarData = [
    { subject: 'Spectral Purity', A: result.forensicMetrics.spectralPurity, full: 100 },
    { subject: 'Prosody Fluidity', A: result.forensicMetrics.prosodicFluidity, full: 100 },
    { subject: 'Pitch Variance', A: result.forensicMetrics.pitchMicroVariance, full: 100 },
    { subject: 'Acoustic Auth.', A: result.forensicMetrics.acousticAuthenticity, full: 100 },
  ];

  const MAIN_COLOR = isAi ? '#ef4444' : '#10b981';
  const COLORS = [MAIN_COLOR, 'rgba(255, 255, 255, 0.03)'];

  const togglePlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      const handleEnded = () => setIsPlaying(false);
      audio.addEventListener('ended', handleEnded);
      return () => audio.removeEventListener('ended', handleEnded);
    }
  }, [audioUrl]);

  return (
    <div className="glass rounded-[3.5rem] p-12 mt-16 w-full animate-in fade-in zoom-in duration-1000 border-white/10 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.6)] overflow-hidden">
      <div className="flex flex-col xl:flex-row gap-16">
        
        {/* Left: Global Metrics - High Impact */}
        <div className="flex flex-col items-center xl:items-start space-y-12 xl:w-1/3">
          <div className="relative w-64 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={90}
                  outerRadius={115}
                  dataKey="value"
                  startAngle={90}
                  endAngle={450}
                  animationBegin={200}
                  animationDuration={1500}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} stroke="none" />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-black text-white tracking-tighter leading-none">{score.toFixed(0)}%</span>
              <span className="text-[11px] uppercase text-slate-500 tracking-[0.4em] font-black mt-4">Confidence</span>
            </div>
          </div>

          <div className="text-center xl:text-left">
            <div className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Neural Verdict</div>
            <h3 className={`text-6xl font-black mb-6 tracking-tighter leading-none ${isAi ? 'text-red-500' : 'text-emerald-500'}`}>
              {isAi ? 'SYNTHETIC' : 'AUTHENTIC'}
            </h3>
            <div className="inline-flex items-center px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                <div className={`w-2 h-2 rounded-full mr-3 ${isAi ? 'bg-red-500' : 'bg-emerald-500'} animate-pulse`}></div>
                <span className="text-[11px] font-black text-slate-300 uppercase tracking-[0.2em]">{result.language} Sample</span>
            </div>
          </div>
        </div>

        {/* Center: Attribute Radar */}
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-950/40 rounded-[3rem] p-10 border border-white/5 relative group min-h-[450px]">
          <div className="absolute top-8 left-10 flex items-center space-x-3">
            <span className="text-[11px] font-black text-orange-500 uppercase tracking-[0.5em]">Forensic Decomposition</span>
          </div>
          <div className="w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                <PolarAngleAxis 
                  dataKey="subject" 
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 900, letterSpacing: '0.1em' }}
                />
                <Radar
                  name="Metrics"
                  dataKey="A"
                  stroke={MAIN_COLOR}
                  fill={MAIN_COLOR}
                  fillOpacity={0.25}
                  animationDuration={2000}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#020617', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', fontSize: '11px', color: '#fff', fontWeight: 'bold' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Summary & Control */}
        <div className="xl:w-1/4 space-y-10 flex flex-col justify-center">
          <div className="space-y-6">
             <div className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em] border-b border-white/5 pb-4">Forensic Abstract</div>
             <p className="text-white text-2xl leading-relaxed italic font-bold tracking-tight opacity-90">
               "{result.explanation}"
             </p>
          </div>

          <div className="pt-6">
            {audioUrl && (
                <button
                onClick={togglePlayback}
                className="w-full flex items-center justify-between bg-slate-100/5 hover:bg-orange-500/10 p-6 rounded-[2rem] border border-white/5 hover:border-orange-500/30 transition-all active:scale-[0.98] group"
                >
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 rounded-2xl bg-orange-500 flex items-center justify-center text-white shadow-2xl shadow-orange-500/20 group-hover:scale-110 transition-transform duration-500">
                        {isPlaying ? (
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                        ) : (
                        <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        )}
                    </div>
                    <div className="text-left">
                        <div className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Source Capture</div>
                        <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Verified Evidence</div>
                    </div>
                </div>
                <div className="h-4 w-12 flex items-center justify-center space-x-0.5">
                    {[1,2,3,4].map(i => (
                        <div key={i} className={`w-1 h-full bg-orange-500/40 rounded-full ${isPlaying ? 'animate-bounce' : ''}`} style={{animationDelay: `${i*0.1}s`}}></div>
                    ))}
                </div>
                </button>
            )}
          </div>
        </div>
      </div>
      <audio ref={audioRef} src={audioUrl || ''} className="hidden" />
    </div>
  );
};

export default DetectionResult;

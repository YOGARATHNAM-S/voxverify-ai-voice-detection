
import React, { useState, useRef, useEffect } from 'react';

interface AudioRecorderProps {
  onRecordingComplete: (base64: string, url: string) => void;
  isProcessing: boolean;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, isProcessing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const drawWaveform = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyserRef.current!.getByteFrequencyData(dataArray);

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const barWidth = (width / bufferLength) * 3;
      let x = 0;

      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, 'rgba(249, 115, 22, 0.2)'); 
      gradient.addColorStop(0.5, 'rgba(249, 115, 22, 1)'); 
      gradient.addColorStop(1, 'rgba(16, 185, 129, 1)'); 

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * height;
        ctx.fillStyle = gradient;
        const yPos = (height - barHeight) / 2;
        ctx.fillRect(x, yPos, barWidth - 1, barHeight);
        x += barWidth;
      }
    };
    draw();
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      analyser.fftSize = 64; 
      source.connect(analyser);
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      sourceRef.current = source;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/mp3' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          onRecordingComplete(base64String, audioUrl);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setTimer(0);
      drawWaveform();
      timerRef.current = window.setInterval(() => setTimer((prev) => prev + 1), 1000);
    } catch (err) {
      alert("Microphone access is required.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center p-10 border-2 border-dashed border-slate-800/50 rounded-[3rem] bg-slate-900/20 hover:bg-slate-900/40 hover:border-orange-500/30 transition-all group overflow-hidden relative">
      <div className="mb-10 text-center w-full relative">
        <div className="h-24 w-full flex items-center justify-center mb-6">
          <canvas 
            ref={canvasRef} 
            width={400} 
            height={96} 
            className={`w-full max-w-[300px] h-full transition-opacity duration-700 ${isRecording ? 'opacity-100' : 'opacity-10'}`}
          />
          {!isRecording && (
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-full h-[1px] bg-slate-800 rounded-full" />
             </div>
          )}
        </div>
        
        <p className={`text-xl font-black transition-colors duration-500 tracking-[0.4em] ${isRecording ? 'text-orange-500' : 'text-slate-600'}`}>
          {isRecording ? `CAPTURING ${formatTime(timer)}` : 'READY TO ANALYZE'}
        </p>
      </div>

      <button
        disabled={isProcessing}
        onClick={isRecording ? stopRecording : startRecording}
        className={`w-24 h-24 rounded-[2rem] flex items-center justify-center transition-all shadow-2xl disabled:opacity-50 relative overflow-hidden group ${
          isRecording 
            ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20' 
            : 'bg-orange-500 hover:bg-orange-400 shadow-orange-500/20'
        }`}
      >
        {isRecording && (
          <div className="absolute inset-0 bg-white/20 animate-ping rounded-full" />
        )}
        
        {isRecording ? (
          <svg className="w-8 h-8 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg className="w-10 h-10 text-white relative z-10 group-hover:scale-110 transition-transform duration-500" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
          </svg>
        )}
      </button>
      
      <p className="mt-6 text-[11px] text-slate-700 uppercase tracking-[0.6em] font-black">
        Biometric Audio Capture
      </p>
    </div>
  );
};

export default AudioRecorder;

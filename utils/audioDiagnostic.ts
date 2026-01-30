
export interface DiagnosticResult {
  isValid: boolean;
  error?: string;
  peakDb: number;
  duration: number;
}

export const analyzeAudioHealth = async (base64: string): Promise<DiagnosticResult> => {
  return new Promise((resolve) => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);

      audioCtx.decodeAudioData(bytes.buffer, (buffer) => {
        const duration = buffer.duration;
        const channelData = buffer.getChannelData(0);
        let maxVal = 0;

        for (let i = 0; i < channelData.length; i++) {
          const val = Math.abs(channelData[i]);
          if (val > maxVal) maxVal = val;
        }

        const peakDb = 20 * Math.log10(maxVal || 0.00001);

        // Working Condition 1: Minimum Duration
        if (duration < 1.5) {
          resolve({ isValid: false, error: "Insufficient sample duration (< 1.5s)", peakDb, duration });
          return;
        }

        // Working Condition 2: Minimum Signal Strength
        if (peakDb < -45) {
          resolve({ isValid: false, error: "Signal too weak or silent (-45dB threshold)", peakDb, duration });
          return;
        }

        // Working Condition 3: Saturation Check (optional, but good for forensics)
        if (peakDb > -0.1) {
          resolve({ isValid: false, error: "Audio clipping/distorted signal detected", peakDb, duration });
          return;
        }

        resolve({ isValid: true, peakDb, duration });
      }, (err) => {
        resolve({ isValid: false, error: "Corrupt or unsupported audio format", peakDb: -100, duration: 0 });
      });
    } catch (e) {
      resolve({ isValid: false, error: "Diagnostic failure", peakDb: -100, duration: 0 });
    }
  });
};

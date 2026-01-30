
export type Language = 'Tamil' | 'English' | 'Hindi' | 'Malayalam' | 'Telugu';

export enum Classification {
  AI_GENERATED = 'AI_GENERATED',
  HUMAN = 'HUMAN'
}

export interface ForensicMetrics {
  spectralPurity: number;
  prosodicFluidity: number;
  pitchMicroVariance: number;
  acousticAuthenticity: number;
}

export interface DetectionResponse {
  status: 'success' | 'error';
  language: Language;
  classification: Classification;
  confidenceScore: number;
  explanation: string;
  forensicMetrics: ForensicMetrics;
}

export interface ApiRequest {
  language: Language;
  audioFormat: 'mp3';
  audioBase64: string;
}

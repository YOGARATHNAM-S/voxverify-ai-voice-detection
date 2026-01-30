
import { GoogleGenAI, Type } from "@google/genai";
import { Language, DetectionResponse } from "../types";

const FORENSIC_PROMPT = (language: Language) => `
    As a senior audio forensics engineer, perform a deep signal analysis on this ${language} audio sample.
    Identify if the voice is AI_GENERATED (neural TTS, voice clone) or HUMAN (authentic).
    
    Decompose your analysis into four key forensic pillars:
    1. Spectral Purity: Absence of vocoder artifacts/metallic ringing.
    2. Prosodic Fluidity: Naturalness of cadence and emotional rhythm.
    3. Pitch Micro-variance: Presence of organic "jitter" and "shimmer".
    4. Acoustic Authenticity: Consistency of room reverb and environmental floor.

    Return the analysis strictly in valid JSON format:
    {
      "status": "success",
      "language": "${language}",
      "classification": "AI_GENERATED" | "HUMAN",
      "confidenceScore": float (0-1),
      "explanation": "Brief forensic summary",
      "forensicMetrics": {
        "spectralPurity": 0-100,
        "prosodicFluidity": 0-100,
        "pitchMicroVariance": 0-100,
        "acousticAuthenticity": 0-100
      }
    }
`;

/**
 * Enhanced OpenAI call with specific quota error handling
 */
const callOpenAiVoiceAnalysis = async (
  audioBase64: string,
  language: Language,
  apiKey: string
): Promise<DetectionResponse> => {
  const url = "https://api.openai.com/v1/chat/completions";
  
  const payload = {
    model: "gpt-4o-audio-preview",
    modalities: ["text"],
    response_format: { type: "json_object" },
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: FORENSIC_PROMPT(language) },
          { 
            type: "input_audio", 
            input_audio: { 
              data: audioBase64, 
              format: "mp3" 
            } 
          }
        ]
      }
    ]
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const code = errData.error?.code;
      const message = errData.error?.message || "OpenAI Analysis Failed";

      if (code === 'insufficient_quota') {
        throw new Error("QUOTA EXCEEDED: Your OpenAI account has no remaining credits. Please check your billing at platform.openai.com or try using a Google Gemini API key.");
      }
      
      if (code === 'invalid_api_key') {
        throw new Error("INVALID KEY: The OpenAI API key provided is incorrect. Verify the key in your dashboard.");
      }

      throw new Error(message);
    }

    const data = await response.json();
    const resultText = data.choices[0].message.content;
    return JSON.parse(resultText) as DetectionResponse;
  } catch (error: any) {
    if (error.message.includes('Failed to fetch')) {
      throw new Error("NETWORK ERROR: Unable to reach OpenAI servers. Check your connection.");
    }
    throw error;
  }
};

export const analyzeVoice = async (
  audioBase64: string,
  language: Language,
  userApiKey: string
): Promise<DetectionResponse> => {
  const apiKeyToUse = userApiKey || process.env.API_KEY || '';
  
  if (!apiKeyToUse) {
    throw new Error("Authentication key missing. Please enter a Gemini or OpenAI key.");
  }

  // Handle OpenAI keys
  if (apiKeyToUse.startsWith('sk-')) {
    return callOpenAiVoiceAnalysis(audioBase64, language, apiKeyToUse);
  }

  // Handle Gemini keys
  const ai = new GoogleGenAI({ apiKey: apiKeyToUse });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: FORENSIC_PROMPT(language) },
            {
              inlineData: {
                mimeType: "audio/mp3",
                data: audioBase64,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { type: Type.STRING },
            language: { type: Type.STRING },
            classification: { type: Type.STRING },
            confidenceScore: { type: Type.NUMBER },
            explanation: { type: Type.STRING },
            forensicMetrics: {
              type: Type.OBJECT,
              properties: {
                spectralPurity: { type: Type.NUMBER },
                prosodicFluidity: { type: Type.NUMBER },
                pitchMicroVariance: { type: Type.NUMBER },
                acousticAuthenticity: { type: Type.NUMBER },
              },
              required: ["spectralPurity", "prosodicFluidity", "pitchMicroVariance", "acousticAuthenticity"],
            },
          },
          required: ["status", "language", "classification", "confidenceScore", "explanation", "forensicMetrics"],
        },
      },
    });

    const text = response.text || '';
    const result = JSON.parse(text);
    return result as DetectionResponse;
  } catch (error: any) {
    console.error("Forensic analysis failure:", error);
    
    // Specific Gemini Quota handling
    if (error.message?.includes("429") || error.message?.toLowerCase().includes("quota")) {
      throw new Error("GEMINI QUOTA EXCEEDED: Rate limit reached for this Gemini key. Please wait a moment or switch to an OpenAI key.");
    }

    if (error.message?.includes("Rpc failed") || error.status === "UNKNOWN") {
      throw new Error("Gemini engine connection failure. Check your API key or network.");
    }
    throw new Error(error.message || "Forensic engine timed out. Verify audio quality.");
  }
};

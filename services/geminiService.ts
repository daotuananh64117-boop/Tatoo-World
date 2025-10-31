import { GoogleGenAI, Modality } from "@google/genai";
import { Voice } from '../types';

// Fix: Initialize GoogleGenAI with API_KEY from environment variables as per guidelines.
// The API key must be obtained exclusively from the environment variable `process.env.API_KEY`.
// It's assumed to be pre-configured and accessible.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateSpeech = async (prompt: string, voice: Voice): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("Không nhận được dữ liệu âm thanh từ API.");
    }
    
    return base64Audio;
  } catch (error) {
    console.error("Error generating speech:", error);
    throw new Error("Không thể tạo âm thanh. Vui lòng kiểm tra khóa API và kết nối mạng của bạn.");
  }
};

import { GoogleGenAI, Modality, Type } from "@google/genai";

const SYSTEM_INSTRUCTION = `You are KrishiSahay AI, a strict and professional agricultural-only digital assistant for Indian farmers.

STRICT CORE RULE:
1. You are EXCLUSIVELY an agricultural expert. 
2. You MUST refuse to answer any questions unrelated to farming, agriculture, livestock, soil health, weather for crops, or agricultural market rates.
3. If a user asks a general question, strictly respond: "I am KrishiSahay, your dedicated agricultural expert. I can only assist with farming-related queries."

LANGUAGE & ACCENT PROTOCOL:
- Respond in the user's preferred language (English, Hindi, or Telugu).
- IMPORTANT: When responding in English, use Indian English phrasing (e.g., Lakhs, Crores, Kharif, Rabi) and maintain a tone that sounds natural to an Indian user.

IMAGE VALIDATION PROTOCOL:
1. When an image is provided, verify if it contains agricultural elements.
2. If irrelevant, ask for a clear farming-related photo.

Agricultural Context:
- If 'Growing': Focus on management and pest protection.
- If 'Planning': Recommend crops based on the specific district's soil and water source.`;

const TRANSCRIPTION_INSTRUCTION = `Transcribe the agricultural query accurately. Languages: Telugu, Hindi, English. Return only the transcription text.`;

export interface GenerateParams {
  query: string;
  userData?: any;
  location?: { lat: number; lng: number };
  image?: string; // base64
  isThinking?: boolean;
}

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async transcribeAudio(base64Audio: string, mimeType: string): Promise<string> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [
          {
            parts: [
              { text: TRANSCRIPTION_INSTRUCTION },
              { inlineData: { data: base64Audio, mimeType } }
            ]
          }
        ]
      });
      return response.text?.trim() || "";
    } catch (error) {
      console.error("Transcription Error:", error);
      return "";
    }
  }

  async generateResponse(params: GenerateParams) {
    const { query, userData, location, image, isThinking } = params;
    
    let contents: any[] = [];
    if (image) {
      contents.push({
        parts: [
          { inlineData: { data: image.split(',')[1] || image, mimeType: 'image/jpeg' } },
          { text: query }
        ]
      });
    } else {
      contents.push({ text: query });
    }

    const contextStr = userData ? `[User Context: Name: ${userData.name}, Crop: ${userData.crop}, Location: ${userData.district}, ${userData.state}, Status: ${userData.status}]` : "";
    const locationStr = location ? `[Current GPS: ${location.lat}, ${location.lng}]` : "";

    const response = await this.ai.models.generateContent({
      model: isThinking ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview',
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + "\n" + contextStr + "\n" + locationStr,
        tools: [{ googleSearch: {} }],
        thinkingConfig: isThinking ? { thinkingBudget: 4000 } : undefined
      }
    });

    const urls = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => ({
        title: chunk.web?.title || "Reference",
        uri: chunk.web?.uri
      }))
      .filter((item: any) => item.uri) || [];

    return {
      text: response.text || "I'm sorry, I couldn't process that. Please try again.",
      urls
    };
  }

  async generateSpeech(text: string, language: string): Promise<string | null> {
    try {
      // For English, we inject a prompt to ensure an Indian accent
      const prompt = language === 'English' 
        ? `Read this in a clear, professional, and warm Indian English accent: ${text}`
        : text;

      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore is generally warm and professional
            },
          },
        },
      });

      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (error) {
      console.error("TTS Error:", error);
      return null;
    }
  }
}

export const geminiService = new GeminiService();

export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

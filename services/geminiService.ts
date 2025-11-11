
import { GoogleGenAI, Modality } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateSummary(article: string, prompt: string): Promise<string> {
  const fullPrompt = `
    Please summarize the following news article.
    Your summary should be tailored according to this instruction: "${prompt}".
    Keep the summary concise and suitable for an audio narration.

    --- ARTICLE START ---
    ${article}
    --- ARTICLE END ---
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: fullPrompt,
    config: {
      temperature: 0.7,
    }
  });

  return response.text;
}

export async function generateSpeech(text: string, voice: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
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
    throw new Error("Failed to generate audio. The API response did not contain audio data.");
  }

  return base64Audio;
}

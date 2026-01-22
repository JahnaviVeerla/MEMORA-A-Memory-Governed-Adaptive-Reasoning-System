
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function parseCognitiveFeatures(input: string) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this user input: "${input}". 
    Extract the core emotion (anxious, confused, overwhelmed, neutral, happy, stressed), 
    the main topic (e.g., exam, work, relationship), 
    and a concise summary of the experience.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          emotion: { type: Type.STRING },
          topic: { type: Type.STRING },
          summary: { type: Type.STRING },
          // Mocking an embedding by hashing the text - in a real app, use a proper embedding API
          vector: { 
            type: Type.ARRAY, 
            items: { type: Type.NUMBER },
            description: "A 10-dimensional mock vector based on semantic content"
          }
        },
        required: ["emotion", "topic", "summary"]
      }
    }
  });

  const parsed = JSON.parse(response.text);
  
  // Since we don't have a direct embedding API in the browser SDK easily, 
  // we generate a pseudo-semantic vector using Gemini's logic.
  // In a production app, we'd use 'text-embedding-004'.
  const embeddingResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a 10-item array of numbers between -1 and 1 representing the semantic meaning of: "${input}". Output only the JSON array.`,
  });
  
  try {
      const vecMatch = embeddingResponse.text.match(/\[.*\]/s);
      parsed.vector = vecMatch ? JSON.parse(vecMatch[0]) : Array(10).fill(0).map(() => Math.random() * 2 - 1);
  } catch (e) {
      parsed.vector = Array(10).fill(0).map(() => Math.random() * 2 - 1);
  }

  return parsed;
}

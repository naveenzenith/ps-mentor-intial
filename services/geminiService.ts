
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';
import { GAME_SYSTEM_PROMPTS } from '../constants';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = (base64: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
};

export const identifyGame = async (frame: string): Promise<string> => {
  try {
    const imagePart = fileToGenerativePart(frame, 'image/jpeg');
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          imagePart,
          { text: 'Identify the video game shown in this image. Respond with only the name of the game. If you are unsure, respond with "Unknown".' }
        ]
      }
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error identifying game:", error);
    return "Unknown";
  }
};

export const analyzeGameplay = async (frames: string[], gameName: string): Promise<AnalysisResult> => {
  const gameKey = gameName.toLowerCase();
  const systemInstruction = GAME_SYSTEM_PROMPTS[gameKey] || GAME_SYSTEM_PROMPTS['default'];

  const imageParts = frames.map(frame => fileToGenerativePart(frame, 'image/jpeg'));

  const analysisSchema = {
    type: Type.OBJECT,
    properties: {
      strengths: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List 2-3 key strengths the player demonstrated."
      },
      improvements: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "List 3-4 areas where the player can improve."
      },
      tips: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "Provide 3-4 specific, actionable tips for the player."
      }
    },
    required: ["strengths", "improvements", "tips"]
  };
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: {
      parts: [
        ...imageParts,
        { text: 'Analyze this gameplay. Provide feedback based on your persona.' }
      ]
    },
    config: {
      systemInstruction: systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: analysisSchema,
    }
  });

  try {
    const parsed = JSON.parse(response.text);
    // Basic validation
    if (parsed.strengths && parsed.improvements && parsed.tips) {
       return parsed as AnalysisResult;
    } else {
       throw new Error("Parsed JSON is missing required fields.");
    }
  } catch(e) {
    console.error("Failed to parse Gemini response:", e);
    console.error("Raw response text:", response.text);
    throw new Error("The AI returned an unexpected response format. Please try again.");
  }
};

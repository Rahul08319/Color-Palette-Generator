import { GoogleGenAI, Type } from "@google/genai";
import { Color } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const PALETTE_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      hex: {
        type: Type.STRING,
        description: 'The hex code of the color in "#RRGGBB" format.',
      },
      name: {
        type: Type.STRING,
        description: 'A descriptive name for the color (e.g., "Forest Green", "Sunset Orange").',
      },
    },
    required: ['hex', 'name'],
  },
};

const getPalettePrompt = (promptText: string) => `
  You are an expert color theorist and UI/UX designer. 
  Based on the following context, generate a harmonious color palette of 5 distinct colors.
  Context: "${promptText}"
  Provide the output as a JSON array of objects.
`;

/**
 * Validates the color palette array from the API. If a color's name is missing or empty,
 * it assigns a default name based on its hex code.
 * @param colors - The array of color objects from the API.
 * @returns A validated and cleaned array of color objects.
 */
const validateColorNames = (colors: Color[]): Color[] => {
    return colors.map(color => {
        if (!color.name || color.name.trim() === '') {
            return { ...color, name: `Color ${color.hex}` };
        }
        return color;
    });
};

export const generatePaletteFromMood = async (mood: string): Promise<Color[]> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: getPalettePrompt(mood),
        config: {
            responseMimeType: "application/json",
            responseSchema: PALETTE_SCHEMA,
        },
    });

    const jsonText = response.text.trim();
    const colors = JSON.parse(jsonText) as Color[];
    return validateColorNames(colors);
};

export const generatePaletteFromImage = async (base64Image: string, mimeType: string): Promise<Color[]> => {
    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType: mimeType,
        },
    };

    const textPart = {
        text: getPalettePrompt("The colors and mood from this image."),
    };

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: PALETTE_SCHEMA,
        },
    });

    const jsonText = response.text.trim();
    const colors = JSON.parse(jsonText) as Color[];
    return validateColorNames(colors);
};
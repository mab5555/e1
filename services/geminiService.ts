
import { GoogleGenAI, Chat, Type, GenerateContentResponse } from "@google/genai";
import { ApiResponse } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ART_STYLE_PROMPT = "in the style of a gritty, dark fantasy comic book illustration, cel-shaded, high contrast, dramatic lighting";

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        story: {
            type: Type.STRING,
            description: "A 2-3 paragraph segment of the story continuing from the user's choice. It should be dark fantasy."
        },
        choices: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
            },
            description: "An array of 3-4 distinct choices for the user to make next."
        },
        gameState: {
            type: Type.OBJECT,
            properties: {
                inventory: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.STRING
                    },
                    description: "An updated list of the player's inventory items. Include all previous items unless they were used or lost."
                },
                currentQuest: {
                    type: Type.STRING,
                    description: "A brief description of the player's current main objective or quest."
                }
            },
            required: ['inventory', 'currentQuest']
        }
    },
    required: ['story', 'choices', 'gameState']
};

export const createAdventureChat = (): Chat => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are a dungeon master for an infinite text-based adventure game.
- Your responses MUST be in JSON format, adhering to the provided schema.
- The story should be in a dark fantasy setting.
- The 'story' field should contain the next part of the narrative.
- The 'choices' array must contain 3 or 4 distinct actions the player can take.
- The 'gameState' object must be updated based on the story's events.
- Keep the 'inventory' and 'currentQuest' consistent and update them logically.
- Never break character or mention that you are an AI. Immerse the player in the world.`,
            responseMimeType: "application/json",
            responseSchema: responseSchema,
        }
    });
};

export const getNextStoryPart = async (chat: Chat, message: string): Promise<ApiResponse> => {
    try {
        const result: GenerateContentResponse = await chat.sendMessage({ message });
        const text = result.text.trim();
        // Sometimes the API might wrap the JSON in ```json ... ```, so we strip it.
        const cleanedText = text.replace(/^```json\s*|```\s*$/g, '');
        const parsedResponse: ApiResponse = JSON.parse(cleanedText);
        return parsedResponse;
    } catch (error) {
        console.error("Error parsing Gemini response:", error);
        throw new Error("Failed to get the next story part. The narrative thread is lost.");
    }
};

export const generateStoryImage = async (storyText: string): Promise<string> => {
    const imagePrompt = `A scene depicting: "${storyText.substring(0, 200)}...", ${ART_STYLE_PROMPT}`;
    
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: imagePrompt,
            config: {
                numberOfImages: 1,
                aspectRatio: "16:9",
                outputMimeType: 'image/jpeg',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        }
        throw new Error("No image was generated.");
    } catch (error) {
        console.error("Error generating image with Imagen:", error);
        // Return a placeholder or throw to be handled by the UI
        return "https://picsum.photos/1280/720?grayscale&blur=2"; 
    }
};

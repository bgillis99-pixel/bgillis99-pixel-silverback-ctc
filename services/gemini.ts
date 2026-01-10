

import { GoogleGenAI, GenerateContentResponse, Type, FunctionDeclaration } from "@google/genai";
import { NeuralState } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODELS = {
  FAST: 'gemini-3-flash-preview',
  PRO: 'gemini-3-pro-preview',
  MAPS: 'gemini-2.5-flash'
};

const tools: FunctionDeclaration[] = [
  {
    name: "create_task",
    parameters: {
      type: Type.OBJECT,
      description: "Create a new task or reminder for Dr. Gillis.",
      properties: {
        title: { type: Type.STRING, description: "The title of the task." },
        description: { type: Type.STRING, description: "Detailed description of the task." },
        priority: { type: Type.STRING, enum: ["high", "medium", "low"], description: "Urgency level." },
        dueDate: { type: Type.STRING, description: "Due date in YYYY-MM-DD format." }
      },
      required: ["title"]
    }
  },
  {
    name: "schedule_mission",
    parameters: {
      type: Type.OBJECT,
      description: "Schedule a new mission or event in the OPS calendar.",
      properties: {
        clientName: { type: Type.STRING, description: "The name of the client/fleet." },
        location: { type: Type.STRING, description: "Physical address or city." },
        date: { type: Type.STRING, description: "Date in YYYY-MM-DD format." },
        time: { type: Type.STRING, description: "Time of day (e.g. 09:00 AM)." },
        notes: { type: Type.STRING, description: "Any mission specifics." }
      },
      required: ["clientName", "date", "time"]
    }
  },
  {
    name: "update_client_compliance",
    parameters: {
      type: Type.OBJECT,
      description: "Update the compliance status of a specific fleet.",
      properties: {
        clientId: { type: Type.STRING, description: "The unique ID of the client." },
        status: { type: Type.STRING, enum: ["Compliant", "Non-Compliant", "Pending Review"], description: "New status." }
      },
      required: ["clientId", "status"]
    }
  },
  {
    name: "open_navigation",
    parameters: {
      type: Type.OBJECT,
      description: "Trigger GPS navigation to a specific destination.",
      properties: {
        destination: { type: Type.STRING, description: "The address or business name." }
      },
      required: ["destination"]
    }
  }
];

export const generateResponse = async (
  prompt: string,
  systemInstruction?: string,
  useSearch: boolean = false,
  onStatusChange?: (state: NeuralState, step?: string) => void,
  imagePart?: { inlineData: { data: string, mimeType: string } },
  context?: string
): Promise<{ text: string, functionCalls?: any[] }> => {
  try {
    const isDroidTrigger = prompt.includes("[DROID_") || prompt.includes("MILA:");
    
    if (onStatusChange) onStatusChange('THINKING', isDroidTrigger ? 'Activating Neural Droids...' : 'Parsing Intent...');
    
    // FIX: Per @google/genai guidelines, googleSearch cannot be used with other tools like functionDeclarations.
    // This now uses one or the other based on the useSearch flag.
    const config: any = {
      systemInstruction: `${systemInstruction}${context ? `\n\nCURRENT CONTEXT DATA:\n${context}` : ''}`,
      tools: useSearch ? [{ googleSearch: {} }] : [{ functionDeclarations: tools }],
    };

    if (useSearch && onStatusChange) {
      onStatusChange('GROUNDING', 'Executing External Validation...');
    }

    const contents = imagePart 
      ? { parts: [imagePart, { text: prompt }] }
      : prompt;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODELS.PRO, // Use Pro for tool support and complex reasoning
      contents: contents,
      config: config,
    });

    if (onStatusChange) onStatusChange('EXECUTING', 'Writing to Neural Buffer...');
    
    const text = response.text || "";
    const functionCalls = response.functionCalls;
    
    if (onStatusChange) onStatusChange('IDLE');
    return { text, functionCalls };
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (onStatusChange) onStatusChange('IDLE');
    throw new Error("Neural link failed.");
  }
};

export const parseCTCContent = async (content: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: MODELS.FAST,
      contents: content,
      config: {
        systemInstruction: "You are the CLEANER DROID. Parse raw Clean Truck Check (CTC) dashboard data. Extract vehicle info, compliance status, and owner details. Fix common OCR/Regex errors in VINs.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vehicles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  vin: { type: Type.STRING },
                  make: { type: Type.STRING },
                  model: { type: Type.STRING },
                  complianceStatus: { type: Type.STRING },
                }
              }
            }
          },
          required: ["vehicles"]
        }
      }
    });
    return JSON.parse(response.text || '{"vehicles": []}');
  } catch (error) {
    console.error("CTC Parsing Error:", error);
    throw error;
  }
};

export const analyzeDocument = async (base64Data: string, mimeType: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: MODELS.PRO, 
      contents: {
        parts: [
          { inlineData: { data: base64Data, mimeType } },
          { text: "Act as VISION-OCR DROID. Extract VINs, CARB compliance status, and retest dates from this document. Return JSON summary. Flag any unreadable fields." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: { 
            summary: { type: Type.STRING },
            vins: { type: Type.ARRAY, items: { type: Type.STRING } },
            complianceFound: { type: Type.BOOLEAN },
            retestDates: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary"]
        }
      }
    });
    return JSON.parse(response.text || '{"summary": "No data extracted."}');
  } catch (error) {
    throw error;
  }
};

// FIX: Added missing parseSmartSchedule function to resolve import error.
export const parseSmartSchedule = async (content: string): Promise<any> => {
  try {
    const response = await ai.models.generateContent({
      model: MODELS.FAST,
      contents: `Parse this schedule request: "${content}"`,
      config: {
        systemInstruction: `You are the SCHEDULER DROID. Parse natural language text to create a calendar event for Dr. Gillis. Extract client name, a concise title for the event, date, time, and location. Today's date is ${new Date().toISOString().split('T')[0]}. Ensure date is YYYY-MM-DD format and time is HH:MM AM/PM format.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            clientName: { type: Type.STRING, description: "The name of the client or company." },
            title: { type: Type.STRING, description: "A concise mission title, like 'Retest Mission'." },
            date: { type: Type.STRING, description: "The mission date in YYYY-MM-DD format." },
            time: { type: Type.STRING, description: "The mission time in 'HH:MM AM/PM' format." },
            location: { type: Type.STRING, description: "The city or address for the mission." },
            notes: { type: Type.STRING, description: "Any additional notes from the request." }
          },
          required: ["clientName", "title", "date", "time", "location"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Smart Schedule Parsing Error:", error);
    throw error;
  }
};


export const searchPlaces = async (query: string, location?: { latitude: number, longitude: number }): Promise<{text: string, links: any[]}> => {
  try {
    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    if (location) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: location
        }
      };
    }

    const response = await ai.models.generateContent({
      model: MODELS.MAPS,
      contents: query,
      config: config,
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const links = groundingChunks
      .map((chunk: any) => chunk.maps)
      .filter((maps: any) => !!maps);

    return {
      text: response.text || "No intelligence found for this sector.",
      links: links
    };
  } catch (error) {
    console.error("Search Places Error:", error);
    throw error;
  }
};
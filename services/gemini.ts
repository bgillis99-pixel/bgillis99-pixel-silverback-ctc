
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Maps Grounding & Place Search ---
// Rule: Maps grounding is only supported in Gemini 2.5 series models.
export const searchPlaces = async (query: string, userLocation?: { lat: number, lng: number }): Promise<{ text: string, links: { uri: string, title: string }[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-09-2025", 
      contents: query,
      config: {
        tools: [{ googleMaps: {} }, { googleSearch: {} }],
        toolConfig: userLocation ? {
          retrievalConfig: {
            latLng: {
              latitude: userLocation.lat,
              longitude: userLocation.lng
            }
          }
        } : undefined
      },
    });

    const text = response.text || "No place information found.";
    const links: { uri: string, title: string }[] = [];

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.maps) {
          links.push({
            uri: chunk.maps.uri,
            title: chunk.maps.title || "View on Google Maps"
          });
        } else if (chunk.web) {
          links.push({
            uri: chunk.web.uri,
            title: chunk.web.title || "Web Source"
          });
        }
      });
    }

    return { text, links };
  } catch (error) {
    console.error("Maps API Error:", error);
    return { text: "Error fetching map data.", links: [] };
  }
};

// --- Lead Enrichment with Grounding ---
export const enrichClientData = async (company: string, dot: string | undefined): Promise<any> => {
  try {
    const prompt = `Search for the official business address, phone number, and primary contact for "${company}" ${dot ? `(USDOT: ${dot})` : ''}. 
    Focus on finding their location in Northern California. 
    Return strictly JSON with fields: address, city, zip, phone, and fleet_size_estimate.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            address: { type: Type.STRING },
            city: { type: Type.STRING },
            zip: { type: Type.STRING },
            phone: { type: Type.STRING },
            fleet_size_estimate: { type: Type.NUMBER }
          }
        }
      }
    });

    try {
        return JSON.parse(response.text || "{}");
    } catch (e) {
        return { error: "Review needed", notes: response.text };
    }
  } catch (error) {
    console.error("Enrichment Error:", error);
    return null;
  }
};

// --- Single Service Snapshot ---
export const fetchServiceSnapshot = async (service: 'gmail' | 'calendar' | 'analytics' | 'search'): Promise<string> => {
  try {
    if (service === 'search') {
       return await generateResponse(
         "Search for 'NorCal CARB Mobile' reviews, business profile, and news. Provide a concise reputation summary.",
         "You are a reputation manager. Be concise.",
         true
       );
    }

    const mockData = {
        gmail: { unreadCount: 4, urgentEmails: [{ from: "Mike Benetti", snippet: "12 trucks expiring." }] },
        calendar: { nextEvent: "TS&L Seed Followup in 6 minutes", calendarId: "cf3815c032af315ac1e822f307b062d2797fc5beaadcbb6c2ba5dbb3a8c9e831@group.calendar.google.com" },
        analytics: { weeklyUsers: 142, trend: "-12% vs last week" }
    };

    const dataContext = JSON.stringify(mockData[service as keyof typeof mockData] || {});
    const prompt = `Analyze this ${service} data for NorCal CARB Mobile. Context: It is currently Dec 27, 1:54 PM PST. Data: ${dataContext}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No insights available.";
  } catch (error) {
    console.error(`Error fetching ${service} snapshot:`, error);
    return `Error connecting to ${service} service.`;
  }
};

// --- Generic Response Generator ---
export const generateResponse = async (
  prompt: string,
  systemInstruction?: string,
  useSearch: boolean = false
): Promise<string> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        tools: useSearch ? [{ googleSearch: {} }] : [], 
      },
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate response");
  }
};

// --- Document Analysis ---
export const analyzeDocument = async (base64Data: string, mimeType: string): Promise<{ summary: string }> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: "Please provide a concise summary of this document, focusing on CARB compliance, vehicle registrations, or fleet details.",
          },
        ],
      },
    });

    return { summary: response.text || "No summary available." };
  } catch (error) {
    console.error("Document Analysis Error:", error);
    throw new Error("Failed to analyze document");
  }
};

// --- Business Audit ---
export const performBusinessAudit = async (statusCallback?: (status: string) => void): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: `You are an expert Business Intelligence AI for NorCal CARB Mobile. Audit operations.`
      }
    });
    if (statusCallback) statusCallback("Checking reputation and schedule...");
    const response = await chat.sendMessage({ message: "Run full business audit for Dec 27th." });
    return response.text || "Audit failed.";
  } catch (e) {
    return "Audit failed.";
  }
};

// --- Smart Schedule Parser ---
export const parseSmartSchedule = async (input: string): Promise<any> => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: input,
      config: {
        systemInstruction: `You are an intelligent scheduling assistant. Today is ${dateStr}.
        Analyze the user's natural language input to create a calendar event.
        - Extract the Client Name accurately. If the user mentions a person (e.g., "Anthony"), infer the company if possible or use the name.
        - Extract the specific Location. If vague (e.g., "site"), use context if available, otherwise "TBD".
        - Determine the Date (YYYY-MM-DD) relative to today (${dateStr}).
        - Determine the Time (HH:MM AM/PM). Default to 9:00 AM if not specified.
        - Estimate Duration in minutes (durationMinutes). Default to 60 if not specified (e.g., "for 2 hours" = 120).
        - Create a concise Title (e.g., "Smoke Test - Client Name").
        - Add Notes for any extra details.
        `,
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                title: { type: Type.STRING },
                time: { type: Type.STRING },
                date: { type: Type.STRING },
                clientName: { type: Type.STRING },
                location: { type: Type.STRING },
                notes: { type: Type.STRING },
                durationMinutes: { type: Type.NUMBER }
            },
            required: ["title", "time", "date", "clientName", "location"]
        }
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (e) { throw e; }
};

// --- CTC Content Parser ---
export const parseCTCContent = async (text: string): Promise<{ newClients: any[], newTasks: any[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: text,
      config: {
        systemInstruction: `You are a data extractor for the CARB Clean Truck Check (CTC) website. 
        The user has copied raw text from the dashboard. Your job is to extract useful CRM data.
        
        Look for:
        1. VIN numbers (17 chars).
        2. License Plates.
        3. Compliance Statuses (Compliant, Non-Compliant, Pending).
        4. Test Dates.
        5. Company Names.

        Return a JSON object with two arrays:
        - newClients: { name, company, fleetSize, status, notes }
        - newTasks: { title, description, priority, dueDate }
        
        If you find a vehicle that is "Non-Compliant" or "Due", create a HIGH priority task.
        If you find a "Pass" result, update the client status.
        `,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            newClients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                   name: { type: Type.STRING },
                   company: { type: Type.STRING },
                   fleetSize: { type: Type.NUMBER },
                   status: { type: Type.STRING },
                   notes: { type: Type.STRING }
                }
              }
            },
            newTasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                   title: { type: Type.STRING },
                   description: { type: Type.STRING },
                   priority: { type: Type.STRING },
                   dueDate: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text || '{"newClients": [], "newTasks": []}');
  } catch (e) {
    console.error("CTC Parsing Error", e);
    return { newClients: [], newTasks: [] };
  }
};

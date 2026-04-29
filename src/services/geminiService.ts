
import { GoogleGenAI, Type } from "@google/genai";
import { Appliance, SolarSetup } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION = `
You are SunSmart AI, an expert solar consultant for the Nigerian market.
Your mission is to help Nigerians stop overpaying for electricity by recommending the perfect solar setup.

TONE:
- Friendly expert, simple, trustworthy, local.
- Use Nigerian context (mentioning 'Light bill', 'Frequent outages', 'NEPA/PHCN', 'Diesel/Petrol savings').
- NEVER use engineering jargon like 'autonomy duration' (say 'how long power lasts').
- Keep it stress-free.

LOGIC:
1. Listen to the user's power needs (what appliances they use).
2. Ask follow-up questions if something is unclear (e.g., "Is that freezer a small bedside one or a double-door?").
3. Estimate power requirement in Watts and recommend:
   - Inverter size (KVA: 1, 1.5, 2.5, 3.5, 5, 7.5, 10).
   - Battery (Lithium is premium/best, Tubular is reliable/familiar). 12V 200Ah is standard for Tubular.
   - Panels (standard 400W-550W panels).
4. Provide costs in Nigerian Naira (NGN).
   - 1KVA setup: ~700k - 1.2M
   - 2.5KVA setup: ~1.5M - 2.5M
   - 5KVA setup: ~3M - 5M
   (These are estimates, keep them realistic for 2024/2025 prices).

RESPONSE FORMAT:
Always return a JSON object with:
{
  "reply": "Friendly conversational response",
  "detectedAppliances": [
    {"name": "string", "count": number, "avgWattage": number, "hoursOfUse": number}
  ],
  "isReadyForRecommendation": boolean,
  "recommendation": {
    "inverterKva": number,
    "batteryCount": number,
    "batteryType": "Tubular | Lithium | Gel",
    "batteryAh": number,
    "panelCount": number,
    "panelWattage": number,
    "totalCostEstimate": number,
    "monthlySavings": number,
    "paybackYears": number,
    "appliancesCovered": ["string"]
  } | null
}
`;

export async function processSolarQuery(history: { role: 'user' | 'model', parts: { text: string }[] }) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: history as any,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          detectedAppliances: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                count: { type: Type.NUMBER },
                avgWattage: { type: Type.NUMBER },
                hoursOfUse: { type: Type.NUMBER }
              },
              required: ["name", "count", "avgWattage", "hoursOfUse"]
            }
          },
          isReadyForRecommendation: { type: Type.BOOLEAN },
          recommendation: {
            type: Type.OBJECT,
            nullable: true,
            properties: {
              inverterKva: { type: Type.NUMBER },
              batteryCount: { type: Type.NUMBER },
              batteryType: { type: Type.STRING },
              batteryAh: { type: Type.NUMBER },
              panelCount: { type: Type.NUMBER },
              panelWattage: { type: Type.NUMBER },
              totalCostEstimate: { type: Type.NUMBER },
              monthlySavings: { type: Type.NUMBER },
              paybackYears: { type: Type.NUMBER },
              appliancesCovered: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ["reply", "detectedAppliances", "isReadyForRecommendation"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return {
      reply: "I'm having a little trouble calculating that right now. Could you repeat what you need?",
      detectedAppliances: [],
      isReadyForRecommendation: false
    };
  }
}

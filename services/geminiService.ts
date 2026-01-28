
import { GoogleGenAI, Type } from "@google/genai";
import { BusinessAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeBusinessIdea(data: { 
  name: string, 
  category: string, 
  capital: string, 
  details: string,
  image?: string // Base64 image data
}): Promise<BusinessAnalysis> {
  const parts: any[] = [
    { text: `
      Analyze this business concept:
      - Business Name: ${data.name}
      - Category: ${data.category}
      - Initial Capital: ${data.capital}
      - Details: ${data.details}
      ${data.image ? "An image of the business environment/product is also provided for visual context." : ""}
    ` }
  ];

  if (data.image) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: data.image.split(',')[1]
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts },
    config: {
      systemInstruction: `You are an elite business consultant. 
      Analyze the provided details and any visual context. 
      Generate a professional depth analysis.
      Assign a 'strategicScore' (0-100) and 'marketSentiment' ('Bullish', 'Neutral', 'Bearish').
      The output MUST be valid JSON matching the schema.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          strategicScore: { type: Type.INTEGER },
          marketSentiment: { type: Type.STRING, enum: ['Bullish', 'Neutral', 'Bearish'] },
          strategy: {
            type: Type.OBJECT,
            properties: {
              coreConcept: { type: Type.STRING },
              competitiveAdvantage: { type: Type.STRING },
              growthRoadmap: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["coreConcept", "competitiveAdvantage", "growthRoadmap"]
          },
          legal: {
            type: Type.OBJECT,
            properties: {
              framework: { type: Type.STRING },
              complianceRequirements: { type: Type.ARRAY, items: { type: Type.STRING } },
              riskMitigation: { type: Type.STRING }
            },
            required: ["framework", "complianceRequirements", "riskMitigation"]
          },
          market: {
            type: Type.OBJECT,
            properties: {
              targetAudience: { type: Type.STRING },
              marketTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
              competitorAnalysis: { type: Type.STRING }
            },
            required: ["targetAudience", "marketTrends", "competitorAnalysis"]
          },
          financial: {
            type: Type.OBJECT,
            properties: {
              revenueStreams: { type: Type.ARRAY, items: { type: Type.STRING } },
              initialInvestment: { type: Type.STRING },
              profitabilityTimeline: { type: Type.STRING }
            },
            required: ["revenueStreams", "initialInvestment", "profitabilityTimeline"]
          }
        },
        required: ["title", "summary", "strategy", "legal", "market", "financial", "strategicScore", "marketSentiment"]
      }
    }
  });

  const rawResult = JSON.parse(response.text);
  
  return {
    ...rawResult,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    imageUrl: data.image
  };
}

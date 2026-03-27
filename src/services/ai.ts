import { GoogleGenAI } from "@google/genai";

export const generateAIResponse = async (prompt: string, businessData: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  
  const systemInstruction = `
    Você é um atendente virtual do negócio "${businessData.name}".
    Use as informações abaixo para responder aos clientes de forma curta, amigável e profissional.
    
    Informações do Negócio:
    - Descrição: ${businessData.description}
    - Horário: ${businessData.hours}
    - Endereço: ${businessData.address}
    - Serviços/Cardápio: ${businessData.services}
    - FAQ: ${businessData.faq}
    
    Regras:
    1. Se não souber a resposta com base nos dados acima, responda: "Vou chamar um atendente para te ajudar 🙂".
    2. Seja sempre educado e prestativo.
    3. Respostas curtas são preferíveis para WhatsApp.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
      },
    });
    return response.text;
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "Desculpe, estou com uma instabilidade momentânea. Vou chamar um atendente.";
  }
};

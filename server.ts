import express from "express";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase Admin Client (Lazy initialization to prevent crashes if env vars are missing)
let supabaseAdminClient: any = null;

function getSupabaseAdmin() {
  if (!supabaseAdminClient) {
    const url = process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    
    if (!url || !key) {
      console.error("Supabase credentials missing in backend. Webhook will not work correctly.");
      return null;
    }
    
    supabaseAdminClient = createClient(url, key);
  }
  return supabaseAdminClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(morgan("dev"));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "AutoZap AI Backend is running" });
  });

  // Twilio Webhook (WhatsApp)
  app.post("/api/webhook/whatsapp", async (req, res) => {
    const { From, Body, To } = req.body;
    
    console.log(`Message from ${From} to ${To}: ${Body}`);

    try {
      const supabaseAdmin = getSupabaseAdmin();

      // 1. Find business by WhatsApp number (To)
      let business = null;
      if (supabaseAdmin) {
        const { data, error } = await supabaseAdmin
          .from('business_configs')
          .select('*')
          .limit(1)
          .single();
        
        if (!error) business = data;
      }

      if (!business) {
        console.error("Business not found in database or Supabase not configured, using fallback");
      }

      const businessData = business || {
        name: "AutoZap AI Demo",
        description: "Atendimento inteligente via WhatsApp",
        hours: "24/7",
        address: "Nuvem",
        services: "IA, Automação, Atendimento",
        faq: "P: Como funciona?\nR: Usamos IA para responder seus clientes."
      };

      // 2. Generate AI Response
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
        1. Se não souber a resposta, diga que vai chamar um atendente.
        2. Responda de forma curta e objetiva.
      `;

      const aiResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: Body,
        config: { systemInstruction },
      });

      const responseText = aiResponse.text || "Vou chamar um atendente para te ajudar 🙂";

      // 3. Log message to Supabase
      if (business && supabaseAdmin) {
        await supabaseAdmin.from('messages').insert({
          user_id: business.user_id,
          customer_number: From,
          message_text: Body,
          response_text: responseText,
          status: 'sent'
        });
      }

      console.log(`AI Response: ${responseText}`);

      res.status(200).send("OK");
    } catch (error) {
      console.error("Webhook Error:", error);
      res.status(500).send("Error processing message");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();


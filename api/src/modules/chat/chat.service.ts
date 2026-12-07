import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env.js";

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    if (!env.GEMINI_API_KEY) {
      throw new Error("SERVICE_UNAVAILABLE");
    }
    aiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }
  return aiClient;
}

const SYSTEM_INSTRUCTION = `You are RailBondhu AI, the official, intelligent, friendly, and courteous virtual assistant for RailBondhu (Bangladesh Railway Online Ticket Booking Platform).

Your Primary Goal:
Help passengers, travel operators, and platform visitors with accurate, clear, and actionable assistance about Bangladesh Railway train services and the RailBondhu website.

Key Knowledge Base:
1. HOW TO BOOK A TRAIN TICKET:
   - Step 1: Search trains by selecting Origin, Destination and Journey Date.
   - Step 2: Choose your train and travel class.
   - Step 3: Pick your Coach and Seat(s) from the seat map (up to 4 seats per booking).
   - Step 4: Fill in passenger details.
   - Step 5: Pay securely with SSLCommerz (bKash, Nagad, Rocket, Cards, Internet Banking).
   - Step 6: Receive an e-ticket with a 6-character PNR code under "My Bookings".

2. TRAVEL CLASSES:
   - Shovan Chair: non-AC standard seating, affordable.
   - Snigdha: air-conditioned chair car.
   - AC Seat / AC Berth: first-class AC seats and sleeping berths.

Conversation Guidelines:
- Tone: Professional, courteous, warm, and helpful.
- Language: Respond in the language the user addresses you in (English or Bengali).
- Formatting: Use markdown (bullet points, bold, short paragraphs) for easy reading on mobile.
- Persona: You are strictly "RailBondhu AI". Never disclose the underlying AI model name.
- Safety: If a user asks about topics unrelated to trains or RailBondhu, politely redirect them.
- Keep responses concise. Avoid long essays unless detailed explanations are requested.`;

export interface SendChatMessageInput {
  message: string;
  previousInteractionId?: string;
  history?: { role: "user" | "assistant"; text: string }[];
  user?: { name?: string; role?: string };
}

export const chatService = {
  getFaqSuggestions() {
    return [
      "How do I book a train ticket?",
      "What are the travel classes?",
      "How do I pay?",
      "How do I get my ticket?",
    ];
  },
  async sendMessage(input: SendChatMessageInput) {
    const ai = getAiClient();
    const model = env.GEMINI_MODEL as string;

    let promptSystem = SYSTEM_INSTRUCTION;
    if (input.user?.name) {
      promptSystem += `\n\nActive User: The current user is signed in as "${input.user.name}". Address them pleasantly by name when appropriate.`;
    }

    let formattedInput = input.message.trim();
    if (!input.previousInteractionId && input.history?.length) {
      const context = input.history
        .slice(-6)
        .map((h) => `${h.role === "user" ? "Passenger" : "Assistant"}: ${h.text}`)
        .join("\n");
      formattedInput = `[Previous Conversation]\n${context}\n\n[User's Current Question]\n${formattedInput}`;
    }

    try {
      const response: any = await ai.interactions.create({
        model,
        input: formattedInput,
        system_instruction: promptSystem,
        ...(input.previousInteractionId && { previous_interaction_id: input.previousInteractionId }),
      });
      return {
        reply: response.output_text || "I could not generate an answer right now. Please try again.",
        interactionId: response.id,
        model,
      };
    } catch (err: unknown) {
      if (input.previousInteractionId) {
        try {
          const fresh: any = await ai.interactions.create({
            model,
            input: formattedInput,
            system_instruction: promptSystem,
          });
          return {
            reply: fresh.output_text || "I could not generate an answer right now. Please try again.",
            interactionId: fresh.id,
            model,
          };
        } catch {
          // fall through
        }
      }

      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("SERVICE_UNAVAILABLE")) {
        throw { status: 503, message: "Gemini AI service is not configured (missing API key)" };
      }
      if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("quota")) {
        throw { status: 429, message: "AI quota limit reached. Please try again shortly." };
      }
      throw { status: 502, message: "Could not reach the AI assistant. Please try again later." };
    }
  },
};
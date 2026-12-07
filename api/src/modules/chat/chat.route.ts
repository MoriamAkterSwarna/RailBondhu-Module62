import { Router } from "express";
import rateLimit from "express-rate-limit";
import { chatService } from "./chat.service.js";

export const chatLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many chat requests. Please wait a moment.", data: null },
});

export const chatRouter = Router();

chatRouter.get("/faq", (_req, res) => {
  res.json({ success: true, data: chatService.getFaqSuggestions() });
});

chatRouter.post("/", chatLimiter, async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 2000) {
    return res.status(400).json({ success: false, message: "Invalid message" });
  }
  const previousInteractionId =
    typeof req.body.previousInteractionId === "string" && req.body.previousInteractionId.trim()
      ? req.body.previousInteractionId.trim()
      : undefined;

  let history: { role: "user" | "assistant"; text: string }[] | undefined;
  if (Array.isArray(req.body.history)) {
    history = req.body.history
      .filter((h: unknown) => h && typeof h === "object" && "role" in (h as any) && "text" in (h as any))
      .map((h: any) => ({
        role: h.role === "assistant" ? "assistant" : "user",
        text: String(h.text ?? "").slice(0, 1000),
      }));
  }

  try {
  const result = await chatService.sendMessage({ message, previousInteractionId, history: history as any });
    res.json({ success: true, data: result });
  } catch (err: any) {
    res.status(err?.status || 500).json({ success: false, message: err?.message || "Server error" });
  }
});
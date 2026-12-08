"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { api } from "@/lib/api";
import type { ChatMessage, ChatResponse } from "@/types/chat";

const DEFAULT_FAQ_PROMPTS = [
  "How do I book a train ticket?",
  "What are the travel classes?",
  "How do I pay?",
];

const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function openRailBondhuChat(prompt?: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("open-railbondhu-chat", { detail: { prompt } }));
  }
}

export function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [faqSuggestions, setFaqSuggestions] = useState<string[]>(DEFAULT_FAQ_PROMPTS);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const handleSendRef = useRef<(t?: string) => void>(() => {});

  useEffect(() => {
    if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  async function handleSend(textToSend?: string) {
    const text = (textToSend ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: "user", text, createdAt: now() }]);
    setInput("");
    setLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const res = await api<ChatResponse & { success?: boolean; data?: ChatResponse }>("/chat", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          previousInteractionId: interactionId ?? undefined,
          history,
        }),
      });
      const data = res.data ?? res;
      if (data?.interactionId) setInteractionId(data.interactionId);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: data?.reply || "I could not generate an answer right now. Please try again.",
          createdAt: now(),
        },
      ]);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Could not reach the AI assistant.";
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", text: `⚠️ ${errMsg}`, createdAt: now(), isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    handleSendRef.current = handleSend;
  });

  useEffect(() => {
    let active = true;
    api<string[] | { data?: string[] }>("/chat/faq")
      .then((res) => {
        const data = Array.isArray(res) ? res : res.data;
        if (active && Array.isArray(data) && data.length) setFaqSuggestions(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOpenEvent(e: Event) {
      const { prompt } = (e as CustomEvent<{ prompt?: string }>).detail ?? {};
      setIsOpen(true);
      if (prompt) setTimeout(() => handleSendRef.current(prompt), 120);
    }
    window.addEventListener("open-railbondhu-chat", handleOpenEvent);
    return () => window.removeEventListener("open-railbondhu-chat", handleOpenEvent);
  }, []);

  function handleClearChat() {
    setMessages([]);
    setInteractionId(null);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-white shadow-xl"
        aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X className="size-5" /> : <Sparkles className="size-5" />}
        <span className="text-sm font-semibold">{isOpen ? "Close Chat" : "RailBondhu AI"}</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-22 right-6 z-50 flex h-[620px] w-[430px] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl">
          <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot className="size-5" />
              <h3 className="text-sm font-bold">RailBondhu AI Assistant</h3>
            </div>
            <button onClick={handleClearChat} className="text-xs">Clear</button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Welcome! Ask me anything about trains.</p>
                <div className="flex flex-wrap gap-2">
                  {faqSuggestions.map((q) => (
                    <button key={q} onClick={() => handleSend(q)} className="rounded-full border px-3 py-1 text-xs">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl bg-primary px-3.5 py-2.5 text-xs text-primary-foreground"
                      : "max-w-[85%] rounded-2xl border bg-card px-3.5 py-2.5 text-xs"
                  }
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              </div>
            ))}
            {loading && <p className="text-xs text-muted-foreground">RailBondhu AI is thinking…</p>}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2 border-t p-3"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
              maxLength={500}
              placeholder="Ask about trains, tickets, coach seats..."
              disabled={loading}
              className="flex-1 resize-none rounded-xl border px-3.5 py-2.5 text-xs"
            />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Send message">
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
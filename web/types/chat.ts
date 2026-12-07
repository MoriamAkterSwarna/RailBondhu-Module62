export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
  isError?: boolean;
}

export interface ChatResponse {
  reply: string;
  interactionId: string;
  model: string;
}
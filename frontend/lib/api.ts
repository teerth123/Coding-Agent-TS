export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export type Session = { id: number; name: string };

export type Message = {
  id: number;
  runId: number;
  role: "system" | "user" | "assistant" | "tool" | "developer";
  content: string | null;
  toolCalls?: unknown;
};

export type RunStatus = "Pending" | "InProgress" | "Done" | "Failed";

export type Run = {
  runId: number;
  sessionId: number;
  userPrompt: string;
  status: RunStatus;
  answer: string | null;
};

// the backend's authMiddleware expects the exact scheme "Bearer"
export function authConfig(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

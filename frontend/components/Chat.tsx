"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { API_URL, authConfig, type Message, type Run, type Session } from "@/lib/api";
import Sidebar from "./Sidebar";
import MessageList from "./MessageList";
import Composer from "./Composer";

type Props = {
  token: string;
  onLogout: () => void;
};

export default function Chat({ token, onLogout }: Props) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [runId, setRunId] = useState<number | null>(null);
  const [runStatus, setRunStatus] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAnswer, setQuickAnswer] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadSessions() {
    const res = await axios.get(`${API_URL}/agent/sessions`, authConfig(token));
    setSessions(res.data.sessions);
  }

  async function loadMessages(sessionId: number) {
    const res = await axios.get(`${API_URL}/sessions/${sessionId}/messages`, authConfig(token));
    setMessages(res.data.messages);
  }

  // first load: the sidebar list
  useEffect(() => {
    loadSessions().catch(() => setError("could not load sessions"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // while a run is active, check its status every 3 seconds
  useEffect(() => {
    if (runId === null) return;

    const timer = setInterval(async () => {
      try {
        const res = await axios.get<Run>(`${API_URL}/runs/${runId}`, authConfig(token));
        setRunStatus(res.data.status);

        if (res.data.status === "Done" || res.data.status === "Failed") {
          clearInterval(timer);
          setRunId(null);
          await loadMessages(res.data.sessionId);
          await loadSessions();
        }
      } catch {
        clearInterval(timer);
        setRunId(null);
        setError("lost track of the run");
      }
    }, 3000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runId]);

  async function selectSession(id: number) {
    setActiveId(id);
    setQuickAnswer(null);
    setSidebarOpen(false);
    await loadMessages(id);
  }

  function newChat() {
    setActiveId(null);
    setMessages([]);
    setQuickAnswer(null);
    setSidebarOpen(false);
  }

  // POST /agent: no sessionId starts a new session, otherwise the run is added to it
  async function send() {
    const prompt = input.trim();
    if (!prompt || runId !== null) return;

    setInput("");
    setError("");
    try {
      const res = await axios.post(
        `${API_URL}/agent`,
        { prompt, sessionId: activeId ?? undefined },
        authConfig(token),
      );
      setActiveId(res.data.sessionId);
      setRunStatus("Pending");
      setRunId(res.data.runId);
      await loadMessages(res.data.sessionId);
      await loadSessions();
    } catch {
      setError("could not start the run");
    }
  }

  // GET /btw: one plain llm call that does not touch the running agent
  async function askQuickQuestion() {
    const question = input.trim();
    if (!question || activeId === null) return;

    setInput("");
    try {
      const res = await axios.get(`${API_URL}/btw`, {
        ...authConfig(token),
        params: { sessionId: activeId, question },
      });
      setQuickAnswer(res.data.answer ?? "no answer");
    } catch {
      setQuickAnswer("could not get an answer");
    }
  }

  const activeName = sessions.find((s) => s.id === activeId)?.name ?? "New chat";

  return (
    <div className="flex h-dvh bg-zinc-50 text-zinc-900">
      <Sidebar
        sessions={sessions}
        activeId={activeId}
        open={sidebarOpen}
        onSelect={selectSession}
        onNewChat={newChat}
        onLogout={onLogout}
      />

      {sidebarOpen && (
        <div className="fixed inset-0 z-10 bg-black/20 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-zinc-200 bg-white px-4 py-3">
          <button onClick={() => setSidebarOpen(true)} className="rounded-lg px-2 py-1 md:hidden">
            ☰
          </button>
          <span className="truncate text-sm font-medium">{activeName}</span>
          {runStatus && (
            <span className="ml-auto shrink-0 rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-600">
              {runStatus}
            </span>
          )}
        </header>

        <MessageList messages={messages} quickAnswer={quickAnswer} />

        {error && <p className="px-4 text-sm text-red-600">{error}</p>}

        <Composer
          value={input}
          onChange={setInput}
          busy={runId !== null}
          canAsk={activeId !== null}
          onSend={send}
          onAsk={askQuickQuestion}
        />
      </main>
    </div>
  );
}

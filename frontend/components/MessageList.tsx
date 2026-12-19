"use client";

import type { Message } from "@/lib/api";

type Props = {
  messages: Message[];
  quickAnswer: string | null;
};

export default function MessageList({ messages, quickAnswer }: Props) {
  // only the conversation: the system prompt and tool output stay hidden
  const visible = messages.filter((m) => m.role === "user" || m.role === "assistant");

  return (
    <section className="flex-1 space-y-4 overflow-y-auto px-4 py-6">
      {visible.length === 0 && (
        <p className="text-center text-sm text-zinc-400">Start by asking the agent something.</p>
      )}

      {visible.map((m) => (
        <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
          <div
            className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm md:max-w-[70%] ${
              m.role === "user" ? "bg-zinc-900 text-white" : "border border-zinc-200 bg-white"
            }`}
          >
            {m.content}
          </div>
        </div>
      ))}

      {quickAnswer && (
        <div className="mx-auto max-w-[85%] rounded-xl border border-dashed border-zinc-300 bg-white p-3 text-sm text-zinc-600 md:max-w-[70%]">
          <p className="mb-1 text-xs uppercase tracking-wide text-zinc-400">Quick answer</p>
          {quickAnswer}
        </div>
      )}
    </section>
  );
}

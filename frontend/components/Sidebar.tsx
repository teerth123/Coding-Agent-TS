"use client";

import type { Session } from "@/lib/api";

type Props = {
  sessions: Session[];
  activeId: number | null;
  open: boolean;
  onSelect: (id: number) => void;
  onNewChat: () => void;
  onLogout: () => void;
};

export default function Sidebar({ sessions, activeId, open, onSelect, onNewChat, onLogout }: Props) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-20 flex w-72 flex-col border-r border-zinc-200 bg-white p-3 transition-transform md:static md:translate-x-0 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <button
        onClick={onNewChat}
        className="mb-3 rounded-lg border border-zinc-300 py-2 text-sm font-medium hover:bg-zinc-100"
      >
        + New chat
      </button>

      <div className="flex-1 overflow-y-auto">
        {sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`mb-1 w-full truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 ${
              activeId === s.id ? "bg-zinc-100 font-medium" : ""
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <button onClick={onLogout} className="mt-3 text-left text-sm text-zinc-500 hover:text-zinc-900">
        Log out
      </button>
    </aside>
  );
}

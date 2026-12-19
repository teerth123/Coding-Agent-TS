"use client";

type Props = {
  value: string;
  onChange: (value: string) => void;
  busy: boolean;
  canAsk: boolean;
  onSend: () => void;
  onAsk: () => void;
};

export default function Composer({ value, onChange, busy, canAsk, onSend, onAsk }: Props) {
  const empty = !value.trim();

  return (
    <footer className="border-t border-zinc-200 bg-white p-3">
      <div className="mx-auto flex max-w-3xl gap-2">
        <textarea
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={busy ? "agent is working, ask a quick question instead" : "message the agent"}
          className="min-w-0 flex-1 resize-none rounded-xl border border-zinc-300 px-3 py-2 text-sm outline-none focus:border-zinc-500"
        />
        <button
          onClick={onAsk}
          disabled={!canAsk || empty}
          className="rounded-xl border border-zinc-300 px-3 text-sm disabled:opacity-40"
        >
          Ask
        </button>
        <button
          onClick={onSend}
          disabled={busy || empty}
          className="rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white disabled:opacity-40"
        >
          Send
        </button>
      </div>
    </footer>
  );
}

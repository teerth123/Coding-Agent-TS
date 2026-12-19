"use client";

import { useState } from "react";
import axios from "axios";
import { API_URL } from "@/lib/api";

type Props = {
  onAuthed: (token: string) => void;
};

export default function AuthForm({ onAuthed }: Props) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit() {
    setError("");
    try {
      const res = await axios.post(`${API_URL}/auth/${mode}`, { email, password });
      if (res.data.token) {
        onAuthed(res.data.token);
      } else {
        setError(res.data.msg ?? "something went wrong");
      }
    } catch {
      setError("request failed, check the backend");
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-zinc-50 p-4 text-zinc-900">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex rounded-xl bg-zinc-100 p-1">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 rounded-lg py-2 text-sm font-medium ${
                mode === m ? "bg-white shadow-sm" : "text-zinc-500"
              }`}
            >
              {m === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <input
            type="email"
            placeholder="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
          />
          <input
            type="password"
            placeholder="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 outline-none focus:border-zinc-500"
          />
          <button
            onClick={submit}
            className="rounded-lg bg-zinc-900 py-2 font-medium text-white hover:bg-zinc-700"
          >
            {mode === "signup" ? "Create account" : "Sign in"}
          </button>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </div>
    </main>
  );
}

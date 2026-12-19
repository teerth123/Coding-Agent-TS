"use client";

import { useEffect, useState } from "react";
import AuthForm from "@/components/AuthForm";
import Chat from "@/components/Chat";

export default function Home() {
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // read the saved token once the page is in the browser
  useEffect(() => {
    setToken(localStorage.getItem("token"));
    setReady(true);
  }, []);

  if (!ready) return null;

  if (!token) {
    return (
      <AuthForm
        onAuthed={(t) => {
          localStorage.setItem("token", t);
          setToken(t);
        }}
      />
    );
  }

  return (
    <Chat
      token={token}
      onLogout={() => {
        localStorage.removeItem("token");
        setToken(null);
      }}
    />
  );
}

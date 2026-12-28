"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { trackUmamiEvent } from "@/shared/integrations/umami";
import { LobbyPageView } from "./LobbyPageView";

export function LiveLobbyView() {
  const router = useRouter();
  const [creating, setCreating] = React.useState(false);
  const [user, setUser] = React.useState<{ name: string; email: string } | null>(null);

  React.useEffect(() => {
    let active = true;
    const loadMe = async () => {
      try {
        const res = await fetch("/api/v1/me");
        if (!res.ok) return;
        const json = (await res.json()) as {
          ok: boolean;
          user?: { name: string; email: string };
        };
        if (active && json.ok && json.user) {
          setUser(json.user);
        }
      } catch {
        // 비로그인 상태 유지
      }
    };
    void loadMe();
    return () => {
      active = false;
    };
  }, []);

  const handleGoogleSignIn = async (callbackURL = "/") => {
    try {
      const res = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "google", callbackURL }),
      });
      const data = (await res.json()) as { url?: string };
      if (data.url) {
        window.location.href = data.url;
        return;
      }
    } catch {
      // fallback to login page
    }
    router.push("/login");
  };

  const handleCreateRoom = async (initialGameId?: string) => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/v1/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "우리 모임 레크레이션",
          mode: "team",
          initialGameId,
        }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = (await res.json()) as { ok: boolean; data?: { code: string } };
      if (json.ok && json.data?.code) {
        trackUmamiEvent("room_created", { code: json.data.code });
        router.push(`/host/${json.data.code}/setup`);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/sign-out", { method: "POST" });
    } finally {
      setUser(null);
      router.refresh();
    }
  };

  return (
    <LobbyPageView
      initialLoggedIn={Boolean(user)}
      userName={user?.name}
      onCreateRoom={(gameId) => void handleCreateRoom(gameId)}
      onJoinRoom={(code) => router.push(`/play/${code}`)}
      onOpenFreeGame={(gameId) => {
        trackUmamiEvent("guest_game_started", { gameId });
        router.push(`/play/free/${gameId}`);
      }}
      onOpenRooms={() => router.push("/rooms")}
      onOpenStudio={() => router.push("/studio")}
      onGoogleLogin={(callbackURL) => void handleGoogleSignIn(callbackURL)}
      onLogout={() => void handleLogout()}
    />
  );
}

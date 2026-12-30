"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { trackUmamiEvent } from "@/shared/integrations/umami";
import { PartifulExploreView } from "./PartifulExploreView";
import { PartifulHomeView } from "./PartifulHomeView";

export interface LiveLobbyViewProps {
  variant?: "home" | "catalog";
  initialAuthStatus?: "authenticated" | "guest";
  initialUser?: { name: string; email: string } | null;
  initialOccasion?: string;
  initialCategory?: string;
  initialQuery?: string;
}

export function LiveLobbyView({
  variant = "catalog",
  initialAuthStatus,
  initialUser = null,
  initialOccasion,
  initialCategory,
  initialQuery,
}: LiveLobbyViewProps) {
  const router = useRouter();
  const [creatingGameId, setCreatingGameId] = React.useState<string | null>(null);
  const [joiningRoom, setJoiningRoom] = React.useState(false);
  const [joinError, setJoinError] = React.useState<string | null>(null);
  const [actionError, setActionError] = React.useState<string | null>(null);
  const [actionNotice, setActionNotice] = React.useState<string | null>(null);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [authStatus, setAuthStatus] = React.useState<"loading" | "authenticated" | "guest">(
    initialAuthStatus ?? "loading"
  );
  const [user, setUser] = React.useState<{ name: string; email: string } | null>(initialUser);
  const [recentRoom, setRecentRoom] = React.useState<{ code: string; title: string } | null>(null);
  const autostartHandledRef = React.useRef(false);
  const creatingRef = React.useRef(false);
  const createRoomAbortRef = React.useRef<AbortController | null>(null);
  const createRoomCancelledRef = React.useRef(false);
  const lastAttemptGameIdRef = React.useRef<string | undefined>(undefined);
  const lastFailedActionRef = React.useRef<"create-room" | "logout" | null>(null);

  const handleCreateRoom = React.useCallback(
    async (initialGameId?: string) => {
      if (creatingRef.current) return;
      creatingRef.current = true;
      createRoomCancelledRef.current = false;
      lastAttemptGameIdRef.current = initialGameId;
      setCreatingGameId(initialGameId ?? "__hero__");
      setActionError(null);
      const controller = new AbortController();
      createRoomAbortRef.current = controller;
      const timer = window.setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch("/api/v1/rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            title: "우리 모임 레크레이션",
            mode: "team",
            initialGameId,
          }),
        });
        if (res.status === 401) {
          router.push("/login?reason=session_expired");
          return;
        }
        if (!res.ok) {
          lastFailedActionRef.current = "create-room";
          setActionError("방을 만들지 못했습니다. 잠시 후 다시 시도해 주세요.");
          return;
        }
        const json = (await res.json()) as { ok: boolean; data?: { code: string } };
        if (json.ok && json.data?.code) {
          lastFailedActionRef.current = null;
          trackUmamiEvent("room_created", { code: json.data.code });
          router.push(`/host/${json.data.code}/setup`);
          return;
        }
        lastFailedActionRef.current = "create-room";
        setActionError("방 정보를 불러오지 못했습니다. 다시 시도해 주세요.");
      } catch (err) {
        if (createRoomCancelledRef.current) {
          return;
        }
        lastFailedActionRef.current = "create-room";
        if (err instanceof DOMException && err.name === "AbortError") {
          setActionError("방 생성이 지연되고 있습니다. 네트워크를 확인한 뒤 다시 시도해 주세요.");
        } else {
          setActionError("네트워크 연결을 확인한 뒤 다시 시도해 주세요.");
        }
      } finally {
        window.clearTimeout(timer);
        createRoomAbortRef.current = null;
        creatingRef.current = false;
        setCreatingGameId(null);
      }
    },
    [router]
  );

  const handleCancelCreateRoom = React.useCallback(() => {
    if (!createRoomAbortRef.current) return;
    createRoomCancelledRef.current = true;
    createRoomAbortRef.current.abort();
    setActionNotice("방 생성을 취소했어요.");
  }, []);

  React.useEffect(() => {
    const onPageShow = () => {
      setJoiningRoom(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  React.useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const loadAuthenticatedExtras = async () => {
      const roomsController = new AbortController();
      const roomsTimer = window.setTimeout(() => roomsController.abort(), 4500);
      try {
        const roomsRes = await fetch("/api/v1/rooms", { signal: roomsController.signal });
        if (roomsRes.ok) {
          const roomsJson = (await roomsRes.json()) as {
            ok: boolean;
            data?: { code: string; title: string; status: string }[];
          };
          const latest = roomsJson.data?.find((r) => r.status !== "closed");
          if (active && latest) {
            setRecentRoom({ code: latest.code, title: latest.title });
          }
        }
      } catch {
        // 최근 방 조회 실패는 무시
      } finally {
        window.clearTimeout(roomsTimer);
      }

      if (!autostartHandledRef.current && typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const autostart = params.get("autostart");
        if (autostart) {
          autostartHandledRef.current = true;
          params.delete("autostart");
          const nextSearch = params.toString();
          const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`;
          window.history.replaceState(null, "", nextUrl);
          void handleCreateRoom(autostart === "__hero__" ? undefined : autostart);
        }
      }
    };

    if (initialAuthStatus === "authenticated") {
      void loadAuthenticatedExtras();
      return () => {
        active = false;
      };
    }

    if (initialAuthStatus === "guest") {
      return () => {
        active = false;
      };
    }

    const meTimer = window.setTimeout(() => controller.abort(), 4500);
    const loadMe = async () => {
      try {
        const res = await fetch("/api/v1/me", { signal: controller.signal });
        if (!res.ok) {
          if (active) setAuthStatus("guest");
          return;
        }
        const json = (await res.json()) as {
          ok: boolean;
          user?: { name: string; email: string };
        };
        if (active && json.ok && json.user) {
          setUser(json.user);
          setAuthStatus("authenticated");
          void loadAuthenticatedExtras();
          return;
        }
        if (active) setAuthStatus("guest");
      } catch {
        if (active) setAuthStatus("guest");
      } finally {
        window.clearTimeout(meTimer);
      }
    };
    void loadMe();
    return () => {
      active = false;
      window.clearTimeout(meTimer);
      controller.abort();
    };
  }, [handleCreateRoom, initialAuthStatus]);

  const handleGoogleSignIn = async (callbackURL = "/") => {
    setActionError(null);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ provider: "google", callbackURL }),
      });
      const data = (await res.json()) as { url?: string };
      if (data.url) {
        window.location.href = data.url;
        return;
      }
    } catch {
      // 로그인 페이지에서 오류 원인 안내
    } finally {
      window.clearTimeout(timer);
    }
    router.push("/login?error=oauth_init_failed");
  };

  const handleJoinRoom = async (code: string) => {
    if (joiningRoom) return;
    setJoiningRoom(true);
    setJoinError(null);
    setActionError(null);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    try {
      const res = await fetch(`/api/v1/rooms/${encodeURIComponent(code)}`, {
        signal: controller.signal,
      });
      if (res.status === 404) {
        setJoinError("존재하지 않는 방 코드입니다. 화면의 5자리 숫자를 다시 확인해 주세요.");
        setJoiningRoom(false);
        return;
      }
      if (!res.ok) {
        setJoinError("방 정보를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.");
        setJoiningRoom(false);
        return;
      }
      router.push(`/play/${code}`);
    } catch (err) {
      setJoiningRoom(false);
      if (err instanceof DOMException && err.name === "AbortError") {
        setJoinError("방 입장이 지연되고 있습니다. 네트워크 상태를 확인한 뒤 다시 시도해 주세요.");
      } else {
        setJoinError("네트워크 연결을 확인한 뒤 다시 시도해 주세요.");
      }
    } finally {
      window.clearTimeout(timer);
    }
  };

  const handleLogout = React.useCallback(async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setActionError(null);
    setActionNotice(null);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch("/api/auth/sign-out", {
        method: "POST",
        signal: controller.signal,
      });
      if (!res.ok) {
        lastFailedActionRef.current = "logout";
        setActionError("로그아웃에 실패했습니다. 네트워크를 확인한 뒤 다시 시도해 주세요.");
        return;
      }
      lastFailedActionRef.current = null;
      setUser(null);
      setRecentRoom(null);
      setAuthStatus("guest");
      setActionNotice("로그아웃되었습니다.");
      router.refresh();
    } catch {
      lastFailedActionRef.current = "logout";
      setActionError("로그아웃에 실패했습니다. 네트워크를 확인한 뒤 다시 시도해 주세요.");
    } finally {
      window.clearTimeout(timer);
      setLoggingOut(false);
    }
  }, [loggingOut, router]);

  const handleRetryAction = React.useCallback(() => {
    const failed = lastFailedActionRef.current;
    if (failed === "logout") {
      void handleLogout();
      return;
    }
    if (failed === "create-room") {
      void handleCreateRoom(lastAttemptGameIdRef.current);
    }
  }, [handleCreateRoom, handleLogout]);

  React.useEffect(() => {
    if (!actionNotice) return;
    const timer = window.setTimeout(() => setActionNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  if (variant === "home") {
    return (
      <PartifulHomeView
        initialLoggedIn={authStatus === "authenticated"}
        authStatus={authStatus}
        userName={user?.name}
        recentRoom={recentRoom}
        creatingGameId={creatingGameId}
        loggingOut={loggingOut}
        joiningRoom={joiningRoom}
        joinError={joinError}
        onClearJoinError={() => setJoinError(null)}
        actionError={actionError}
        onClearActionError={() => setActionError(null)}
        actionNotice={actionNotice}
        onClearActionNotice={() => setActionNotice(null)}
        onRetryAction={handleRetryAction}
        onCancelCreateRoom={handleCancelCreateRoom}
        onCreateRoom={(gameId) => void handleCreateRoom(gameId)}
        onJoinRoom={(code) => void handleJoinRoom(code)}
        onResumeRoom={(code) => router.push(`/host/${code}`)}
        onOpenFreeGame={(gameId) => {
          trackUmamiEvent("guest_game_started", { gameId });
          router.push(`/play/free/${gameId}`);
        }}
        onOpenRooms={() => router.push("/rooms")}
        onOpenStudio={() => router.push("/studio")}
        onGoogleLogin={(callbackURL) => handleGoogleSignIn(callbackURL)}
        onLogout={() => void handleLogout()}
      />
    );
  }

  return (
    <PartifulExploreView
      initialLoggedIn={authStatus === "authenticated"}
      authStatus={authStatus}
      userName={user?.name}
      recentRoom={recentRoom}
      initialOccasion={initialOccasion}
      initialCategory={initialCategory}
      initialQuery={initialQuery}
      creatingGameId={creatingGameId}
      loggingOut={loggingOut}
      joiningRoom={joiningRoom}
      joinError={joinError}
      onClearJoinError={() => setJoinError(null)}
      actionError={actionError}
      onClearActionError={() => setActionError(null)}
      actionNotice={actionNotice}
      onClearActionNotice={() => setActionNotice(null)}
      onRetryAction={handleRetryAction}
      onCancelCreateRoom={handleCancelCreateRoom}
      onCreateRoom={(gameId) => void handleCreateRoom(gameId)}
      onJoinRoom={(code) => void handleJoinRoom(code)}
      onResumeRoom={(code) => router.push(`/host/${code}`)}
      onOpenFreeGame={(gameId) => {
        trackUmamiEvent("guest_game_started", { gameId });
        router.push(`/play/free/${gameId}`);
      }}
      onOpenRooms={() => router.push("/rooms")}
      onOpenStudio={() => router.push("/studio")}
      onGoogleLogin={(callbackURL) => handleGoogleSignIn(callbackURL)}
      onLogout={() => void handleLogout()}
    />
  );
}

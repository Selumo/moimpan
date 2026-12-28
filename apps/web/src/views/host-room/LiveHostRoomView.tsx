"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Settings2 } from "lucide-react";
import {
  createDefaultCover,
  createDefaultQrLobby,
  createDefaultReviewSlide,
  createDefaultTeamNamingSlide,
  type CoverSlideConfig,
  type CustomGameConfig,
  type CustomPresentationSlide,
  type QrLobbySlideConfig,
  type ReviewSlideConfig,
  type TeamNamingSlideConfig,
} from "@/entities/recreation/model/presentation-deck";
import { Button } from "@/shared/ui/primitives/button";
import { LiveStageEngine } from "./LiveStageEngine";

interface LiveRoomSnapshot {
  id: string;
  code: string;
  title: string;
  mode: "team" | "solo";
  status: "lobby" | "hub" | "stage" | "podium" | "closed";
  multiplier: 1 | 2 | 3;
  cueSheet: string[];
  activeGameId: string | null;
  activeGameState: {
    buzzers?: Array<{
      participantId: string;
      nickname: string;
      teamId: string | null;
      teamName: string;
      timestamp: number;
    }>;
    gameCounts?: Record<string, number>;
    coverSlide?: CoverSlideConfig;
    qrLobbySlide?: QrLobbySlideConfig;
    reviewSlide?: ReviewSlideConfig;
    teamNamingSlide?: TeamNamingSlideConfig;
    customGames?: Record<string, CustomGameConfig>;
    customSlides?: Record<string, CustomPresentationSlide>;
  };
  teams: Array<{
    id: string;
    name: string;
    score: number;
    isBot: boolean;
    members: number;
  }>;
  participants: Array<{
    id: string;
    teamId: string | null;
    nickname: string;
  }>;
}

export function LiveHostRoomView({ roomCode }: { roomCode: string }) {
  const router = useRouter();
  const [room, setRoom] = React.useState<LiveRoomSnapshot | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/v1/rooms/${roomCode}`);
        const json = (await res.json()) as {
          ok: boolean;
          data?: LiveRoomSnapshot;
          error?: { message: string };
        };
        if (!active) return;
        if (!json.ok || !json.data) {
          setError(json.error?.message ?? "진행 방을 찾을 수 없습니다.");
          return;
        }
        setRoom(json.data);
        setError(null);
      } catch {
        if (active) setError("서버와 연결하지 못했습니다.");
      }
    };
    void load();
    const timer = window.setInterval(() => {
      void load();
    }, 1500);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [roomCode]);

  const patchRoom = async (payload: Record<string, unknown>) => {
    const res = await fetch(`/api/v1/rooms/${roomCode}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok: boolean; data?: LiveRoomSnapshot };
    if (json.ok && json.data) setRoom(json.data);
  };

  const updateTeam = async (teamId: string, body: { name?: string; scoreDelta?: number }) => {
    const res = await fetch(`/api/v1/rooms/${roomCode}/teams/${teamId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as { ok: boolean; data?: LiveRoomSnapshot };
    if (json.ok && json.data) setRoom(json.data);
  };

  const randomizeTeamNames = async () => {
    const res = await fetch(`/api/v1/rooms/${roomCode}/teams/randomize-names`, {
      method: "POST",
    });
    const json = (await res.json()) as { ok: boolean; data?: LiveRoomSnapshot };
    if (json.ok && json.data) setRoom(json.data);
  };

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#111010] p-6 text-white">
        <p className="text-lg font-black">{error}</p>
        <div className="mt-5 flex gap-2">
          <Button variant="outline" onClick={() => router.push("/rooms")}>
            <ArrowLeft className="mr-1.5 h-4 w-4" /> 내 행사로
          </Button>
          <Button onClick={() => router.push(`/host/${roomCode}/setup`)}>
            <Settings2 className="mr-1.5 h-4 w-4" /> 프리젠테이션 세팅
          </Button>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111010] text-sm font-bold text-zinc-400">
        라이브 프레젠테이션 무대를 준비하고 있습니다...
      </div>
    );
  }

  const firstBuzzer = room.activeGameState?.buzzers?.[0] ?? null;

  return (
    <div className="fixed inset-0 z-40">
      <LiveStageEngine
        mode="live"
        roomCode={room.code}
        roomTitle={room.title}
        cueSheet={room.cueSheet}
        gameCounts={room.activeGameState?.gameCounts}
        coverSlide={room.activeGameState?.coverSlide ?? createDefaultCover(room.title)}
        qrLobbySlide={room.activeGameState?.qrLobbySlide ?? createDefaultQrLobby()}
        reviewSlide={room.activeGameState?.reviewSlide ?? createDefaultReviewSlide()}
        teamNamingSlide={room.activeGameState?.teamNamingSlide ?? createDefaultTeamNamingSlide()}
        customGames={room.activeGameState?.customGames}
        customSlides={room.activeGameState?.customSlides}
        participantsCount={room.participants.length}
        teams={room.teams.map((t) => ({ id: t.id, name: t.name, score: t.score }))}
        multiplier={room.multiplier}
        liveBuzzer={firstBuzzer}
        onClearLiveBuzzer={() =>
          void patchRoom({
            activeGameState: { ...room.activeGameState, buzzers: [] },
          })
        }
        onAwardTeamPoints={(teamId, points) => void updateTeam(teamId, { scoreDelta: points })}
        onRenameTeam={(teamId, name) => void updateTeam(teamId, { name })}
        onRandomizeTeamNames={() => void randomizeTeamNames()}
        onFinishAll={() => router.push(`/host/${room.code}/setup`)}
        onClose={() => router.push(`/host/${room.code}/setup`)}
      />
    </div>
  );
}

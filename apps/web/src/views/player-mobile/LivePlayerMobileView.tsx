"use client";

import React from "react";
import { ArrowRight, Star } from "lucide-react";
import { trackUmamiEvent } from "@/shared/integrations/umami";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";

interface RoomInfo {
  code: string;
  title: string;
  status: "lobby" | "hub" | "stage" | "podium" | "closed";
  teams: Array<{ id: string; name: string; members: number; score: number }>;
}

export function LivePlayerMobileView({ roomCode }: { roomCode: string }) {
  const storageKey = `moimpan_player_${roomCode}`;

  const [room, setRoom] = React.useState<RoomInfo | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [savedSession] = React.useState<{
    sessionToken: string;
    nickname: string;
    teamId: string;
  } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw
        ? (JSON.parse(raw) as { sessionToken: string; nickname: string; teamId: string })
        : null;
    } catch {
      return null;
    }
  });
  const [nickname, setNickname] = React.useState(() => savedSession?.nickname ?? "");
  const [teamId, setTeamId] = React.useState<string>(() => savedSession?.teamId ?? "");
  const [sessionToken, setSessionToken] = React.useState<string | null>(
    () => savedSession?.sessionToken ?? null
  );
  const [buzzRank, setBuzzRank] = React.useState<number | null>(null);
  const [mcRating, setMcRating] = React.useState(0);
  const [serviceRating, setServiceRating] = React.useState(0);
  const [comment, setComment] = React.useState("");
  const [reviewSaved, setReviewSaved] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch(`/api/v1/rooms/${roomCode}`);
        const json = (await res.json()) as {
          ok: boolean;
          data?: RoomInfo;
          error?: { message: string };
        };
        if (!active) return;
        if (!json.ok || !json.data) {
          setError(json.error?.message ?? "방을 찾을 수 없습니다.");
          return;
        }
        setRoom(json.data);
        setTeamId((prev) => prev || json.data?.teams[0]?.id || "");
      } catch {
        if (active) setError("방 연결에 실패했습니다.");
      }
    };
    void poll();
    const id = window.setInterval(() => void poll(), 1500);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [roomCode]);

  const handleJoin = async () => {
    if (!nickname.trim()) return;
    const res = await fetch(`/api/v1/rooms/${roomCode}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname: nickname.trim(), teamId }),
    });
    const json = (await res.json()) as {
      ok: boolean;
      data?: { sessionToken: string; nickname: string; teamId: string; room: RoomInfo };
    };
    if (json.ok && json.data) {
      trackUmamiEvent("player_joined_qr", { roomCode });
      setSessionToken(json.data.sessionToken);
      setRoom(json.data.room);
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({
          sessionToken: json.data.sessionToken,
          nickname: json.data.nickname,
          teamId: json.data.teamId,
        })
      );
    }
  };

  const handleBuzz = async () => {
    if (!sessionToken) return;
    const res = await fetch(`/api/v1/rooms/${roomCode}/buzz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionToken }),
    });
    const json = (await res.json()) as { ok: boolean; data?: { rank: number } };
    if (json.ok && json.data) {
      setBuzzRank(json.data.rank);
    }
  };

  const submitReview = async (nextMc = mcRating, nextService = serviceRating) => {
    if (!sessionToken) return;
    const res = await fetch(`/api/v1/rooms/${roomCode}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        participantToken: sessionToken,
        mcRating: nextMc || undefined,
        serviceRating: nextService || undefined,
        comment: comment.trim() || undefined,
      }),
    });
    if (res.ok) setReviewSaved(true);
  };

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-6 text-center text-foreground">
        <MoimpanLogo size="md" />
        <p className="text-base font-bold">{error}</p>
        <Button onClick={() => (window.location.href = "/")}>홈으로</Button>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        방 입장 준비 중...
      </div>
    );
  }

  const myTeam = room.teams.find((t) => t.id === teamId);
  const sortedTeams = [...room.teams].sort((a, b) => b.score - a.score);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-background text-foreground antialiased">
      <header className="flex items-center justify-between border-b border-border bg-card px-5 py-3.5">
        <div className="flex items-center gap-2">
          <MoimpanLogo variant="mark" size="sm" />
          <span className="font-mono text-xs font-bold">방 #{room.code}</span>
        </div>
        {sessionToken && (
          <span className="text-xs font-semibold">
            {myTeam?.name ?? "참가자"} · {nickname}
          </span>
        )}
      </header>

      <main className="flex flex-1 flex-col p-6">
        {!sessionToken ? (
          <div className="flex flex-1 flex-col justify-between gap-6">
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black tracking-tight">{room.title}</h1>
                <p className="mt-1 text-xs text-muted-foreground">
                  이름과 팀을 고르면 바로 참여할 수 있어요.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold">이름</label>
                <Input
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="이름 입력"
                  className="h-12 rounded-xl border-2 border-border bg-card px-3.5 text-base font-bold focus-visible:border-primary dark:bg-card"
                  maxLength={12}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold">팀 선택</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {room.teams.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTeamId(t.id)}
                      className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                        teamId === t.id
                          ? "border-primary bg-primary/10"
                          : "border-border bg-card hover:border-foreground/30"
                      }`}
                    >
                      <span className="text-base font-extrabold">{t.name}</span>
                      <span className="mt-1 text-xs text-muted-foreground">{t.members}명</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button
              size="lg"
              className="h-12 w-full font-bold"
              disabled={!nickname.trim()}
              onClick={() => void handleJoin()}
            >
              입장하기
            </Button>
          </div>
        ) : room.status === "podium" ? (
          <div className="flex flex-1 flex-col justify-between gap-4 text-center">
            <div className="space-y-4 pt-2">
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                게임 종료
              </span>
              <h2 className="text-3xl font-black">1위 {sortedTeams[0]?.name}</h2>
              <p className="font-mono text-sm text-muted-foreground">
                우리 팀({myTeam?.name}) · {myTeam?.score ?? 0}점
              </p>

              {/* 인라인 원탭 듀얼 평점 */}
              <div className="space-y-3 rounded-2xl border border-border bg-card p-4 text-left">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">오늘 MC 진행 어땠나요?</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          setMcRating(star);
                          void submitReview(star, serviceRating);
                        }}
                        className="p-0.5"
                        aria-label={`MC 평점 ${star}점`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= mcRating
                              ? "fill-primary text-primary"
                              : "text-muted-foreground/40"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-border/60 pt-3">
                  <span className="text-xs font-bold">모임판 게임 어땠나요?</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => {
                          setServiceRating(star);
                          void submitReview(mcRating, star);
                        }}
                        className="p-0.5"
                        aria-label={`모임판 평점 ${star}점`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= serviceRating
                              ? "fill-primary text-primary"
                              : "text-muted-foreground/40"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {(mcRating > 0 || serviceRating > 0) && (
                  <div className="space-y-2 border-t border-border/60 pt-3">
                    <div className="flex gap-1.5">
                      <Input
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="MC 응원이나 한 줄 후기 (선택)"
                        className="h-9 text-xs"
                        maxLength={80}
                      />
                      <Button
                        size="sm"
                        className="h-9 shrink-0 px-3 text-xs font-bold"
                        onClick={() => void submitReview()}
                      >
                        저장
                      </Button>
                    </div>
                    {reviewSaved && (
                      <p className="text-center text-[11px] font-bold text-emerald-500">
                        평점과 후기가 저장되었습니다!
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-border bg-card p-4 text-left">
              <p className="text-xs font-black">다음 모임에서도 직접 진행해 보세요</p>
              <Button
                className="h-10 w-full gap-1.5 text-xs font-bold"
                onClick={() => {
                  trackUmamiEvent("viral_cta_clicked", { roomCode });
                  window.location.href = "/";
                }}
              >
                무료로 방 만들기 <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-between py-6 text-center">
            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                {room.status === "stage" ? "게임 진행 중 · 선착순 버저" : "진행자 시작 대기 중"}
              </p>
              <h2 className="mt-1 text-xl font-black">
                {room.status === "stage" ? "정답 알면 지금 누르세요!" : "큰 화면을 봐주세요"}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => void handleBuzz()}
              className="flex h-56 w-56 flex-col items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl transition active:scale-95"
            >
              <span className="text-4xl font-black">누르기</span>
              <span className="mt-1 text-xs opacity-90">0.01초 단위 판정</span>
            </button>

            <div className="w-full space-y-2">
              {buzzRank ? (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-3 font-mono text-sm font-black text-emerald-500">
                  {buzzRank}등으로 눌렀습니다!
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  누르면 MC 큰 화면에 즉시 표시됩니다.
                </p>
              )}
              <Button variant="ghost" size="sm" onClick={() => setBuzzRank(null)}>
                상태 초기화
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  LogOut,
  Pencil,
  Play,
  Plus,
  Search,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import { RECREATION_GAMES } from "@/entities/recreation/model/mock-data";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { Label } from "@/shared/ui/primitives/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/primitives/table";
import { PartifulIconRail } from "@/widgets/partiful-shell/PartifulIconRail";

interface RoomSummary {
  id: string;
  code: string;
  title: string;
  mode: "team" | "solo";
  status: "lobby" | "hub" | "stage" | "podium" | "closed";
  cueSheet: string[];
  teamCount: number;
  participantCount: number;
  createdAt: string;
}

interface SessionUser {
  name?: string | null;
  email?: string | null;
}

type StatusFilter = "all" | "active" | "lobby" | "closed";

const STATUS_META: Record<RoomSummary["status"], { label: string; badgeClass: string }> = {
  lobby: {
    label: "준비 중",
    badgeClass: "border-border bg-secondary text-muted-foreground",
  },
  hub: {
    label: "진행 중",
    badgeClass: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
  },
  stage: {
    label: "라이브",
    badgeClass: "border-primary/45 bg-accent text-accent-foreground",
  },
  podium: {
    label: "시상식",
    badgeClass: "border-amber-500/40 bg-amber-500/15 text-amber-300",
  },
  closed: {
    label: "종료",
    badgeClass: "border-border bg-muted text-muted-foreground",
  },
};

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.22 7.22 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1C6.23 6.86 8.88 4.75 12 4.75z"
      />
    </svg>
  );
}

export function MyRoomsView() {
  const router = useRouter();
  const [rooms, setRooms] = React.useState<RoomSummary[]>([]);
  const [user, setUser] = React.useState<SessionUser | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [unauthorized, setUnauthorized] = React.useState(false);

  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const [createOpen, setCreateOpen] = React.useState(false);
  const [createTitle, setCreateTitle] = React.useState("");
  const [createMode, setCreateMode] = React.useState<"team" | "solo">("team");
  const [submitting, setSubmitting] = React.useState(false);

  const [editingRoom, setEditingRoom] = React.useState<RoomSummary | null>(null);
  const [editTitle, setEditTitle] = React.useState("");
  const [editMode, setEditMode] = React.useState<"team" | "solo">("team");

  const fetchRooms = React.useCallback(async () => {
    try {
      const res = await fetch("/api/v1/rooms");
      if (res.status === 401) {
        setUnauthorized(true);
        setRooms([]);
        return;
      }
      const json = (await res.json()) as { ok: boolean; data?: RoomSummary[] };
      if (json.ok && json.data) {
        setUnauthorized(false);
        setRooms(json.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [roomsRes, sessionRes] = await Promise.all([
          fetch("/api/v1/rooms"),
          fetch("/api/auth/get-session").catch(() => null),
        ]);
        if (!active) return;
        if (sessionRes?.ok) {
          const sessionData = (await sessionRes.json()) as { user?: SessionUser } | null;
          if (active && sessionData?.user) {
            setUser(sessionData.user);
          }
        }
        if (roomsRes.status === 401) {
          setUnauthorized(true);
          setRooms([]);
          return;
        }
        const json = (await roomsRes.json()) as { ok: boolean; data?: RoomSummary[] };
        if (active && json.ok && json.data) {
          setUnauthorized(false);
          setRooms(json.data);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCreateOpen(false);
        setEditingRoom(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      const res = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "google", callbackURL: "/rooms" }),
      });
      const data = (await res.json()) as { url?: string };
      if (data.url) {
        window.location.href = data.url;
        return;
      }
    } catch {
      // fallback
    }
    router.push("/login");
  };

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/sign-out", { method: "POST" });
    } catch {
      // ignore
    }
    router.push("/");
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => {
        setCopiedCode((prev) => (prev === code ? null : prev));
      }, 1500);
    } catch {
      // ignore
    }
  };

  const openCreateModal = () => {
    setCreateTitle("");
    setCreateMode("team");
    setCreateOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: createTitle.trim() || "새 레크레이션 행사",
          mode: createMode,
        }),
      });
      const json = (await res.json()) as { ok: boolean; data?: { code: string } };
      if (json.ok && json.data?.code) {
        setCreateOpen(false);
        setCreateTitle("");
        router.push(`/host/${json.data.code}/setup`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/rooms/${editingRoom.code}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle.trim() || editingRoom.title,
          mode: editMode,
        }),
      });
      if (res.ok) {
        setEditingRoom(null);
        await fetchRooms();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (room: RoomSummary) => {
    const ok = window.confirm(
      `"${room.title}" 행사를 삭제할까요? 참여자·점수 기록도 함께 삭제됩니다.`
    );
    if (!ok) return;
    const res = await fetch(`/api/v1/rooms/${room.code}`, { method: "DELETE" });
    if (res.ok) {
      setRooms((prev) => prev.filter((r) => r.code !== room.code));
    }
  };

  const activeCount = rooms.filter((r) => ["hub", "stage", "podium"].includes(r.status)).length;
  const lobbyCount = rooms.filter((r) => r.status === "lobby").length;
  const closedCount = rooms.filter((r) => r.status === "closed").length;
  const totalParticipants = rooms.reduce((acc, r) => acc + r.participantCount, 0);

  const filteredRooms = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rooms.filter((room) => {
      if (statusFilter === "active" && !["hub", "stage", "podium"].includes(room.status)) {
        return false;
      }
      if (statusFilter === "lobby" && room.status !== "lobby") {
        return false;
      }
      if (statusFilter === "closed" && room.status !== "closed") {
        return false;
      }
      if (!q) return true;
      return room.title.toLowerCase().includes(q) || room.code.toLowerCase().includes(q);
    });
  }, [rooms, statusFilter, searchQuery]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0e0e10] text-white antialiased md:pl-14">
      <PartifulIconRail isLoggedIn={!unauthorized} onCreateRoom={() => setCreateOpen(true)} />
      {/* 상단 헤더 (Partiful 스타일 다크 글래스) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0e0e10]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="모임판 홈"
              className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <MoimpanLogo size="md" />
            </Link>
            <span className="hidden text-xs font-semibold text-muted-foreground sm:inline">
              내 행사 관리
            </span>
          </div>

          <nav aria-label="행사 콘솔 메뉴" className="flex items-center gap-2">
            <Link
              href="/#icebreaking"
              className="hidden min-h-11 items-center rounded-lg px-3 text-xs font-bold text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:inline-flex"
            >
              무료 맛보기
            </Link>
            <Link
              href="/studio"
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-bold text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              커스텀 퀴즈
            </Link>
            {user && (
              <div className="flex items-center gap-1.5 border-l border-border pl-2">
                <span className="hidden max-w-[96px] truncate text-xs font-bold text-foreground sm:inline">
                  {user.name || "진행자"}
                </span>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-10 sm:py-12">
        {loading ? (
          <div className="space-y-4">
            <div className="h-12 w-56 animate-pulse rounded-xl bg-card" />
            <div className="h-72 animate-pulse rounded-2xl border border-border bg-card" />
          </div>
        ) : unauthorized ? (
          <div className="mx-auto my-auto w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              진행자 로그인이 필요합니다
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              구글 계정으로 로그인하면 행사별 게임 순서표와 팀 구성을 저장하고 언제든 다시 열 수
              있어요.
            </p>
            <Button
              size="lg"
              className="mt-6 h-12 w-full gap-2.5 text-sm font-black"
              onClick={() => void handleGoogleSignIn()}
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white">
                <GoogleMark />
              </span>
              구글 계정으로 3초 로그인
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">
              참가자는 로그인 없이 홈 상단에서 5자리 방 코드로 바로 입장합니다.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* 상단 타이틀 + 단일 '새 행사 만들기' 주 CTA */}
            <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                  내 행사 목록
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  전체 {rooms.length}개 · 진행 중 {activeCount}개 · 누적 참석자 {totalParticipants}
                  명
                </p>
              </div>

              {rooms.length > 0 && (
                <Button
                  size="lg"
                  className="h-11 gap-2 px-5 text-sm font-bold"
                  onClick={openCreateModal}
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  새 행사 만들기
                </Button>
              )}
            </div>

            {/* 단일 필터 탭 + 검색 바 */}
            {rooms.length > 0 && (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "all", label: "전체", count: rooms.length },
                      { id: "active", label: "진행 · 라이브", count: activeCount },
                      { id: "lobby", label: "준비 중", count: lobbyCount },
                      { id: "closed", label: "종료", count: closedCount },
                    ] as const
                  ).map((tab) => {
                    const active = statusFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setStatusFilter(tab.id)}
                        className={
                          active
                            ? "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/45 bg-accent px-4 text-xs font-bold text-accent-foreground transition sm:min-h-10"
                            : "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary px-4 text-xs font-semibold text-muted-foreground transition hover:text-foreground sm:min-h-10"
                        }
                      >
                        <span>{tab.label}</span>
                        <span className="font-mono text-xs opacity-80">{tab.count}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="relative w-full sm:w-64">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="행사명 또는 방 코드 검색"
                    aria-label="행사명 또는 방 코드 검색"
                    className="h-11 rounded-full border-border bg-secondary pl-9 text-base text-foreground placeholder:text-xs placeholder:text-muted-foreground sm:h-10 sm:text-xs"
                  />
                </div>
              </div>
            )}

            {/* 행사 테이블 또는 빈 상태 */}
            {filteredRooms.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
                <p className="text-base font-bold text-foreground">
                  {rooms.length === 0
                    ? "등록된 행사가 아직 없습니다"
                    : "조건에 맞는 행사가 없습니다"}
                </p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {rooms.length === 0
                    ? "새 행사를 만들면 표지와 게임 프리셋이 담긴 진행 화면이 바로 준비됩니다."
                    : "다른 상태 필터를 선택하거나 검색어를 지워 보세요."}
                </p>
                {rooms.length === 0 ? (
                  <Button
                    size="lg"
                    className="mt-5 h-11 gap-2 px-5 text-sm font-bold"
                    onClick={openCreateModal}
                  >
                    <Plus aria-hidden="true" className="h-4 w-4" />첫 행사 만들기
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-4 min-h-11 px-4 text-xs font-bold"
                    onClick={() => {
                      setStatusFilter("all");
                      setSearchQuery("");
                    }}
                  >
                    필터 초기화
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-border bg-card">
                <Table>
                  <TableHeader className="bg-secondary/60">
                    <TableRow className="border-border hover:bg-transparent">
                      <TableHead className="pl-5 text-xs font-bold text-muted-foreground">
                        행사명 · 진행 순서
                      </TableHead>
                      <TableHead className="w-28 text-xs font-bold text-muted-foreground">
                        상태
                      </TableHead>
                      <TableHead className="w-32 text-xs font-bold text-muted-foreground">
                        방 코드
                      </TableHead>
                      <TableHead className="w-32 text-xs font-bold text-muted-foreground">
                        참석 / 팀
                      </TableHead>
                      <TableHead className="w-60 pr-5 text-right text-xs font-bold text-muted-foreground">
                        관리
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRooms.map((room) => {
                      const st = STATUS_META[room.status] ?? STATUS_META.lobby;
                      const previewGames = room.cueSheet
                        .slice(0, 3)
                        .map((gid) => RECREATION_GAMES.find((g) => g.id === gid)?.title ?? gid);

                      return (
                        <TableRow
                          key={room.id}
                          className="group border-border transition hover:bg-secondary/40"
                        >
                          <TableCell className="py-4 pl-5">
                            <button
                              type="button"
                              onClick={() => router.push(`/host/${room.code}/setup`)}
                              className="block max-w-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            >
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-extrabold text-foreground group-hover:text-primary">
                                  {room.title}
                                </span>
                                <span className="rounded bg-secondary px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                                  {room.mode === "team" ? "팀전" : "개인전"}
                                </span>
                              </div>
                              <p className="mt-1 truncate text-xs text-muted-foreground">
                                {previewGames.length > 0
                                  ? `${previewGames.join(" → ")}${room.cueSheet.length > 3 ? ` 외 ${room.cueSheet.length - 3}개` : ""}`
                                  : "진행 순서 미설정"}
                              </p>
                            </button>
                          </TableCell>

                          <TableCell>
                            <span
                              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold ${st.badgeClass}`}
                            >
                              {st.label}
                            </span>
                          </TableCell>

                          <TableCell>
                            <button
                              type="button"
                              onClick={() => void handleCopyCode(room.code)}
                              title="방 코드 복사"
                              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 font-mono text-xs font-bold text-foreground transition hover:border-primary/50"
                            >
                              <span>#{room.code}</span>
                              {copiedCode === room.code ? (
                                <Check
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 text-emerald-400"
                                />
                              ) : (
                                <Copy
                                  aria-hidden="true"
                                  className="h-3.5 w-3.5 text-muted-foreground"
                                />
                              )}
                            </button>
                          </TableCell>

                          <TableCell className="text-xs font-medium text-muted-foreground tabular-nums">
                            {room.participantCount}명 · {room.teamCount}팀
                          </TableCell>

                          <TableCell className="pr-5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-9 gap-1.5 border border-border px-3 text-xs font-semibold"
                                onClick={() => router.push(`/host/${room.code}/setup`)}
                              >
                                <Settings2 aria-hidden="true" className="h-3.5 w-3.5" /> 세팅
                              </Button>
                              <Button
                                size="sm"
                                className="h-9 gap-1.5 px-3 text-xs font-bold"
                                onClick={() => router.push(`/host/${room.code}`)}
                              >
                                <Play aria-hidden="true" className="h-3 w-3" /> 시작
                              </Button>
                              <button
                                type="button"
                                aria-label={`${room.title} 행사 정보 수정`}
                                onClick={() => {
                                  setEditingRoom(room);
                                  setEditTitle(room.title);
                                  setEditMode(room.mode);
                                }}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground"
                              >
                                <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label={`${room.title} 행사 삭제`}
                                onClick={() => void handleDelete(room)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-destructive/15 hover:text-destructive"
                              >
                                <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* 새 행사 만들기 모달 */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setCreateOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="새 행사 만들기"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h2 className="text-lg font-black text-foreground">새 행사 만들기</h2>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setCreateOpen(false)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">행사 이름</Label>
                <Input
                  autoFocus
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  placeholder="예: 컴공과 2026 신입생 MT"
                  className="h-11 text-base sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">진행 방식</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={createMode === "team"}
                    onClick={() => setCreateMode("team")}
                    className={`min-h-11 rounded-xl border text-xs font-bold transition ${
                      createMode === "team"
                        ? "border-primary/45 bg-accent text-accent-foreground"
                        : "border-border bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    팀전 (추천)
                  </button>
                  <button
                    type="button"
                    aria-pressed={createMode === "solo"}
                    onClick={() => setCreateMode("solo")}
                    className={`min-h-11 rounded-xl border text-xs font-bold transition ${
                      createMode === "solo"
                        ? "border-primary/45 bg-accent text-accent-foreground"
                        : "border-border bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    개인전
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 h-12 w-full font-bold"
                disabled={submitting}
              >
                {submitting ? "생성 중..." : "행사 만들고 세팅하기"}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* 행사 수정 모달 */}
      {editingRoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setEditingRoom(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="행사 정보 수정"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h2 className="text-lg font-black text-foreground">행사 정보 수정</h2>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setEditingRoom(null)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">행사 이름</Label>
                <Input
                  autoFocus
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="h-11 text-base sm:text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-foreground">진행 방식</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={editMode === "team"}
                    onClick={() => setEditMode("team")}
                    className={`min-h-11 rounded-xl border text-xs font-bold transition ${
                      editMode === "team"
                        ? "border-primary/45 bg-accent text-accent-foreground"
                        : "border-border bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    팀전
                  </button>
                  <button
                    type="button"
                    aria-pressed={editMode === "solo"}
                    onClick={() => setEditMode("solo")}
                    className={`min-h-11 rounded-xl border text-xs font-bold transition ${
                      editMode === "solo"
                        ? "border-primary/45 bg-accent text-accent-foreground"
                        : "border-border bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    개인전
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 h-12 w-full font-bold"
                disabled={submitting}
              >
                {submitting ? "저장 중..." : "변경 사항 저장"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

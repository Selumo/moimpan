"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  FolderKanban,
  Gamepad2,
  Home,
  LayoutDashboard,
  LogOut,
  Pencil,
  Play,
  Plus,
  Presentation,
  Radio,
  Search,
  Settings2,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { RECREATION_GAMES } from "@/entities/recreation/model/mock-data";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { Badge } from "@/shared/ui/primitives/badge";
import { Button } from "@/shared/ui/primitives/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/primitives/card";
import { Input } from "@/shared/ui/primitives/input";
import { Label } from "@/shared/ui/primitives/label";
import { Separator } from "@/shared/ui/primitives/separator";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/shared/ui/primitives/sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/primitives/table";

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
  lobby: { label: "준비 중", badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-200" },
  hub: { label: "진행 중", badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  stage: { label: "라이브", badgeClass: "bg-orange-50 text-[#FF5E2B] border-orange-200" },
  podium: { label: "시상식", badgeClass: "bg-amber-50 text-amber-700 border-amber-200" },
  closed: { label: "종료", badgeClass: "bg-zinc-100 text-zinc-500 border-zinc-200" },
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
  const totalGameSlides = rooms.reduce((acc, r) => acc + r.cueSheet.length, 0);
  const teamModeCount = rooms.filter((r) => r.mode === "team").length;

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

  const filterLabel =
    statusFilter === "all"
      ? "전체 행사"
      : statusFilter === "active"
        ? "진행 · 라이브 행사"
        : statusFilter === "lobby"
          ? "준비 중인 행사"
          : "종료된 행사";

  return (
    <div className="admin-surface min-h-screen bg-[#f7f8fa] text-zinc-900 antialiased">
      <SidebarProvider
        style={
          {
            "--sidebar-width": "16.5rem",
            "--header-height": "3.5rem",
          } as React.CSSProperties
        }
      >
        <Sidebar variant="inset" collapsible="offcanvas" className="border-r border-zinc-200/80">
          <SidebarHeader className="gap-3 px-3 pt-3 pb-2">
            <div className="flex items-center justify-between px-1">
              <a href="/" className="flex items-center gap-2">
                <MoimpanLogo size="sm" />
              </a>
              <Badge
                variant="outline"
                className="border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-bold text-zinc-600"
              >
                MC 콘솔
              </Badge>
            </div>
            {!unauthorized && (
              <Button
                size="sm"
                className="h-9 w-full justify-start gap-2 bg-zinc-900 px-3 text-xs font-bold text-white shadow-xs hover:bg-zinc-800"
                onClick={openCreateModal}
              >
                <Plus className="h-4 w-4" /> 새 행사 만들기
              </Button>
            )}
          </SidebarHeader>

          <SidebarContent className="px-1.5">
            <SidebarGroup>
              <SidebarGroupLabel className="text-[11px] font-bold tracking-wider text-zinc-400">
                행사 관리
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={statusFilter === "all"}
                      onClick={() => setStatusFilter("all")}
                      className="font-semibold"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span>전체 행사</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{rooms.length}</SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={statusFilter === "active"}
                      onClick={() => setStatusFilter("active")}
                      className="font-semibold"
                    >
                      <Radio className="h-4 w-4" />
                      <span>진행 · 라이브</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{activeCount}</SidebarMenuBadge>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={statusFilter === "lobby"}
                      onClick={() => setStatusFilter("lobby")}
                      className="font-semibold"
                    >
                      <FolderKanban className="h-4 w-4" />
                      <span>준비 중</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{lobbyCount}</SidebarMenuBadge>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {!unauthorized && rooms.length > 0 && (
              <SidebarGroup>
                <SidebarGroupLabel className="text-[11px] font-bold tracking-wider text-zinc-400">
                  최근 프리젠테이션
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {rooms.slice(0, 4).map((room) => (
                      <SidebarMenuItem key={room.id}>
                        <SidebarMenuButton
                          onClick={() => router.push(`/host/${room.code}/setup`)}
                          tooltip={`${room.title} 세팅`}
                        >
                          <Presentation className="h-4 w-4 shrink-0 text-zinc-500" />
                          <span className="truncate text-xs font-medium">{room.title}</span>
                        </SidebarMenuButton>
                        <SidebarMenuBadge className="font-mono text-[10px] text-zinc-400">
                          #{room.code}
                        </SidebarMenuBadge>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}

            <SidebarGroup className="mt-auto">
              <SidebarGroupLabel className="text-[11px] font-bold tracking-wider text-zinc-400">
                바로가기
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href="/#games">
                        <Gamepad2 className="h-4 w-4" />
                        <span>비로그인 무료 게임</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <a href="/">
                        <Home className="h-4 w-4" />
                        <span>모임판 홈으로</span>
                        <ExternalLink className="ml-auto h-3.5 w-3.5 text-zinc-400" />
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-zinc-200/80 p-3">
            {user ? (
              <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-2 ring-1 ring-zinc-200/80">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-zinc-900">
                    {user.name || "진행자"}
                  </p>
                  <p className="truncate text-[11px] text-zinc-500">{user.email}</p>
                </div>
                <button
                  type="button"
                  title="로그아웃"
                  onClick={() => void handleSignOut()}
                  className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 border-zinc-300 bg-white text-xs font-bold text-zinc-900 hover:bg-zinc-50"
                onClick={() => void handleGoogleSignIn()}
              >
                <GoogleMark /> 구글 로그인
              </Button>
            )}
          </SidebarFooter>
        </Sidebar>

        <SidebarInset className="bg-white md:rounded-xl md:border md:border-zinc-200/90 md:shadow-xs">
          {/* 어드민 상단 인셋 헤더 */}
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200/90 bg-white/95 px-4 backdrop-blur-sm md:rounded-t-xl lg:px-6">
            <SidebarTrigger className="-ml-1 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950" />
            <Separator orientation="vertical" className="mx-1.5 h-4 bg-zinc-200" />
            <div className="flex items-center gap-1.5 text-sm">
              <span className="hidden text-zinc-400 sm:inline">모임판 콘솔</span>
              <span className="hidden text-zinc-300 sm:inline">/</span>
              <h1 className="font-bold text-zinc-950">{filterLabel}</h1>
            </div>

            {!unauthorized && (
              <div className="ml-auto flex items-center gap-2">
                <div className="relative hidden w-60 sm:block">
                  <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="행사명 또는 방 코드 검색"
                    className="h-8 border-zinc-200 bg-zinc-50 pl-8 text-xs text-zinc-900 placeholder:text-zinc-400 focus-visible:bg-white"
                  />
                </div>
                <Button
                  size="sm"
                  className="h-8 gap-1.5 bg-[#FF5E2B] px-3 text-xs font-bold text-white hover:bg-[#e54e1f]"
                  onClick={openCreateModal}
                >
                  <Plus className="h-3.5 w-3.5" /> 새 행사
                </Button>
              </div>
            )}
          </header>

          {/* 메인 컨텐츠 */}
          <div className="@container/main flex flex-1 flex-col gap-6 p-4 lg:p-6">
            {loading ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-zinc-50"
                    />
                  ))}
                </div>
                <div className="h-72 animate-pulse rounded-xl border border-zinc-200 bg-zinc-50" />
              </div>
            ) : unauthorized ? (
              <div className="mx-auto my-auto max-w-md py-12">
                <Card className="border-zinc-200 bg-white shadow-xs">
                  <CardHeader className="text-center">
                    <CardTitle className="text-xl font-black text-zinc-950">
                      진행자 로그인이 필요합니다
                    </CardTitle>
                    <CardDescription className="mt-1.5 text-sm text-zinc-500">
                      구글 계정으로 로그인하면 행사별 프리젠테이션 슬라이드와 팀 구성을 저장하고
                      언제든 다시 열 수 있습니다.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full gap-2 border-zinc-300 bg-white font-bold text-zinc-900 hover:bg-zinc-50"
                      onClick={() => void handleGoogleSignIn()}
                    >
                      <GoogleMark /> 구글 로그인
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <>
                {/* 상단 4열 어드민 KPI 요약 카드 (shadcn SectionCards 패턴) */}
                <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
                  <Card className="border-zinc-200/90 bg-gradient-to-b from-white to-zinc-50/60 shadow-xs">
                    <CardHeader className="pb-2">
                      <CardDescription className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                        <span>전체 행사</span>
                        <LayoutDashboard className="h-4 w-4 text-zinc-400" />
                      </CardDescription>
                      <CardTitle className="font-mono text-3xl font-black tracking-tight text-zinc-950 tabular-nums">
                        {rooms.length}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-xs text-zinc-500">
                      팀전 {teamModeCount}개 · 개인전 {rooms.length - teamModeCount}개
                    </CardContent>
                  </Card>

                  <Card className="border-zinc-200/90 bg-gradient-to-b from-white to-zinc-50/60 shadow-xs">
                    <CardHeader className="pb-2">
                      <CardDescription className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                        <span>진행 · 라이브</span>
                        <Radio className="h-4 w-4 text-[#FF5E2B]" />
                      </CardDescription>
                      <CardTitle className="font-mono text-3xl font-black tracking-tight text-zinc-950 tabular-nums">
                        {activeCount}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-xs text-zinc-500">
                      준비 중 {lobbyCount}개 · 종료 {closedCount}개
                    </CardContent>
                  </Card>

                  <Card className="border-zinc-200/90 bg-gradient-to-b from-white to-zinc-50/60 shadow-xs">
                    <CardHeader className="pb-2">
                      <CardDescription className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                        <span>누적 참석자</span>
                        <Users className="h-4 w-4 text-zinc-400" />
                      </CardDescription>
                      <CardTitle className="font-mono text-3xl font-black tracking-tight text-zinc-950 tabular-nums">
                        {totalParticipants}명
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-xs text-zinc-500">
                      QR 스캔 기준 실시간 집계
                    </CardContent>
                  </Card>

                  <Card className="border-zinc-200/90 bg-gradient-to-b from-white to-zinc-50/60 shadow-xs">
                    <CardHeader className="pb-2">
                      <CardDescription className="flex items-center justify-between text-xs font-semibold text-zinc-500">
                        <span>구성된 게임 슬라이드</span>
                        <Presentation className="h-4 w-4 text-zinc-400" />
                      </CardDescription>
                      <CardTitle className="font-mono text-3xl font-black tracking-tight text-zinc-950 tabular-nums">
                        {totalGameSlides}개
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-xs text-zinc-500">
                      행사당 평균{" "}
                      {rooms.length > 0 ? (totalGameSlides / rooms.length).toFixed(1) : "0"}개 게임
                    </CardContent>
                  </Card>
                </div>

                {/* 행사 목록 카드 + 필터 탭 + 어드민 데이터 테이블 */}
                <Card className="overflow-hidden border-zinc-200/90 bg-white shadow-xs">
                  <CardHeader className="flex flex-col gap-3 border-b border-zinc-200/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <CardTitle className="text-base font-black text-zinc-950">
                        행사 목록
                      </CardTitle>
                      <CardDescription className="text-xs text-zinc-500">
                        행사를 클릭하거나 세팅 버튼을 눌러 프리젠테이션 슬라이드를 편집하세요.
                      </CardDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-zinc-100 p-1">
                      {(
                        [
                          { id: "all", label: "전체", count: rooms.length },
                          { id: "active", label: "진행 · 라이브", count: activeCount },
                          { id: "lobby", label: "준비 중", count: lobbyCount },
                          { id: "closed", label: "종료", count: closedCount },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStatusFilter(tab.id)}
                          className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                            statusFilter === tab.id
                              ? "bg-white text-zinc-950 shadow-xs"
                              : "text-zinc-500 hover:text-zinc-900"
                          }`}
                        >
                          {tab.label}
                          <span className="ml-1 font-mono text-[11px] text-zinc-400">
                            {tab.count}
                          </span>
                        </button>
                      ))}
                    </div>
                  </CardHeader>

                  {filteredRooms.length === 0 ? (
                    <CardContent className="py-16 text-center">
                      <p className="text-sm font-bold text-zinc-900">
                        {rooms.length === 0
                          ? "등록된 행사가 아직 없습니다"
                          : "조건에 맞는 행사가 없습니다"}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        {rooms.length === 0
                          ? "새 행사를 만들면 표지와 게임 프리셋이 담긴 프리젠테이션이 자동 생성됩니다."
                          : "다른 상태 필터를 선택하거나 검색어를 지워 보세요."}
                      </p>
                      {rooms.length === 0 && (
                        <Button
                          size="sm"
                          className="mt-4 gap-1.5 bg-zinc-900 text-xs font-bold text-white hover:bg-zinc-800"
                          onClick={openCreateModal}
                        >
                          <Plus className="h-3.5 w-3.5" /> 첫 행사 만들기
                        </Button>
                      )}
                    </CardContent>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader className="bg-zinc-50/80">
                          <TableRow className="border-zinc-200 hover:bg-transparent">
                            <TableHead className="pl-5 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                              행사명 · 진행 순서
                            </TableHead>
                            <TableHead className="w-28 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                              상태
                            </TableHead>
                            <TableHead className="w-32 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                              방 코드
                            </TableHead>
                            <TableHead className="w-32 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                              참석 / 팀
                            </TableHead>
                            <TableHead className="w-60 pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                              관리
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredRooms.map((room) => {
                            const st = STATUS_META[room.status] ?? STATUS_META.lobby;
                            const previewGames = room.cueSheet
                              .slice(0, 3)
                              .map(
                                (gid) => RECREATION_GAMES.find((g) => g.id === gid)?.title ?? gid
                              );

                            return (
                              <TableRow
                                key={room.id}
                                className="group border-zinc-200/80 transition hover:bg-zinc-50/70"
                              >
                                <TableCell className="py-3.5 pl-5">
                                  <button
                                    type="button"
                                    onClick={() => router.push(`/host/${room.code}/setup`)}
                                    className="block max-w-md text-left"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="truncate text-sm font-black text-zinc-950 group-hover:text-[#FF5E2B]">
                                        {room.title}
                                      </span>
                                      <Badge
                                        variant="secondary"
                                        className="rounded bg-zinc-100 px-1.5 py-0 text-[10px] font-semibold text-zinc-600"
                                      >
                                        {room.mode === "team" ? "팀전" : "개인전"}
                                      </Badge>
                                    </div>
                                    <p className="mt-1 truncate text-xs text-zinc-500">
                                      {previewGames.length > 0
                                        ? `${previewGames.join(" → ")}${room.cueSheet.length > 3 ? ` 외 ${room.cueSheet.length - 3}개` : ""}`
                                        : "진행 순서 미설정"}
                                    </p>
                                  </button>
                                </TableCell>

                                <TableCell>
                                  <span
                                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${st.badgeClass}`}
                                  >
                                    {st.label}
                                  </span>
                                </TableCell>

                                <TableCell>
                                  <button
                                    type="button"
                                    onClick={() => void handleCopyCode(room.code)}
                                    title="방 코드 복사"
                                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-xs font-bold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-100"
                                  >
                                    <span>#{room.code}</span>
                                    {copiedCode === room.code ? (
                                      <Check className="h-3 w-3 text-emerald-600" />
                                    ) : (
                                      <Copy className="h-3 w-3 text-zinc-400" />
                                    )}
                                  </button>
                                </TableCell>

                                <TableCell className="text-xs font-medium text-zinc-600 tabular-nums">
                                  {room.participantCount}명 · {room.teamCount}팀
                                </TableCell>

                                <TableCell className="pr-5 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-8 gap-1 border-zinc-300 bg-white px-2.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
                                      onClick={() => router.push(`/host/${room.code}/setup`)}
                                    >
                                      <Settings2 className="h-3.5 w-3.5" /> 세팅
                                    </Button>
                                    <Button
                                      size="sm"
                                      className="h-8 gap-1 bg-[#FF5E2B] px-3 text-xs font-bold text-white hover:bg-[#e54e1f]"
                                      onClick={() => router.push(`/host/${room.code}`)}
                                    >
                                      <Play className="h-3 w-3" /> 시작
                                    </Button>
                                    <button
                                      type="button"
                                      title="행사 정보 수정"
                                      onClick={() => {
                                        setEditingRoom(room);
                                        setEditTitle(room.title);
                                        setEditMode(room.mode);
                                      }}
                                      className="rounded-md p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      title="행사 삭제"
                                      onClick={() => void handleDelete(room)}
                                      className="rounded-md p-1.5 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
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
                </Card>
              </>
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>

      {/* 새 행사 만들기 모달 (화이트 어드민 + 우측 상단 X / ESC) */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-black text-zinc-950">새 행사 만들기</h3>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setCreateOpen(false)}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-700">행사 이름</Label>
                <Input
                  autoFocus
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  placeholder="예: 컴공과 2026 신입생 MT"
                  className="border-zinc-300 bg-white text-zinc-900"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-700">진행 방식</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateMode("team")}
                    className={`rounded-lg border py-2.5 text-xs font-bold transition ${
                      createMode === "team"
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    팀전 (추천)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreateMode("solo")}
                    className={`rounded-lg border py-2.5 text-xs font-bold transition ${
                      createMode === "solo"
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    개인전
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 w-full bg-zinc-900 font-bold text-white hover:bg-zinc-800"
                disabled={submitting}
              >
                {submitting ? "생성 중..." : "행사 만들고 프리젠테이션 편집"}
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* 행사 수정 모달 (화이트 어드민 + 우측 상단 X / ESC) */}
      {editingRoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setEditingRoom(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-black text-zinc-950">행사 정보 수정</h3>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setEditingRoom(null)}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-700">행사 이름</Label>
                <Input
                  autoFocus
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="border-zinc-300 bg-white text-zinc-900"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-700">진행 방식</Label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditMode("team")}
                    className={`rounded-lg border py-2.5 text-xs font-bold transition ${
                      editMode === "team"
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    팀전
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditMode("solo")}
                    className={`rounded-lg border py-2.5 text-xs font-bold transition ${
                      editMode === "solo"
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    개인전
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="mt-2 w-full bg-zinc-900 font-bold text-white hover:bg-zinc-800"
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

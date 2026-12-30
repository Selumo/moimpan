"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  Disc3,
  Lock,
  LogOut,
  Play,
  Search,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import {
  FREE_TOOLKIT_ITEMS,
  RECREATION_GAMES,
  type OccasionTag,
  type RecreationGame,
} from "@/entities/recreation/model/mock-data";
import {
  getGameCategory,
  type GameCategoryId,
} from "@/entities/recreation/model/presentation-deck";
import { GameThumbnail } from "@/entities/recreation/ui/GameThumbnail";
import { Button } from "@/shared/ui/primitives/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/primitives/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/primitives/dropdown-menu";
import { Input } from "@/shared/ui/primitives/input";
import { BlurText } from "@/shared/ui/motion/blur-text";
import { ClickSpark } from "@/shared/ui/motion/click-spark";
import { CountUp } from "@/shared/ui/motion/count-up";
import { SpotlightCard } from "@/shared/ui/motion/spotlight-card";
import { PartifulIconRail } from "@/widgets/partiful-shell/PartifulIconRail";

export interface PartifulExploreViewProps {
  initialLoggedIn?: boolean;
  authStatus?: "loading" | "authenticated" | "guest";
  userName?: string;
  recentRoom?: { code: string; title: string } | null;
  initialOccasion?: string;
  initialCategory?: string;
  initialQuery?: string;
  creatingGameId?: string | null;
  loggingOut?: boolean;
  joiningRoom?: boolean;
  joinError?: string | null;
  onClearJoinError?: () => void;
  actionError?: string | null;
  onClearActionError?: () => void;
  actionNotice?: string | null;
  onClearActionNotice?: () => void;
  onRetryAction?: () => void;
  onCancelCreateRoom?: () => void;
  onCreateRoom?: (initialGameId?: string) => void;
  onJoinRoom?: (code: string) => void;
  onResumeRoom?: (code: string) => void;
  onOpenFreeGame?: (gameId: string) => void;
  onOpenRooms?: () => void;
  onOpenStudio?: () => void;
  onGoogleLogin?: (redirectPath?: string) => void | Promise<void>;
  onLogout?: () => void;
}

type OccasionGroupId = "all" | "mt-club" | "workshop-dinner" | "year-end-retreat";

const OCCASION_GROUPS: { id: OccasionGroupId; label: string; tags: OccasionTag[] }[] = [
  { id: "all", label: "전체 모임", tags: [] },
  { id: "mt-club", label: "#MT · 동아리", tags: ["MT", "동아리"] },
  { id: "workshop-dinner", label: "#워크샵 · 회식", tags: ["워크샵", "회식"] },
  { id: "year-end-retreat", label: "#송년회 · 수련회", tags: ["송년회", "수련회"] },
];

const CATEGORY_TABS: { id: GameCategoryId; label: string }[] = [
  { id: "all", label: "전체 분류" },
  { id: "speed", label: "스피드 · 버저" },
  { id: "teamwork", label: "팀워크 · 심리" },
  { id: "media", label: "음악 · 인물" },
];

const CATEGORY_LABEL_MAP: Record<string, string> = {
  speed: "스피드 · 버저",
  teamwork: "팀워크 · 심리",
  media: "음악 · 인물",
};

function parseOccasionGroup(value?: string): OccasionGroupId {
  if (value === "mt-club" || value === "workshop-dinner" || value === "year-end-retreat") {
    return value;
  }
  return "all";
}

function parseCategory(value?: string): GameCategoryId {
  if (value === "speed" || value === "teamwork" || value === "media") return value;
  return "all";
}

const TOOL_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "big-timer": Timer,
  "penalty-roulette": Disc3,
};

/** 카드 등장 스태거 순번을 CSS 변수로 전달 (지연 상한은 globals.css의 .motion-rise-in이 관리) */
function staggerStyle(index: number, enabled: boolean) {
  return { "--stagger-index": enabled ? index : 0 } as React.CSSProperties;
}

const POSTER_CARD_CLASS =
  "group flex h-full w-full min-w-0 cursor-pointer items-stretch gap-3 rounded-2xl bg-[#19191c] p-3 text-left transition-colors hover:bg-[#222226] disabled:cursor-not-allowed disabled:opacity-60 sm:gap-4";

/**
 * 16:10 무대 썸네일을 296px 설계 폭으로 그린 뒤 축소해, 좁은 포스터 칸에서도
 * 내부 모티프가 잘리지 않게 한다.
 */
function PosterThumb({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-[74px] w-[118px] shrink-0 self-center overflow-hidden rounded-xl bg-black/40 sm:h-[92px] sm:w-[148px]">
      <div className="w-[296px] origin-top-left scale-[0.4] sm:scale-50">{children}</div>
    </div>
  );
}

function GoogleLogoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function PartifulExploreView({
  initialLoggedIn = false,
  authStatus,
  userName,
  initialOccasion,
  initialCategory,
  initialQuery,
  creatingGameId = null,
  loggingOut = false,
  joiningRoom = false,
  joinError = null,
  onClearJoinError,
  actionError = null,
  onClearActionError,
  actionNotice = null,
  onClearActionNotice,
  onRetryAction,
  onCancelCreateRoom,
  onCreateRoom,
  onJoinRoom,
  onOpenFreeGame,
  onOpenRooms,
  onOpenStudio,
  onGoogleLogin,
  onLogout,
}: PartifulExploreViewProps) {
  const isLoggedIn = initialLoggedIn;
  const isAuthLoading = authStatus === "loading";
  const isAnyRoomCreating = Boolean(creatingGameId);

  const [selectedOccasion, setSelectedOccasion] = React.useState<OccasionGroupId>(() =>
    parseOccasionGroup(initialOccasion)
  );
  const [selectedCategory, setSelectedCategory] = React.useState<GameCategoryId>(() =>
    parseCategory(initialCategory)
  );
  const [searchQuery, setSearchQuery] = React.useState(() => initialQuery ?? "");
  const [joinModalOpen, setJoinModalOpen] = React.useState(false);
  const [roomCode, setRoomCode] = React.useState("");
  const [codeError, setCodeError] = React.useState<string | null>(null);
  const [loginModalTarget, setLoginModalTarget] = React.useState<{
    game?: RecreationGame;
    title: string;
    callbackURL: string;
    description?: string;
  } | null>(null);
  const [loginLoading, setLoginLoading] = React.useState(false);
  // 첫 진입에서만 카드가 차례로 등장하고, 이후 필터로 새로 들어오는 카드는 지연 없이 바로 올라온다
  const [hasEntered, setHasEntered] = React.useState(false);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setHasEntered(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  const activeGroup = OCCASION_GROUPS.find((g) => g.id === selectedOccasion);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchOccasion = (tags: OccasionTag[]) => {
    if (selectedOccasion === "all" || !activeGroup) return true;
    return activeGroup.tags.some((t) => tags.includes(t));
  };

  const matchQuery = (title: string, description: string) =>
    !normalizedQuery ||
    title.toLowerCase().includes(normalizedQuery) ||
    description.toLowerCase().includes(normalizedQuery);

  const freeGames = RECREATION_GAMES.filter(
    (g) => !g.requiresLogin && matchOccasion(g.occasions) && matchQuery(g.title, g.description)
  );
  const freeTools = FREE_TOOLKIT_ITEMS.filter(
    (t) => matchOccasion(t.occasions) && matchQuery(t.title, t.description)
  );
  const memberGames = RECREATION_GAMES.filter(
    (g) =>
      g.requiresLogin &&
      matchOccasion(g.occasions) &&
      matchQuery(g.title, g.description) &&
      (selectedCategory === "all" || getGameCategory(g.id) === selectedCategory)
  );

  const triggerGoogleLogin = async (callbackURL = "/games") => {
    if (!onGoogleLogin) return;
    setLoginLoading(true);
    try {
      await onGoogleLogin(callbackURL);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleCreateGameRoom = (game?: RecreationGame) => {
    if (isAnyRoomCreating || isAuthLoading) return;
    if (!isLoggedIn) {
      setLoginModalTarget({
        game,
        title: game ? `${game.title} 방 만들기` : "MC 진행 방 만들기",
        callbackURL: game ? `/?autostart=${encodeURIComponent(game.id)}` : "/?autostart=__hero__",
        description:
          "구글 3초 로그인 한 번이면 16종 단체 게임과 실시간 전광판을 100% 무료로 열 수 있어요.",
      });
      return;
    }
    onCreateRoom?.(game?.id);
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = roomCode.replace(/\D/g, "").slice(0, 5);
    if (cleaned.length !== 5) {
      setCodeError("화면에 표시된 숫자 5자리 방 코드를 입력해 주세요.");
      return;
    }
    setCodeError(null);
    onJoinRoom?.(cleaned);
  };

  const activeToastMessage = isAnyRoomCreating
    ? "진행 방을 만들고 있습니다..."
    : (actionError ?? actionNotice);
  const isErrorToast = Boolean(actionError && !isAnyRoomCreating);

  return (
    <ClickSpark className="lobby-surface min-h-screen bg-[#0e0e10] text-white md:pl-14">
      <PartifulIconRail isLoggedIn={isLoggedIn} onCreateRoom={() => handleCreateGameRoom()} />

      {/* 전역 토스트 알림 */}
      {activeToastMessage && (
        <div
          role={isErrorToast ? "alert" : "status"}
          className="motion-toast-in fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-white/15 bg-[#18181b]/95 px-4 py-3 text-sm text-white shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-3">
            <span className={isErrorToast ? "font-semibold text-red-400" : "font-medium"}>
              {activeToastMessage}
            </span>
            {isAnyRoomCreating && onCancelCreateRoom ? (
              <Button size="sm" variant="secondary" onClick={onCancelCreateRoom}>
                취소
              </Button>
            ) : (
              <div className="flex items-center gap-1">
                {isErrorToast && onRetryAction && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      onClearActionError?.();
                      onRetryAction();
                    }}
                  >
                    다시 시도
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClearActionError?.();
                    onClearActionNotice?.();
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
                  aria-label="알림 닫기"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Partiful Explore 스타일 선셋·퍼플 그라데이션 상단 헤더 */}
      <header
        className="relative overflow-hidden px-5 pb-14 pt-5 sm:px-10 sm:pb-16"
        style={{
          background: "linear-gradient(180deg, #5d5296 0%, #8c6558 38%, #5e3820 72%, #0e0e10 100%)",
        }}
      >
        {/* 상단 우측 액션 바 (모바일 좌측 로고 포함) */}
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-black tracking-tight text-white md:invisible"
          >
            <span
              aria-hidden="true"
              className="inline-grid h-6 w-6 grid-cols-2 gap-0.5 rounded-md bg-black/45 p-1"
            >
              <span className="rounded-[2px] bg-white" />
              <span className="rounded-[2px] bg-[#ff5e2b]" />
              <span className="rounded-[2px] bg-white/80" />
              <span className="rounded-[2px] bg-white" />
            </span>
            모임판
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCodeError(null);
                onClearJoinError?.();
                setJoinModalOpen(true);
              }}
              className="inline-flex h-9 cursor-pointer items-center rounded-full border border-white/30 bg-white/10 px-4 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              방 코드 입장
            </button>

            {isLoggedIn ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full bg-white px-4 text-xs font-bold text-[#09090b] transition hover:bg-neutral-100"
                  >
                    <span className="max-w-[72px] truncate">{userName ?? "진행자"}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-44 rounded-2xl border border-white/15 bg-[#18181b] p-1.5 text-white"
                >
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl text-xs font-semibold"
                    onSelect={() => onOpenRooms?.()}
                  >
                    내 행사
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 rounded-xl text-xs font-semibold"
                    onSelect={() => onOpenStudio?.()}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    퀴즈 만들기
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem
                    disabled={loggingOut}
                    className="cursor-pointer gap-2 rounded-xl text-xs font-semibold text-red-400 focus:text-red-300"
                    onSelect={() => onLogout?.()}
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {loggingOut ? "로그아웃 중..." : "로그아웃"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                type="button"
                disabled={loginLoading}
                onClick={() => void triggerGoogleLogin("/games")}
                className="inline-flex h-9 cursor-pointer items-center rounded-full bg-white px-4 text-xs font-bold text-[#09090b] transition hover:bg-neutral-100"
              >
                {loginLoading ? "이동 중..." : "로그인"}
              </button>
            )}
          </div>
        </div>

        {/* 중앙 대형 explore 타이틀 + 프로스트 글래스 검색 바 */}
        <div className="mx-auto mt-10 flex max-w-2xl flex-col items-center text-center sm:mt-12">
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
            <BlurText text="게임 탐색" delay={70} />
          </h1>
          <p className="mt-3 text-sm font-medium text-white/85 sm:text-base">
            MT · 워크샵 · 송년회 · 회식에서 바로 쓰는 단체 게임과 진행 도구
          </p>

          <form
            data-no-spark
            onSubmit={(e) => e.preventDefault()}
            className="mt-6 flex h-12 w-full max-w-[500px] items-center gap-2 rounded-full border border-white/25 bg-white/12 pl-4 pr-1.5 backdrop-blur-md transition focus-within:border-white/50 focus-within:bg-white/18"
          >
            <Search className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="게임 이름·키워드 (예: 초성, 라이어)"
              aria-label="게임 검색"
              className="h-full w-full min-w-0 bg-transparent text-sm font-medium text-white outline-none placeholder:text-white/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="검색어 지우기"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/70 hover:bg-white/15 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <span className="inline-flex h-9 shrink-0 items-center rounded-full bg-white px-4 text-xs font-extrabold text-[#09090b]">
              총&nbsp;
              <CountUp to={freeGames.length + memberGames.length} />종
            </span>
          </form>

          {/* 상황별 필터 칩 */}
          <div data-no-spark className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {OCCASION_GROUPS.map((group) => {
              const active = selectedOccasion === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedOccasion(group.id)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-bold transition-[background-color,border-color] duration-150 ${
                    active
                      ? "border-white bg-white text-[#09090b]"
                      : "border-white/20 bg-black/25 text-white/85 hover:bg-black/40"
                  }`}
                >
                  {group.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 메인 2컬럼 포스터 카드 카탈로그 (Partiful Explore 동일 구조) */}
      <main className="mx-auto max-w-6xl space-y-14 px-5 pb-20 pt-4 sm:px-10">
        {/* 섹션 1: 비로그인 바로 체험 무료 게임 & 진행 도구 */}
        {(freeGames.length > 0 || freeTools.length > 0) && (
          <section id="try" className="scroll-mt-6">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                  무료 맛보기 · 진행 도구
                </h2>
                <p className="mt-1 text-xs font-medium text-neutral-400">
                  로그인 없이 클릭 한 번으로 지금 바로 실행해 볼 수 있어요
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {freeGames.map((game, index) => (
                <SpotlightCard
                  key={game.id}
                  className="motion-rise-in min-w-0 rounded-2xl"
                  style={staggerStyle(index, !hasEntered)}
                >
                  <button
                    type="button"
                    onClick={() => onOpenFreeGame?.(game.id)}
                    className={POSTER_CARD_CLASS}
                  >
                    <PosterThumb>
                      <GameThumbnail
                        gameId={game.id}
                        thumbnailUrl={game.thumbnailUrl}
                        alt={game.title}
                      />
                    </PosterThumb>
                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                      <div>
                        <span className="inline-flex items-center rounded-md bg-[#ff5e2b]/15 px-2 py-0.5 text-[10px] font-bold text-[#ffb499]">
                          비로그인 무료 체험
                        </span>
                        <h3 className="mt-1.5 truncate text-base font-extrabold text-white">
                          {game.title}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-xs text-neutral-400">
                          {game.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2 text-xs">
                        <span className="text-neutral-500">
                          약 {game.durationMin}분 · {game.recommendedPlayers}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-white group-hover:text-[#ff7854]">
                          <Play className="h-3 w-3" />
                          바로 실행
                        </span>
                      </div>
                    </div>
                  </button>
                </SpotlightCard>
              ))}

              {freeTools.map((tool, index) => {
                const ToolIcon = TOOL_ICON_MAP[tool.id] ?? Sparkles;
                return (
                  <SpotlightCard
                    key={tool.id}
                    className="motion-rise-in min-w-0 rounded-2xl"
                    style={staggerStyle(freeGames.length + index, !hasEntered)}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenFreeGame?.(tool.id)}
                      className={POSTER_CARD_CLASS}
                    >
                      <div
                        aria-hidden="true"
                        className="flex h-[74px] w-[118px] shrink-0 items-center justify-center self-center rounded-xl bg-[#111010] text-[#ff5e2b] sm:h-[92px] sm:w-[148px]"
                      >
                        <ToolIcon className="h-8 w-8 transition-transform duration-500 ease-out group-hover:rotate-[20deg]" />
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                        <div>
                          <span className="inline-flex items-center rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/80">
                            진행 도구 · 무료
                          </span>
                          <h3 className="mt-1.5 truncate text-base font-extrabold text-white">
                            {tool.title}
                          </h3>
                          <p className="mt-1 line-clamp-1 text-xs text-neutral-400">
                            {tool.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 text-xs">
                          <span className="text-neutral-500">{tool.occasions.join(" · ")}</span>
                          <span className="inline-flex items-center gap-1 font-bold text-white group-hover:text-[#ff7854]">
                            바로 열기
                            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </SpotlightCard>
                );
              })}
            </div>
          </section>
        )}

        {/* 섹션 2: 인기 단체 게임 16종 */}
        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
                인기 단체 게임
              </h2>
              <p className="mt-1 text-xs font-medium text-neutral-400">
                진행자 방을 열면 100명 이상도 QR코드로 동시에 참여할 수 있어요
              </p>
            </div>

            <div data-no-spark className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_TABS.map((tab) => {
                const active = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-xs font-bold transition-[background-color] duration-150 ${
                      active
                        ? "bg-white text-[#09090b]"
                        : "bg-[#19191c] text-neutral-300 hover:bg-[#242429] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {memberGames.length === 0 ? (
            <div className="rounded-2xl bg-[#19191c] px-6 py-14 text-center">
              <p className="text-sm font-bold text-white">조건에 맞는 게임이 없습니다.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedOccasion("all");
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="mt-4 inline-flex h-9 cursor-pointer items-center rounded-full bg-white px-4 text-xs font-bold text-[#09090b] hover:bg-neutral-200"
              >
                필터 초기화
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              {memberGames.map((game, index) => {
                const cat = getGameCategory(game.id);
                const isCreatingThis = creatingGameId === game.id;
                return (
                  <SpotlightCard
                    key={game.id}
                    className="motion-rise-in min-w-0 rounded-2xl"
                    style={staggerStyle(index, !hasEntered)}
                  >
                    <button
                      type="button"
                      disabled={isAnyRoomCreating}
                      aria-busy={isCreatingThis}
                      onClick={() => handleCreateGameRoom(game)}
                      className={POSTER_CARD_CLASS}
                    >
                      <PosterThumb>
                        <GameThumbnail
                          gameId={game.id}
                          thumbnailUrl={game.thumbnailUrl}
                          alt={game.title}
                        />
                      </PosterThumb>
                      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/85">
                              {CATEGORY_LABEL_MAP[cat] ?? "단체 게임"}
                            </span>
                            <span className="text-[11px] font-medium text-neutral-500">
                              약 {game.durationMin}분
                            </span>
                          </div>
                          <h3 className="mt-1.5 truncate text-base font-extrabold text-white">
                            {game.title}
                          </h3>
                          <p className="mt-1 line-clamp-1 text-xs text-neutral-400">
                            {game.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 text-xs">
                          <span className="truncate text-neutral-500">
                            {game.occasions
                              .slice(0, 3)
                              .map((t) => `#${t}`)
                              .join(" ")}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-white group-hover:text-[#ff7854]">
                            {!isLoggedIn && <Lock className="h-3 w-3 text-neutral-400" />}
                            {isCreatingThis ? "방 생성 중..." : "방 만들기"}
                          </span>
                        </div>
                      </div>
                    </button>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Partiful 스타일 미니멀 다크 푸터 */}
      <footer className="border-t border-white/10 bg-[#09090b] px-5 py-10 text-center">
        <p className="text-base font-black tracking-tight text-white">모임판</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-full border border-white/20 px-4 text-xs font-bold text-white transition hover:bg-white/10"
          >
            홈으로
          </Link>
          <button
            type="button"
            onClick={() => handleCreateGameRoom()}
            className="inline-flex h-9 cursor-pointer items-center rounded-full bg-white px-4 text-xs font-bold text-[#09090b] transition hover:bg-neutral-200"
          >
            무료로 방 만들기
          </button>
        </div>
      </footer>

      {/* 방 입장하기 모달 */}
      <Dialog
        open={joinModalOpen}
        onOpenChange={(open) => {
          setJoinModalOpen(open);
          if (!open) {
            setCodeError(null);
            onClearJoinError?.();
          }
        }}
      >
        <DialogContent className="max-w-sm rounded-3xl border border-white/15 bg-[#141418] text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-white">방 코드 입장</DialogTitle>
            <DialogDescription className="text-sm text-white/70">
              큰 화면에 떠 있는 숫자 5자리 방 코드를 입력해 주세요.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleJoinSubmit} className="mt-2 space-y-4">
            <div>
              <Input
                value={roomCode}
                onChange={(e) => {
                  const onlyDigits = e.target.value.replace(/\D/g, "").slice(0, 5);
                  setRoomCode(onlyDigits);
                  setCodeError(null);
                  onClearJoinError?.();
                }}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                placeholder="예: 48291"
                aria-label="5자리 방 코드"
                className="h-14 rounded-2xl border-white/20 bg-white/5 text-center font-mono text-2xl font-black tracking-[0.35em] text-white placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:text-white/40"
              />
              {(joinError || codeError) && (
                <p role="alert" className="mt-2 text-center text-xs font-semibold text-red-400">
                  {joinError ?? codeError}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="secondary"
                  className="h-12 flex-1 rounded-full bg-white/10 font-bold text-white hover:bg-white/15"
                >
                  취소
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={joiningRoom || roomCode.length !== 5}
                className="h-12 flex-1 rounded-full bg-white font-extrabold text-black hover:bg-neutral-200"
              >
                {joiningRoom ? "입장 중..." : "입장하기"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* 구글 로그인 모달 */}
      <Dialog
        open={Boolean(loginModalTarget)}
        onOpenChange={(open) => {
          if (!open) setLoginModalTarget(null);
        }}
      >
        <DialogContent className="max-w-sm rounded-3xl border border-white/15 bg-[#141418] text-white">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-white">
              {loginModalTarget?.title ?? "진행자 로그인"}
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-white/75">
              {loginModalTarget?.description ??
                "구글 3초 로그인으로 진행자 무대를 바로 열 수 있어요."}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-3 flex flex-col gap-2.5">
            <Button
              type="button"
              disabled={loginLoading}
              onClick={() => void triggerGoogleLogin(loginModalTarget?.callbackURL ?? "/games")}
              className="h-12 w-full gap-2 rounded-full bg-white font-extrabold text-slate-900 hover:bg-white/90"
            >
              <GoogleLogoIcon />
              {loginLoading ? "이동 중..." : "구글로 3초 만에 시작하기"}
            </Button>
            <DialogClose asChild>
              <Button
                type="button"
                variant="ghost"
                className="h-10 w-full rounded-full text-xs font-bold text-white/65 hover:bg-white/10 hover:text-white"
              >
                나중에 할게요
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </ClickSpark>
  );
}

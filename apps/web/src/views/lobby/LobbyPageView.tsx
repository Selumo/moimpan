"use client";

import React from "react";
import { ArrowRight, Lock, X } from "lucide-react";
import {
  FREE_TOOLKIT_ITEMS,
  OCCASION_TAGS,
  RECREATION_GAMES,
  type OccasionTag,
  type RecreationGame,
} from "@/entities/recreation/model/mock-data";
import {
  getGameCategory,
  type GameCategoryId,
} from "@/entities/recreation/model/presentation-deck";
import { GameThumbnail } from "@/entities/recreation/ui/GameThumbnail";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { FeedbackWidget } from "@/widgets/feedback/FeedbackWidget";

export interface LobbyPageViewProps {
  initialLoggedIn?: boolean;
  userName?: string;
  onCreateRoom?: (initialGameId?: string) => void;
  onJoinRoom?: (code: string) => void;
  onOpenFreeGame?: (gameId: string) => void;
  onOpenRooms?: () => void;
  onOpenStudio?: () => void;
  onGoogleLogin?: (redirectPath?: string) => void;
  onLogout?: () => void;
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

export function LobbyPageView({
  initialLoggedIn = false,
  userName,
  onCreateRoom,
  onJoinRoom,
  onOpenFreeGame,
  onOpenRooms,
  onOpenStudio: _onOpenStudio,
  onGoogleLogin,
  onLogout,
}: LobbyPageViewProps) {
  const [localLoggedIn, setLocalLoggedIn] = React.useState(initialLoggedIn);
  const isLoggedIn = initialLoggedIn || localLoggedIn;
  const setIsLoggedIn = setLocalLoggedIn;
  const [roomCode, setRoomCode] = React.useState("");
  const [selectedOccasion, setSelectedOccasion] = React.useState<OccasionTag | "all">("all");
  const [selectedCategory, setSelectedCategory] = React.useState<GameCategoryId>("all");
  const [modeFilter, setModeFilter] = React.useState<"all" | "qr" | "mc">("all");
  const [notice, setNotice] = React.useState<string | null>(null);
  const [loginModalGame, setLoginModalGame] = React.useState<{
    id?: string;
    title: string;
  } | null>(null);
  const [loginLoading, setLoginLoading] = React.useState(false);

  // ESC 키로 로그인 모달 닫기 통일
  React.useEffect(() => {
    if (!loginModalGame) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLoginModalGame(null);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [loginModalGame]);

  const matchOccasion = (tags: OccasionTag[]) =>
    selectedOccasion === "all" || tags.includes(selectedOccasion);

  const freeGames = RECREATION_GAMES.filter((g) => !g.requiresLogin && matchOccasion(g.occasions));
  const freeTools = FREE_TOOLKIT_ITEMS.filter((t) => matchOccasion(t.occasions));
  const memberGames = RECREATION_GAMES.filter((g) => g.requiresLogin)
    .filter((g) => matchOccasion(g.occasions))
    .filter((g) => selectedCategory === "all" || getGameCategory(g.id) === selectedCategory)
    .filter((g) => {
      if (modeFilter === "all") return true;
      if (modeFilter === "mc") return g.mode === "mc" || g.mode === "hybrid";
      return g.mode === "qr" || g.mode === "hybrid";
    });

  const handleGameClick = (game: RecreationGame) => {
    if (!game.requiresLogin) {
      if (onOpenFreeGame) {
        onOpenFreeGame(game.id);
        return;
      }
      setNotice(`'${game.title}' 진행 화면을 열었습니다.`);
      return;
    }
    if (!isLoggedIn) {
      setLoginModalGame({ id: game.id, title: game.title });
      return;
    }
    if (onCreateRoom) {
      onCreateRoom(game.id);
      return;
    }
    setNotice(`'${game.title}' 진행 방을 열었습니다.`);
  };

  const triggerGoogleLogin = () => {
    if (onGoogleLogin) {
      setLoginLoading(true);
      onGoogleLogin(loginModalGame?.id ? `/?autostart=${loginModalGame.id}` : "/");
      return;
    }
    setIsLoggedIn(true);
    setLoginModalGame(null);
  };

  return (
    <div className="min-h-screen bg-background text-foreground antialiased">
      {/* 상단 네비게이션 */}
      <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <MoimpanLogo size="md" />

          <div className="flex items-center gap-2">
            <a
              href="#icebreaking"
              className="hidden rounded-md px-3 py-1.5 text-xs font-bold text-zinc-300 transition hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              아이스브레이킹 (무료)
            </a>
            {isLoggedIn ? (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  className="text-xs font-bold"
                  onClick={() =>
                    onOpenRooms ? onOpenRooms() : setNotice("내 행사 리스트로 이동합니다.")
                  }
                >
                  내 행사 관리
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={() => (onLogout ? onLogout() : setIsLoggedIn(false))}
                >
                  {userName ?? "김진행"} · 로그아웃
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                className="gap-2 bg-white font-bold text-zinc-900 shadow-xs hover:bg-zinc-100 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
                onClick={() => (onGoogleLogin ? onGoogleLogin() : setIsLoggedIn(true))}
              >
                <GoogleLogoIcon />
                구글 로그인
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* 풀블리드 실사 히어로 */}
      <section className="relative isolate overflow-hidden bg-zinc-950 text-white">
        <img
          src="/images/hero-recreation.jpg"
          alt="모임에서 다 같이 스마트폰과 큰 화면으로 레크레이션 게임을 즐기는 사람들"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/90 via-black/65 to-black/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/60 via-transparent to-black/25" />

        <div className="mx-auto flex min-h-[520px] max-w-6xl flex-col justify-center px-5 py-20 sm:min-h-[580px] sm:py-24">
          <div className="max-w-2xl space-y-6">
            <p className="text-sm font-semibold text-zinc-300">
              MT · 송년회 · 워크샵 · 회식 · 수련회 진행자용
            </p>

            <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl sm:leading-[1.15]">
              단체 게임 준비,
              <br />
              <span className="inline-flex items-center whitespace-nowrap">
                이거 하나로 끝내세요
                <svg
                  viewBox="0 0 36 52"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="ml-2 inline-block h-11 w-7 origin-bottom rotate-12 text-white drop-shadow-sm sm:h-14 sm:w-9"
                >
                  <path
                    d="M11 6C11 2.68629 13.6863 0 17 0H21C24.3137 0 27 2.68629 27 6L24.5 31C24.2 33.8 21.9 36 19 36C16.1 36 13.8 33.8 13.5 31L11 6Z"
                    fill="currentColor"
                  />
                  <circle cx="19" cy="45.5" r="5.5" fill="currentColor" />
                </svg>
              </span>
            </h1>

            <p className="max-w-md text-base leading-relaxed text-zinc-200 sm:text-lg">
              큰 화면에 띄우고 QR만 보여주면 끝. 팀 나누기, 점수판, 벌칙 룰렛, MT·예능 인기 게임
              15종까지 전부 무료예요.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                size="lg"
                className="h-12 gap-2 px-6 text-sm font-bold"
                onClick={() => {
                  if (!isLoggedIn) {
                    setLoginModalGame({ title: "MC 진행 방 만들기" });
                    return;
                  }
                  if (onCreateRoom) {
                    onCreateRoom();
                    return;
                  }
                  setNotice("진행 방을 열었습니다. QR코드를 화면에 띄워보세요.");
                }}
              >
                무료로 방 만들기
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-xs hover:bg-white/20 hover:text-white"
                onClick={() =>
                  onOpenFreeGame
                    ? onOpenFreeGame("chosung-quiz")
                    : setNotice("로그인 없이 초성 퀴즈를 바로 실행합니다.")
                }
              >
                로그인 없이 바로 해보기
              </Button>
            </div>

            <p className="text-xs text-zinc-400">
              참가자는 앱 설치·로그인 없이 QR로 바로 참여 · 인원 제한 없음
            </p>

            {/* 참여자용 대형 방 입장하기 바 */}
            <div className="pt-3">
              <div className="flex flex-col gap-3 rounded-2xl border border-white/25 bg-zinc-950/85 p-3.5 shadow-2xl backdrop-blur-md sm:flex-row sm:items-center">
                <span className="shrink-0 px-1.5 text-sm font-black tracking-tight text-white">
                  참여자 방 입장
                </span>
                <Input
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="방 코드 5자리 입력 (예: 48291)"
                  className="h-12 flex-1 rounded-xl border border-white/30 bg-white/15 px-4 font-mono text-base font-bold tracking-wider text-white placeholder:font-sans placeholder:text-sm placeholder:font-medium placeholder:tracking-normal placeholder:text-zinc-300 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/40 dark:bg-white/15"
                  maxLength={5}
                />
                <Button
                  size="lg"
                  className="h-12 shrink-0 bg-white px-6 text-sm font-black text-zinc-950 hover:bg-zinc-200 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                  onClick={() => {
                    if (!roomCode.trim()) {
                      setNotice("화면에 표시된 5자리 방 코드를 입력해 주세요.");
                      return;
                    }
                    if (onJoinRoom) {
                      onJoinRoom(roomCode.trim());
                      return;
                    }
                    setNotice(`${roomCode}번 방으로 바로 입장합니다.`);
                  }}
                >
                  방 입장하기
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-12 px-5 py-12 sm:py-16">
        {notice && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/60 px-4 py-3 text-sm">
            <span className="font-medium">{notice}</span>
            <div className="flex items-center gap-2">
              {!isLoggedIn && (
                <Button
                  size="sm"
                  className="gap-1.5 bg-white font-bold text-zinc-900 hover:bg-zinc-100 dark:bg-white dark:text-zinc-900"
                  onClick={() => (onGoogleLogin ? onGoogleLogin() : setIsLoggedIn(true))}
                >
                  <GoogleLogoIcon />
                  구글 로그인
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => setNotice(null)}>
                닫기
              </Button>
            </div>
          </div>
        )}

        {/* 모임 상황별 태그 필터 바 */}
        <section className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold text-muted-foreground">어디서 하시나요?</span>
            <Button
              size="sm"
              variant={selectedOccasion === "all" ? "default" : "outline"}
              className="h-8 rounded-full px-3.5 text-xs font-semibold"
              onClick={() => setSelectedOccasion("all")}
            >
              전체 모임
            </Button>
            {OCCASION_TAGS.map((tag) => (
              <Button
                key={tag}
                size="sm"
                variant={selectedOccasion === tag ? "default" : "outline"}
                className="h-8 rounded-full px-3.5 text-xs font-semibold"
                onClick={() => setSelectedOccasion(tag)}
              >
                #{tag}
              </Button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            총 {freeGames.length + memberGames.length}개 게임
          </span>
        </section>

        {/* 섹션 1: 아이스브레이킹 · 몸풀기 (가입 없이 바로 쓰는 무료 게임 · 도구) */}
        <section id="icebreaking" className="scroll-mt-20 space-y-6">
          <div>
            <span className="inline-block rounded-full bg-primary/15 px-3 py-0.5 text-xs font-black text-primary">
              아이스브레이킹 · 몸풀기
            </span>
            <h2 className="mt-2 text-2xl font-black tracking-tight">
              가입 없이 바로 쓰는 무료 몸풀기 게임 · 도구
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              본격적인 레크레이션 전에 분위기를 가볍게 띄워보세요. 클릭 즉시 큰 화면으로 열립니다.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {freeGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => handleGameClick(game)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-lg"
              >
                <GameThumbnail
                  gameId={game.id}
                  thumbnailUrl={game.thumbnailUrl}
                  alt={`${game.title} 플레이 화면`}
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight">{game.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {game.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {game.occasions.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                    <span>
                      {game.durationMin}분 · {game.recommendedPlayers}
                    </span>
                    <span className="font-semibold text-primary">바로 시작</span>
                  </div>
                </div>
              </button>
            ))}

            {freeTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() =>
                  onOpenFreeGame
                    ? onOpenFreeGame(tool.id)
                    : setNotice(`'${tool.title}' 화면을 열었습니다.`)
                }
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-lg"
              >
                <GameThumbnail gameId={tool.id} alt={`${tool.title} 화면`} />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight">{tool.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {tool.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {tool.occasions.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                    <span>진행 도구</span>
                    <span className="font-semibold text-primary">바로 열기</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 섹션 2: 로그인하면 무료로 열리는 QR 단체 게임 */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-black tracking-tight">
                로그인하면 무료로 열리는 단체 · 예능 게임
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                구글 로그인 한 번이면 인원 제한 없이 점수판, 효과음, 커스텀 퀴즈까지 전부 쓸 수
                있어요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
                {(
                  [
                    { id: "all", label: "전체 분류" },
                    { id: "speed", label: "스피드 · 버저" },
                    { id: "teamwork", label: "팀워크 · 심리" },
                    { id: "media", label: "음악 · 인물" },
                  ] as const
                ).map((cat) => (
                  <Button
                    key={cat.id}
                    size="sm"
                    variant={selectedCategory === cat.id ? "default" : "ghost"}
                    className="h-7 px-2.5 text-xs font-medium"
                    onClick={() => setSelectedCategory(cat.id)}
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
                {[
                  { id: "all", label: "전체 방식" },
                  { id: "qr", label: "QR 참여" },
                  { id: "mc", label: "MC 진행" },
                ].map((tab) => (
                  <Button
                    key={tab.id}
                    size="sm"
                    variant={modeFilter === tab.id ? "default" : "ghost"}
                    className="h-7 px-2.5 text-xs font-medium"
                    onClick={() => setModeFilter(tab.id as "all" | "qr" | "mc")}
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {memberGames.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => handleGameClick(game)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-lg"
              >
                <div className="relative">
                  <GameThumbnail
                    gameId={game.id}
                    thumbnailUrl={game.thumbnailUrl}
                    alt={`${game.title} 플레이 화면`}
                  />
                  {!isLoggedIn && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                      <Lock className="h-3 w-3" /> 로그인 후 무료
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-extrabold tracking-tight">{game.title}</h3>
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {game.mode === "qr"
                          ? "QR 참여"
                          : game.mode === "mc"
                            ? "MC 진행"
                            : "MC · QR"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      {game.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {game.occasions.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                    <span className="text-muted-foreground">
                      {game.durationMin}분 · {game.recommendedPlayers}
                    </span>
                    <span className="font-semibold text-primary">
                      {isLoggedIn ? "방에서 실행" : "로그인하고 열기"}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      {/* 로그인 전용 게임 클릭 시 표시되는 Google 원클릭 로그인 모달 */}
      {loginModalGame && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={() => setLoginModalGame(null)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card p-7 text-card-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <MoimpanLogo size="sm" />
              <button
                type="button"
                onClick={() => setLoginModalGame(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label="로그인 모달 닫기"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
                <Lock className="h-3 w-3" /> 로그인 후 100% 무료 해금
              </span>
              <h2 className="text-2xl font-black tracking-tight">{loginModalGame.title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                구글 로그인 한 번이면 15종 전체 게임, 참여자 QR 실시간 연동, 누적 전광판, 커스텀
                퀴즈까지 결제 없이 바로 열 수 있어요.
              </p>
            </div>

            <div className="mt-6 space-y-3">
              <Button
                size="lg"
                disabled={loginLoading}
                onClick={triggerGoogleLogin}
                className="h-12 w-full gap-2.5 bg-white text-sm font-black text-zinc-900 shadow-md hover:bg-zinc-100 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <GoogleLogoIcon />
                {loginLoading ? "구글 로그인으로 이동 중..." : "구글 계정으로 3초 만에 시작"}
              </Button>
              <p className="text-center text-[11px] text-muted-foreground">
                참가자는 로그인 필요 없음 · 진행자(MC)만 로그인하면 끝
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 첫 페이지 전용 Chatwoot 플로팅 문의 위젯 */}
      <FeedbackWidget />
    </div>
  );
}

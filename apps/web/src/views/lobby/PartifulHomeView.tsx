"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, LogOut, Menu, X } from "lucide-react";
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
  DropdownMenuTrigger,
} from "@/shared/ui/primitives/dropdown-menu";
import { Input } from "@/shared/ui/primitives/input";
import { BlurText } from "@/shared/ui/motion/blur-text";
import { ClickSpark } from "@/shared/ui/motion/click-spark";
import { Magnet } from "@/shared/ui/motion/magnet";
import { RotatingText } from "@/shared/ui/motion/rotating-text";
import { TiltedCard } from "@/shared/ui/motion/tilted-card";

export interface PartifulHomeViewProps {
  initialLoggedIn?: boolean;
  authStatus?: "loading" | "authenticated" | "guest";
  userName?: string;
  recentRoom?: { code: string; title: string } | null;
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

/** 히어로 헤드라인 첫 줄에서 순환하는 모임 종류 (첫 항목이 기본 문구) */
const HERO_OCCASIONS = ["모임이", "MT가", "회식이", "워크샵이", "송년회가"];

/** 초대 카드용 장식 QR (실제로 스캔되는 코드가 아닌 모양만) */
const INVITE_QR_ROWS = [
  "1111111010111",
  "1000001001001",
  "1011101011101",
  "1011101000110",
  "1011101011011",
  "1000001010010",
  "1111111010101",
  "0000000011010",
  "1011011101101",
  "0100100010011",
  "1110101101101",
  "0011010010110",
  "1101101011011",
];

function InviteQrGlyph() {
  return (
    <svg
      viewBox="0 0 15 15"
      aria-hidden="true"
      className="h-[72px] w-[72px] shrink-0 rounded-lg bg-white"
      shapeRendering="crispEdges"
    >
      {INVITE_QR_ROWS.flatMap((row, y) =>
        Array.from(row, (cell, x) =>
          cell === "1" ? (
            <rect key={`${x}-${y}`} x={x + 1} y={y + 1} width="1" height="1" fill="#111010" />
          ) : null
        )
      )}
    </svg>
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

export function PartifulHomeView({
  initialLoggedIn = false,
  authStatus,
  userName,
  recentRoom = null,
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
  onResumeRoom,
  onOpenRooms,
  onOpenStudio,
  onGoogleLogin,
  onLogout,
}: PartifulHomeViewProps) {
  const router = useRouter();
  const isLoggedIn = initialLoggedIn;
  const isAuthLoading = authStatus === "loading";
  const isAnyRoomCreating = Boolean(creatingGameId);

  const [joinModalOpen, setJoinModalOpen] = React.useState(false);
  const [roomCode, setRoomCode] = React.useState("");
  const [codeError, setCodeError] = React.useState<string | null>(null);
  const [loginModalTarget, setLoginModalTarget] = React.useState<{
    title: string;
    callbackURL: string;
    description?: string;
  } | null>(null);
  const [loginLoading, setLoginLoading] = React.useState(false);

  const triggerGoogleLogin = async (callbackURL = "/") => {
    if (!onGoogleLogin) return;
    setLoginLoading(true);
    try {
      await onGoogleLogin(callbackURL);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleStartGame = () => {
    if (isAnyRoomCreating || isAuthLoading) return;
    if (!isLoggedIn) {
      setLoginModalTarget({
        title: "MC 진행 방 만들기",
        callbackURL: "/?autostart=__hero__",
        description:
          "구글 3초 로그인 한 번이면 100명 이상 무료 단체 게임 방을 바로 열 수 있어요. 참여자는 로그인 없이 QR로 입장합니다.",
      });
      return;
    }
    onCreateRoom?.();
  };

  const handleOpenStudioClick = () => {
    if (!isLoggedIn) {
      setLoginModalTarget({
        title: "퀴즈 만들기",
        callbackURL: "/studio",
        description:
          "우리 모임 사진, TMI 문제, 유튜브 노래 구간을 나만의 문제집으로 저장하려면 구글 3초 로그인이 필요합니다.",
      });
      return;
    }
    onOpenStudio?.();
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
    <ClickSpark className="lobby-surface flex min-h-screen flex-col bg-black text-white">
      {/* 상단 블랙 히어로 영역 (Partiful 동일 구조) */}
      <div className="relative flex flex-1 flex-col bg-black pb-12 pt-5 sm:pb-16 sm:pt-7">
        {/* Partiful 시그니처: 플로팅 라이트 필 네비게이션 바 */}
        <header className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-full bg-[#e4e4e7]/95 px-3 py-2 text-[#09090b] shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md sm:px-4">
            {/* 좌측 브랜드 마크 */}
            <Link
              href="/"
              className="inline-flex items-center gap-2 pl-2 text-base font-black tracking-tight text-[#09090b] transition-opacity hover:opacity-80 sm:text-lg"
            >
              <span
                aria-hidden="true"
                className="inline-grid h-7 w-7 grid-cols-2 gap-0.5 rounded-lg bg-[#09090b] p-1.5"
              >
                <span className="rounded-[2px] bg-white" />
                <span className="rounded-[2px] bg-[#ff5e2b]" />
                <span className="rounded-[2px] bg-white/80" />
                <span className="rounded-[2px] bg-white" />
              </span>
              <span>모임판</span>
            </Link>

            {/* 중앙 메뉴 링크 */}
            <nav
              aria-label="주요 메뉴"
              className="hidden items-center gap-7 text-[13.5px] font-semibold text-[#18181b] md:flex"
            >
              <Link href="/games" className="transition-colors hover:text-black">
                게임 탐색
              </Link>
              <Link href="/games#try" className="transition-colors hover:text-black">
                바로 해보기
              </Link>
              <button
                type="button"
                onClick={handleOpenStudioClick}
                className="cursor-pointer transition-colors hover:text-black"
              >
                퀴즈 만들기
              </button>
              {isLoggedIn && (
                <Link href="/rooms" className="transition-colors hover:text-black">
                  내 행사
                </Link>
              )}
            </nav>

            {/* 우측: 모바일 메뉴 + 방 만들기 + 계정 */}
            <div className="flex items-center gap-2">
              {/* 모바일 전용 메뉴: 데스크톱 중앙 메뉴와 같은 항목·같은 순서 */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="메뉴 열기"
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-[#18181b] transition hover:bg-neutral-100 md:hidden"
                  >
                    <Menu className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-44 rounded-2xl border border-neutral-200 bg-white p-1.5 text-[#09090b] shadow-xl"
                >
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl text-sm font-semibold"
                    onSelect={() => router.push("/games")}
                  >
                    게임 탐색
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl text-sm font-semibold"
                    onSelect={() => router.push("/games#try")}
                  >
                    바로 해보기
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-xl text-sm font-semibold"
                    onSelect={handleOpenStudioClick}
                  >
                    퀴즈 만들기
                  </DropdownMenuItem>
                  {isLoggedIn && (
                    <DropdownMenuItem
                      className="cursor-pointer rounded-xl text-sm font-semibold"
                      onSelect={() => onOpenRooms?.()}
                    >
                      내 행사
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <button
                type="button"
                disabled={isAnyRoomCreating}
                onClick={handleStartGame}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-[#09090b] px-4 text-xs font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60 sm:px-5 sm:text-[13px]"
              >
                {isAnyRoomCreating ? "생성 중..." : "방 만들기"}
              </button>

              {isAuthLoading ? (
                <span className="inline-flex h-10 items-center rounded-full bg-white px-4 text-xs font-bold text-neutral-400">
                  ...
                </span>
              ) : isLoggedIn ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex h-10 cursor-pointer items-center gap-1 rounded-full bg-white px-4 text-xs font-bold text-[#09090b] transition hover:bg-neutral-100 sm:text-[13px]"
                    >
                      <span className="max-w-[68px] truncate">{userName ?? "진행자"}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-neutral-500" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-44 rounded-2xl border border-neutral-200 bg-white p-1.5 text-[#09090b] shadow-xl"
                  >
                    <DropdownMenuItem
                      disabled={loggingOut}
                      className="cursor-pointer gap-2 rounded-xl text-xs font-semibold text-red-600 focus:text-red-700"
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
                  onClick={() => void triggerGoogleLogin("/")}
                  className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-white px-4 text-xs font-bold text-[#09090b] transition hover:bg-neutral-100 sm:px-5 sm:text-[13px]"
                >
                  {loginLoading ? "이동 중..." : "로그인"}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* 전역 토스트 알림 */}
        {activeToastMessage && (
          <div
            role={isErrorToast ? "alert" : "status"}
            className="motion-toast-in fixed left-1/2 top-24 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-white/15 bg-[#141418]/95 px-4 py-3 text-sm text-white shadow-2xl backdrop-blur-md"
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

        {/* Partiful 2컬럼 블랙 히어로 */}
        <main className="mx-auto my-auto grid w-full max-w-[1060px] items-center gap-12 px-6 pt-10 sm:pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* 좌측: 초대형 화이트 헤드라인 + 1줄 서브카피 + 사각 미니멀 버튼 2개 */}
          <div className="space-y-6">
            <h1 className="text-[3.2rem] font-black leading-[1.02] tracking-[-0.04em] text-white sm:text-[4.6rem]">
              {/* 스크린리더에는 고정 문구만, 화면에는 모임 종류가 순환 */}
              <span className="sr-only">모임이 </span>
              <span className="motion-blur-in block">
                <RotatingText texts={HERO_OCCASIONS} initialDelay={1200} />
              </span>
              <BlurText text="재밌어진다" startDelay={140} className="block" />
            </h1>

            <p
              className="motion-rise-in max-w-md text-base font-medium text-white/80 sm:text-[19px]"
              style={{ "--stagger-base": "520ms" } as React.CSSProperties}
            >
              방 열고 QR만 띄우면, 100명도 3초 만에 시작
            </p>

            <div
              className="motion-rise-in flex flex-wrap items-center gap-3 pt-2"
              style={{ "--stagger-base": "640ms" } as React.CSSProperties}
            >
              <Magnet padding={40} magnetStrength={6}>
                <button
                  type="button"
                  disabled={isAnyRoomCreating}
                  onClick={handleStartGame}
                  className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-white px-6 text-sm font-bold text-black transition hover:bg-neutral-200 active:scale-[0.98] disabled:opacity-60"
                >
                  {isAnyRoomCreating ? "방 만드는 중..." : "무료로 방 만들기"}
                </button>
              </Magnet>
              <button
                type="button"
                onClick={() => {
                  setCodeError(null);
                  onClearJoinError?.();
                  setJoinModalOpen(true);
                }}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-md border border-white/25 bg-[#0f0f11] px-6 text-sm font-bold text-white transition hover:border-white/45 hover:bg-[#1a1a1d] active:scale-[0.98]"
              >
                방 코드 입장
              </button>
            </div>

            {isLoggedIn && recentRoom && (
              <button
                type="button"
                onClick={() => onResumeRoom?.(recentRoom.code)}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-neutral-400 transition hover:text-white"
              >
                최근 방 이어하기 ({recentRoom.title} · #{recentRoom.code})
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* 우측: 실제 모임 사진 카드 + iMessage 스타일 채팅 버블 & 링크 프리뷰 */}
          <TiltedCard
            rotateAmplitude={4}
            scaleOnHover={1.01}
            className="relative mx-auto w-full max-w-[390px]"
          >
            <div className="relative h-[450px] w-full overflow-hidden rounded-2xl bg-neutral-900 shadow-[0_24px_60px_rgba(0,0,0,0.75)] sm:h-[480px]">
              <img
                src="/images/hero-recreation.jpg"
                alt="모임판으로 진행 중인 단체 레크레이션 현장"
                className="h-full w-full object-cover object-[64%_center]"
              />
              {/* 상하 자연스러운 다크 비네트 */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/75"
              />

              {/* 플로팅 단체 채팅 버블 UI */}
              <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-6">
                <div className="space-y-2.5 pt-2">
                  {/* 상대방 메시지 1 */}
                  <div className="flex justify-start">
                    <div
                      className="motion-bubble-in max-w-[82%] rounded-[20px] rounded-bl-sm bg-[#ececef]/95 px-4 py-2.5 text-[13.5px] font-semibold text-[#111113] shadow-lg backdrop-blur-sm"
                      style={{ animationDelay: "700ms" }}
                    >
                      이번 MT 레크레이션 누가 준비해??
                    </div>
                  </div>
                  {/* 상대방 메시지 2 */}
                  <div className="flex justify-start">
                    <div
                      className="motion-bubble-in max-w-[78%] rounded-[20px] rounded-bl-sm bg-[#ececef]/95 px-4 py-2.5 text-[13.5px] font-semibold text-[#111113] shadow-lg backdrop-blur-sm"
                      style={{ animationDelay: "1300ms" }}
                    >
                      아직 아무도 안 했는데 ㅋㅋ
                    </div>
                  </div>
                </div>

                {/* 내가 보낸 블루 메시지 + 모임판 링크 프리뷰 카드 */}
                <div className="flex flex-col items-end space-y-2.5 pb-1">
                  <div
                    data-side="right"
                    className="motion-bubble-in rounded-[20px] rounded-br-sm bg-[#0b84fe] px-4 py-2.5 text-[13.5px] font-semibold text-white shadow-lg"
                    style={{ animationDelay: "2100ms" }}
                  >
                    3초면 끝남 여기 들어와
                  </div>

                  {/* 리치 링크 프리뷰 카드 (클릭 시 방 입장 모달) */}
                  <button
                    type="button"
                    onClick={() => {
                      setCodeError(null);
                      onClearJoinError?.();
                      setJoinModalOpen(true);
                    }}
                    data-side="right"
                    aria-label="방 코드로 입장하기"
                    className="motion-bubble-in group w-[238px] cursor-pointer overflow-hidden rounded-2xl bg-white text-left text-[#09090b] shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
                    style={{ animationDelay: "2600ms" }}
                  >
                    {/* 무대 화면처럼 QR과 방 코드를 보여 주는 미리보기 */}
                    <div className="flex items-center gap-3 bg-[#111010] p-3">
                      <InviteQrGlyph />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-white/55">방 코드</p>
                        <p className="mt-0.5 text-[26px] font-black leading-none tracking-[0.04em] text-white tabular-nums">
                          48291
                        </p>
                        <p className="mt-2 text-[10px] font-bold text-[#ff8a5b]">
                          QR 찍으면 바로 입장
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-extrabold text-[#09090b]">
                          모임판 단체 게임 방
                        </p>
                        <p className="truncate text-[10px] font-medium text-neutral-500">
                          moimpan.kr
                        </p>
                      </div>
                      <span className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#ff5e2b] px-3 text-[11px] font-bold text-white transition-colors group-hover:bg-[#e04a1c]">
                        입장
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </TiltedCard>
        </main>
      </div>

      {/* 방 입장하기 모달 (5자리 숫자 코드 입력) */}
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
              큰 화면에 떠 있는 숫자 5자리 방 코드를 입력하면 앱 설치 없이 바로 참여할 수 있어요.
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

      {/* 구글 3초 로그인 모달 */}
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
              onClick={() => void triggerGoogleLogin(loginModalTarget?.callbackURL ?? "/")}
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

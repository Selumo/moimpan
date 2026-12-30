"use client";

import React from "react";
import Link from "next/link";
import { PartifulIconRail } from "@/widgets/partiful-shell/PartifulIconRail";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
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

export function MoimpanLoginView() {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          callbackURL: "/",
        }),
      });
      const data = (await res.json()) as { url?: string; message?: string };
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.message ?? "Google 로그인을 시작하지 못했습니다. 설정을 확인해 주세요.");
    } catch {
      setError("서버와 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-svh flex-col justify-between bg-[#0c0c0e] text-white antialiased md:pl-14">
      <PartifulIconRail isLoggedIn={false} />

      {/* Partiful Login 스타일 상단 인디고·바이올렛·시안 오로라 워시 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[340px]"
        style={{
          background:
            "radial-gradient(65% 85% at 28% 0%, rgba(124, 58, 237, 0.55) 0%, transparent 70%), radial-gradient(55% 85% at 72% 0%, rgba(56, 189, 248, 0.42) 0%, transparent 72%), linear-gradient(180deg, rgba(67, 56, 202, 0.42) 0%, rgba(12, 12, 14, 0) 100%)",
        }}
      />

      {/* 상단 우측 버튼 */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/" className="text-sm font-black tracking-tight text-white md:invisible">
          모임판
        </Link>
        <Link
          href="/games"
          className="inline-flex h-9 items-center rounded-full border border-white/25 bg-white/10 px-4 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
        >
          게임 탐색
        </Link>
      </header>

      {/* 중앙 미니멀 인증 블록 (Partiful Login 동일 레이아웃) */}
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-start px-6 pt-12 text-center sm:pt-16">
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          로그인 또는 시작하기
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70">
          진행자(MC)만 3초 로그인하면 16종 단체 게임, 실시간 전광판, 커스텀 퀴즈까지 전부 무료로
          열려요.
        </p>

        <div className="mt-8 w-full max-w-sm space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs font-semibold text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGoogleSignIn()}
            className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full bg-white px-6 text-sm font-extrabold text-[#09090b] shadow-[0_10px_28px_rgba(0,0,0,0.4)] transition hover:bg-neutral-200 active:scale-[0.98] disabled:opacity-60"
          >
            <GoogleLogo />
            {loading ? "구글로 이동 중..." : "구글 계정으로 계속하기"}
          </button>

          <p className="text-xs text-white/55">
            참가자는 로그인할 필요 없이 QR코드로 바로 입장합니다.
          </p>
        </div>
      </main>

      {/* Partiful Login 하단 미니멀 푸터 */}
      <footer className="relative z-10 border-t border-white/10 px-6 py-10 text-center">
        <p className="text-base font-black tracking-tight text-white">모임판</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <Link
            href="/games"
            className="inline-flex h-9 items-center rounded-full border border-white/20 px-4 text-xs font-bold text-white transition hover:bg-white/10"
          >
            게임 탐색
          </Link>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-full bg-white px-4 text-xs font-bold text-[#09090b] transition hover:bg-neutral-200"
          >
            홈으로 돌아가기
          </Link>
        </div>
        <p className="mt-5 text-[11px] text-white/40">
          계속 진행하면 모임판 이용약관 및 개인정보처리방침에 동의하게 됩니다.
        </p>
      </footer>
    </div>
  );
}

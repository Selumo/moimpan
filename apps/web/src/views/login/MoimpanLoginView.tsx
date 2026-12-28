"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { Button } from "@/shared/ui/primitives/button";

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
    <div className="flex min-h-svh flex-col items-center justify-center bg-background p-5 text-foreground antialiased sm:p-10">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-border bg-card shadow-2xl md:grid-cols-2">
        {/* 좌측: 모임판 Google 원클릭 로그인 */}
        <div className="flex flex-col justify-between p-8 sm:p-10">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              홈으로 돌아가기
            </Link>

            <div className="mt-8">
              <MoimpanLogo size="lg" />
            </div>

            <h1 className="mt-6 text-2xl font-black tracking-tight sm:text-3xl">
              구글로 3초 만에 시작하세요
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
              로그인 한 번이면 15종 단체 게임, 실시간 전광판, 효과음 보드, 커스텀 퀴즈까지 결제 없이
              전부 무료로 열려요.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {error && (
              <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive">
                {error}
              </div>
            )}

            <Button
              size="lg"
              disabled={loading}
              onClick={() => void handleGoogleSignIn()}
              className="h-13 w-full gap-3 bg-white text-base font-black text-zinc-900 shadow-md hover:bg-zinc-100 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              <GoogleLogo />
              {loading ? "구글로 이동 중..." : "구글 계정으로 계속하기"}
            </Button>

            <div className="rounded-xl border border-border/70 bg-muted/35 px-4 py-3 text-xs text-muted-foreground">
              참가자는 로그인할 필요 없어요. 진행자(MC)만 로그인해서 방을 열면 됩니다.
            </div>

            <p className="text-center text-[11px] text-muted-foreground">
              계속 진행하면 모임판 이용약관 및 개인정보처리방침에 동의하게 됩니다.
            </p>
          </div>
        </div>

        {/* 우측: 현장 실사 비주얼 */}
        <div className="relative hidden min-h-[480px] overflow-hidden bg-zinc-950 md:block">
          <img
            src="/images/hero-recreation.jpg"
            alt="모임판으로 다 같이 레크레이션을 즐기는 현장"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-8 text-white">
            <p className="text-xs font-bold text-primary">MT · 송년회 · 워크샵 · 회식</p>
            <p className="mt-1.5 text-xl font-black leading-snug">
              큰 화면에 띄우고 QR만 보여주면
              <br />
              모임 진행 준비 끝.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, PlusSquare, Sparkles, User } from "lucide-react";

export interface PartifulIconRailProps {
  isLoggedIn?: boolean;
  onCreateRoom?: () => void;
}

function iconBtnClass(active: boolean) {
  return `inline-flex h-10 w-10 items-center justify-center rounded-xl transition ${
    active ? "bg-white/12 text-white" : "text-white/55 hover:bg-white/8 hover:text-white"
  }`;
}

export function PartifulIconRail({ isLoggedIn = false, onCreateRoom }: PartifulIconRailProps) {
  const pathname = usePathname();

  const isHome = pathname === "/";
  const isGames = pathname?.startsWith("/games");
  const isStudio = pathname?.startsWith("/studio");
  const isRooms = pathname?.startsWith("/rooms");
  const isLogin = pathname?.startsWith("/login");

  return (
    <aside
      aria-label="사이드 네비게이션"
      className="fixed inset-y-0 left-0 z-40 hidden w-14 flex-col items-center justify-between border-r border-white/10 bg-[#09090b] py-4 md:flex"
    >
      {/* 상단 모임판 마크 */}
      <Link
        href="/"
        aria-label="모임판 홈"
        className="inline-grid h-8 w-8 grid-cols-2 gap-0.5 rounded-lg bg-white/10 p-1.5 transition hover:bg-white/18"
      >
        <span className="rounded-[2px] bg-white" />
        <span className="rounded-[2px] bg-[#ff5e2b]" />
        <span className="rounded-[2px] bg-white/80" />
        <span className="rounded-[2px] bg-white" />
      </Link>

      {/* 중앙 주요 메뉴 아이콘 */}
      <nav className="flex flex-col items-center gap-2">
        <Link href="/" title="홈" aria-label="홈" className={iconBtnClass(Boolean(isHome))}>
          <Home className="h-[18px] w-[18px]" />
        </Link>
        <Link
          href="/games"
          title="게임 탐색"
          aria-label="게임 탐색"
          className={iconBtnClass(Boolean(isGames))}
        >
          <Compass className="h-[18px] w-[18px]" />
        </Link>
        {onCreateRoom ? (
          <button
            type="button"
            onClick={onCreateRoom}
            title="방 만들기"
            aria-label="방 만들기"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-white/55 transition hover:bg-white/8 hover:text-white"
          >
            <PlusSquare className="h-[18px] w-[18px]" />
          </button>
        ) : (
          <Link
            href="/rooms"
            title="방 만들기"
            aria-label="방 만들기"
            className={iconBtnClass(false)}
          >
            <PlusSquare className="h-[18px] w-[18px]" />
          </Link>
        )}
        <Link
          href="/studio"
          title="퀴즈 만들기"
          aria-label="퀴즈 만들기"
          className={iconBtnClass(Boolean(isStudio))}
        >
          <Sparkles className="h-[18px] w-[18px]" />
        </Link>
      </nav>

      {/* 하단 계정/내 행사 아이콘 */}
      <Link
        href={isLoggedIn ? "/rooms" : "/login"}
        title={isLoggedIn ? "내 행사" : "로그인"}
        aria-label={isLoggedIn ? "내 행사" : "로그인"}
        className={iconBtnClass(Boolean(isRooms || isLogin))}
      >
        <User className="h-[18px] w-[18px]" />
      </Link>
    </aside>
  );
}

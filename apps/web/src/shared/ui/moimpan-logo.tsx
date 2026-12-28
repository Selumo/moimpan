import React from "react";
import { cn } from "@/shared/lib/cn";

export interface MoimpanLogoProps {
  variant?: "full" | "mark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 22, text: "text-base" },
  md: { icon: 28, text: "text-lg" },
  lg: { icon: 40, text: "text-3xl" },
} as const;

/**
 * 모임판 (Moimpan) 브랜드 심볼 & 워드마크.
 * 4개의 보드 타일이 모여 '판'을 이루고, 우측 상단 포인트 타일이
 * 게임이 시작되는 역동감을 표현합니다.
 */
export function MoimpanLogo({ variant = "full", size = "md", className }: MoimpanLogoProps) {
  const { icon, text } = SIZE_MAP[size];

  return (
    <span className={cn("inline-flex items-center gap-2 select-none", className)}>
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* 좌상단 보드 타일 */}
        <rect x="3" y="3" width="12" height="12" rx="3.2" fill="currentColor" />
        {/* 좌하단 보드 타일 */}
        <rect x="3" y="17" width="12" height="12" rx="3.2" fill="currentColor" fillOpacity="0.82" />
        {/* 우하단 보드 타일 */}
        <rect x="17" y="17" width="12" height="12" rx="3.2" fill="currentColor" />
        {/* 우상단 포인트 타일 (판이 열리는 순간) */}
        <rect
          x="18.2"
          y="2.6"
          width="11.2"
          height="11.2"
          rx="3"
          transform="rotate(8 23.8 8.2)"
          fill="#F97316"
        />
      </svg>
      {variant === "full" && (
        <span className={cn("font-black tracking-[-0.04em] leading-none", text)}>모임판</span>
      )}
    </span>
  );
}

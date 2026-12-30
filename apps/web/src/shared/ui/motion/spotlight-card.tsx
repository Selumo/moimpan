"use client";

import React from "react";

export interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  /** 스포트라이트 색 (기본: Stage Signal Orange 저채도) */
  spotlightColor?: string;
  /** 스포트라이트 반경(px) */
  radius?: number;
}

/**
 * React Bits `SpotlightCard` 포팅.
 * 커서를 따라다니는 방사형 조명을 카드 표면에 얹습니다. 카드 자체는 움직이지 않으므로
 * 가장자리에서 포인터 타깃이 흔들리지 않으며, 터치 기기에서는 표시하지 않습니다.
 */
export function SpotlightCard({
  children,
  className = "",
  style,
  spotlightColor = "rgba(255, 94, 43, 0.16)",
  radius = 260,
}: SpotlightCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      style={style}
      className={`motion-spotlight relative ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className="motion-spotlight-light pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          background: `radial-gradient(${radius}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 72%)`,
        }}
      />
    </div>
  );
}

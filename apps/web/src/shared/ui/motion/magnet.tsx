"use client";

import React from "react";

export interface MagnetProps {
  children: React.ReactNode;
  /** 요소 바깥으로 자력이 미치는 거리(px) */
  padding?: number;
  /** 값이 클수록 덜 끌려옵니다 */
  magnetStrength?: number;
  className?: string;
}

/**
 * React Bits `Magnet` 포팅.
 * 커서가 가까워지면 안쪽 요소가 커서 쪽으로 살짝 끌려옵니다. 바깥 래퍼는 고정이라
 * 포인터 타깃이 달아나지 않으며, 터치·모션 최소화 환경에서는 동작하지 않습니다.
 */
export function Magnet({
  children,
  padding = 48,
  magnetStrength = 5,
  className = "",
}: MagnetProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const innerRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const wrapper = ref.current;
    const inner = innerRef.current;
    if (!wrapper || !inner) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia?.("(hover: none)").matches) return;

    let active = false;
    const handleMove = (e: MouseEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const distX = Math.abs(centerX - e.clientX);
      const distY = Math.abs(centerY - e.clientY);

      if (distX < rect.width / 2 + padding && distY < rect.height / 2 + padding) {
        active = true;
        inner.style.transition = "transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)";
        inner.style.transform = `translate3d(${(e.clientX - centerX) / magnetStrength}px, ${
          (e.clientY - centerY) / magnetStrength
        }px, 0)`;
      } else if (active) {
        active = false;
        inner.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
        inner.style.transform = "translate3d(0, 0, 0)";
      }
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [magnetStrength, padding]);

  return (
    <span ref={ref} className={`relative inline-flex ${className}`}>
      <span ref={innerRef} className="inline-flex">
        {children}
      </span>
    </span>
  );
}

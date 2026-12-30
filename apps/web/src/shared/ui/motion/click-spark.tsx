"use client";

import React from "react";

export interface ClickSparkProps {
  children: React.ReactNode;
  sparkColor?: string;
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
  className?: string;
}

interface Spark {
  x: number;
  y: number;
  angle: number;
  color: string;
  startTime: number;
}

const SPARK_PALETTE = ["#ff5e2b", "#ffb499", "#faf7f2"];

/**
 * React Bits 스타일의 전역 클릭 스파크 래퍼.
 * capture 단계 pointerdown을 감지해 카드·버튼·모달 포털 어디를 클릭해도 선명한 불꽃을 터뜨립니다.
 */
export function ClickSpark({
  children,
  sparkColor = "#ff5e2b",
  sparkSize = 18,
  sparkRadius = 38,
  sparkCount = 10,
  duration = 480,
  className = "",
}: ClickSparkProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const sparksRef = React.useRef<Spark[]>([]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    resize();
    window.addEventListener("resize", resize);

    const handlePointerDown = (e: PointerEvent) => {
      if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      // 필터 칩·검색처럼 자체 상태 변화가 곧 피드백인 컨트롤은 data-no-spark로 제외한다
      if (e.target instanceof Element && e.target.closest("[data-no-spark]")) return;
      const now = performance.now();
      const palette = [sparkColor, ...SPARK_PALETTE];
      const next: Spark[] = [];
      for (let i = 0; i < sparkCount; i += 1) {
        next.push({
          x: e.clientX,
          y: e.clientY,
          angle: (2 * Math.PI * i) / sparkCount + (Math.random() - 0.5) * 0.14,
          color: palette[i % palette.length] ?? sparkColor,
          startTime: now,
        });
      }
      sparksRef.current = [...sparksRef.current, ...next];
    };

    window.addEventListener("pointerdown", handlePointerDown, { capture: true, passive: true });

    let rafId = 0;
    const draw = (timestamp: number) => {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        const active: Spark[] = [];
        for (const spark of sparksRef.current) {
          const elapsed = timestamp - spark.startTime;
          if (elapsed >= duration) continue;
          active.push(spark);

          const progress = elapsed / duration;
          const eased = 1 - Math.pow(1 - progress, 3);
          const distance = eased * sparkRadius;
          const lineLength = sparkSize * (1 - eased * 0.85);
          const x1 = spark.x + distance * Math.cos(spark.angle);
          const y1 = spark.y + distance * Math.sin(spark.angle);
          const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
          const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - eased);
          ctx.strokeStyle = spark.color;
          ctx.lineWidth = 3 * (1 - eased * 0.4);
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
          ctx.restore();
        }
        sparksRef.current = active;
      }
      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown, { capture: true });
    };
  }, [duration, sparkColor, sparkCount, sparkRadius, sparkSize]);

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[100] h-screen w-screen"
      />
      {children}
    </div>
  );
}

"use client";

import React from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

export interface TiltedCardProps {
  children: React.ReactNode;
  className?: string;
  rotateAmplitude?: number;
  scaleOnHover?: number;
}

const SPRING_CONFIG = {
  damping: 26,
  stiffness: 260,
  mass: 0.7,
};

function canTilt() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.matchMedia?.("(hover: none)").matches) return false;
  return true;
}

/**
 * React Bits 스타일의 3D 기울기 카드 래퍼.
 * 커서 위치에 따라 입체적으로 기울어지며 은은한 하이라이트 광택을 제공합니다.
 */
export function TiltedCard({
  children,
  className = "",
  rotateAmplitude = 8,
  scaleOnHover = 1.018,
}: TiltedCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const rotateX = useSpring(0, SPRING_CONFIG);
  const rotateY = useSpring(0, SPRING_CONFIG);
  const scale = useSpring(1, SPRING_CONFIG);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glareOpacity = useSpring(0, { damping: 28, stiffness: 220 });

  const glareBackground = useMotionTemplate`radial-gradient(240px circle at ${glareX}% ${glareY}%, rgba(255, 138, 91, 0.16), transparent 72%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canTilt() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const offsetX = e.clientX - rect.left - rect.width / 2;
    const offsetY = e.clientY - rect.top - rect.height / 2;

    rotateX.set((-offsetY / (rect.height / 2)) * rotateAmplitude);
    rotateY.set((offsetX / (rect.width / 2)) * rotateAmplitude);

    glareX.set(((e.clientX - rect.left) / rect.width) * 100);
    glareY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handleMouseEnter = () => {
    if (!canTilt()) return;
    scale.set(scaleOnHover);
    glareOpacity.set(1);
  };

  const handleMouseLeave = () => {
    scale.set(1);
    rotateX.set(0);
    rotateY.set(0);
    glareOpacity.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: "900px" }}
      className={className}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: "preserve-3d",
        }}
        className="relative h-full will-change-transform"
      >
        {children}
        <motion.div
          aria-hidden="true"
          style={{
            background: glareBackground,
            opacity: glareOpacity,
          }}
          className="pointer-events-none absolute inset-0 rounded-2xl"
        />
      </motion.div>
    </div>
  );
}

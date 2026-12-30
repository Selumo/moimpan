"use client";

import React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface RotatingTextProps {
  texts: string[];
  /** 단어 교체 주기(ms) */
  rotationInterval?: number;
  /** 글자 사이 스태거(초) */
  staggerDuration?: number;
  /** 첫 교체까지 추가로 기다리는 시간(ms) */
  initialDelay?: number;
  className?: string;
}

/**
 * React Bits `RotatingText` 포팅.
 * 글자 단위 스프링으로 아래에서 올라오고 위로 빠져나가며 단어를 순환합니다.
 * 첫 단어는 서버 렌더 그대로 보이고, 모션 최소화 설정에서는 순환하지 않습니다.
 */
export function RotatingText({
  texts,
  rotationInterval = 2600,
  staggerDuration = 0.035,
  initialDelay = 0,
  className = "",
}: RotatingTextProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    if (reduceMotion || texts.length < 2) return;
    let interval = 0;
    const tick = () => {
      if (document.hidden) return;
      setIndex((current) => (current + 1) % texts.length);
    };
    const starter = window.setTimeout(() => {
      tick();
      interval = window.setInterval(tick, rotationInterval);
    }, initialDelay + rotationInterval);
    return () => {
      window.clearTimeout(starter);
      window.clearInterval(interval);
    };
  }, [initialDelay, reduceMotion, rotationInterval, texts.length]);

  const current = texts[index] ?? texts[0] ?? "";
  const characters = Array.from(current);

  return (
    <span className={`relative inline-flex overflow-hidden pb-[0.08em] ${className}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={current} className="inline-flex" aria-hidden="true">
          {characters.map((char, charIndex) => (
            <motion.span
              key={`${char}-${charIndex}`}
              className="inline-block whitespace-pre"
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{
                y: "-110%",
                opacity: 0,
                transition: { duration: 0.18, ease: [0.55, 0, 0.9, 0.45] },
              }}
              transition={{
                type: "spring",
                damping: 30,
                stiffness: 380,
                delay: charIndex * staggerDuration,
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

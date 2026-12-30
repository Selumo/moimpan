"use client";

import React from "react";
import { useReducedMotion, useSpring } from "motion/react";

export interface CountUpProps {
  to: number;
  className?: string;
}

/**
 * React Bits `CountUp` 포팅.
 * 값이 바뀌면 스프링으로 이전 숫자에서 새 숫자까지 굴러갑니다(필터 결과 수 등).
 * 최초 렌더는 최종 값을 그대로 출력해 서버 렌더와 일치합니다.
 */
export function CountUp({ to, className = "" }: CountUpProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const spring = useSpring(to, { damping: 26, stiffness: 190, mass: 0.6 });

  React.useEffect(() => {
    if (reduceMotion) {
      spring.jump(to);
    } else {
      spring.set(to);
    }
  }, [reduceMotion, spring, to]);

  React.useEffect(() => {
    return spring.on("change", (latest) => {
      if (ref.current) ref.current.textContent = String(Math.round(latest));
    });
  }, [spring]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {to}
    </span>
  );
}

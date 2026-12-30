import React from "react";

export interface BlurTextProps {
  text: string;
  /** 조각 사이 지연(ms) */
  delay?: number;
  /** 첫 조각이 시작되기 전 지연(ms) */
  startDelay?: number;
  animateBy?: "words" | "letters";
  className?: string;
}

/**
 * React Bits `BlurText`의 CSS 키프레임 포팅.
 * 글자(또는 단어)가 흐릿한 상태에서 차례로 또렷해지며 내려앉습니다.
 * JS 없이 동작하므로 서버 렌더 결과가 그대로 보이고, 스크립트 실패 시에도 텍스트가 숨지 않습니다.
 * 스크린리더에는 원문 한 줄만 노출합니다.
 */
export function BlurText({
  text,
  delay = 55,
  startDelay = 0,
  animateBy = "letters",
  className = "",
}: BlurTextProps) {
  const pieces = animateBy === "words" ? text.split(" ") : Array.from(text);

  return (
    <span className={`inline-block ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {pieces.map((piece, index) => (
          <span
            key={`${piece}-${index}`}
            className="motion-blur-in inline-block whitespace-pre"
            style={{ animationDelay: `${startDelay + index * delay}ms` }}
          >
            {piece}
            {animateBy === "words" && index < pieces.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </span>
  );
}

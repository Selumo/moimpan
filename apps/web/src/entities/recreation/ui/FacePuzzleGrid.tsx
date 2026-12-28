"use client";

import React from "react";

export interface FacePuzzleGridProps {
  imageUrl: string;
  /** 4 (2x2) 또는 9 (3x3) 조각의 섞인 인덱스 배열 */
  order?: number[];
  /** true이면 절반 조각을 원래 위치로 복원해 힌트 제공 */
  hintMode?: boolean;
  className?: string;
}

export function generateShuffledPuzzleOrder(gridSize: 2 | 3 = 3): number[] {
  const total = gridSize * gridSize;
  const arr = Array.from({ length: total }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  // 우연히 원본과 똑같으면 첫 두 조각 스왑
  if (arr.every((v, idx) => v === idx)) {
    const tmp = arr[0]!;
    arr[0] = arr[1]!;
    arr[1] = tmp;
  }
  return arr;
}

const DEFAULT_3X3_ORDER = [4, 7, 1, 8, 0, 5, 2, 6, 3];

export function FacePuzzleGrid({
  imageUrl,
  order,
  hintMode = false,
  className = "h-72 w-72 sm:h-96 sm:w-96",
}: FacePuzzleGridProps) {
  const effectiveOrder =
    order && (order.length === 4 || order.length === 9) ? order : DEFAULT_3X3_ORDER;
  const gridSize = effectiveOrder.length === 4 ? 2 : 3;

  // 힌트 모드에서는 짝수 인덱스 조각들을 원래 자리로 되돌려 윤곽을 알아보기 쉽게 함
  const tiles = hintMode
    ? effectiveOrder.map((srcIdx, slotIdx) => (slotIdx % 2 === 0 ? slotIdx : srcIdx))
    : effectiveOrder;

  return (
    <div
      className={`grid overflow-hidden rounded-3xl border-4 border-primary/40 bg-black shadow-2xl ${className}`}
      style={{
        gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
        gap: "2px",
      }}
    >
      {tiles.map((srcIdx, slotIdx) => {
        const col = srcIdx % gridSize;
        const row = Math.floor(srcIdx / gridSize);
        const posX = (col / (gridSize - 1)) * 100;
        const posY = (row / (gridSize - 1)) * 100;
        return (
          <div
            key={`${slotIdx}-${srcIdx}`}
            className="h-full w-full bg-no-repeat transition-all duration-500"
            style={{
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
              backgroundPosition: `${posX}% ${posY}%`,
            }}
          />
        );
      })}
    </div>
  );
}

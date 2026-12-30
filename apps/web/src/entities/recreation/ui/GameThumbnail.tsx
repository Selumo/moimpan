import React from "react";

export interface GameThumbnailProps {
  gameId: string;
  thumbnailUrl?: string;
  alt: string;
}

/**
 * 게임 카드 16:10 썸네일 영역.
 * 중복 하단 캡션을 배제하고 각 게임의 핵심 무대 모티프를 큼직하게 배치해
 * DESIGN.md의 Projector Warm-Dark(#111010) + Stage Signal Orange(#ff5e2b) + Buzzer Red(#ef4444)
 * 2색 체계로 한눈에 규칙을 전달합니다.
 */
export function GameThumbnail({ gameId, thumbnailUrl, alt }: GameThumbnailProps) {
  if (thumbnailUrl) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border/60 bg-background">
        <img
          src={thumbnailUrl}
          alt={alt}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[16/10] w-full flex-col overflow-hidden border-b border-border/60 bg-background p-4 text-foreground select-none"
    >
      {gameId === "movie-sound" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>클립 01 · 명대사</span>
            <span className="font-mono font-bold text-primary">05.0초</span>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="w-full max-w-[248px] rounded-xl border border-border bg-secondary/85 px-4 py-3.5 text-center">
              <p className="text-xs font-bold text-accent-foreground">명대사 클립 재생 중</p>
              <p className="mt-1.5 text-base font-black tracking-tight text-foreground">
                &ldquo;지금까지 이런 맛은...&rdquo;
              </p>
            </div>
          </div>
        </>
      )}

      {gameId === "chosung-quiz" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>주제 · 음식</span>
            <span className="font-mono">03 / 15</span>
          </div>
          <div className="flex flex-1 items-center justify-center gap-2">
            {["ㄱ", "ㅊ", "ㅉ", "ㄱ"].map((ch, i) => (
              <span
                key={i}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-secondary text-2xl font-black tracking-tight text-foreground"
              >
                {ch}
              </span>
            ))}
          </div>
        </>
      )}

      {gameId === "word-chain" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>1라운드 · 3초 컷</span>
            <span className="font-mono font-bold text-primary">02.1초</span>
          </div>
          <div className="flex flex-1 items-center justify-center gap-2.5">
            <span className="rounded-xl border border-primary/45 bg-accent px-4 py-2.5 text-3xl font-black text-accent-foreground">
              부귀
            </span>
            <span className="rounded-xl border border-dashed border-border bg-secondary px-4 py-2.5 text-3xl font-black text-muted-foreground">
              ??
            </span>
          </div>
        </>
      )}

      {gameId === "reverse-word" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>2라운드 · 3초 컷</span>
            <span className="font-mono font-bold text-primary">01.8초</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-3xl font-black tracking-tight text-foreground">아메리카노</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">정답: 노카리메아</p>
          </div>
        </>
      )}

      {gameId === "telepathy" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>팀전 · 동시 응답</span>
            <span className="font-mono font-bold text-primary">4명 제출</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-xs font-semibold text-muted-foreground">제시어: 찌개 하면?</p>
            <div className="mt-3 flex justify-center gap-2 text-sm font-bold">
              <span className="rounded-lg bg-secondary px-3 py-1.5 text-foreground">김치</span>
              <span className="rounded-lg bg-secondary px-3 py-1.5 text-foreground">김치</span>
              <span className="rounded-lg bg-secondary px-3 py-1.5 text-foreground">김치</span>
              <span className="rounded-lg border border-destructive/60 bg-destructive/20 px-3 py-1.5 text-red-200">
                된장
              </span>
            </div>
          </div>
        </>
      )}

      {gameId === "same-voice" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>팀전 · 동시 외치기</span>
            <span>4인 1팀</span>
          </div>
          <div className="flex flex-1 items-center justify-center gap-2">
            {["무", "한", "도", "전"].map((ch, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center gap-1 rounded-xl border border-border bg-secondary px-3 py-2"
              >
                <span className="text-xs font-bold text-muted-foreground">{idx + 1}번</span>
                <span className="text-xl font-black leading-none text-foreground">{ch}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {gameId === "hunmin" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>외래어 금지</span>
            <span className="font-mono font-bold text-destructive">적발 3회</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-2xl font-black text-foreground">우리말만 쓰기</p>
            <p className="mt-2 text-xs text-muted-foreground">금지 예시: 오케이 · 스타트 · 폰</p>
          </div>
        </>
      )}

      {gameId === "random-dance" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>무대 · 랜덤 재생</span>
            <span className="font-mono font-bold text-primary">다음 곡 00:08</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-xl font-black text-foreground">Super Shy · NewJeans</p>
            <div className="mt-3 flex justify-center gap-2 text-xs">
              <span className="rounded-md bg-secondary px-3 py-1 text-muted-foreground">
                다음 곡
              </span>
              <span className="rounded-md border border-primary/40 bg-accent px-3 py-1 font-bold text-accent-foreground">
                탈락 판정
              </span>
            </div>
          </div>
        </>
      )}

      {gameId === "speed-charades" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>제한시간</span>
            <span className="font-mono font-bold text-primary">01:14</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-3xl font-black tracking-tight text-foreground">롤러코스터</p>
            <div className="mt-3 flex justify-center gap-2 text-xs">
              <span className="rounded-md bg-secondary px-3 py-1 text-muted-foreground">
                패스 2
              </span>
              <span className="rounded-md border border-primary/40 bg-accent px-3 py-1 font-bold text-accent-foreground">
                정답 7
              </span>
            </div>
          </div>
        </>
      )}

      {gameId === "face-crop" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>얼굴 조각 · 힌트 2/9</span>
            <span className="font-mono font-bold text-primary">확대 중</span>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="relative grid w-44 grid-cols-3 gap-1.5 overflow-hidden rounded-xl border border-border/60 bg-background/70 p-1">
              <svg
                viewBox="0 0 120 84"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full text-foreground/65"
              >
                <circle cx="60" cy="27" r="16" fill="currentColor" />
                <rect x="54" y="41" width="12" height="10" rx="4" fill="currentColor" />
                <path d="M24 84c4-19 17-31 36-31s32 12 36 31" fill="currentColor" />
              </svg>
              {Array.from({ length: 9 }).map((_, idx) => {
                const revealed = idx === 1 || idx === 4;
                return (
                  <div
                    key={idx}
                    className={`relative z-10 flex h-8 items-center justify-center rounded-md text-xs font-bold ${
                      revealed
                        ? "border border-primary/80 bg-transparent shadow-[inset_0_0_0_1px_rgba(255,94,43,0.2)]"
                        : "bg-secondary/95 text-muted-foreground"
                    }`}
                  >
                    {revealed ? <span className="sr-only">열린 조각</span> : idx + 1}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {gameId === "person-quiz" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>3초 카운트</span>
            <span className="font-mono font-bold text-destructive">02.4초</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center gap-3">
            <div className="relative flex h-16 w-36 items-center justify-center rounded-xl border border-border bg-secondary/90">
              <span className="absolute left-2.5 top-2.5 h-2.5 w-2.5 border-l-2 border-t-2 border-primary/70" />
              <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 border-r-2 border-t-2 border-primary/70" />
              <span className="absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b-2 border-l-2 border-primary/70" />
              <span className="absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b-2 border-r-2 border-primary/70" />
              <span className="text-lg font-black tracking-tight text-foreground">누구일까?</span>
            </div>
            <div className="h-2 w-44 overflow-hidden rounded-full bg-secondary">
              <div className="h-full w-4/5 rounded-full bg-destructive" />
            </div>
          </div>
        </>
      )}

      {gameId === "music-intro" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>전주 1초 듣기</span>
            <span className="font-mono font-bold text-primary">재생 00:01</span>
          </div>
          <div className="flex flex-1 items-end justify-center gap-2 pb-4">
            {[18, 36, 26, 48, 34, 22, 42, 30, 18].map((h, i) => (
              <span
                key={i}
                className="w-2 rounded-full bg-foreground/85"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </>
      )}

      {gameId === "live-speed-quiz" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>4번 문제 · 실시간</span>
            <span className="font-mono">22명 응답</span>
          </div>
          <div className="flex flex-1 flex-col justify-center gap-2.5">
            <p className="text-center text-sm font-bold leading-snug text-foreground">
              대한민국에서 가장 긴 강은?
            </p>
            <div className="grid grid-cols-2 gap-1.5 text-xs font-bold">
              <div className="rounded-md bg-secondary px-2 py-1.5 text-center text-muted-foreground">
                1. 한강
              </div>
              <div className="rounded-md border border-primary/50 bg-accent px-2 py-1.5 text-center text-accent-foreground">
                2. 낙동강
              </div>
              <div className="rounded-md bg-secondary px-2 py-1.5 text-center text-muted-foreground">
                3. 금강
              </div>
              <div className="rounded-md bg-secondary px-2 py-1.5 text-center text-muted-foreground">
                4. 영산강
              </div>
            </div>
          </div>
        </>
      )}

      {gameId === "liar-game" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>주제 · 음식</span>
            <span className="font-mono">02:30</span>
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="w-44 rounded-xl border border-dashed border-border bg-secondary px-4 py-4 text-center">
              <p className="text-xs text-muted-foreground">내 스마트폰 비밀 카드</p>
              <p className="mt-1 text-2xl font-black text-foreground">떡볶이</p>
            </div>
          </div>
        </>
      )}

      {gameId === "first-buzzer" && (
        <>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>선착순 버저</span>
            <span className="font-mono font-bold text-primary">0.38초</span>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-2xl font-black text-foreground">1팀 김민수</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground">
              2위 2팀 (+0.14초) · 3위 3팀 (+0.29초)
            </p>
          </div>
        </>
      )}

      {gameId === "who-is-most" && (
        <>
          <div className="text-xs text-muted-foreground">무인도에서 제일 잘 살아남을 사람은?</div>
          <div className="flex flex-1 flex-col justify-center gap-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-11 shrink-0 font-bold text-foreground">김민수</span>
              <div className="h-3 flex-1 overflow-hidden rounded-sm bg-secondary">
                <div className="h-full w-[72%] bg-primary" />
              </div>
              <span className="w-8 text-right font-mono text-foreground">14표</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-11 shrink-0 text-muted-foreground">이서연</span>
              <div className="h-3 flex-1 overflow-hidden rounded-sm bg-secondary">
                <div className="h-full w-[38%] bg-muted-foreground/60" />
              </div>
              <span className="w-8 text-right font-mono text-muted-foreground">7표</span>
            </div>
          </div>
        </>
      )}

      {gameId === "big-timer" && (
        <div className="flex flex-1 flex-col items-center justify-center">
          <span className="font-mono text-4xl font-black tracking-wider text-foreground tabular-nums">
            01:00
          </span>
        </div>
      )}

      {gameId === "penalty-roulette" && (
        <div className="flex flex-1 flex-col items-center justify-center">
          <div className="rounded-xl border border-border bg-secondary px-5 py-3 text-base font-black text-foreground">
            팀 대표 10초 성대모사
          </div>
        </div>
      )}
    </div>
  );
}

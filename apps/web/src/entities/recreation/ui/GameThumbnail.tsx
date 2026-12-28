import React from "react";

export interface GameThumbnailProps {
  gameId: string;
  thumbnailUrl?: string;
  alt: string;
}

/**
 * 게임 카드 16:10 썸네일 영역.
 * 실제 플레이 스크린샷(thumbnailUrl)이 있으면 이미지를 그대로 노출하고,
 * 준비 전에는 각 게임의 실제 플레이 화면 구성을 축소한 프리뷰를 표시합니다.
 */
export function GameThumbnail({ gameId, thumbnailUrl, alt }: GameThumbnailProps) {
  if (thumbnailUrl) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950">
        <img
          src={thumbnailUrl}
          alt={alt}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-zinc-950 p-4 text-white select-none">
      {gameId === "movie-sound" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>영화 소리 5초 듣기</span>
            <span className="font-mono font-bold text-[#FF5E2B]">05.0s</span>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-center">
            <div className="flex items-end gap-1">
              {[18, 32, 24, 38, 20, 34, 16, 28].map((h, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#FF5E2B]"
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>
            <p className="text-[11px] font-bold text-zinc-200">명대사 · OST 5초 클립</p>
          </div>
          <div className="text-center text-[10px] text-zinc-400">소리만 듣고 영화 제목 맞히기</div>
        </>
      )}

      {gameId === "chosung-quiz" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>주제 · 음식</span>
            <span className="font-mono">03 / 15</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            {["ㄱ", "ㅊ", "ㅉ", "ㄱ"].map((ch, i) => (
              <span
                key={i}
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-2xl font-black tracking-tight"
              >
                {ch}
              </span>
            ))}
          </div>
          <div className="text-center text-[10px] text-zinc-400">스페이스바로 정답 공개</div>
        </>
      )}

      {gameId === "word-chain" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>네 글자 이어 말하기</span>
            <span className="font-mono font-bold text-amber-400">02.1s</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <span className="rounded-lg bg-white px-3 py-2 text-2xl font-black text-zinc-950">
              부귀
            </span>
            <span className="rounded-lg border border-dashed border-white/30 bg-white/5 px-3 py-2 text-2xl font-black text-zinc-400">
              ??
            </span>
          </div>
          <div className="text-center text-[10px] text-zinc-400">3초 안에 뒷글자 외치기</div>
        </>
      )}

      {gameId === "reverse-word" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>거꾸로 말해요 아하</span>
            <span className="font-mono font-bold text-amber-400">01.8s</span>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black tracking-tight">아메리카노</p>
            <p className="mt-1 text-[10px] text-zinc-400">정답: 노카리메아</p>
          </div>
          <div className="text-center text-[10px] text-zinc-500">3초 안에 거꾸로 외치기</div>
        </>
      )}

      {gameId === "telepathy" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>일심동체 텔레파시</span>
            <span className="font-mono text-orange-400">4명 제출</span>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-zinc-400">제시어: 찌개 하면?</p>
            <div className="mt-2 flex justify-center gap-1.5 text-[11px] font-bold">
              <span className="rounded bg-white/15 px-2 py-1">김치</span>
              <span className="rounded bg-white/15 px-2 py-1">김치</span>
              <span className="rounded bg-white/15 px-2 py-1">김치</span>
              <span className="rounded bg-rose-500/80 px-2 py-1">된장</span>
            </div>
          </div>
          <div className="text-center text-[10px] text-zinc-400">전원 일치 시 성공</div>
        </>
      )}

      {gameId === "same-voice" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>이구동성 · 동시 외치기</span>
            <span>4인 1팀</span>
          </div>
          <div className="flex items-center justify-center gap-1.5">
            {["무", "한", "도", "전"].map((ch, idx) => (
              <div
                key={idx}
                className="flex flex-col items-center rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5"
              >
                <span className="text-[9px] text-zinc-400">{idx + 1}번</span>
                <span className="text-lg font-black">{ch}</span>
              </div>
            ))}
          </div>
          <div className="text-center text-[10px] text-zinc-400">각자 폰에 담당 1글자 전송</div>
        </>
      )}

      {gameId === "hunmin" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>훈민정음 · 외래어 금지</span>
            <span className="font-mono text-rose-400">적발 3회</span>
          </div>
          <div className="text-center">
            <p className="text-xs text-zinc-400">금지 예시: 오케이 · 스타트 · 폰</p>
            <p className="mt-1.5 text-xl font-black">우리말만 쓰기</p>
          </div>
          <div className="text-center text-[10px] text-zinc-400">
            외래어 들리면 폰으로 즉시 신고
          </div>
        </>
      )}

      {gameId === "random-dance" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>랜덤 플레이 댄스</span>
            <span className="font-mono text-orange-400">NEXT 00:08</span>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-zinc-400">현재 재생 곡 (유튜브)</p>
            <p className="mt-1 text-lg font-black">Super Shy · NewJeans</p>
          </div>
          <div className="flex justify-center gap-2 text-[10px]">
            <span className="rounded bg-white/10 px-2.5 py-0.5 text-zinc-300">다음 곡</span>
            <span className="rounded bg-orange-500 px-2.5 py-0.5 font-bold text-white">
              탈락 판정
            </span>
          </div>
        </>
      )}

      {gameId === "speed-charades" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>제한시간</span>
            <span className="font-mono font-bold text-amber-400">01:14</span>
          </div>
          <div className="text-center">
            <p className="text-3xl font-black tracking-tight">롤러코스터</p>
            <p className="mt-1 text-[10px] text-zinc-400">정답 7 · 패스 2</p>
          </div>
          <div className="flex justify-center gap-2 text-[10px]">
            <span className="rounded bg-white/10 px-2.5 py-0.5 text-zinc-300">패스</span>
            <span className="rounded bg-emerald-500/85 px-2.5 py-0.5 font-bold text-white">
              정답
            </span>
          </div>
        </>
      )}

      {gameId === "face-crop" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>얼굴 조각 · 힌트 2/9</span>
            <span className="font-mono text-orange-400">확대 중</span>
          </div>
          <div className="mx-auto grid w-32 grid-cols-3 gap-1">
            {Array.from({ length: 9 }).map((_, idx) => {
              const revealed = idx === 1 || idx === 4;
              return (
                <div
                  key={idx}
                  className={`flex h-7 items-center justify-center rounded text-[9px] font-bold ${
                    revealed
                      ? "border border-orange-400/60 bg-orange-500/25 text-orange-200"
                      : "bg-white/10 text-zinc-500"
                  }`}
                >
                  {revealed ? "공개" : idx + 1}
                </div>
              );
            })}
          </div>
          <div className="text-center text-[10px] text-zinc-400">
            조각 하나씩 열어 누구인지 맞히기
          </div>
        </>
      )}

      {gameId === "person-quiz" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>인물 퀴즈 · 3초 컷</span>
            <span className="font-mono font-bold text-rose-400">02.4s</span>
          </div>
          <div className="mx-auto flex h-20 w-32 items-center justify-center rounded-xl border border-white/15 bg-zinc-900 text-xs font-semibold text-zinc-300">
            인물 사진 화면
          </div>
          <div className="text-center text-[10px] text-zinc-400">동기·교수님 사진 업로드 가능</div>
        </>
      )}

      {gameId === "music-intro" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>전주 1초 듣기</span>
            <span className="font-mono text-emerald-400">재생 중 00:01</span>
          </div>
          <div className="flex items-end justify-center gap-1.5 py-2">
            {[16, 30, 22, 38, 28, 18, 34, 24, 14].map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-full bg-white/85"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
          <div className="text-center text-[10px] text-zinc-400">유튜브 연동 · QR 버저 선착순</div>
        </>
      )}

      {gameId === "live-speed-quiz" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>Q4 · QR 실시간</span>
            <span className="font-mono">22명 응답</span>
          </div>
          <p className="text-center text-xs font-bold leading-snug text-zinc-100">
            대한민국에서 가장 긴 강은?
          </p>
          <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold">
            <div className="rounded bg-white/10 px-2 py-1.5 text-center">1. 한강</div>
            <div className="rounded bg-indigo-500 px-2 py-1.5 text-center">2. 낙동강</div>
            <div className="rounded bg-white/10 px-2 py-1.5 text-center">3. 금강</div>
            <div className="rounded bg-white/10 px-2 py-1.5 text-center">4. 영산강</div>
          </div>
        </>
      )}

      {gameId === "liar-game" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>주제 · 음식</span>
            <span>토론 02:30</span>
          </div>
          <div className="mx-auto w-36 rounded-xl border border-dashed border-white/25 bg-white/5 px-3 py-4 text-center">
            <p className="text-[10px] text-zinc-400">내 스마트폰 제시어</p>
            <p className="mt-1 text-lg font-black">떡볶이</p>
          </div>
          <div className="text-center text-[10px] text-zinc-400">투표로 라이어 지목</div>
        </>
      )}

      {gameId === "first-buzzer" && (
        <>
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>선착순 버저</span>
            <span className="font-mono text-rose-400">0.38s</span>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-semibold text-zinc-400">가장 먼저 눌렀습니다</p>
            <p className="mt-1 text-xl font-black">1팀 김민수</p>
          </div>
          <div className="text-center font-mono text-[10px] text-zinc-500">
            2위 2팀 (+0.14s) · 3위 3팀 (+0.29s)
          </div>
        </>
      )}

      {gameId === "who-is-most" && (
        <>
          <div className="text-[10px] text-zinc-400">무인도에서 제일 잘 살아남을 사람은?</div>
          <div className="space-y-1.5 text-[10px]">
            <div className="flex items-center gap-2">
              <span className="w-10 shrink-0 font-bold">김민수</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-sm bg-white/10">
                <div className="h-full w-[72%] bg-white" />
              </div>
              <span className="w-7 text-right font-mono">14표</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-10 shrink-0 text-zinc-400">이서연</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-sm bg-white/10">
                <div className="h-full w-[38%] bg-zinc-500" />
              </div>
              <span className="w-7 text-right font-mono text-zinc-400">7표</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-10 shrink-0 text-zinc-400">박지훈</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-sm bg-white/10">
                <div className="h-full w-[22%] bg-zinc-600" />
              </div>
              <span className="w-7 text-right font-mono text-zinc-400">4표</span>
            </div>
          </div>
          <div className="text-right text-[10px] text-zinc-500">익명 집계</div>
        </>
      )}

      {gameId === "big-timer" && (
        <div className="flex h-full flex-col items-center justify-center">
          <span className="font-mono text-4xl font-black tracking-wider tabular-nums">01:00</span>
          <span className="mt-1.5 text-[10px] text-zinc-400">전체화면 카운트다운</span>
        </div>
      )}

      {gameId === "penalty-roulette" && (
        <div className="flex h-full flex-col items-center justify-center gap-2">
          <div className="rounded-lg border border-white/20 bg-white/5 px-4 py-2 text-sm font-black">
            팀 대표 10초 성대모사
          </div>
          <span className="text-[10px] text-zinc-400">클릭해서 바로 추첨</span>
        </div>
      )}
    </div>
  );
}

"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Circle,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Trophy,
  X,
} from "lucide-react";
import { ROULETTE_PRESETS } from "@/entities/recreation/model/mock-data";
import {
  CHARADES_BANK,
  CHOSUNG_BANK,
  REVERSE_WORD_BANK,
  WORD_CHAIN_BANK,
  shuffleWithSeed,
} from "@/entities/recreation/model/question-bank";
import { playSoundEffect } from "@/features/sound/sound-engine";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";

const ROUND_SIZE = 10;

type JudgeOutcome = "correct" | "wrong";

const GAME_INTRO_RULES: Record<string, { title: string; subtitle: string; rules: string[] }> = {
  "chosung-quiz": {
    title: "초성 퀴즈",
    subtitle: "화면에 뜨는 자음 초성만 보고 정답 단어를 외치세요!",
    rules: [
      "제시된 초성과 카테고리를 보고 가장 먼저 정답을 외치는 사람이 승리",
      "어려울 때는 MC가 힌트(H)를 공개할 수 있습니다",
      "총 10문제가 랜덤으로 출제됩니다",
    ],
  },
  "word-chain": {
    title: "이어 말하기 (3초 컷)",
    subtitle: "앞 두 글자를 보고 3초 안에 뒷 두 글자를 바로 외치세요!",
    rules: [
      "문제가 뜨는 즉시 3초 카운트다운이 시작됩니다",
      "3초 안에 이어지는 단어를 말하지 못하면 자동으로 땡 처리!",
      "총 10문제가 랜덤으로 출제됩니다",
    ],
  },
  "reverse-word": {
    title: "거꾸로 말해요 아하",
    subtitle: "화면에 나오는 단어를 3초 안에 거꾸로 외치세요!",
    rules: [
      "문제가 뜨는 즉시 3초 카운트다운이 시작됩니다",
      "한 글자라도 틀리거나 시간이 초과되면 자동으로 땡 처리!",
      "총 10문제가 랜덤으로 출제됩니다",
    ],
  },
  "speed-charades": {
    title: "몸으로 말해요 · 고요 속의 외침",
    subtitle: "말없이 몸짓이나 입모양만으로 60초 안에 최대한 많이 맞히세요!",
    rules: [
      "제시어를 보고 팀원이 60초 안에 정답을 맞히면 +1점",
      "어려운 제시어는 패스(←)하고 바로 다음으로 넘길 수 있습니다",
      "60초가 끝나면 최종 성공 개수가 집계됩니다",
    ],
  },
};

export interface FreeGamePlayViewProps {
  gameId: string;
  initialSeed?: number;
  onBack?: () => void;
}

function formatMMSS(sec: number) {
  return `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}

function KeyCap({ children }: { children: React.ReactNode }) {
  return (
    <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded border border-current/30 bg-black/25 px-1.5 font-mono text-xs font-bold leading-none">
      {children}
    </span>
  );
}

export function FreeGamePlayView({ gameId, initialSeed = 1, onBack }: FreeGamePlayViewProps) {
  const hasIntro = Boolean(GAME_INTRO_RULES[gameId]);
  const [phase, setPhase] = React.useState<"intro" | "play" | "finished">(
    hasIntro ? "intro" : "play"
  );
  const [scale, setScale] = React.useState(1);

  const [seed, setSeed] = React.useState(initialSeed);
  const [index, setIndex] = React.useState(0);
  const [revealed, setRevealed] = React.useState(false);
  const [showHint, setShowHint] = React.useState(false);
  const [outcomes, setOutcomes] = React.useState<Record<number, JudgeOutcome>>({});

  // 시드 기반 랜덤 라운드
  const chosungRound = React.useMemo(() => shuffleWithSeed(CHOSUNG_BANK, seed, ROUND_SIZE), [seed]);
  const wordChainRound = React.useMemo(
    () => shuffleWithSeed(WORD_CHAIN_BANK, seed, ROUND_SIZE),
    [seed]
  );
  const reverseWordRound = React.useMemo(
    () => shuffleWithSeed(REVERSE_WORD_BANK, seed, ROUND_SIZE),
    [seed]
  );
  const charadesRound = React.useMemo(() => shuffleWithSeed(CHARADES_BANK, seed), [seed]);

  // 3초 타이머
  const [countdown, setCountdown] = React.useState<number>(3);
  const [timerRunning, setTimerRunning] = React.useState(false);
  const [timedOut, setTimedOut] = React.useState(false);

  // 몸으로 말해요
  const [charadesSec, setCharadesSec] = React.useState(60);
  const [charadesRunning, setCharadesRunning] = React.useState(false);
  const [correctCount, setCorrectCount] = React.useState(0);
  const [passCount, setPassCount] = React.useState(0);

  // 대형 타이머
  const [bigTimerSec, setBigTimerSec] = React.useState(60);
  const [bigTimerRunning, setBigTimerRunning] = React.useState(false);

  // 벌칙 룰렛
  const [rouletteItems, setRouletteItems] = React.useState<string[]>(ROULETTE_PRESETS);
  const [newRouletteItem, setNewRouletteItem] = React.useState("");
  const [roulettePicked, setRoulettePicked] = React.useState<string>(ROULETTE_PRESETS[0] ?? "");
  const [spinning, setSpinning] = React.useState(false);

  const isQuizGame =
    gameId === "chosung-quiz" || gameId === "word-chain" || gameId === "reverse-word";
  const isTimedQuiz = gameId === "word-chain" || gameId === "reverse-word";

  const currentTotal =
    gameId === "chosung-quiz"
      ? chosungRound.length
      : gameId === "word-chain"
        ? wordChainRound.length
        : gameId === "reverse-word"
          ? reverseWordRound.length
          : charadesRound.length;

  const judgedCorrect = React.useMemo(
    () => Object.values(outcomes).filter((v) => v === "correct").length,
    [outcomes]
  );
  const judgedWrong = React.useMemo(
    () => Object.values(outcomes).filter((v) => v === "wrong").length,
    [outcomes]
  );

  const handleBack = React.useCallback(() => {
    if (onBack) {
      onBack();
    } else if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  }, [onBack]);

  const startFromIntro = React.useCallback(() => {
    setPhase("play");
    setIndex(0);
    setRevealed(false);
    setShowHint(false);
    setTimedOut(false);
    if (isTimedQuiz) {
      setCountdown(3);
      setTimerRunning(true);
    }
    if (gameId === "speed-charades") {
      setCharadesSec(60);
      setCharadesRunning(true);
    }
  }, [gameId, isTimedQuiz]);

  const handleRestart = React.useCallback(() => {
    const nextSeed = (Date.now() ^ Math.floor(Math.random() * 1_000_000_000)) >>> 0 || 1;
    setSeed(nextSeed);
    setIndex(0);
    setPhase("play");
    setRevealed(false);
    setShowHint(false);
    setOutcomes({});
    setCountdown(3);
    setTimedOut(false);
    setTimerRunning(isTimedQuiz);
    setCharadesRunning(gameId === "speed-charades");
    setCharadesSec(60);
    setCorrectCount(0);
    setPassCount(0);
  }, [gameId, isTimedQuiz]);

  const revealAnswer = React.useCallback(() => {
    setRevealed(true);
    setTimerRunning(false);
  }, []);

  const judgeAndNext = React.useCallback(
    (result: JudgeOutcome) => {
      playSoundEffect(result === "correct" ? "1" : "2");
      setOutcomes((prev) => ({ ...prev, [index]: result }));

      if (index + 1 >= currentTotal) {
        setPhase("finished");
        setTimerRunning(false);
        window.setTimeout(() => playSoundEffect("6"), 250);
        return;
      }

      setIndex((i) => i + 1);
      setRevealed(false);
      setShowHint(false);
      setTimedOut(false);
      if (isTimedQuiz) {
        setCountdown(3);
        setTimerRunning(true);
      }
    },
    [currentTotal, index, isTimedQuiz]
  );

  const advanceCharades = React.useCallback(
    (isCorrect: boolean) => {
      if (isCorrect) {
        setCorrectCount((c) => c + 1);
        playSoundEffect("1");
      } else {
        setPassCount((p) => p + 1);
        playSoundEffect("2");
      }
      if (index + 1 >= charadesRound.length) {
        setPhase("finished");
        setCharadesRunning(false);
        playSoundEffect("6");
        return;
      }
      setIndex((i) => i + 1);
    },
    [index, charadesRound.length]
  );

  // 3초 타이머 tick — 0초 도달 시 자동 땡 처리
  React.useEffect(() => {
    if (phase !== "play" || !timerRunning) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          setTimedOut(true);
          setRevealed(true);
          playSoundEffect("2");
          setOutcomes((o) => ({ ...o, [index]: "wrong" }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, timerRunning, index]);

  // 타임아웃 1.5초 후 자동 다음 문제
  React.useEffect(() => {
    if (!timedOut || phase !== "play") return;
    const id = window.setTimeout(() => {
      if (index + 1 >= currentTotal) {
        setPhase("finished");
        setTimedOut(false);
        playSoundEffect("6");
        return;
      }
      setIndex((i) => i + 1);
      setRevealed(false);
      setTimedOut(false);
      setCountdown(3);
      setTimerRunning(true);
    }, 1500);
    return () => window.clearTimeout(id);
  }, [timedOut, phase, index, currentTotal]);

  // 몸으로 말해요 60초 tick
  React.useEffect(() => {
    if (phase !== "play" || !charadesRunning) return;
    const id = window.setInterval(() => {
      setCharadesSec((prev) => {
        if (prev <= 1) {
          setCharadesRunning(false);
          setPhase("finished");
          playSoundEffect("6");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, charadesRunning]);

  // 대형 타이머 tick
  React.useEffect(() => {
    if (!bigTimerRunning) return;
    const id = window.setInterval(() => {
      setBigTimerSec((prev) => {
        if (prev <= 1) {
          setBigTimerRunning(false);
          playSoundEffect("5");
          return 0;
        }
        if (prev <= 4) playSoundEffect("5");
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [bigTimerRunning]);

  const handleSpinRoulette = React.useCallback(() => {
    if (rouletteItems.length === 0 || spinning) return;
    setSpinning(true);
    playSoundEffect("3");
    let ticks = 0;
    const interval = window.setInterval(() => {
      ticks++;
      const pick = rouletteItems[Math.floor(Math.random() * rouletteItems.length)];
      if (pick) setRoulettePicked(pick);
      if (ticks >= 12) {
        window.clearInterval(interval);
        setSpinning(false);
        playSoundEffect("6");
      }
    }, 90);
  }, [rouletteItems, spinning]);

  // 글로벌 키보드 단축키
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }

      if (phase === "intro") {
        if (e.code === "Space" || e.key === "Enter") {
          e.preventDefault();
          startFromIntro();
        }
        return;
      }

      if (phase === "finished") {
        if (e.code === "Space" || e.key === "Enter") {
          e.preventDefault();
          handleRestart();
        }
        return;
      }

      if (timedOut) return;

      if (isQuizGame) {
        if (!revealed) {
          if (e.code === "Space") {
            e.preventDefault();
            revealAnswer();
          } else if (gameId === "chosung-quiz" && (e.key === "h" || e.key === "H")) {
            e.preventDefault();
            setShowHint(true);
          } else if (isTimedQuiz && (e.key === "r" || e.key === "R")) {
            e.preventDefault();
            setCountdown(3);
            setTimerRunning(true);
          }
        } else {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            judgeAndNext("wrong");
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            judgeAndNext("correct");
          }
        }
      } else if (gameId === "speed-charades") {
        if (!charadesRunning) {
          if (e.code === "Space") {
            e.preventDefault();
            if (charadesSec === 0) setCharadesSec(60);
            setCharadesRunning(true);
          }
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          advanceCharades(false);
        } else if (e.key === "ArrowRight" || e.code === "Space") {
          e.preventDefault();
          advanceCharades(true);
        }
      } else if (gameId === "big-timer") {
        if (e.code === "Space") {
          e.preventDefault();
          setBigTimerRunning((r) => !r);
        } else if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          setBigTimerRunning(false);
          setBigTimerSec(60);
        }
      } else if (gameId === "penalty-roulette") {
        if (e.code === "Space") {
          e.preventDefault();
          handleSpinRoulette();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    timedOut,
    gameId,
    isQuizGame,
    isTimedQuiz,
    revealed,
    charadesRunning,
    charadesSec,
    startFromIntro,
    revealAnswer,
    judgeAndNext,
    advanceCharades,
    handleRestart,
    handleSpinRoulette,
  ]);

  const titleMap: Record<string, string> = {
    "chosung-quiz": "초성 퀴즈",
    "word-chain": "이어 말하기 (3초 컷)",
    "reverse-word": "거꾸로 말해요 아하",
    "speed-charades": "몸으로 말해요 · 고요 속의 외침",
    "big-timer": "대형 타이머",
    "penalty-roulette": "벌칙 · 경품 룰렛",
  };

  const renderProgressHeader = (subLabel: string, rightExtra?: React.ReactNode) => {
    const remaining = Math.max(0, currentTotal - (index + 1));
    const percent = Math.round(((index + 1) / Math.max(1, currentTotal)) * 100);
    return (
      <div className="w-full space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-xl bg-primary px-4 py-1.5 text-base font-black text-primary-foreground sm:text-lg">
              {titleMap[gameId] ?? "퀴즈"}
            </span>
            <span className="font-mono text-3xl font-black text-foreground sm:text-4xl">
              {index + 1}번 문제
            </span>
            <span className="font-mono text-lg font-bold text-muted-foreground">
              / 총 {currentTotal}문제
            </span>
          </div>
          <div className="flex items-center gap-3">
            {rightExtra}
            <span
              className={`rounded-full px-4 py-1.5 text-sm font-black sm:text-base ${
                remaining === 0
                  ? "bg-primary/20 text-primary"
                  : "border border-border bg-muted text-foreground"
              }`}
            >
              {remaining === 0 ? "마지막 문제" : `남은 문제 ${remaining}개`}
            </span>
          </div>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-sm font-semibold text-muted-foreground">{subLabel}</p>
      </div>
    );
  };

  const renderQuizActionBar = (auxiliary?: React.ReactNode) => {
    if (timedOut) {
      return (
        <div className="mx-auto w-full max-w-3xl rounded-2xl border border-destructive/40 bg-destructive/15 py-5 text-center">
          <p className="text-2xl font-black text-destructive sm:text-3xl">
            시간 초과 · 자동 땡 처리!
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            잠시 후 다음 문제로 자동 넘어갑니다...
          </p>
        </div>
      );
    }

    if (!revealed) {
      return (
        <div className="flex flex-col items-center gap-3">
          <Button
            size="lg"
            className="h-16 w-full max-w-xl text-2xl font-black shadow-lg"
            onClick={revealAnswer}
          >
            정답 공개 <KeyCap>Space</KeyCap>
          </Button>
          {auxiliary && <div className="flex items-center justify-center gap-2">{auxiliary}</div>}
        </div>
      );
    }

    return (
      <div className="mx-auto grid w-full max-w-4xl gap-5 sm:grid-cols-2">
        <Button
          size="lg"
          variant="destructive"
          className="h-24 gap-4 text-3xl font-black shadow-lg"
          onClick={() => judgeAndNext("wrong")}
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white/40 bg-black/30">
            <ArrowLeft className="h-6 w-6" strokeWidth={2.75} />
          </span>
          <X className="h-9 w-9" strokeWidth={3} />
          <span>땡</span>
        </Button>
        <Button
          size="lg"
          className="h-24 gap-4 bg-emerald-600 text-3xl font-black text-white shadow-lg hover:bg-emerald-500"
          onClick={() => judgeAndNext("correct")}
        >
          <Circle className="h-9 w-9" strokeWidth={3} />
          <span>정답</span>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white/40 bg-black/25">
            <ArrowRight className="h-6 w-6" strokeWidth={2.75} />
          </span>
        </Button>
      </div>
    );
  };

  const renderQuizResult = (rows: Array<{ prompt: string; answer: string }>) => {
    const total = rows.length;
    const accuracy = total > 0 ? Math.round((judgedCorrect / total) * 100) : 0;

    return (
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center space-y-8 text-center">
        <div className="space-y-2">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Trophy className="h-9 w-9" />
          </div>
          <p className="text-sm font-bold tracking-wide text-primary">라운드 결과 리포트</p>
          <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
            {total}문제 중 {judgedCorrect}문제 정답 ({accuracy}%)
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5">
            <p className="text-sm font-bold text-emerald-400">정답</p>
            <p className="mt-1 font-mono text-5xl font-black text-emerald-400">{judgedCorrect}</p>
          </div>
          <div className="rounded-2xl border border-destructive/25 bg-destructive/10 p-5">
            <p className="text-sm font-bold text-destructive">땡 (오답)</p>
            <p className="mt-1 font-mono text-5xl font-black text-destructive">{judgedWrong}</p>
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto rounded-2xl border border-border bg-card text-left">
          {rows.map((row, i) => (
            <div
              key={i}
              className="grid grid-cols-[48px_1fr_1fr_76px] items-center border-b border-border/50 px-5 py-3 text-sm last:border-b-0"
            >
              <span className="font-mono font-bold text-muted-foreground">{i + 1}</span>
              <span className="truncate pr-2 font-bold text-foreground">{row.prompt}</span>
              <span className="truncate pr-2 font-bold text-primary">{row.answer}</span>
              <span className="text-right font-bold">
                {outcomes[i] === "correct" ? (
                  <span className="text-emerald-400">정답</span>
                ) : (
                  <span className="text-destructive">땡</span>
                )}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <Button size="lg" className="h-14 px-10 text-lg font-black" onClick={handleRestart}>
            <RotateCcw className="h-5 w-5" /> 다시 하기 (새 랜덤 문제) <KeyCap>Space</KeyCap>
          </Button>
          <Button size="lg" variant="outline" className="h-14 px-8 text-lg" onClick={handleBack}>
            다른 게임 고르기
          </Button>
        </div>
      </div>
    );
  };

  const introMeta = GAME_INTRO_RULES[gameId];

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-background text-foreground antialiased">
      {/* 슬림 상단 바 */}
      <header className="flex items-center justify-between border-b border-border/70 bg-background/90 px-6 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <Button size="sm" variant="ghost" className="gap-1.5" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" /> 홈으로
          </Button>
          <MoimpanLogo variant="mark" size="sm" />
          <span className="text-base font-black">{titleMap[gameId] ?? "게임 진행"}</span>
        </div>

        {isQuizGame && (
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-1.5 text-sm font-bold">
            <span className="text-emerald-400">정답 {judgedCorrect}</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-destructive">땡 {judgedWrong}</span>
          </div>
        )}
      </header>

      {/* 풀스크린 무대 (박스 프레임 제거 + 배율 조절 적용) */}
      <main className="flex flex-1 flex-col justify-between px-6 py-8 sm:px-14 sm:py-10">
        <div
          className="flex flex-1 flex-col justify-between transition-transform duration-150"
          style={{ transform: `scale(${scale})`, transformOrigin: "center center" }}
        >
          {/* 게임 시작 전 인트로 & 규칙 안내 화면 */}
          {phase === "intro" && introMeta && (
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center space-y-10 text-center">
              <div className="space-y-4">
                <span className="inline-block rounded-full bg-primary/15 px-5 py-1.5 text-base font-black text-primary">
                  게임 규칙 안내
                </span>
                <h1 className="break-keep text-balance text-6xl font-black leading-tight tracking-tight sm:text-8xl">
                  {introMeta.title}
                </h1>
                <p className="break-keep text-balance text-xl font-bold leading-snug text-muted-foreground sm:text-3xl">
                  {introMeta.subtitle}
                </p>
              </div>

              <div className="w-full max-w-3xl space-y-4 text-left">
                {introMeta.rules.map((rule, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card/80 px-6 py-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-lg font-black text-primary-foreground">
                      {i + 1}
                    </span>
                    <p className="break-keep text-lg font-bold leading-snug text-foreground sm:text-2xl">
                      {rule}
                    </p>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                className="h-20 w-full max-w-xl text-3xl font-black shadow-2xl"
                onClick={startFromIntro}
              >
                <Play className="mr-2 h-7 w-7" /> 게임 시작하기 <KeyCap>Space</KeyCap>
              </Button>
            </div>
          )}

          {/* 1. 초성 퀴즈 */}
          {phase !== "intro" &&
            gameId === "chosung-quiz" &&
            (phase === "finished"
              ? renderQuizResult(
                  chosungRound.map((q) => ({
                    prompt: `${q.chosung} (${q.category})`,
                    answer: q.answer,
                  }))
                )
              : (() => {
                  const item = chosungRound[index]!;
                  return (
                    <div className="flex flex-1 flex-col justify-between gap-8 text-center">
                      {renderProgressHeader(`카테고리 · ${item.category}`)}

                      <div className="flex flex-1 flex-col items-center justify-center gap-8">
                        <div className="max-w-5xl break-keep text-balance rounded-3xl border-2 border-amber-400/40 bg-amber-500/15 px-8 py-4 text-3xl font-black leading-snug text-amber-300 sm:text-5xl lg:text-6xl">
                          {item.category} · {item.clue}
                        </div>
                        <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                          {item.chosung.split("").map((ch, idx) => (
                            <span
                              key={idx}
                              className="flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-border bg-card text-6xl font-black shadow-xl sm:h-44 sm:w-44 sm:text-8xl"
                            >
                              {ch}
                            </span>
                          ))}
                        </div>

                        {showHint && !revealed && (
                          <p className="text-2xl font-black text-primary sm:text-3xl">
                            추가 힌트: {item.hint}
                          </p>
                        )}

                        {revealed && (
                          <div className="w-full max-w-4xl rounded-3xl bg-primary/15 py-6 text-5xl font-black text-primary sm:text-7xl">
                            정답: {item.answer}
                          </div>
                        )}
                      </div>

                      {renderQuizActionBar(
                        !showHint && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-sm text-muted-foreground hover:text-foreground"
                            onClick={() => setShowHint(true)}
                          >
                            힌트 보기 <KeyCap>H</KeyCap>
                          </Button>
                        )
                      )}
                    </div>
                  );
                })())}

          {/* 2. 이어 말하기 */}
          {phase !== "intro" &&
            gameId === "word-chain" &&
            (phase === "finished"
              ? renderQuizResult(
                  wordChainRound.map((q) => ({
                    prompt: `${q.front} ?? (${q.category})`,
                    answer: `${q.front}${q.back}`,
                  }))
                )
              : (() => {
                  const item = wordChainRound[index]!;
                  return (
                    <div className="flex flex-1 flex-col justify-between gap-8 text-center">
                      {renderProgressHeader(
                        `${item.category} · 3초 안에 뒷글자 외치기`,
                        <span
                          className={`font-mono text-4xl font-black sm:text-5xl ${
                            countdown === 0 ? "text-destructive" : "text-primary"
                          }`}
                        >
                          {countdown}초
                        </span>
                      )}

                      <div className="flex flex-1 flex-wrap items-center justify-center gap-6 sm:gap-10">
                        <span className="rounded-3xl bg-foreground px-12 py-10 text-7xl font-black text-background shadow-2xl sm:px-16 sm:py-12 sm:text-9xl">
                          {item.front}
                        </span>
                        <span className="rounded-3xl border-4 border-dashed border-primary/60 bg-primary/10 px-12 py-10 text-7xl font-black text-primary sm:px-16 sm:py-12 sm:text-9xl">
                          {revealed ? item.back : "??"}
                        </span>
                      </div>

                      {renderQuizActionBar(
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-sm text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            setCountdown(3);
                            setTimerRunning(true);
                          }}
                        >
                          <Play className="mr-1 h-4 w-4" /> 3초 다시 <KeyCap>R</KeyCap>
                        </Button>
                      )}
                    </div>
                  );
                })())}

          {/* 3. 거꾸로 말해요 아하 */}
          {phase !== "intro" &&
            gameId === "reverse-word" &&
            (phase === "finished"
              ? renderQuizResult(
                  reverseWordRound.map((q) => ({
                    prompt: q.word,
                    answer: q.reversed,
                  }))
                )
              : (() => {
                  const item = reverseWordRound[index]!;
                  return (
                    <div className="flex flex-1 flex-col justify-between gap-8 text-center">
                      {renderProgressHeader(
                        "3초 안에 거꾸로 외치기",
                        <span
                          className={`font-mono text-4xl font-black sm:text-5xl ${
                            countdown === 0 ? "text-destructive" : "text-primary"
                          }`}
                        >
                          {countdown}초
                        </span>
                      )}

                      <div className="flex flex-1 flex-col items-center justify-center gap-8">
                        <p className="text-7xl font-black tracking-tight sm:text-9xl">
                          {item.word}
                        </p>
                        {revealed && (
                          <div className="w-full max-w-4xl rounded-3xl bg-primary/15 py-6 text-5xl font-black text-primary sm:text-7xl">
                            정답: {item.reversed}
                          </div>
                        )}
                      </div>

                      {renderQuizActionBar(
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-sm text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            setCountdown(3);
                            setTimerRunning(true);
                          }}
                        >
                          <Play className="mr-1 h-4 w-4" /> 3초 다시 <KeyCap>R</KeyCap>
                        </Button>
                      )}
                    </div>
                  );
                })())}

          {/* 4. 몸으로 말해요 */}
          {phase !== "intro" &&
            gameId === "speed-charades" &&
            (phase === "finished" ? (
              <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center space-y-8 text-center">
                <div className="space-y-2">
                  <p className="text-sm font-bold text-primary">라운드 결과 리포트</p>
                  <h2 className="text-5xl font-black">
                    총 {correctCount}개 성공 · {passCount}개 패스
                  </h2>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-6">
                    <p className="text-sm font-bold text-emerald-400">정답</p>
                    <p className="mt-1 font-mono text-6xl font-black text-emerald-400">
                      {correctCount}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card p-6">
                    <p className="text-sm font-bold text-muted-foreground">패스</p>
                    <p className="mt-1 font-mono text-6xl font-black text-foreground">
                      {passCount}
                    </p>
                  </div>
                </div>
                <div className="flex justify-center gap-4">
                  <Button
                    size="lg"
                    className="h-14 px-10 text-lg font-black"
                    onClick={handleRestart}
                  >
                    <RotateCcw className="h-5 w-5" /> 다시 하기 <KeyCap>Space</KeyCap>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-14 px-8 text-lg"
                    onClick={handleBack}
                  >
                    다른 게임 고르기
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between gap-8 text-center">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-lg font-bold">
                    <span className="rounded-xl bg-muted px-4 py-1.5 font-mono font-black">
                      제시어 {index + 1} / {charadesRound.length}
                    </span>
                    <span className="text-emerald-400">정답 {correctCount}</span>
                    <span className="text-muted-foreground">패스 {passCount}</span>
                  </div>
                  <span className="font-mono text-5xl font-black text-primary">
                    {formatMMSS(charadesSec)}
                  </span>
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <p className="text-7xl font-black tracking-tight sm:text-9xl">
                    {charadesRound[index]}
                  </p>
                </div>

                <div className="mx-auto grid w-full max-w-4xl gap-5 sm:grid-cols-2">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-24 gap-4 text-3xl font-black"
                    onClick={() => advanceCharades(false)}
                  >
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-current/30 bg-muted">
                      <ArrowLeft className="h-6 w-6" strokeWidth={2.75} />
                    </span>
                    <X className="h-8 w-8" strokeWidth={3} />
                    <span>패스</span>
                  </Button>
                  <Button
                    size="lg"
                    className="h-24 gap-4 bg-emerald-600 text-3xl font-black text-white hover:bg-emerald-500"
                    onClick={() => advanceCharades(true)}
                  >
                    <Circle className="h-9 w-9" strokeWidth={3} />
                    <span>정답</span>
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border-2 border-white/40 bg-black/25">
                      <ArrowRight className="h-6 w-6" strokeWidth={2.75} />
                    </span>
                  </Button>
                </div>
              </div>
            ))}

          {/* 5. 대형 타이머 */}
          {gameId === "big-timer" && (
            <div className="flex flex-1 flex-col items-center justify-center space-y-10 text-center">
              <p className="font-mono text-[10rem] font-black leading-none tracking-tight text-primary tabular-nums sm:text-[14rem]">
                {formatMMSS(bigTimerSec)}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {[15, 30, 60, 180].map((sec) => (
                  <Button
                    key={sec}
                    size="lg"
                    variant="outline"
                    className="text-base font-bold"
                    onClick={() => {
                      setBigTimerRunning(false);
                      setBigTimerSec(sec);
                    }}
                  >
                    {sec}초
                  </Button>
                ))}
              </div>
              <div className="flex flex-col items-center gap-3">
                <Button
                  size="lg"
                  className="h-16 w-80 text-2xl font-black"
                  onClick={() => setBigTimerRunning((r) => !r)}
                >
                  {bigTimerRunning ? "일시정지" : "시작"} <KeyCap>Space</KeyCap>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-sm text-muted-foreground"
                  onClick={() => {
                    setBigTimerRunning(false);
                    setBigTimerSec(60);
                  }}
                >
                  리셋 <KeyCap>R</KeyCap>
                </Button>
              </div>
            </div>
          )}

          {/* 6. 벌칙 · 경품 룰렛 */}
          {gameId === "penalty-roulette" && (
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center space-y-8 text-center">
              <div className="w-full rounded-3xl border-4 border-primary/50 bg-primary/10 px-8 py-16 text-5xl font-black text-primary sm:text-7xl">
                {roulettePicked}
              </div>
              <Button
                size="lg"
                className="h-16 w-full max-w-md text-2xl font-black"
                onClick={handleSpinRoulette}
                disabled={spinning}
              >
                {spinning ? "돌리는 중..." : "룰렛 돌리기"} <KeyCap>Space</KeyCap>
              </Button>

              <div className="w-full max-w-lg space-y-3 pt-2 text-left">
                <div className="flex gap-2">
                  <Input
                    value={newRouletteItem}
                    onChange={(e) => setNewRouletteItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newRouletteItem.trim()) {
                        setRouletteItems((prev) => [...prev, newRouletteItem.trim()]);
                        setNewRouletteItem("");
                      }
                    }}
                    placeholder="벌칙 또는 경품 항목 추가"
                    className="h-10 text-sm"
                  />
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (!newRouletteItem.trim()) return;
                      setRouletteItems((prev) => [...prev, newRouletteItem.trim()]);
                      setNewRouletteItem("");
                    }}
                  >
                    추가
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {rouletteItems.map((item, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setRouletteItems((prev) => prev.filter((_, idx) => idx !== i))}
                      className="rounded-lg bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground hover:text-destructive"
                    >
                      {item} ×
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 우측 하단 플로팅 배율 조절 컨트롤 */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-1 rounded-xl border border-border bg-card/90 p-1.5 shadow-xl backdrop-blur">
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          aria-label="화면 축소"
          onClick={() => setScale((s) => Math.max(0.7, Math.round((s - 0.1) * 10) / 10))}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <button
          type="button"
          title="100%로 초기화"
          onClick={() => setScale(1)}
          className="min-w-12 rounded px-1.5 py-1 font-mono text-xs font-bold text-foreground hover:bg-muted"
        >
          {Math.round(scale * 100)}%
        </button>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          aria-label="화면 확대"
          onClick={() => setScale((s) => Math.min(1.5, Math.round((s + 0.1) * 10) / 10))}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

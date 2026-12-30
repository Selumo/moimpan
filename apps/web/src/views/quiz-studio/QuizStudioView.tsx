"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Eye,
  EyeOff,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { playSoundEffect } from "@/features/sound/sound-engine";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { Label } from "@/shared/ui/primitives/label";
import { Textarea } from "@/shared/ui/primitives/textarea";
import { FeedbackWidget } from "@/widgets/feedback/FeedbackWidget";

type QuestionType =
  | "music"
  | "person"
  | "chosung"
  | "word-chain"
  | "reverse-word"
  | "choice4"
  | "ox";

interface DraftQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  answer: string;
  hint?: string;
  timeLimitSec: number;
  choices: string[];
  youtubeUrl?: string;
  startSec?: number;
  clipDurationSec?: 1 | 3 | 5;
}

interface GameTemplateOption {
  type: QuestionType;
  label: string;
  shortLabel: string;
  description: string;
  createDefault: () => Omit<DraftQuestion, "id">;
}

const GAME_TEMPLATES: GameTemplateOption[] = [
  {
    type: "music",
    label: "노래 1초 듣기 (유튜브)",
    shortLabel: "노래 1초",
    description: "유튜브 링크로 영상은 가리고 1~5초 구간만 재생",
    createDefault: () => ({
      type: "music",
      prompt: "전주 1초만 듣고 가수와 곡명을 맞혀보세요",
      answer: "가수 - 곡명",
      timeLimitSec: 15,
      choices: [],
      youtubeUrl: "",
      startSec: 0,
      clipDurationSec: 1,
    }),
  },
  {
    type: "person",
    label: "인물 · 사진 퀴즈",
    shortLabel: "인물·사진",
    description: "우리 모임 멤버나 인물 사진을 보고 빠르게 맞히기",
    createDefault: () => ({
      type: "person",
      prompt: "사진 속 주인공의 이름 또는 별명은?",
      answer: "정답 입력",
      timeLimitSec: 10,
      choices: ["보기 1", "보기 2", "보기 3", "보기 4"],
    }),
  },
  {
    type: "chosung",
    label: "초성 퀴즈",
    shortLabel: "초성",
    description: "자음 초성만 보고 단어를 맞히는 국민 게임",
    createDefault: () => ({
      type: "chosung",
      prompt: "ㄱㅊㅉㄱ",
      answer: "김치찌개",
      hint: "한국인 소울푸드 국물 요리",
      timeLimitSec: 15,
      choices: [],
    }),
  },
  {
    type: "word-chain",
    label: "이어 말하기 (3초 컷)",
    shortLabel: "이어말하기",
    description: "앞 두 글자를 보고 3초 안에 뒷 두 글자 외치기",
    createDefault: () => ({
      type: "word-chain",
      prompt: "부귀",
      answer: "영화",
      hint: "사자성어",
      timeLimitSec: 3,
      choices: [],
    }),
  },
  {
    type: "reverse-word",
    label: "거꾸로 말해요 아하",
    shortLabel: "거꾸로",
    description: "제시된 단어를 3초 안에 거꾸로 외치기",
    createDefault: () => ({
      type: "reverse-word",
      prompt: "아메리카노",
      answer: "노카리메아",
      timeLimitSec: 3,
      choices: [],
    }),
  },
  {
    type: "choice4",
    label: "4지선다 객관식",
    shortLabel: "4지선다",
    description: "4개의 보기 중 정답을 고르는 단체 퀴즈",
    createDefault: () => ({
      type: "choice4",
      prompt: "질문 내용을 입력해 주세요",
      answer: "보기 1",
      timeLimitSec: 15,
      choices: ["보기 1", "보기 2", "보기 3", "보기 4"],
    }),
  },
  {
    type: "ox",
    label: "OX 퀴즈",
    shortLabel: "OX",
    description: "O 또는 X로 빠르게 승부하는 서바이벌 퀴즈",
    createDefault: () => ({
      type: "ox",
      prompt: "O 또는 X로 답할 질문을 입력해 주세요",
      answer: "O",
      timeLimitSec: 10,
      choices: ["O", "X"],
    }),
  },
];

const TYPE_LABEL_MAP: Record<QuestionType, string> = {
  music: "노래 1초",
  person: "인물·사진",
  chosung: "초성",
  "word-chain": "이어말하기",
  "reverse-word": "거꾸로",
  choice4: "4지선다",
  ox: "OX",
};

const INITIAL_QUESTIONS: DraftQuestion[] = [
  {
    id: "q-music-1",
    type: "music",
    prompt: "전주 1초만 듣고 곡명과 가수를 맞혀보세요",
    answer: "뉴진스 - Hype Boy",
    timeLimitSec: 15,
    choices: [],
    youtubeUrl: "https://www.youtube.com/watch?v=11cta61wi0g",
    startSec: 14,
    clipDurationSec: 1,
  },
  {
    id: "q-chosung-1",
    type: "chosung",
    prompt: "ㄱㅊㅉㄱ",
    answer: "김치찌개",
    hint: "한국인 소울푸드 국물 요리",
    timeLimitSec: 15,
    choices: [],
  },
  {
    id: "q-word-1",
    type: "word-chain",
    prompt: "부귀",
    answer: "영화",
    hint: "사자성어",
    timeLimitSec: 3,
    choices: [],
  },
  {
    id: "q-person-1",
    type: "person",
    prompt: "이 사진 속 회장님의 신입생 시절 별명은?",
    answer: "전설의 공강요정",
    timeLimitSec: 10,
    choices: ["전설의 공강요정", "야식 파괴자", "카페인 중독자", "지각 대장"],
  },
  {
    id: "q-reverse-1",
    type: "reverse-word",
    prompt: "아메리카노",
    answer: "노카리메아",
    timeLimitSec: 3,
    choices: [],
  },
  {
    id: "q-choice-1",
    type: "choice4",
    prompt: "이번 MT 숙소 예약할 때 가장 먼저 매진된 옵션은?",
    answer: "바비큐 무한리필 세트",
    timeLimitSec: 15,
    choices: ["노래방 기기", "바비큐 무한리필 세트", "빔프로젝터", "보드게임 박스"],
  },
  {
    id: "q-ox-1",
    type: "ox",
    prompt: "김대리님은 실제로 마라탕 4단계 국물을 끝까지 마신 적이 있다.",
    answer: "O",
    timeLimitSec: 10,
    choices: ["O", "X"],
  },
  {
    id: "q-chosung-2",
    type: "chosung",
    prompt: "ㅈㄱㅇㄹㅅ",
    answer: "지구오락실",
    hint: "나영석 PD 토롱이 잡기 예능",
    timeLimitSec: 15,
    choices: [],
  },
  {
    id: "q-music-2",
    type: "music",
    prompt: "이 노래의 가수와 제목은? (1초 컷)",
    answer: "데이식스 - 한 페이지가 될 수 있게",
    timeLimitSec: 15,
    choices: [],
    youtubeUrl: "https://www.youtube.com/watch?v=vnS_jn2uibs",
    startSec: 2,
    clipDurationSec: 1,
  },
  {
    id: "q-word-2",
    type: "word-chain",
    prompt: "인생",
    answer: "네컷",
    hint: "네 글자 일상어",
    timeLimitSec: 3,
    choices: [],
  },
];

function extractYoutubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return match?.[1] ?? null;
}

function KeyCap({ children }: { children: React.ReactNode }) {
  return (
    <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded border border-current/30 bg-black/25 px-1.5 font-mono text-xs font-bold leading-none">
      {children}
    </span>
  );
}

export function QuizStudioView() {
  const [deckTitle, setDeckTitle] = React.useState("우리 동아리 MT 종합 퀴즈 세트");
  const [questions, setQuestions] = React.useState<DraftQuestion[]>(INITIAL_QUESTIONS);
  const [selectedId, setSelectedId] = React.useState<string>(
    INITIAL_QUESTIONS[0]?.id ?? "q-music-1"
  );
  const [previewDevice, setPreviewDevice] = React.useState<"mc" | "mobile">("mc");
  const [previewShowAnswer, setPreviewShowAnswer] = React.useState(false);
  const [savedNotice, setSavedNotice] = React.useState(false);
  const [isTestingClip, setIsTestingClip] = React.useState(false);

  // 문제 추가 게임 선택 모달
  const [addModalOpen, setAddModalOpen] = React.useState(false);

  // 테스트로 진행하기 (풀스크린 시뮬레이션 모달)
  const [testOpen, setTestOpen] = React.useState(false);
  const [testIndex, setTestIndex] = React.useState(0);
  const [testRevealed, setTestRevealed] = React.useState(false);
  const [testShowHint, setTestShowHint] = React.useState(false);
  const [testFinished, setTestFinished] = React.useState(false);
  const [testOutcomes, setTestOutcomes] = React.useState<Record<number, "correct" | "wrong">>({});
  const [testCountdown, setTestCountdown] = React.useState(3);
  const [testTimerRunning, setTestTimerRunning] = React.useState(false);
  const [testMusicStartSec, setTestMusicStartSec] = React.useState(0);
  const [testMusicPlayDur, setTestMusicPlayDur] = React.useState<1 | 3 | 5 | null>(null);

  const current = questions.find((q) => q.id === selectedId) ?? questions[0];
  const youtubeId = extractYoutubeId(current?.youtubeUrl);

  const testCurrent = questions[testIndex];
  const testYoutubeId = extractYoutubeId(testCurrent?.youtubeUrl);

  const updateCurrent = (patch: Partial<DraftQuestion>) => {
    if (!current) return;
    setQuestions((prev) => prev.map((q) => (q.id === current.id ? { ...q, ...patch } : q)));
  };

  const addQuestionByType = (template: GameTemplateOption) => {
    const nextId = `q-${Date.now()}`;
    const next: DraftQuestion = {
      id: nextId,
      ...template.createDefault(),
    };
    setQuestions((prev) => [...prev, next]);
    setSelectedId(nextId);
    setPreviewShowAnswer(false);
    setAddModalOpen(false);
  };

  const removeQuestion = (id: string) => {
    if (questions.length <= 1) return;
    const filtered = questions.filter((q) => q.id !== id);
    setQuestions(filtered);
    if (selectedId === id && filtered[0]) {
      setSelectedId(filtered[0].id);
    }
  };

  const triggerTestClip = () => {
    setIsTestingClip(true);
    const ms = (current?.clipDurationSec ?? 1) * 1000;
    window.setTimeout(() => setIsTestingClip(false), ms);
  };

  const startTestMode = React.useCallback(() => {
    if (questions.length === 0) return;
    const first = questions[0];
    setTestIndex(0);
    setTestRevealed(false);
    setTestShowHint(false);
    setTestFinished(false);
    setTestOutcomes({});
    setTestMusicStartSec(first?.startSec ?? 0);
    setTestMusicPlayDur(null);
    const isTimed = first?.type === "word-chain" || first?.type === "reverse-word";
    setTestCountdown(3);
    setTestTimerRunning(Boolean(isTimed));
    setTestOpen(true);
  }, [questions]);

  const judgeTestAndNext = React.useCallback(
    (result: "correct" | "wrong") => {
      playSoundEffect(result === "correct" ? "1" : "2");
      setTestOutcomes((prev) => ({ ...prev, [testIndex]: result }));
      if (testIndex + 1 >= questions.length) {
        setTestFinished(true);
        setTestTimerRunning(false);
        setTestMusicPlayDur(null);
        window.setTimeout(() => playSoundEffect("6"), 250);
        return;
      }
      const nextIdx = testIndex + 1;
      const nextQ = questions[nextIdx];
      setTestIndex(nextIdx);
      setTestRevealed(false);
      setTestShowHint(false);
      setTestMusicStartSec(nextQ?.startSec ?? 0);
      setTestMusicPlayDur(null);
      const isTimed = nextQ?.type === "word-chain" || nextQ?.type === "reverse-word";
      setTestCountdown(3);
      setTestTimerRunning(Boolean(isTimed));
    },
    [questions, testIndex]
  );

  // 테스트 모드 3초 타이머
  React.useEffect(() => {
    if (!testOpen || !testTimerRunning) return;
    const id = window.setInterval(() => {
      setTestCountdown((prev) => {
        if (prev <= 1) {
          setTestTimerRunning(false);
          playSoundEffect("2");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [testOpen, testTimerRunning]);

  // ESC 키로 추가 모달 닫기 통일
  React.useEffect(() => {
    if (!addModalOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAddModalOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [addModalOpen]);

  // 테스트 모드 키보드 단축키: Space(정답 공개) → ←(땡 + 다음) / →(정답 + 다음)
  React.useEffect(() => {
    if (!testOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTestOpen(false);
        setTestTimerRunning(false);
        return;
      }
      if (testFinished) {
        if (e.code === "Space" || e.key === "Enter") {
          e.preventDefault();
          startTestMode();
        }
        return;
      }
      if (!testRevealed) {
        if (testCurrent?.type === "music") {
          if (e.key === "1" || e.key === "3" || e.key === "5") {
            e.preventDefault();
            const dur = Number(e.key) as 1 | 3 | 5;
            setTestMusicPlayDur(dur);
            window.setTimeout(() => setTestMusicPlayDur(null), dur * 1000 + 600);
            return;
          }
        }
        if (e.code === "Space") {
          e.preventDefault();
          setTestRevealed(true);
          setTestTimerRunning(false);
          setTestMusicPlayDur(null);
        } else if (e.key === "h" || e.key === "H") {
          e.preventDefault();
          setTestShowHint(true);
        } else if (
          (testCurrent?.type === "word-chain" || testCurrent?.type === "reverse-word") &&
          (e.key === "r" || e.key === "R")
        ) {
          e.preventDefault();
          setTestCountdown(3);
          setTestTimerRunning(true);
        }
      } else {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          judgeTestAndNext("wrong");
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          judgeTestAndNext("correct");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [testOpen, testFinished, testRevealed, testCurrent?.type, judgeTestAndNext, startTestMode]);

  const testCorrectCount = Object.values(testOutcomes).filter((v) => v === "correct").length;
  const testWrongCount = Object.values(testOutcomes).filter((v) => v === "wrong").length;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground antialiased">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-3">
        <div className="flex items-center gap-3">
          <a href="/" className="flex items-center gap-2">
            <MoimpanLogo size="sm" />
          </a>
          <span className="text-xs font-semibold text-muted-foreground">퀴즈 만들기</span>
          <Input
            value={deckTitle}
            onChange={(e) => setDeckTitle(e.target.value)}
            className="h-8 w-64 font-bold sm:w-80"
          />
          <span className="font-mono text-xs text-muted-foreground">{questions.length}문제</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            className="gap-1.5 font-bold"
            onClick={startTestMode}
          >
            <Play className="h-3.5 w-3.5" /> 테스트로 진행하기
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              try {
                await fetch("/api/v1/decks", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ title: deckTitle, questions }),
                });
              } catch {
                // Storybook offline fallback
              }
              setSavedNotice(true);
              window.setTimeout(() => setSavedNotice(false), 1800);
            }}
          >
            {savedNotice && <Check className="h-3.5 w-3.5 text-emerald-500" />}
            {savedNotice ? "저장됨" : "저장 · 공유"}
          </Button>
          <Button
            size="sm"
            className="font-bold"
            onClick={async () => {
              try {
                const res = await fetch("/api/v1/rooms", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ title: deckTitle, initialGameId: "music-intro" }),
                });
                const json = (await res.json()) as { ok: boolean; data?: { code: string } };
                if (json.ok && json.data?.code) {
                  window.location.href = `/host/${json.data.code}`;
                }
              } catch {
                // Storybook offline fallback
              }
            }}
          >
            이 퀴즈로 방 열기
          </Button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1440px] flex-1 gap-5 p-5 lg:grid-cols-[270px_1fr_360px]">
        {/* 좌측: 문제 목록 */}
        <section className="flex flex-col rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between pb-3">
            <div>
              <h2 className="text-sm font-black">문제 목록 ({questions.length})</h2>
              <p className="text-xs text-muted-foreground">원하는 게임을 골라 문제를 추가하세요.</p>
            </div>
          </div>

          <div className="max-h-[calc(100vh-250px)] flex-1 space-y-1.5 overflow-y-auto pr-1">
            {questions.map((q, idx) => {
              const active = q.id === current?.id;
              return (
                <div
                  key={q.id}
                  onClick={() => {
                    setSelectedId(q.id);
                    setPreviewShowAnswer(false);
                  }}
                  className={`flex cursor-pointer items-start justify-between gap-2 rounded-xl px-3 py-2.5 transition ${
                    active
                      ? "bg-accent text-accent-foreground"
                      : "bg-secondary/50 hover:bg-secondary"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="font-mono text-xs font-bold text-primary">
                      문제 {idx + 1} · {TYPE_LABEL_MAP[q.type]}
                    </span>
                    <p className="mt-1 line-clamp-2 text-xs font-semibold text-foreground">
                      {q.type === "music"
                        ? q.answer
                        : q.type === "word-chain"
                          ? `${q.prompt} ?? (${q.answer})`
                          : q.prompt}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 shrink-0"
                    aria-label={`문제 ${idx + 1} 삭제`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeQuestion(q.id);
                    }}
                  >
                    <Trash2 aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 pt-4">
            <Button
              variant="secondary"
              className="h-10 w-full gap-1.5 border border-border font-bold hover:border-primary/50"
              size="sm"
              onClick={() => setAddModalOpen(true)}
            >
              <Plus aria-hidden="true" className="h-3.5 w-3.5" /> 문제 추가
            </Button>
          </div>
        </section>

        {/* 중앙: 문제 편집 */}
        {current && (
          <section className="space-y-6 rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-black">문제 편집</h2>
                <p className="text-xs text-muted-foreground">
                  유형에 맞춰 질문과 정답을 입력하면 우측 미리보기에 즉시 반영됩니다.
                </p>
              </div>
              <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-bold text-primary">
                {TYPE_LABEL_MAP[current.type]}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs font-bold">제한 시간</Label>
                <div className="flex gap-1.5">
                  {[3, 10, 15, 20, 30].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      aria-pressed={current.timeLimitSec === sec}
                      className={`h-9 rounded-lg border px-3 font-mono text-xs font-bold transition ${
                        current.timeLimitSec === sec
                          ? "border-primary/45 bg-accent text-accent-foreground"
                          : "border-border bg-secondary text-muted-foreground hover:text-foreground"
                      }`}
                      onClick={() => updateCurrent({ timeLimitSec: sec })}
                    >
                      {sec}초
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 노래 1초 듣기: 유튜브 임베드 설정 */}
            {current.type === "music" && (
              <div className="space-y-4 rounded-xl bg-secondary/50 p-5">
                <div className="space-y-2">
                  <Label className="text-xs font-bold">유튜브 링크 (URL)</Label>
                  <Input
                    value={current.youtubeUrl ?? ""}
                    onChange={(e) => updateCurrent({ youtubeUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="font-mono text-xs"
                  />
                  <p className="text-xs text-muted-foreground">
                    {youtubeId
                      ? `YouTube 영상 ID (${youtubeId}) 연결됨 · 공식 임베드로 오디오 구간만 재생`
                      : "유튜브 영상 링크를 붙여넣어 주세요."}
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold">재생 시작 시점 (초)</Label>
                    <Input
                      type="number"
                      min={0}
                      value={current.startSec ?? 0}
                      onChange={(e) =>
                        updateCurrent({ startSec: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="font-mono"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-bold">재생 길이</Label>
                    <div className="flex gap-1.5">
                      {([1, 3, 5] as const).map((dur) => (
                        <button
                          key={dur}
                          type="button"
                          aria-pressed={current.clipDurationSec === dur}
                          className={`h-9 flex-1 rounded-lg border font-mono text-xs font-bold transition ${
                            current.clipDurationSec === dur
                              ? "border-primary/45 bg-accent text-accent-foreground"
                              : "border-border bg-secondary text-muted-foreground hover:text-foreground"
                          }`}
                          onClick={() => updateCurrent({ clipDurationSec: dur })}
                        >
                          {dur}초
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label className="text-xs font-bold">
                {current.type === "chosung"
                  ? "제시 초성 (예: ㄱㅊㅉㄱ)"
                  : current.type === "word-chain"
                    ? "앞 두 글자 (예: 부귀)"
                    : current.type === "reverse-word"
                      ? "제시 단어 (예: 아메리카노)"
                      : "안내 문구 / 질문"}
              </Label>
              <Textarea
                value={current.prompt}
                onChange={(e) => updateCurrent({ prompt: e.target.value })}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold">
                {current.type === "music"
                  ? "정답 (가수 - 곡명)"
                  : current.type === "word-chain"
                    ? "뒷 두 글자 정답 (예: 영화)"
                    : current.type === "reverse-word"
                      ? "거꾸로 정답 (예: 노카리메아)"
                      : "정답"}
              </Label>
              <Input
                value={current.answer}
                onChange={(e) => updateCurrent({ answer: e.target.value })}
                className="font-bold"
              />
            </div>

            {(current.type === "chosung" || current.type === "word-chain") && (
              <div className="space-y-2">
                <Label className="text-xs font-bold">힌트 / 카테고리 (선택)</Label>
                <Input
                  value={current.hint ?? ""}
                  onChange={(e) => updateCurrent({ hint: e.target.value })}
                  placeholder="진행 중 힌트로 보여줄 문구"
                />
              </div>
            )}

            {(current.type === "person" || current.type === "choice4" || current.type === "ox") && (
              <div className="space-y-2">
                <Label className="text-xs font-bold">보기 버튼</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {current.choices.map((choice, idx) => (
                    <Input
                      key={idx}
                      value={choice}
                      onChange={(e) => {
                        const next = [...current.choices];
                        next[idx] = e.target.value;
                        updateCurrent({ choices: next });
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 우측: 실시간 미리보기 + 테스트로 진행하기 */}
        {current && (
          <section className="flex flex-col rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-sm font-black">미리보기</h2>
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 gap-1 px-2.5 text-xs"
                  onClick={() => setPreviewShowAnswer((v) => !v)}
                >
                  {previewShowAnswer ? (
                    <EyeOff aria-hidden="true" className="h-3.5 w-3.5" />
                  ) : (
                    <Eye aria-hidden="true" className="h-3.5 w-3.5" />
                  )}
                  {previewShowAnswer ? "정답 숨김" : "정답 보기"}
                </Button>
                <div className="flex gap-0.5 rounded-lg bg-secondary p-0.5">
                  <button
                    type="button"
                    aria-pressed={previewDevice === "mc"}
                    className={`h-7 rounded-md px-2.5 text-xs font-bold transition ${
                      previewDevice === "mc"
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    onClick={() => setPreviewDevice("mc")}
                  >
                    큰 화면
                  </button>
                  <button
                    type="button"
                    aria-pressed={previewDevice === "mobile"}
                    className={`h-7 rounded-md px-2.5 text-xs font-bold transition ${
                      previewDevice === "mobile"
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                    onClick={() => setPreviewDevice("mobile")}
                  >
                    폰
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-center">
              {previewDevice === "mc" ? (
                <div className="space-y-4 rounded-xl bg-background p-5 text-center text-foreground">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{TYPE_LABEL_MAP[current.type]}</span>
                    <span className="font-mono">
                      {current.type === "music"
                        ? `${current.startSec ?? 0}s부터 ${current.clipDurationSec ?? 1}초`
                        : `${current.timeLimitSec}초`}
                    </span>
                  </div>

                  {current.type === "music" ? (
                    <div className="space-y-4 py-3">
                      <p className="text-sm font-bold text-foreground/90">{current.prompt}</p>
                      <div className="flex items-end justify-center gap-1.5 py-2">
                        {[18, 34, 24, 44, 30, 20, 38, 26, 16].map((h, i) => (
                          <span
                            key={i}
                            className={`w-1.5 rounded-full transition-all ${
                              isTestingClip ? "animate-pulse bg-primary" : "bg-foreground/60"
                            }`}
                            style={{ height: `${h}px` }}
                          />
                        ))}
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-1.5 border border-border font-bold hover:border-primary/50"
                        onClick={triggerTestClip}
                      >
                        <Play aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                        {isTestingClip
                          ? `${current.clipDurationSec ?? 1}초 재생 중...`
                          : `${current.clipDurationSec ?? 1}초 미리듣기`}
                      </Button>
                    </div>
                  ) : current.type === "chosung" ? (
                    <div className="flex flex-wrap justify-center gap-2 py-4">
                      {current.prompt.split("").map((ch, i) => (
                        <span
                          key={i}
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-2xl font-black"
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  ) : current.type === "word-chain" ? (
                    <div className="flex items-center justify-center gap-2.5 py-5">
                      <span className="rounded-xl bg-white px-5 py-3 text-3xl font-black text-zinc-950">
                        {current.prompt}
                      </span>
                      <span className="rounded-xl border-2 border-dashed border-primary/60 bg-primary/15 px-5 py-3 text-3xl font-black text-primary">
                        {previewShowAnswer ? current.answer : "??"}
                      </span>
                    </div>
                  ) : current.type === "reverse-word" ? (
                    <p className="py-6 text-3xl font-black tracking-tight">{current.prompt}</p>
                  ) : (
                    <>
                      <p className="py-3 text-base font-black leading-snug">{current.prompt}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {current.choices.map((c, i) => (
                          <div
                            key={i}
                            className={`rounded-lg border px-2.5 py-2.5 text-xs font-bold ${
                              previewShowAnswer && c === current.answer
                                ? "border-primary bg-primary/20 text-primary"
                                : "border-white/15 bg-white/10"
                            }`}
                          >
                            {i + 1}. {c}
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {previewShowAnswer && current.type !== "word-chain" && (
                    <div className="rounded-xl bg-primary/20 py-2.5 text-sm font-black text-primary">
                      정답: {current.answer}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mx-auto w-[232px] rounded-[2rem] border-4 border-foreground/85 bg-background p-4 text-center shadow-lg">
                  <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-muted" />
                  {current.type === "music" ||
                  current.type === "chosung" ||
                  current.type === "word-chain" ||
                  current.type === "reverse-word" ? (
                    <div className="space-y-4 py-4">
                      <p className="text-xs font-bold">정답을 알면 지금 누르세요</p>
                      <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-primary text-lg font-black text-primary-foreground shadow-lg">
                        버저
                      </div>
                      <p className="text-xs text-muted-foreground">가장 먼저 누른 팀에게 기회</p>
                    </div>
                  ) : (
                    <>
                      <p className="mb-3 line-clamp-3 text-xs font-bold">{current.prompt}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {current.choices.map((c, i) => (
                          <div
                            key={i}
                            className="flex h-16 items-center justify-center rounded-xl bg-secondary p-1.5 text-xs font-bold"
                          >
                            {c}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* 문제 추가: 게임 선택 모달 */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="text-lg font-black">추가할 게임 선택</h3>
                <p className="text-xs text-muted-foreground">
                  원하는 게임을 선택하면 기본 템플릿으로 바로 추가됩니다.
                </p>
              </div>
              <Button size="icon" variant="ghost" onClick={() => setAddModalOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {GAME_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.type}
                  type="button"
                  onClick={() => addQuestionByType(tpl)}
                  className="flex flex-col items-start rounded-2xl border border-border bg-background/60 p-4 text-left transition hover:border-primary hover:bg-primary/10"
                >
                  <span className="text-sm font-black text-foreground">{tpl.label}</span>
                  <span className="mt-1 text-xs text-muted-foreground">{tpl.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 테스트로 진행하기 풀스크린 시뮬레이션 모달 */}
      {testOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-background text-foreground">
          <header className="flex items-center justify-between border-b border-border bg-card px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-bold text-primary">
                테스트 진행 중
              </span>
              <span className="text-sm font-black">{deckTitle}</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1 text-xs font-bold">
                <span className="text-emerald-400">정답 {testCorrectCount}</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-destructive">땡 {testWrongCount}</span>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label="닫기"
                title="닫기 (ESC)"
                onClick={() => {
                  setTestOpen(false);
                  setTestTimerRunning(false);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </header>

          <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center p-6">
            {testFinished ? (
              <div className="w-full space-y-6 rounded-3xl border border-border bg-card p-8 text-center sm:p-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                  <Trophy className="h-8 w-8" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold text-primary">테스트 진행 결과</p>
                  <h2 className="text-2xl font-black sm:text-3xl">
                    {questions.length}문제 중 {testCorrectCount}문제 정답 (
                    {questions.length > 0
                      ? Math.round((testCorrectCount / questions.length) * 100)
                      : 0}
                    %)
                  </h2>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                    <p className="text-xs font-bold text-emerald-400">정답</p>
                    <p className="mt-1 font-mono text-3xl font-black text-emerald-400">
                      {testCorrectCount}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-destructive/25 bg-destructive/10 p-4">
                    <p className="text-xs font-bold text-destructive">땡 (오답)</p>
                    <p className="mt-1 font-mono text-3xl font-black text-destructive">
                      {testWrongCount}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-muted/50 p-4">
                    <p className="text-xs font-bold text-muted-foreground">패스 · 미판정</p>
                    <p className="mt-1 font-mono text-3xl font-black text-foreground">
                      {Math.max(0, questions.length - testCorrectCount - testWrongCount)}
                    </p>
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto rounded-2xl border border-border bg-background/60 text-left">
                  {questions.map((q, i) => {
                    const st = testOutcomes[i];
                    return (
                      <div
                        key={q.id}
                        className="grid grid-cols-[44px_80px_1fr_1fr_64px] items-center border-b border-border/50 px-4 py-2.5 text-xs last:border-b-0"
                      >
                        <span className="font-mono font-bold text-muted-foreground">{i + 1}</span>
                        <span className="text-xs font-bold text-muted-foreground">
                          {TYPE_LABEL_MAP[q.type]}
                        </span>
                        <span className="truncate pr-2 font-semibold">{q.prompt}</span>
                        <span className="truncate pr-2 font-bold text-primary">{q.answer}</span>
                        <span className="text-right font-bold">
                          {st === "correct" ? (
                            <span className="text-emerald-400">정답</span>
                          ) : st === "wrong" ? (
                            <span className="text-destructive">땡</span>
                          ) : (
                            <span className="text-muted-foreground">패스</span>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <Button size="lg" className="px-8 font-bold" onClick={startTestMode}>
                    <RotateCcw className="h-4 w-4" /> 처음부터 다시 테스트 <KeyCap>Space</KeyCap>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => {
                      setTestOpen(false);
                      setTestTimerRunning(false);
                    }}
                  >
                    편집으로 돌아가기
                  </Button>
                </div>
              </div>
            ) : (
              testCurrent && (
                <div className="w-full space-y-8 rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
                  <div className="space-y-3 text-left">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-2xl font-black text-foreground sm:text-3xl">
                          {testIndex + 1}번 문제
                        </span>
                        <span className="font-mono text-sm font-bold text-muted-foreground">
                          / 총 {questions.length}문제
                        </span>
                        <span className="rounded-full bg-primary/15 px-3 py-0.5 text-xs font-bold text-primary">
                          {TYPE_LABEL_MAP[testCurrent.type]}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        {(testCurrent.type === "word-chain" ||
                          testCurrent.type === "reverse-word") && (
                          <span
                            className={`font-mono text-2xl font-black ${
                              testCountdown === 0 ? "text-destructive" : "text-primary"
                            }`}
                          >
                            {testCountdown}초
                          </span>
                        )}
                        <span
                          className={`rounded-full px-3.5 py-1 text-xs font-black sm:text-sm ${
                            questions.length - (testIndex + 1) === 0
                              ? "bg-primary/20 text-primary"
                              : "border border-border bg-muted text-foreground"
                          }`}
                        >
                          {questions.length - (testIndex + 1) === 0
                            ? "마지막 문제"
                            : `남은 문제 ${questions.length - (testIndex + 1)}개`}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{
                          width: `${Math.round(((testIndex + 1) / Math.max(1, questions.length)) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  {testCurrent.type === "chosung" ? (
                    <div className="flex flex-wrap justify-center gap-3 py-6">
                      {testCurrent.prompt.split("").map((ch, idx) => (
                        <span
                          key={idx}
                          className="flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-muted text-5xl font-black sm:h-24 sm:w-24"
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                  ) : testCurrent.type === "word-chain" ? (
                    <div className="flex items-center justify-center gap-4 py-8">
                      <span className="rounded-2xl bg-foreground px-8 py-6 text-5xl font-black text-background">
                        {testCurrent.prompt}
                      </span>
                      <span className="rounded-2xl border-2 border-dashed border-primary/50 bg-primary/10 px-8 py-6 text-5xl font-black text-primary">
                        {testRevealed ? testCurrent.answer : "??"}
                      </span>
                    </div>
                  ) : testCurrent.type === "music" ? (
                    <div className="space-y-4 py-4">
                      <p className="text-2xl font-black">{testCurrent.prompt}</p>
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {[
                          { label: "도입부 (0초)", sec: 0 },
                          { label: "1절 (15초)", sec: 15 },
                          { label: "하이라이트 (45초)", sec: 45 },
                        ].map((part) => (
                          <Button
                            key={part.sec}
                            size="sm"
                            variant={testMusicStartSec === part.sec ? "default" : "outline"}
                            className="h-7 px-2.5 text-xs font-bold"
                            onClick={() => setTestMusicStartSec(part.sec)}
                          >
                            {part.label}
                          </Button>
                        ))}
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min={0}
                            value={testMusicStartSec}
                            onChange={(e) =>
                              setTestMusicStartSec(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="h-7 w-16 font-mono text-xs"
                          />
                          <span className="text-xs text-muted-foreground">초부터</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-center gap-2">
                        {([1, 3, 5] as const).map((dur) => (
                          <Button
                            key={dur}
                            size="sm"
                            variant={testMusicPlayDur === dur ? "default" : "secondary"}
                            className="h-10 gap-1.5 px-4 font-bold"
                            onClick={() => {
                              setTestMusicPlayDur(dur);
                              window.setTimeout(() => setTestMusicPlayDur(null), dur * 1000 + 600);
                            }}
                          >
                            <Play className="h-3.5 w-3.5" />
                            {testMusicPlayDur === dur ? `${dur}초 재생 중...` : `${dur}초 듣기`}
                            <KeyCap>{dur}</KeyCap>
                          </Button>
                        ))}
                      </div>
                      {testMusicPlayDur && testYoutubeId && (
                        <iframe
                          title="Studio Test YouTube Clip"
                          className="sr-only h-0 w-0"
                          src={`https://www.youtube.com/embed/${testYoutubeId}?autoplay=1&start=${testMusicStartSec}`}
                          allow="autoplay"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="space-y-6 py-4">
                      <p className="text-3xl font-black leading-snug sm:text-5xl">
                        {testCurrent.prompt}
                      </p>
                      {testCurrent.choices.length > 0 && (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {testCurrent.choices.map((c, idx) => (
                            <div
                              key={idx}
                              className={`rounded-2xl border px-4 py-4 text-base font-bold ${
                                testRevealed && c === testCurrent.answer
                                  ? "border-primary bg-primary/20 text-primary"
                                  : "border-border bg-muted/40"
                              }`}
                            >
                              {idx + 1}. {c}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {testShowHint && !testRevealed && testCurrent.hint && (
                    <p className="text-sm font-bold text-primary">힌트: {testCurrent.hint}</p>
                  )}

                  {testRevealed && testCurrent.type !== "word-chain" && (
                    <div className="rounded-2xl bg-primary/15 py-4 text-3xl font-black text-primary">
                      정답: {testCurrent.answer}
                    </div>
                  )}

                  {!testRevealed ? (
                    <div className="flex flex-col items-center gap-3 pt-2">
                      <Button
                        size="lg"
                        className="h-14 w-full max-w-md text-lg font-black shadow-lg"
                        onClick={() => {
                          setTestRevealed(true);
                          setTestTimerRunning(false);
                        }}
                      >
                        정답 공개 <KeyCap>Space</KeyCap>
                      </Button>
                      <div className="flex items-center justify-center gap-2">
                        {testCurrent.type === "word-chain" ||
                        testCurrent.type === "reverse-word" ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs text-muted-foreground"
                            onClick={() => {
                              setTestCountdown(3);
                              setTestTimerRunning(true);
                            }}
                          >
                            3초 다시 <KeyCap>R</KeyCap>
                          </Button>
                        ) : (
                          testCurrent.hint &&
                          !testShowHint && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs text-muted-foreground"
                              onClick={() => setTestShowHint(true)}
                            >
                              힌트 보기 <KeyCap>H</KeyCap>
                            </Button>
                          )
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-4 pt-2 sm:grid-cols-2">
                      <Button
                        size="lg"
                        variant="destructive"
                        className="h-20 gap-3 text-2xl font-black shadow-lg"
                        onClick={() => judgeTestAndNext("wrong")}
                      >
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white/40 bg-black/30">
                          <ArrowLeft className="h-5 w-5" strokeWidth={2.75} />
                        </span>
                        <X className="h-8 w-8" strokeWidth={3} />
                        <span>땡</span>
                      </Button>
                      <Button
                        size="lg"
                        className="h-20 gap-3 bg-emerald-600 text-2xl font-black text-white shadow-lg hover:bg-emerald-500"
                        onClick={() => judgeTestAndNext("correct")}
                      >
                        <Circle className="h-8 w-8" strokeWidth={3} />
                        <span>정답</span>
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white/40 bg-black/25">
                          <ArrowRight className="h-5 w-5" strokeWidth={2.75} />
                        </span>
                      </Button>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* 스튜디오 전용 Chatwoot 플로팅 문의 위젯 */}
      <FeedbackWidget />
    </div>
  );
}

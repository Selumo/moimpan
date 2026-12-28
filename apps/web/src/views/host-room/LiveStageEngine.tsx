"use client";

import React from "react";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  CheckCircle2,
  Circle,
  Lightbulb,
  Maximize2,
  Minimize2,
  Minus,
  Music2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  SkipForward,
  Star,
  Trophy,
  X,
  XCircle,
} from "lucide-react";
import { RECREATION_GAMES } from "@/entities/recreation/model/mock-data";
import {
  COVER_THEMES,
  FUN_TEAM_NAME_POOL,
  STAGE_FONTS,
  createDefaultTeamNamingSlide,
  isPresentationSlideId,
  isTeamNamingSlideId,
  type CoverSlideConfig,
  type CoverThemeId,
  type CustomGameConfig,
  type CustomPresentationSlide,
  type FaceCropFocus,
  type QrLobbySlideConfig,
  type ReviewSlideConfig,
  type TeamNamingSlideConfig,
} from "@/entities/recreation/model/presentation-deck";
import {
  BUZZER_QUIZ_BANK,
  CHARADES_BANK,
  CHOSUNG_BANK,
  DEFAULT_GAME_QUESTION_COUNTS,
  LIAR_GAME_BANK,
  MOVIE_SOUND_BANK,
  MUSIC_INTRO_BANK,
  REVERSE_WORD_BANK,
  TELEPATHY_BANK,
  WORD_CHAIN_BANK,
  shuffleWithSeed,
} from "@/entities/recreation/model/question-bank";
import { FacePuzzleGrid } from "@/entities/recreation/ui/FacePuzzleGrid";
import { playSoundEffect } from "@/features/sound/sound-engine";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { QRCode, QRCodeSvg } from "@/shared/ui/primitives/qr-code";

export interface StageBuzzerEntry {
  participantId: string;
  nickname: string;
  teamId: string | null;
  teamName: string;
}

export interface StageTeam {
  id: string;
  name: string;
  score: number;
}

interface StageQuestionItem {
  gameStepIndex: number;
  totalGames: number;
  questionIndexInGame: number;
  totalQuestionsInGame: number;
  gameId: string;
  gameTitle: string;
  ruleGuide: string;
  rules: string[];
  isMusic: boolean;
  isMovieSound?: boolean;
  points?: number;
  wrongPenalty?: number;
  prompt: string;
  clue?: string;
  answer: string;
  acceptAnswers: string[];
  hint?: string;
  youtubeId?: string;
  defaultStartSec?: number;
  imageUrl?: string;
  cropFocus?: FaceCropFocus;
  puzzleOrder?: number[];
  isPptSlide?: boolean;
  isTeamNamingSlide?: boolean;
  pptBadge?: string;
  pptBody?: string;
  pptHighlight?: string;
  pptTheme?: CoverThemeId;
}

const MOCK_BUZZERS: StageBuzzerEntry[] = [
  { participantId: "mock-1", nickname: "김민수", teamId: "t1", teamName: "1팀" },
  { participantId: "mock-2", nickname: "박지현", teamId: "t2", teamName: "2팀" },
  { participantId: "mock-3", nickname: "이준호", teamId: "t3", teamName: "3팀" },
  { participantId: "mock-4", nickname: "최서연", teamId: "t4", teamName: "4팀" },
];

const MUSIC_PART_PRESETS = [
  { label: "도입부 (0초)", sec: 0 },
  { label: "1절 (15초)", sec: 15 },
  { label: "하이라이트 (45초)", sec: 45 },
];

function normalizeAnswer(raw: string): string {
  return raw
    .toLowerCase()
    .replaceAll(/\([^)]*\)/g, "")
    .replaceAll(/[^a-z0-9가-힣]/g, "")
    .trim();
}

function isAnswerMatch(input: string, item: StageQuestionItem): boolean {
  const normInput = normalizeAnswer(input);
  if (!normInput) return false;
  return item.acceptAnswers.some((cand) => {
    const normCand = normalizeAnswer(cand);
    if (!normCand) return false;
    return normInput === normCand || (normInput.length >= 2 && normCand.includes(normInput));
  });
}

function extractYoutubeId(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return match?.[1] ?? null;
}

function buildCueSheetItems(
  cueSheet: string[],
  seed: number,
  gameCounts?: Record<string, number>,
  customGames?: Record<string, CustomGameConfig>,
  customSlides?: Record<string, CustomPresentationSlide>
): StageQuestionItem[] {
  const games =
    cueSheet.length > 0 ? cueSheet : ["chosung-quiz", "first-buzzer", "telepathy", "liar-game"];
  const items: StageQuestionItem[] = [];

  games.forEach((gid, gIdx) => {
    // 팀명 정하기 인터랙티브 슬라이드 처리
    if (isTeamNamingSlideId(gid)) {
      items.push({
        gameStepIndex: gIdx + 1,
        totalGames: games.length,
        questionIndexInGame: 1,
        totalQuestionsInGame: 1,
        gameId: gid,
        gameTitle: "팀명 정하기",
        ruleGuide: "",
        rules: [],
        isMusic: false,
        prompt: "팀명 정하기",
        answer: "",
        acceptAnswers: [],
        isTeamNamingSlide: true,
      });
      return;
    }

    // PPT 일반 프레젠테이션 슬라이드 처리
    if (isPresentationSlideId(gid)) {
      const slide = customSlides?.[gid];
      items.push({
        gameStepIndex: gIdx + 1,
        totalGames: games.length,
        questionIndexInGame: 1,
        totalQuestionsInGame: 1,
        gameId: gid,
        gameTitle: slide?.title ?? "프레젠테이션",
        ruleGuide: "",
        rules: [],
        isMusic: false,
        prompt: slide?.title ?? "프레젠테이션",
        answer: "",
        acceptAnswers: [],
        isPptSlide: true,
        pptBadge: slide?.badge ?? "PRESENTATION",
        pptBody: slide?.body ?? "",
        pptHighlight: slide?.highlight,
        pptTheme: slide?.theme ?? "orange",
      });
      return;
    }

    const meta = RECREATION_GAMES.find((g) => g.id === gid);
    const customCfg = customGames?.[gid];

    // 사용자가 프리젠테이션 에디터에서 커스텀한 문제가 있으면 그대로 사용!
    if (customCfg && customCfg.questions.length > 0) {
      customCfg.questions.forEach((q, qIdx) => {
        const ytId = extractYoutubeId(q.youtubeUrl);
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: customCfg.questions.length,
          gameId: gid,
          gameTitle: customCfg.title || meta?.title || gid,
          ruleGuide: customCfg.ruleGuide || meta?.description || "",
          rules:
            customCfg.rules && customCfg.rules.length > 0
              ? customCfg.rules
              : [
                  `총 ${customCfg.questions.length}문제가 연속 출제됩니다`,
                  customCfg.ruleGuide || "문제를 확인하고 진행하세요",
                ],
          isMusic: gid === "music-intro" || gid === "movie-sound",
          isMovieSound: gid === "movie-sound",
          points: q.points ?? 100,
          wrongPenalty: customCfg.wrongPenalty ?? 0,
          prompt: q.prompt,
          clue: q.clue,
          answer: q.answer,
          acceptAnswers: [q.answer],
          hint: q.hint,
          youtubeId: ytId ?? undefined,
          defaultStartSec: q.startSec ?? 0,
          imageUrl: q.imageUrl,
          cropFocus: q.cropFocus,
          puzzleOrder: q.puzzleOrder,
        });
      });
      return;
    }

    const title = meta?.title ?? gid;
    const count = gameCounts?.[gid] ?? DEFAULT_GAME_QUESTION_COUNTS[gid] ?? 10;
    const gameSeed = seed + (gIdx + 1) * 97;

    if (gid === "chosung-quiz") {
      const round = shuffleWithSeed(CHOSUNG_BANK, gameSeed, count);
      round.forEach((q, qIdx) => {
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "카운트다운 후 타이밍에 맞춰 버저를 누르고 초성 정답을 외치세요!",
          rules: [
            `총 ${round.length}문제가 연속 출제됩니다`,
            "3-2-1 카운트다운 후 타이밍에 맞춰 버저를 누른 팀이 답변 기회를 얻습니다",
            "오답일 경우 다시 카운트다운 후 다른 팀에게 버저 기회가 넘어갑니다",
          ],
          isMusic: false,
          prompt: q.chosung,
          clue: `${q.category} · ${q.clue}`,
          answer: q.answer,
          acceptAnswers: [q.answer],
          hint: q.hint,
        });
      });
    } else if (gid === "word-chain") {
      const round = shuffleWithSeed(WORD_CHAIN_BANK, gameSeed, count);
      round.forEach((q, qIdx) => {
        const full = `${q.front}${q.back}`;
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "앞 두 글자를 보고 버저를 누른 뒤 뒷 두 글자를 이어 말하세요!",
          rules: [
            `총 ${round.length}문제가 연속 출제됩니다`,
            "3-2-1 카운트다운 후 버저를 누르고 이어지는 뒷글자를 외칩니다",
            "틀리면 다시 카운트다운 후 버저 기회가 열립니다",
          ],
          isMusic: false,
          prompt: `${q.front} ??`,
          answer: full,
          acceptAnswers: [q.back, full],
          hint: q.category,
        });
      });
    } else if (gid === "reverse-word") {
      const round = shuffleWithSeed(REVERSE_WORD_BANK, gameSeed, count);
      round.forEach((q, qIdx) => {
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "제시된 단어를 거꾸로 외치세요!",
          rules: [
            `총 ${round.length}문제가 연속 출제됩니다`,
            "카운트다운 후 버저를 누르고 단어를 거꾸로 말합니다",
            "틀리면 다시 카운트다운 후 버저 기회가 열립니다",
          ],
          isMusic: false,
          prompt: q.word,
          answer: q.reversed,
          acceptAnswers: [q.reversed],
        });
      });
    } else if (gid === "movie-sound") {
      const round = shuffleWithSeed(MOVIE_SOUND_BANK, gameSeed, count);
      round.forEach((m, qIdx) => {
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "명대사·OST 소리 5초를 듣고 어떤 영화인지 가장 먼저 외치세요!",
          rules: [
            `총 ${round.length}편의 영화 소리 클립이 출제됩니다`,
            "5초 듣기(또는 3초·10초)를 재생한 뒤 버저를 눌러 영화 제목을 외치세요",
            "오답 시 다시 카운트다운 후 다른 팀에게 기회가 열립니다",
          ],
          isMusic: true,
          isMovieSound: true,
          points: 100,
          prompt: `${qIdx + 1}번 영화 — 5초 소리를 듣고 영화 제목을 맞혀보세요`,
          clue: m.clue,
          answer: m.title,
          acceptAnswers: [m.title],
          hint: m.hint,
          youtubeId: m.youtubeId,
          defaultStartSec: m.startSec,
        });
      });
    } else if (gid === "music-intro") {
      const round = shuffleWithSeed(MUSIC_INTRO_BANK, gameSeed, count);
      round.forEach((m, qIdx) => {
        const full = `${m.artist} - ${m.title}`;
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "원하는 파트를 1·3·5초 듣고 버저를 눌러 곡명/가수를 맞히세요!",
          rules: [
            `총 ${round.length}곡이 연속 출제됩니다`,
            "숫자키 1(1초), 3(3초), 5(5초)로 노래를 재생하고 버저를 누릅니다",
            "정답을 맞힌 팀에게 점수가 자동 지급됩니다",
          ],
          isMusic: true,
          prompt: `${qIdx + 1}번 곡 — 전주를 듣고 가수와 곡명을 맞혀보세요`,
          answer: full,
          acceptAnswers: [m.title, m.artist, full],
          hint: `가수 초성 힌트: ${m.artist.slice(0, 1)}...`,
          youtubeId: m.youtubeId,
          defaultStartSec: m.startSec,
        });
      });
    } else if (gid === "telepathy") {
      const round = shuffleWithSeed(TELEPATHY_BANK, gameSeed, count);
      round.forEach((t, qIdx) => {
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "카운트다운 후 팀원 전원이 같은 답을 외치면 성공!",
          rules: [
            `총 ${round.length}라운드가 연속 진행됩니다`,
            "제시어를 보고 카운트 후 버저를 누른 팀이 동시에 답을 외칩니다",
            "전원 일치하면 강사가 '정답' 입력(또는 정답 인정)으로 점수를 줍니다",
          ],
          isMusic: false,
          prompt: t.prompt,
          answer: t.example,
          acceptAnswers: ["정답", "성공", "통과", ...t.example.split("/").map((s) => s.trim())],
          hint: `카테고리 · ${t.category}`,
        });
      });
    } else if (gid === "liar-game") {
      const round = shuffleWithSeed(LIAR_GAME_BANK, gameSeed, count);
      round.forEach((l, qIdx) => {
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "제시어를 모르는 단 1명의 라이어를 찾아내세요!",
          rules: [
            `총 ${round.length}라운드가 진행됩니다`,
            "돌아가며 설명한 뒤 라이어가 지목되면 라이어에게 제시어를 맞힐 기회가 주어집니다",
            "제시어를 입력해 맞히면 라이어 역전승!",
          ],
          isMusic: false,
          prompt: `카테고리: ${l.category} — 라이어를 찾아보세요`,
          answer: l.keyword,
          acceptAnswers: [l.keyword],
          hint: `카테고리 · ${l.category}`,
        });
      });
    } else if (gid === "speed-charades") {
      const round = shuffleWithSeed(CHARADES_BANK, gameSeed, count);
      round.forEach((word, qIdx) => {
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "말없이 몸짓만으로 제시어를 설명하세요!",
          rules: [
            `총 ${round.length}개 제시어가 출제됩니다`,
            "버저를 누른 팀원이 정답을 외치면 강사가 입력해 채점합니다",
          ],
          isMusic: false,
          prompt: word,
          answer: word,
          acceptAnswers: [word],
        });
      });
    } else {
      const round = shuffleWithSeed(BUZZER_QUIZ_BANK, gameSeed, count);
      round.forEach((b, qIdx) => {
        items.push({
          gameStepIndex: gIdx + 1,
          totalGames: games.length,
          questionIndexInGame: qIdx + 1,
          totalQuestionsInGame: round.length,
          gameId: gid,
          gameTitle: title,
          ruleGuide: "3-2-1 카운트다운 후 타이밍에 맞춰 버저를 누르고 정답을 외치세요!",
          rules: [
            `총 ${round.length}문제가 연속 출제됩니다`,
            "카운트다운이 끝나면 타이밍에 맞춰 버저를 누르세요",
            "오답일 경우 다시 카운트다운 후 버저 기회가 열립니다",
          ],
          isMusic: false,
          prompt: b.prompt,
          answer: b.answer,
          acceptAnswers: [b.answer],
          hint: `${b.category} · ${b.hint}`,
        });
      });
    }
  });

  return items;
}

function KeyCap({ children }: { children: React.ReactNode }) {
  return (
    <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded border border-current/30 bg-black/25 px-1.5 font-mono text-xs font-bold leading-none">
      {children}
    </span>
  );
}

export interface LiveStageEngineProps {
  mode: "live" | "test";
  roomCode?: string;
  roomTitle: string;
  cueSheet: string[];
  gameCounts?: Record<string, number>;
  coverSlide?: CoverSlideConfig;
  qrLobbySlide?: QrLobbySlideConfig;
  reviewSlide?: ReviewSlideConfig;
  teamNamingSlide?: TeamNamingSlideConfig;
  customGames?: Record<string, CustomGameConfig>;
  customSlides?: Record<string, CustomPresentationSlide>;
  participantsCount?: number;
  initialPhase?: "cover" | "qr_lobby" | "team_naming" | "ppt_slide" | "intro" | "review";
  teams: StageTeam[];
  multiplier?: 1 | 2 | 3;
  /** 라이브 모드: 참가자가 실제로 누른 1등 버저 */
  liveBuzzer?: StageBuzzerEntry | null;
  onClearLiveBuzzer?: () => void;
  onAwardTeamPoints?: (teamId: string, points: number) => void;
  onRenameTeam?: (teamId: string, name: string) => void;
  onRandomizeTeamNames?: () => void;
  onFinishAll?: () => void;
  onClose?: () => void;
}

export function LiveStageEngine({
  mode,
  roomCode = "00000",
  roomTitle,
  cueSheet,
  gameCounts,
  coverSlide,
  qrLobbySlide,
  reviewSlide,
  teamNamingSlide,
  customGames,
  customSlides,
  participantsCount = 0,
  initialPhase,
  teams,
  multiplier = 1,
  liveBuzzer,
  onClearLiveBuzzer,
  onAwardTeamPoints,
  onRenameTeam,
  onRandomizeTeamNames,
  onFinishAll,
  onClose,
}: LiveStageEngineProps) {
  const [seed, setSeed] = React.useState(101);
  const [index, setIndex] = React.useState(0);
  const [phase, setPhase] = React.useState<
    | "cover"
    | "qr_lobby"
    | "team_naming"
    | "ppt_slide"
    | "intro"
    | "countdown"
    | "waiting_buzzer"
    | "answering"
    | "correct"
    | "skipped"
    | "wrong"
    | "game_summary"
    | "finished"
    | "review"
  >(initialPhase ?? (coverSlide ? "cover" : qrLobbySlide?.enabled ? "qr_lobby" : "intro"));
  const [localTeamNames, setLocalTeamNames] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(teams.map((t) => [t.id, t.name]))
  );
  const origin = React.useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://moimpan.kr"
  );
  const joinUrl = `${origin}/play/${roomCode}`;
  const [scale, setScale] = React.useState(1);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

  React.useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = React.useCallback(() => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void document.documentElement.requestFullscreen().catch(() => {});
    }
  }, []);

  const [countdownNum, setCountdownNum] = React.useState(3);
  const [showHint, setShowHint] = React.useState(false);
  const [answerInput, setAnswerInput] = React.useState("");
  const [artistInput, setArtistInput] = React.useState("");
  const [songTitleInput, setSongTitleInput] = React.useState("");
  const [lastSubmitted, setLastSubmitted] = React.useState("");
  const [activeBuzzer, setActiveBuzzer] = React.useState<StageBuzzerEntry | null>(null);
  const [challengeTeamIdx, setChallengeTeamIdx] = React.useState(0);
  const [telepathyCounted, setTelepathyCounted] = React.useState(false);

  // 테스트 모드 자체 팀 점수판
  const [localScores, setLocalScores] = React.useState<Record<string, number>>(() =>
    Object.fromEntries(teams.map((t) => [t.id, t.score]))
  );
  const [outcomes, setOutcomes] = React.useState<Record<number, "correct" | "skip">>({});

  // 노래/영화 소리 듣기 파트 & 길이 (미리 마운트된 YouTube IFrame + postMessage 제어)
  const [musicStartSec, setMusicStartSec] = React.useState(14);
  const [musicPlayDur, setMusicPlayDur] = React.useState<number | null>(null);
  const [showYtPlayer, setShowYtPlayer] = React.useState(false);
  const ytIframeRef = React.useRef<HTMLIFrameElement | null>(null);
  const ytStopTimerRef = React.useRef<number | null>(null);

  const sendYtCommand = React.useCallback((func: string, args: unknown[] = []) => {
    const win = ytIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  }, []);

  const answerInputRef = React.useRef<HTMLInputElement | null>(null);

  const items = React.useMemo(
    () => buildCueSheetItems(cueSheet, seed, gameCounts, customGames, customSlides),
    [cueSheet, seed, gameCounts, customGames, customSlides]
  );
  const current = items[index];
  const pointsPerCorrect = (current?.points ?? 100) * multiplier;
  const isTelepathy = current?.gameId === "telepathy";
  const isLiar = current?.gameId === "liar-game";
  const isNonBuzzerGame = isTelepathy || isLiar;
  const challengeTeam = teams[challengeTeamIdx % Math.max(1, teams.length)] ?? null;

  // 라이브 모드에서 참가자 폰 버저가 들어오면 파생 상태로 즉시 answering 전환 (비-버저 게임 제외)
  const effectiveBuzzer = mode === "live" ? (liveBuzzer ?? activeBuzzer) : activeBuzzer;
  const effectivePhase =
    !isNonBuzzerGame && mode === "live" && phase === "waiting_buzzer" && liveBuzzer
      ? "answering"
      : phase;

  React.useEffect(() => {
    if (!isNonBuzzerGame && mode === "live" && phase === "waiting_buzzer" && liveBuzzer) {
      playSoundEffect("4");
    }
  }, [isNonBuzzerGame, mode, phase, liveBuzzer]);

  // answering 단계 진입 시 정답 입력칸 자동 포커스
  React.useEffect(() => {
    if (effectivePhase === "answering") {
      window.setTimeout(() => answerInputRef.current?.focus(), 40);
    }
  }, [effectivePhase]);

  const startCountdown = React.useCallback(() => {
    setActiveBuzzer(null);
    setAnswerInput("");
    setArtistInput("");
    setSongTitleInput("");
    setMusicPlayDur(null);
    setTelepathyCounted(false);
    onClearLiveBuzzer?.();
    setCountdownNum(3);
    setPhase("countdown");
    playSoundEffect("5");
  }, [onClearLiveBuzzer]);

  const startRoundForItem = React.useCallback(
    (item?: StageQuestionItem) => {
      setActiveBuzzer(null);
      setAnswerInput("");
      setArtistInput("");
      setSongTitleInput("");
      setMusicPlayDur(null);
      setTelepathyCounted(false);
      onClearLiveBuzzer?.();
      if (item?.gameId === "telepathy" || item?.gameId === "liar-game" || item?.isMusic) {
        setPhase("waiting_buzzer");
      } else {
        setCountdownNum(3);
        setPhase("countdown");
        playSoundEffect("5");
      }
    },
    [onClearLiveBuzzer]
  );

  // 3 -> 2 -> 1 카운트다운 후 waiting_buzzer 전환
  React.useEffect(() => {
    if (phase !== "countdown") return;
    const id = window.setInterval(() => {
      setCountdownNum((prev) => {
        if (prev <= 1) {
          setPhase("waiting_buzzer");
          if (isTelepathy) {
            setTelepathyCounted(true);
            playSoundEffect("4");
          }
          return 0;
        }
        playSoundEffect("5");
        return prev - 1;
      });
    }, 700);
    return () => window.clearInterval(id);
  }, [phase, isTelepathy]);

  const triggerTestBuzzer = React.useCallback(() => {
    const pool =
      teams.length > 0
        ? teams.map((t, i) => ({
            participantId: `sim-${t.id}`,
            nickname: MOCK_BUZZERS[i % MOCK_BUZZERS.length]?.nickname ?? `참가자${i + 1}`,
            teamId: t.id,
            teamName: t.name,
          }))
        : MOCK_BUZZERS;
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? MOCK_BUZZERS[0]!;
    playSoundEffect("4");
    setActiveBuzzer(pick);
    setAnswerInput("");
    setArtistInput("");
    setSongTitleInput("");
    setMusicPlayDur(null);
    setPhase("answering");
  }, [teams]);

  const stopMusicPlay = React.useCallback(() => {
    if (ytStopTimerRef.current) {
      window.clearTimeout(ytStopTimerRef.current);
      ytStopTimerRef.current = null;
    }
    sendYtCommand("pauseVideo");
    setMusicPlayDur(null);
  }, [sendYtCommand]);

  const triggerMusicPlay = React.useCallback(
    (dur: number) => {
      if (ytStopTimerRef.current) {
        window.clearTimeout(ytStopTimerRef.current);
      }
      setMusicPlayDur(dur);
      sendYtCommand("unMute");
      sendYtCommand("setVolume", [100]);
      sendYtCommand("seekTo", [musicStartSec, true]);
      sendYtCommand("playVideo");
      // YouTube 버퍼링 보정 + 지정 시간 재생 후 일시정지 → 바로 3·2·1 카운트다운 시작!
      ytStopTimerRef.current = window.setTimeout(
        () => {
          sendYtCommand("pauseVideo");
          setMusicPlayDur(null);
          ytStopTimerRef.current = null;
          startCountdown();
        },
        dur * 1000 + 800
      );
    },
    [musicStartSec, sendYtCommand, startCountdown]
  );

  const moveToNextQuestion = React.useCallback(
    (curIdx: number) => {
      const curItem = items[curIdx];
      const nextIdx = curIdx + 1;
      const nextItem = items[nextIdx];

      setShowHint(false);
      setActiveBuzzer(null);
      setAnswerInput("");
      setArtistInput("");
      setSongTitleInput("");
      setMusicPlayDur(null);
      onClearLiveBuzzer?.();

      if (!nextItem) {
        setPhase("finished");
        playSoundEffect("6");
        return;
      }

      if (curItem && curItem.gameStepIndex !== nextItem.gameStepIndex) {
        setPhase("game_summary");
        playSoundEffect("6");
        return;
      }

      setIndex(nextIdx);
      setMusicStartSec(nextItem.defaultStartSec ?? 0);
      setChallengeTeamIdx((c) => c + 1);
      startRoundForItem(nextItem);
    },
    [items, onClearLiveBuzzer, startRoundForItem]
  );

  const moveToNextGame = React.useCallback(() => {
    if (!current) return;
    const nextGameIdx = items.findIndex((it) => it.gameStepIndex > current.gameStepIndex);
    setShowHint(false);
    setActiveBuzzer(null);
    setAnswerInput("");
    setMusicPlayDur(null);
    onClearLiveBuzzer?.();

    if (nextGameIdx === -1) {
      setPhase("finished");
      playSoundEffect("6");
      return;
    }

    setIndex(nextGameIdx);
    const targetItem = items[nextGameIdx];
    setMusicStartSec(targetItem?.defaultStartSec ?? 0);
    setPhase(
      targetItem?.isTeamNamingSlide ? "team_naming" : targetItem?.isPptSlide ? "ppt_slide" : "intro"
    );
  }, [current, items, onClearLiveBuzzer]);

  const grantCorrect = React.useCallback(() => {
    if (!current) return;
    playSoundEffect("1");
    setOutcomes((prev) => ({ ...prev, [index]: "correct" }));

    const winnerTeamId = effectiveBuzzer?.teamId;
    if (winnerTeamId) {
      if (mode === "live") {
        onAwardTeamPoints?.(winnerTeamId, pointsPerCorrect);
      } else {
        setLocalScores((prev) => ({
          ...prev,
          [winnerTeamId]: (prev[winnerTeamId] ?? 0) + pointsPerCorrect,
        }));
      }
    }
    setPhase("correct");
  }, [current, effectiveBuzzer?.teamId, index, mode, onAwardTeamPoints, pointsPerCorrect]);

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;

    let isCorrect = false;
    if (current.gameId === "music-intro") {
      const aIn = artistInput.trim();
      const tIn = songTitleInput.trim();
      setLastSubmitted(aIn || tIn ? `${aIn || "(가수 미입력)"} - ${tIn || "(곡명 미입력)"}` : "");
      const [expArtistRaw = "", expTitleRaw = ""] = current.answer.split(/\s*-\s*/);
      const normA = normalizeAnswer(aIn);
      const normT = normalizeAnswer(tIn);
      const normExpA = normalizeAnswer(expArtistRaw);
      const normExpT = normalizeAnswer(expTitleRaw);
      const artistOk =
        Boolean(normA) &&
        Boolean(normExpA) &&
        (normA === normExpA || (normA.length >= 2 && normExpA.includes(normA)));
      const titleOk =
        Boolean(normT) &&
        Boolean(normExpT) &&
        (normT === normExpT || (normT.length >= 2 && normExpT.includes(normT)));
      isCorrect = normExpT ? artistOk && titleOk : Boolean(normA) && isAnswerMatch(aIn, current);
    } else {
      const trimmed = answerInput.trim();
      setLastSubmitted(trimmed);
      isCorrect = Boolean(trimmed) && isAnswerMatch(trimmed, current);
    }

    if (isCorrect) {
      grantCorrect();
    } else {
      playSoundEffect("2");
      const penalty = current.wrongPenalty ?? 0;
      const buzzerTeamId = effectiveBuzzer?.teamId;
      if (penalty > 0 && buzzerTeamId) {
        if (mode === "live") {
          onAwardTeamPoints?.(buzzerTeamId, -penalty);
        } else {
          setLocalScores((prev) => ({
            ...prev,
            [buzzerTeamId]: (prev[buzzerTeamId] ?? 0) - penalty,
          }));
        }
      }
      setPhase("wrong");
    }
  };

  // 오답 후 1.3초 뒤 버저 초기화 + 다시 3-2-1 카운트다운 시작!
  React.useEffect(() => {
    if (phase !== "wrong") return;
    const id = window.setTimeout(() => {
      startCountdown();
    }, 1300);
    return () => window.clearTimeout(id);
  }, [phase, startCountdown]);

  const judgeNonBuzzer = React.useCallback(
    (success: boolean) => {
      if (!current) return;
      if (success) {
        playSoundEffect("1");
        setOutcomes((prev) => ({ ...prev, [index]: "correct" }));
        if (challengeTeam) {
          if (mode === "live") {
            onAwardTeamPoints?.(challengeTeam.id, pointsPerCorrect);
          } else {
            setLocalScores((prev) => ({
              ...prev,
              [challengeTeam.id]: (prev[challengeTeam.id] ?? 0) + pointsPerCorrect,
            }));
          }
        }
      } else {
        playSoundEffect("2");
        setOutcomes((prev) => ({ ...prev, [index]: "skip" }));
      }
      moveToNextQuestion(index);
    },
    [challengeTeam, current, index, mode, moveToNextQuestion, onAwardTeamPoints, pointsPerCorrect]
  );

  const handleSkipQuestion = React.useCallback(() => {
    if (!current) return;
    playSoundEffect("2");
    setOutcomes((prev) => ({ ...prev, [index]: "skip" }));
    setMusicPlayDur(null);
    setPhase("skipped");
  }, [current, index]);

  const handleResetAll = React.useCallback(() => {
    const nextSeed = (Date.now() ^ Math.floor(Math.random() * 1_000_000)) >>> 0 || 1;
    const built = buildCueSheetItems(cueSheet, nextSeed, gameCounts, customGames, customSlides);
    setSeed(nextSeed);
    setIndex(0);
    setPhase(
      coverSlide
        ? "cover"
        : qrLobbySlide?.enabled
          ? "qr_lobby"
          : built[0]?.isPptSlide
            ? "ppt_slide"
            : "intro"
    );
    setShowHint(false);
    setActiveBuzzer(null);
    setAnswerInput("");
    setOutcomes({});
    setLocalScores(Object.fromEntries(teams.map((t) => [t.id, 0])));
    setMusicStartSec(built[0]?.defaultStartSec ?? 0);
    setMusicPlayDur(null);
    onClearLiveBuzzer?.();
  }, [
    coverSlide,
    cueSheet,
    customGames,
    customSlides,
    gameCounts,
    onClearLiveBuzzer,
    qrLobbySlide?.enabled,
    teams,
  ]);

  // 글로벌 단축키
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA");

      if (e.key === "Escape") {
        if (onClose) {
          setMusicPlayDur(null);
          onClose();
        }
        return;
      }

      if (isTyping) return;

      if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (phase === "cover" && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        if (qrLobbySlide?.enabled) {
          setPhase("qr_lobby");
        } else {
          setPhase(
            items[0]?.isTeamNamingSlide
              ? "team_naming"
              : items[0]?.isPptSlide
                ? "ppt_slide"
                : "intro"
          );
        }
        return;
      }

      if (phase === "qr_lobby" && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        setPhase(
          items[0]?.isTeamNamingSlide ? "team_naming" : items[0]?.isPptSlide ? "ppt_slide" : "intro"
        );
        return;
      }

      if (
        (phase === "ppt_slide" || phase === "team_naming") &&
        (e.code === "Space" || e.key === "Enter" || e.key === "ArrowRight")
      ) {
        e.preventDefault();
        moveToNextGame();
        return;
      }

      if (phase === "intro" && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        if (current) setMusicStartSec(current.defaultStartSec ?? 0);
        startRoundForItem(current);
        return;
      }

      if (phase === "game_summary" && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        moveToNextGame();
        return;
      }

      if (phase === "finished" && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        if (reviewSlide?.enabled) {
          setPhase("review");
        } else if (mode === "live" && onFinishAll) {
          onFinishAll();
        } else {
          handleResetAll();
        }
        return;
      }

      if (phase === "review" && (e.code === "Space" || e.key === "Enter")) {
        e.preventDefault();
        if (mode === "live" && onFinishAll) {
          onFinishAll();
        } else {
          handleResetAll();
        }
        return;
      }

      if (
        (phase === "correct" || phase === "skipped") &&
        (e.code === "Space" || e.key === "Enter" || e.key === "ArrowRight")
      ) {
        e.preventDefault();
        moveToNextQuestion(index);
        return;
      }

      if (effectivePhase === "waiting_buzzer") {
        if (isTelepathy) {
          if (!telepathyCounted && e.code === "Space") {
            e.preventDefault();
            startCountdown();
          } else if (telepathyCounted && e.key === "ArrowLeft") {
            e.preventDefault();
            judgeNonBuzzer(false);
          } else if (telepathyCounted && e.key === "ArrowRight") {
            e.preventDefault();
            judgeNonBuzzer(true);
          }
          return;
        }
        if (isLiar) {
          if (e.code === "Space") {
            e.preventDefault();
            setShowHint(true);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            judgeNonBuzzer(false);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            judgeNonBuzzer(true);
          }
          return;
        }
        if (current?.isMusic && (e.key === "1" || e.key === "3" || e.key === "5")) {
          e.preventDefault();
          triggerMusicPlay(Number(e.key) as 1 | 3 | 5);
          return;
        }
        if (e.key === "b" || e.key === "B") {
          e.preventDefault();
          triggerTestBuzzer();
        } else if (e.key === "h" || e.key === "H") {
          e.preventDefault();
          setShowHint(true);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          handleSkipQuestion();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    phase,
    effectivePhase,
    index,
    current,
    mode,
    isTelepathy,
    isLiar,
    telepathyCounted,
    onClose,
    onFinishAll,
    startCountdown,
    startRoundForItem,
    judgeNonBuzzer,
    moveToNextQuestion,
    moveToNextGame,
    handleResetAll,
    triggerMusicPlay,
    triggerTestBuzzer,
    handleSkipQuestion,
    items,
    qrLobbySlide?.enabled,
    reviewSlide?.enabled,
    toggleFullscreen,
  ]);

  const displayTeams = React.useMemo(
    () =>
      teams
        .map((t) => ({
          ...t,
          name: mode === "live" ? t.name : (localTeamNames[t.id] ?? t.name),
          score: mode === "live" ? t.score : (localScores[t.id] ?? t.score),
        }))
        .sort((a, b) => b.score - a.score),
    [teams, mode, localScores, localTeamNames]
  );

  const remainingInGame = current
    ? Math.max(0, current.totalQuestionsInGame - current.questionIndexInGame)
    : 0;
  const progressInGame = current
    ? Math.round((current.questionIndexInGame / Math.max(1, current.totalQuestionsInGame)) * 100)
    : 0;
  const nextGamePreview = current
    ? items.find((it) => it.gameStepIndex > current.gameStepIndex)
    : null;

  const maxTeamScore = Math.max(100, ...displayTeams.map((t) => t.score));

  const renderScoreGraph = () => (
    <div className="w-full space-y-4">
      {displayTeams.map((t, idx) => {
        const pct = t.score === 0 ? 6 : Math.max(10, Math.round((t.score / maxTeamScore) * 100));
        const isFirst = idx === 0 && t.score > 0;
        return (
          <div
            key={t.id}
            className={`grid items-center gap-4 rounded-3xl border-2 px-6 py-5 sm:grid-cols-[210px_1fr_160px] sm:px-8 sm:py-6 ${
              isFirst
                ? "border-primary bg-primary/10 shadow-xl shadow-primary/10"
                : "border-border bg-card"
            }`}
          >
            <div className="flex items-baseline gap-3 text-left">
              <span
                className={`font-mono text-2xl font-black sm:text-3xl ${
                  isFirst ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {idx + 1}위
              </span>
              <span className="truncate text-3xl font-black text-foreground sm:text-4xl">
                {t.name}
              </span>
            </div>

            <div className="h-10 w-full overflow-hidden rounded-2xl bg-muted/70 sm:h-12">
              <div
                className={`h-full rounded-2xl transition-all duration-700 ${
                  isFirst
                    ? "bg-gradient-to-r from-[#FF5E2B] to-amber-400"
                    : idx === 1
                      ? "bg-zinc-400"
                      : "bg-zinc-600"
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>

            <div className="text-right font-mono text-4xl font-black text-primary sm:text-5xl">
              {t.score}점
            </div>
          </div>
        );
      })}
    </div>
  );

  const activeStageTheme = COVER_THEMES.find((t) => t.id === coverSlide?.theme) ?? COVER_THEMES[0]!;
  const activeAccentHex = coverSlide?.customAccent || activeStageTheme.accentHex;
  const activeStageFont =
    STAGE_FONTS.find((f) => f.id === (coverSlide?.font ?? "gmarket")) ?? STAGE_FONTS[0]!;
  const isLightStage = Boolean(activeStageTheme.isLight);

  const stageThemeVars: React.CSSProperties = isLightStage
    ? ({
        colorScheme: "light",
        fontFamily: activeStageFont.fontFamily,
        "--background": "#ffffff",
        "--foreground": "#09090b",
        "--card": "#ffffff",
        "--card-foreground": "#09090b",
        "--muted": "#f1f5f9",
        "--muted-foreground": "#52525b",
        "--border": "#e4e4e7",
        "--input": "#e4e4e7",
        "--primary": activeAccentHex,
        "--primary-foreground": "#ffffff",
        "--ring": activeAccentHex,
      } as React.CSSProperties)
    : ({
        colorScheme: "dark",
        fontFamily: activeStageFont.fontFamily,
        "--background": "#111010",
        "--foreground": "#fafafa",
        "--card": "#1a1919",
        "--card-foreground": "#fafafa",
        "--muted": "#27272a",
        "--muted-foreground": "#a1a1aa",
        "--border": "#2e2d2d",
        "--input": "#2e2d2d",
        "--primary": activeAccentHex,
        "--primary-foreground": "#ffffff",
        "--ring": activeAccentHex,
      } as React.CSSProperties);

  return (
    <div
      className={`flex h-full min-h-screen flex-col overflow-hidden text-foreground antialiased ${activeStageTheme.stageBgClass}`}
      style={stageThemeVars}
    >
      {/* 상단 슬림 바: 실시간 팀 점수 + 다음 게임 건너뛰기 + 전체화면 + 닫기(X) */}
      <header
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3 backdrop-blur-md ${
          isLightStage
            ? "border-zinc-200 bg-white/90 text-zinc-900"
            : "border-white/10 bg-black/40 text-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-primary/15 px-2.5 py-1 text-xs font-black text-primary">
            {mode === "live" ? "LIVE 진행 중" : "전체 테스트 리허설"}
          </span>
          <span className="text-sm font-black">{roomTitle}</span>
        </div>

        {/* 실시간 팀 점수 칩 */}
        <div className="flex flex-wrap items-center gap-2">
          {displayTeams.slice(0, 4).map((t, i) => (
            <span
              key={t.id}
              className="rounded-lg border border-border bg-card px-3 py-1 text-xs font-bold"
            >
              <span className="mr-1.5 text-muted-foreground">{i + 1}위</span>
              <span>{t.name}</span>
              <span className="ml-1.5 font-mono font-black text-primary">{t.score}점</span>
            </span>
          ))}

          {phase !== "finished" && nextGamePreview && (
            <Button
              size="sm"
              variant="outline"
              className="h-8 gap-1.5 text-xs font-bold"
              onClick={moveToNextGame}
            >
              <SkipForward className="h-3.5 w-3.5" /> 다음 ({nextGamePreview.gameTitle})
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 text-xs font-bold"
            onClick={toggleFullscreen}
            title="전체화면 전환 (F)"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" /> 전체화면 종료
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" /> 전체화면
              </>
            )}
          </Button>

          {onClose && (
            <Button
              size="icon"
              variant="ghost"
              aria-label="닫기"
              title="닫기 (ESC)"
              onClick={() => {
                setMusicPlayDur(null);
                onClose();
              }}
            >
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>
      </header>

      {/* 풀스크린 무대 (세로 스크롤 안전 보장 + 배율 조절) */}
      <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-5 sm:px-14 sm:py-7">
        <div
          className="flex flex-1 flex-col justify-between transition-transform duration-150"
          style={{ transform: `scale(${scale})`, transformOrigin: "center center" }}
        >
          {/* 0. 표지(오프닝 썸네일 + QR 내장) 슬라이드 */}
          {phase === "cover" &&
            coverSlide &&
            (() => {
              const themeMeta =
                COVER_THEMES.find((t) => t.id === coverSlide.theme) ?? COVER_THEMES[0]!;
              const showQrOnCover = coverSlide.showQr !== false;
              return (
                <div
                  className={`relative mx-auto flex w-full flex-1 items-center justify-between gap-10 overflow-hidden rounded-3xl p-10 sm:p-14 ${themeMeta.bgClass}`}
                >
                  {coverSlide.theme === "photo" && (
                    <>
                      <img
                        src="/images/hero-recreation.jpg"
                        alt="오프닝 배경"
                        className="absolute inset-0 h-full w-full object-cover opacity-30"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/50" />
                    </>
                  )}
                  <div
                    className={`relative z-10 flex flex-1 flex-col space-y-6 ${
                      showQrOnCover
                        ? "items-start text-left"
                        : "mx-auto max-w-5xl items-center text-center"
                    }`}
                  >
                    <span
                      className="rounded-full bg-white/10 px-6 py-2 font-mono text-base font-black tracking-widest sm:text-xl"
                      style={{ color: activeAccentHex }}
                    >
                      {coverSlide.badge}
                    </span>
                    <h1
                      className={`break-keep text-balance text-5xl font-black leading-[1.15] tracking-tight sm:text-7xl lg:text-8xl ${
                        isLightStage ? "text-zinc-950" : "text-white"
                      }`}
                    >
                      {coverSlide.title}
                    </h1>
                    <p
                      className={`break-keep text-balance text-xl font-bold leading-snug sm:text-3xl ${
                        isLightStage ? "text-zinc-600" : "text-zinc-300"
                      }`}
                    >
                      {coverSlide.subtitle}
                    </p>
                    <Button
                      size="lg"
                      className="mt-4 h-18 w-full max-w-md text-2xl font-black shadow-2xl"
                      onClick={() =>
                        setPhase(
                          qrLobbySlide?.enabled
                            ? "qr_lobby"
                            : items[0]?.isTeamNamingSlide
                              ? "team_naming"
                              : items[0]?.isPptSlide
                                ? "ppt_slide"
                                : "intro"
                        )
                      }
                    >
                      <Play className="h-7 w-7" />
                      {qrLobbySlide?.enabled ? "QR 참가 현황 보기" : "행사 시작하기"}{" "}
                      <KeyCap>Space</KeyCap>
                    </Button>
                  </div>

                  {showQrOnCover && (
                    <div
                      className={`relative z-10 hidden shrink-0 flex-col items-center rounded-3xl border p-7 text-center backdrop-blur-md lg:flex ${
                        isLightStage
                          ? "border-zinc-200 bg-white/90 text-zinc-900 shadow-xl"
                          : "border-white/15 bg-white/10 text-white"
                      }`}
                    >
                      <div className="rounded-2xl bg-white p-4 shadow-lg">
                        <QRCode value={joinUrl} size={220}>
                          <QRCodeSvg />
                        </QRCode>
                      </div>
                      <p
                        className={`mt-4 text-sm font-bold ${
                          isLightStage ? "text-zinc-500" : "text-zinc-300"
                        }`}
                      >
                        스마트폰 QR 스캔 입장
                      </p>
                      <p className="mt-1 font-mono text-4xl font-black tracking-widest">
                        #{roomCode}
                      </p>
                    </div>
                  )}
                </div>
              );
            })()}

          {/* 0-B. SLIDE 2: QR 입장 & 실시간 참가 현황 */}
          {phase === "qr_lobby" && qrLobbySlide && (
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-8 py-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="font-mono text-sm font-black tracking-widest text-primary uppercase">
                    {qrLobbySlide.badge}
                  </span>
                  <h2 className="mt-1 break-keep text-balance text-4xl font-black leading-tight tracking-tight sm:text-6xl">
                    {qrLobbySlide.title}
                  </h2>
                  <p className="mt-2 break-keep text-balance text-lg font-medium leading-snug text-muted-foreground sm:text-2xl">
                    {qrLobbySlide.subtitle}
                  </p>
                </div>
                <div className="rounded-2xl border border-primary/30 bg-primary/10 px-6 py-3 text-right">
                  <p className="text-xs font-bold text-muted-foreground">실시간 접속</p>
                  <p className="font-mono text-4xl font-black text-primary">
                    {participantsCount}명
                  </p>
                </div>
              </div>

              <div className="grid flex-1 items-center gap-8 lg:grid-cols-[320px_1fr]">
                <div className="flex flex-col items-center rounded-3xl border border-border bg-card p-6 text-center">
                  <div className="rounded-2xl bg-white p-4">
                    <QRCode value={joinUrl} size={230}>
                      <QRCodeSvg />
                    </QRCode>
                  </div>
                  <p className="mt-4 font-mono text-4xl font-black tracking-widest">#{roomCode}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {displayTeams.map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-border bg-card p-6 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-2xl font-black">{t.name}</span>
                        <span className="font-mono text-lg font-black text-primary">
                          {t.score}점
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        참가자 입장 대기 중 · 준비 완료
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-center">
                <Button
                  size="lg"
                  className="h-18 w-full max-w-xl text-2xl font-black"
                  onClick={() =>
                    setPhase(
                      items[0]?.isTeamNamingSlide
                        ? "team_naming"
                        : items[0]?.isPptSlide
                          ? "ppt_slide"
                          : "intro"
                    )
                  }
                >
                  <Play className="h-6 w-6" /> 입장 완료 · 본격 시작하기 <KeyCap>Space</KeyCap>
                </Button>
              </div>
            </div>
          )}

          {/* 0-B2. 팀명 정하기 인터랙티브 슬라이드 */}
          {phase === "team_naming" &&
            (() => {
              const cfg = teamNamingSlide ?? createDefaultTeamNamingSlide();
              const handleRandomize = () => {
                playSoundEffect("5");
                if (mode === "live" && onRandomizeTeamNames) {
                  onRandomizeTeamNames();
                  return;
                }
                const shuffled = [...FUN_TEAM_NAME_POOL].sort(() => Math.random() - 0.5);
                const nextMap: Record<string, string> = {};
                teams.forEach((t, i) => {
                  nextMap[t.id] = shuffled[i % shuffled.length] ?? `${i + 1}팀`;
                });
                setLocalTeamNames(nextMap);
              };
              return (
                <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between gap-8 py-4">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <span className="font-mono text-sm font-black tracking-widest text-primary uppercase">
                        {cfg.badge}
                      </span>
                      <h2 className="mt-1 break-keep text-balance text-4xl font-black leading-tight tracking-tight sm:text-6xl">
                        {cfg.title}
                      </h2>
                      <p className="mt-2 break-keep text-balance text-lg font-medium text-muted-foreground sm:text-2xl">
                        {cfg.subtitle}
                      </p>
                    </div>
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-14 gap-2 px-6 text-lg font-black"
                      onClick={handleRandomize}
                    >
                      <Shuffle className="h-5 w-5" /> 랜덤 팀명 뽑기
                    </Button>
                  </div>

                  <div className="grid flex-1 items-center gap-5 sm:grid-cols-2">
                    {teams.map((t, i) => {
                      const currentName =
                        mode === "live" ? t.name : (localTeamNames[t.id] ?? t.name);
                      return (
                        <div
                          key={t.id}
                          className="flex items-center gap-5 rounded-3xl border-2 border-border bg-card px-7 py-6 shadow-lg focus-within:border-primary"
                        >
                          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary font-mono text-3xl font-black text-primary-foreground">
                            {i + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                              <Pencil className="h-3.5 w-3.5 text-primary" />
                              {i + 1}번 팀 이름 입력
                            </p>
                            <input
                              value={currentName}
                              placeholder="팀 이름을 입력하세요"
                              onChange={(e) => {
                                const val = e.target.value;
                                setLocalTeamNames((prev) => ({ ...prev, [t.id]: val }));
                              }}
                              onBlur={(e) => {
                                const val = e.target.value.trim();
                                if (val && mode === "live" && onRenameTeam) {
                                  onRenameTeam(t.id, val);
                                }
                              }}
                              className="w-full rounded-xl border-2 border-border bg-muted/60 px-4 py-2.5 text-2xl font-black text-foreground transition placeholder:text-muted-foreground/60 focus:border-primary focus:bg-background focus:outline-none sm:text-3xl"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-center">
                    <Button
                      size="lg"
                      className="h-18 w-full max-w-xl text-2xl font-black"
                      onClick={moveToNextGame}
                    >
                      팀명 확정 · 다음 슬라이드 <KeyCap>Space</KeyCap>
                    </Button>
                  </div>
                </div>
              );
            })()}

          {/* 0-C. PPT 일반 프레젠테이션 슬라이드 */}
          {phase === "ppt_slide" &&
            current?.isPptSlide &&
            (() => {
              const pptTheme =
                COVER_THEMES.find((t) => t.id === current.pptTheme) ?? COVER_THEMES[0]!;
              return (
                <div
                  className={`relative mx-auto flex w-full flex-1 flex-col justify-between overflow-hidden rounded-3xl p-10 text-white sm:p-16 ${pptTheme.bgClass}`}
                >
                  {current.pptTheme === "photo" && (
                    <>
                      <img
                        src="/images/hero-recreation.jpg"
                        alt="PPT 배경"
                        className="absolute inset-0 h-full w-full object-cover opacity-30"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/60" />
                    </>
                  )}
                  <div className="relative z-10 flex flex-1 flex-col justify-center gap-6">
                    <span
                      className={`font-mono text-base font-black tracking-widest uppercase sm:text-xl ${pptTheme.accentClass}`}
                    >
                      {current.pptBadge}
                    </span>
                    <h2 className="break-keep text-balance text-5xl font-black leading-tight tracking-tight sm:text-7xl">
                      {current.gameTitle}
                    </h2>
                    <p className="max-w-5xl break-keep whitespace-pre-line text-2xl font-medium leading-relaxed text-zinc-200 sm:text-3xl">
                      {current.pptBody}
                    </p>
                  </div>

                  <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-4">
                    {current.pptHighlight ? (
                      <div className="rounded-2xl border border-white/15 bg-white/10 px-6 py-4 text-lg font-black text-white backdrop-blur-sm sm:text-xl">
                        {current.pptHighlight}
                      </div>
                    ) : (
                      <div />
                    )}
                    <Button
                      size="lg"
                      className="h-16 px-10 text-2xl font-black"
                      onClick={moveToNextGame}
                    >
                      다음 슬라이드 <KeyCap>Space</KeyCap>
                    </Button>
                  </div>
                </div>
              );
            })()}

          {/* 1. 게임 설명 (인트로) */}
          {phase === "intro" && current && (
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center space-y-10 text-center">
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2.5">
                  <span className="rounded-full bg-primary px-5 py-1.5 font-mono text-base font-black text-primary-foreground">
                    GAME {current.gameStepIndex} / {current.totalGames}
                  </span>
                  <span className="rounded-full border border-border bg-card px-4 py-1.5 font-mono text-base font-black text-foreground">
                    총 {current.totalQuestionsInGame}문제
                  </span>
                </div>
                <h1 className="text-6xl font-black tracking-tight sm:text-8xl">
                  {current.gameTitle}
                </h1>
                <p className="text-xl font-bold text-muted-foreground sm:text-3xl">
                  {current.ruleGuide}
                </p>
              </div>

              <div className="w-full max-w-3xl space-y-4 text-left">
                {current.rules.map((rule, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-4 rounded-2xl border border-border/80 bg-card/80 px-6 py-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary font-mono text-lg font-black text-primary-foreground">
                      {i + 1}
                    </span>
                    <p className="text-lg font-bold text-foreground sm:text-2xl">{rule}</p>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                className="h-20 w-full max-w-xl text-3xl font-black shadow-2xl"
                onClick={() => {
                  setMusicStartSec(current.defaultStartSec ?? 0);
                  startRoundForItem(current);
                }}
              >
                <Play className="mr-2 h-7 w-7" /> 게임을 시작하겠습니다! <KeyCap>Space</KeyCap>
              </Button>
            </div>
          )}

          {/* 2. 진행 무대 (countdown / waiting_buzzer / answering / wrong) */}
          {(effectivePhase === "countdown" ||
            effectivePhase === "waiting_buzzer" ||
            effectivePhase === "answering" ||
            effectivePhase === "wrong") &&
            current && (
              <div className="flex flex-1 flex-col justify-between gap-6 text-center">
                {/* 상단: 게임명 · 몇 번째 문제 · 남은 문제 수 · 진행률 바 */}
                <div className="space-y-3 text-left">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="rounded-xl bg-primary px-4 py-1.5 text-base font-black text-primary-foreground sm:text-lg">
                        GAME {current.gameStepIndex} · {current.gameTitle}
                      </span>
                      <span className="font-mono text-3xl font-black text-foreground sm:text-4xl">
                        {current.questionIndexInGame}번 문제
                      </span>
                      <span className="font-mono text-lg font-bold text-muted-foreground">
                        / 총 {current.totalQuestionsInGame}문제
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full border border-primary/40 bg-primary/15 px-3.5 py-1 font-mono text-sm font-black text-primary">
                        배점 +{pointsPerCorrect}점
                      </span>
                      <span
                        className={`rounded-full px-4 py-1.5 text-sm font-black sm:text-base ${
                          remainingInGame === 0
                            ? "bg-primary/20 text-primary"
                            : "border border-border bg-muted text-foreground"
                        }`}
                      >
                        {remainingInGame === 0 ? "마지막 문제" : `남은 문제 ${remainingInGame}개`}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${progressInGame}%` }}
                    />
                  </div>
                </div>

                {/* 중앙 초대형 문제 + 상태 배너 */}
                <div className="flex flex-1 flex-col items-center justify-center gap-7">
                  {/* 상태 안내 배너 */}
                  {effectivePhase === "answering" && effectiveBuzzer && (
                    <div className="inline-flex items-center gap-3 rounded-full border-2 border-amber-400 bg-amber-500/20 px-7 py-2.5 text-2xl font-black text-amber-300 sm:text-3xl">
                      <BellRing className="h-7 w-7" />
                      <span>
                        1등 버저: {effectiveBuzzer.teamName} · {effectiveBuzzer.nickname}
                      </span>
                    </div>
                  )}

                  {/* 문제 본문 */}
                  {current.gameId === "face-crop" || current.gameId === "person-quiz" ? (
                    <div className="flex flex-col items-center gap-5">
                      {current.clue && (
                        <span className="rounded-full border border-primary/40 bg-primary/15 px-5 py-1.5 text-lg font-black text-primary">
                          {current.clue}
                        </span>
                      )}
                      {current.imageUrl ? (
                        current.gameId === "face-crop" ? (
                          <FacePuzzleGrid
                            imageUrl={current.imageUrl}
                            order={current.puzzleOrder}
                            hintMode={showHint}
                            className="h-72 w-72 sm:h-96 sm:w-96"
                          />
                        ) : (
                          <div className="relative h-72 w-72 overflow-hidden rounded-3xl border-4 border-primary/40 bg-black shadow-2xl sm:h-96 sm:w-96">
                            <img
                              src={current.imageUrl}
                              alt="퀴즈 인물 사진"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )
                      ) : (
                        <div className="flex h-64 w-full max-w-xl flex-col items-center justify-center rounded-3xl border-2 border-dashed border-border bg-card p-6 text-center">
                          <p className="text-xl font-black text-foreground">
                            아직 사진이 등록되지 않았습니다
                          </p>
                          <p className="mt-2 text-sm text-muted-foreground">
                            세팅 화면에서 사진을 업로드하면 눈·코·입 조각이 자동으로 확대
                            출제됩니다.
                          </p>
                        </div>
                      )}
                      <p className="max-w-4xl break-keep text-balance text-2xl font-black text-foreground sm:text-4xl">
                        {current.prompt}
                      </p>
                    </div>
                  ) : current.gameId === "chosung-quiz" ? (
                    <div className="flex flex-col items-center gap-6">
                      {current.clue && (
                        <div className="max-w-5xl break-keep text-balance rounded-3xl border-2 border-amber-400/40 bg-amber-500/15 px-8 py-4 text-3xl font-black leading-snug text-amber-300 sm:text-5xl lg:text-6xl">
                          {current.clue}
                        </div>
                      )}
                      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
                        {current.prompt.split("").map((ch, i) => (
                          <span
                            key={i}
                            className="flex h-28 w-28 items-center justify-center rounded-3xl border-2 border-border bg-card text-6xl font-black shadow-xl sm:h-44 sm:w-44 sm:text-8xl"
                          >
                            {ch}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p
                      className={`max-w-5xl break-keep text-balance font-black leading-snug tracking-tight ${
                        current.isMusic
                          ? "text-3xl sm:text-5xl"
                          : "text-5xl sm:text-7xl lg:text-8xl"
                      }`}
                    >
                      {current.prompt}
                    </p>
                  )}

                  {/* 노래 1초 듣기 / 영화 소리 5초 듣기 파트 + 재생 컨트롤 */}
                  {current.isMusic && effectivePhase === "waiting_buzzer" && (
                    <div className="w-full max-w-3xl space-y-3 rounded-2xl border border-border bg-card p-4">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground">
                          <Music2 className="h-4 w-4" /> 재생 파트:
                        </span>
                        {MUSIC_PART_PRESETS.map((part) => (
                          <Button
                            key={part.sec}
                            size="sm"
                            variant={musicStartSec === part.sec ? "default" : "outline"}
                            className="h-8 px-3 text-xs font-bold"
                            onClick={() => setMusicStartSec(part.sec)}
                          >
                            {part.label}
                          </Button>
                        ))}
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            min={0}
                            value={musicStartSec}
                            onChange={(e) =>
                              setMusicStartSec(Math.max(0, Number(e.target.value) || 0))
                            }
                            className="h-8 w-16 font-mono text-xs"
                          />
                          <span className="text-xs text-muted-foreground">초부터</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-center gap-3">
                        {(current.isMovieSound ? [3, 5, 10] : [1, 3, 5]).map((dur) => (
                          <Button
                            key={dur}
                            size="lg"
                            variant={
                              musicPlayDur === dur || (current.isMovieSound && dur === 5)
                                ? "default"
                                : "secondary"
                            }
                            className="h-12 gap-2 px-6 text-base font-bold"
                            onClick={() => triggerMusicPlay(dur)}
                          >
                            <Play className="h-4 w-4" />
                            {musicPlayDur === dur ? `${dur}초 재생 중...` : `${dur}초 듣기`}
                            {!current.isMovieSound && <KeyCap>{dur}</KeyCap>}
                          </Button>
                        ))}
                        {musicPlayDur && (
                          <Button
                            size="lg"
                            variant="destructive"
                            className="h-12 px-5 text-base font-bold"
                            onClick={stopMusicPlay}
                          >
                            정지
                          </Button>
                        )}
                      </div>

                      {/* YouTube 오디오 플레이어 (항상 320x180 가시 영역으로 미리 로드해 브라우저 자동재생 차단 방지 + 블라인드 커버로 제목 숨김) */}
                      {current.youtubeId ? (
                        <div className="mx-auto flex flex-col items-center gap-1.5">
                          <div
                            className={`relative overflow-hidden rounded-xl border border-border bg-black shadow-md transition-all ${
                              showYtPlayer ? "h-[180px] w-[320px]" : "h-[96px] w-[320px]"
                            }`}
                          >
                            <iframe
                              ref={ytIframeRef}
                              key={`${current.youtubeId}-${index}`}
                              title="Stage YouTube Audio"
                              width={320}
                              height={180}
                              className="h-[180px] w-[320px]"
                              src={`https://www.youtube.com/embed/${current.youtubeId}?enablejsapi=1&rel=0&playsinline=1&start=${musicStartSec}&origin=${encodeURIComponent(origin)}`}
                              allow="autoplay; encrypted-media; picture-in-picture"
                            />
                            {!showYtPlayer && (
                              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-zinc-950/98 text-white">
                                <div className="flex items-end gap-1.5">
                                  {[12, 24, 18, 28, 16, 26, 14].map((h, idx) => (
                                    <span
                                      key={idx}
                                      className={`w-2 rounded-full bg-primary transition-all ${
                                        musicPlayDur ? "animate-pulse" : "opacity-40"
                                      }`}
                                      style={{ height: `${h}px` }}
                                    />
                                  ))}
                                </div>
                                <p className="text-xs font-bold text-zinc-300">
                                  {musicPlayDur
                                    ? `${musicPlayDur}초 재생 중... 끝나면 3·2·1 카운트 시작!`
                                    : "듣기 버튼을 누르면 소리 재생 후 자동으로 3·2·1 카운트가 시작됩니다"}
                                </p>
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowYtPlayer((v) => !v)}
                            className="text-[11px] font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
                          >
                            {showYtPlayer
                              ? "유튜브 화면 다시 가리기 (블라인드)"
                              : "소리가 안 들리면 클릭 (유튜브 플레이어 직접 조작)"}
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold text-muted-foreground">
                          유튜브 링크가 등록되지 않은 문제입니다.
                        </p>
                      )}
                    </div>
                  )}

                  {showHint && current.hint && (
                    <p className="text-2xl font-black text-primary sm:text-3xl">
                      추가 힌트: {current.hint}
                    </p>
                  )}

                  {/* 오답 결과 피드백 → 자동으로 다시 3-2-1 카운트다운 */}
                  {phase === "wrong" && (
                    <div className="w-full max-w-4xl space-y-2 rounded-3xl border-2 border-destructive bg-destructive/20 py-7">
                      <div className="flex items-center justify-center gap-3 text-4xl font-black text-destructive sm:text-5xl">
                        <XCircle className="h-12 w-12" />
                        <span>
                          {lastSubmitted
                            ? `땡! 오답입니다 ("${lastSubmitted}")`
                            : "땡! 답변하지 못했습니다"}
                        </span>
                      </div>
                      <p className="text-xl font-bold text-foreground">
                        잠시 후 다시 카운트다운이 시작됩니다 — 버저를 준비하세요!
                      </p>
                    </div>
                  )}
                </div>

                {/* 하단 MC 컨트롤 */}
                {effectivePhase === "waiting_buzzer" && isTelepathy && (
                  <div className="mx-auto w-full max-w-4xl space-y-4">
                    {/* 도전 팀 선택 바 */}
                    {teams.length > 0 && (
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="text-sm font-bold text-muted-foreground">도전 팀:</span>
                        {teams.map((t, idx) => (
                          <Button
                            key={t.id}
                            size="sm"
                            variant={challengeTeam?.id === t.id ? "default" : "outline"}
                            className="h-9 px-4 text-sm font-black"
                            onClick={() => setChallengeTeamIdx(idx)}
                          >
                            {t.name}
                          </Button>
                        ))}
                      </div>
                    )}

                    {!telepathyCounted ? (
                      <Button
                        size="lg"
                        className="h-20 w-full max-w-xl text-2xl font-black shadow-xl sm:text-3xl"
                        onClick={startCountdown}
                      >
                        <Play className="mr-2 h-7 w-7" /> 하나 · 둘 · 셋! 카운트 시작{" "}
                        <KeyCap>Space</KeyCap>
                      </Button>
                    ) : (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Button
                          size="lg"
                          variant="destructive"
                          className="h-20 gap-3 text-2xl font-black shadow-lg"
                          onClick={() => judgeNonBuzzer(false)}
                        >
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white/40 bg-black/30">
                            <ArrowLeft className="h-5 w-5" strokeWidth={2.75} />
                          </span>
                          <X className="h-8 w-8" strokeWidth={3} />
                          <span>불일치 (땡)</span>
                        </Button>
                        <Button
                          size="lg"
                          className="h-20 gap-3 bg-emerald-600 text-2xl font-black text-white shadow-lg hover:bg-emerald-500"
                          onClick={() => judgeNonBuzzer(true)}
                        >
                          <Circle className="h-8 w-8" strokeWidth={3} />
                          <span>
                            전원 일치! ({challengeTeam?.name ?? "팀"} +{pointsPerCorrect}점)
                          </span>
                          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white/40 bg-black/25">
                            <ArrowRight className="h-5 w-5" strokeWidth={2.75} />
                          </span>
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {effectivePhase === "waiting_buzzer" && isLiar && (
                  <div className="mx-auto w-full max-w-4xl space-y-4">
                    {showHint && (
                      <div className="rounded-3xl bg-primary/15 py-5 text-4xl font-black text-primary sm:text-6xl">
                        시민 제시어: {current.answer}
                      </div>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Button
                        size="lg"
                        variant="destructive"
                        className="h-20 gap-3 text-2xl font-black shadow-lg"
                        onClick={() => judgeNonBuzzer(false)}
                      >
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white/40 bg-black/30">
                          <ArrowLeft className="h-5 w-5" strokeWidth={2.75} />
                        </span>
                        <X className="h-8 w-8" strokeWidth={3} />
                        <span>라이어 승</span>
                      </Button>
                      <Button
                        size="lg"
                        className="h-20 gap-3 bg-emerald-600 text-2xl font-black text-white shadow-lg hover:bg-emerald-500"
                        onClick={() => judgeNonBuzzer(true)}
                      >
                        <Circle className="h-8 w-8" strokeWidth={3} />
                        <span>시민 검거 성공</span>
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-white/40 bg-black/25">
                          <ArrowRight className="h-5 w-5" strokeWidth={2.75} />
                        </span>
                      </Button>
                    </div>
                    {!showHint && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-sm text-muted-foreground"
                        onClick={() => setShowHint(true)}
                      >
                        시민 제시어 공개 <KeyCap>Space</KeyCap>
                      </Button>
                    )}
                  </div>
                )}

                {effectivePhase === "waiting_buzzer" && !isNonBuzzerGame && (
                  <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-center gap-3">
                    <Button
                      size="lg"
                      variant="secondary"
                      className="h-14 gap-2 px-6 text-base font-black"
                      onClick={triggerTestBuzzer}
                    >
                      <BellRing className="h-5 w-5" />
                      {mode === "live" ? "직접 버저 열기 (수동)" : "테스트 버저 울리기"}
                      <KeyCap>B</KeyCap>
                    </Button>
                    {current.hint && !showHint && (
                      <Button
                        size="lg"
                        variant="outline"
                        className="h-14 gap-2 px-6 text-base font-bold"
                        onClick={() => setShowHint(true)}
                      >
                        <Lightbulb className="h-5 w-5" /> 힌트 보기 <KeyCap>H</KeyCap>
                      </Button>
                    )}
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-14 gap-2 px-6 text-base font-bold"
                      onClick={handleSkipQuestion}
                    >
                      <SkipForward className="h-5 w-5" /> 정답 보고 다음으로 <KeyCap>→</KeyCap>
                    </Button>
                  </div>
                )}

                {effectivePhase === "answering" && (
                  <div className="mx-auto w-full max-w-4xl space-y-3">
                    {current.gameId === "music-intro" ? (
                      <form
                        onSubmit={handleSubmitAnswer}
                        className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]"
                      >
                        <Input
                          ref={answerInputRef}
                          value={artistInput}
                          onChange={(e) => setArtistInput(e.target.value)}
                          placeholder="가수 이름 (예: 뉴진스)"
                          className="h-16 border-2 border-primary bg-card px-5 text-2xl font-black text-foreground"
                        />
                        <Input
                          value={songTitleInput}
                          onChange={(e) => setSongTitleInput(e.target.value)}
                          placeholder="곡 이름 (예: Hype Boy)"
                          className="h-16 border-2 border-primary bg-card px-5 text-2xl font-black text-foreground"
                        />
                        <Button
                          type="submit"
                          size="lg"
                          className="h-16 shrink-0 px-8 text-xl font-black"
                        >
                          채점 <KeyCap>Enter</KeyCap>
                        </Button>
                      </form>
                    ) : (
                      <form onSubmit={handleSubmitAnswer} className="flex gap-3">
                        <Input
                          ref={answerInputRef}
                          value={answerInput}
                          onChange={(e) => setAnswerInput(e.target.value)}
                          placeholder="정답 입력 후 Enter (답을 못 말하면 빈 칸으로 Enter → 땡)"
                          className="h-16 border-2 border-primary bg-card px-5 text-2xl font-black text-foreground"
                        />
                        <Button
                          type="submit"
                          size="lg"
                          className="h-16 shrink-0 px-8 text-xl font-black"
                        >
                          채점 <KeyCap>Enter</KeyCap>
                        </Button>
                      </form>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs font-bold text-emerald-400 hover:text-emerald-300"
                        onClick={grantCorrect}
                      >
                        유사 답안 강제 정답 인정
                      </Button>
                      {current.hint && !showHint && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs text-muted-foreground"
                          onClick={() => setShowHint(true)}
                        >
                          힌트 보기
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs text-muted-foreground"
                        onClick={handleSkipQuestion}
                      >
                        정답 보고 다음으로
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

          {/* 3. 정답 공개 전용 풀스크린 (정답 맞춤 / 정답 보고 다음으로 — 다음 누를 때까지 유지) */}
          {(phase === "correct" || phase === "skipped") && current && (
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center space-y-10 text-center">
              <div className="space-y-4">
                {phase === "correct" ? (
                  <div className="inline-flex items-center gap-3 rounded-full border-2 border-emerald-400 bg-emerald-500/20 px-7 py-2.5 text-2xl font-black text-emerald-300 sm:text-3xl">
                    <CheckCircle2 className="h-8 w-8" />
                    <span>정답입니다!</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card px-7 py-2.5 text-2xl font-black text-muted-foreground sm:text-3xl">
                    <span>정답 공개</span>
                  </div>
                )}

                {current.imageUrl && (
                  <div className="mx-auto h-64 w-64 overflow-hidden rounded-3xl border-4 border-primary/50 bg-black shadow-2xl sm:h-80 sm:w-80">
                    <img
                      src={current.imageUrl}
                      alt={current.answer}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <p className="text-7xl font-black leading-tight tracking-tight text-primary sm:text-9xl">
                  {current.answer}
                </p>

                {phase === "correct" && effectiveBuzzer && (
                  <p className="text-3xl font-black text-emerald-400 sm:text-4xl">
                    {effectiveBuzzer.teamName} · {effectiveBuzzer.nickname} +{pointsPerCorrect}점
                    획득!
                  </p>
                )}

                {current.clue && (
                  <p className="text-xl font-bold text-muted-foreground sm:text-2xl">
                    {current.clue}
                  </p>
                )}
              </div>

              <Button
                size="lg"
                className="h-20 w-full max-w-xl text-3xl font-black shadow-2xl"
                onClick={() => moveToNextQuestion(index)}
              >
                {remainingInGame === 0 ? "게임 결과 보기" : "다음 문제로"} <KeyCap>Space</KeyCap>
              </Button>
            </div>
          )}

          {/* 4. 한 게임 완료 요약 → 다음 게임 전환 (풀스크린 초대형 순위판) */}
          {phase === "game_summary" && current && (
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center space-y-10 text-center">
              <div className="space-y-3">
                <span className="inline-block rounded-full bg-primary/20 px-6 py-2 font-mono text-lg font-black text-primary sm:text-xl">
                  GAME {current.gameStepIndex} 완료
                </span>
                <h2 className="text-6xl font-black tracking-tight sm:text-8xl">
                  {current.gameTitle} 종료!
                </h2>
              </div>

              {renderScoreGraph()}

              <Button
                size="lg"
                className="h-24 w-full max-w-3xl text-3xl font-black shadow-2xl sm:text-4xl"
                onClick={moveToNextGame}
              >
                {nextGamePreview ? `다음 게임: ${nextGamePreview.gameTitle}` : "최종 결과 보기"}{" "}
                <KeyCap>Space</KeyCap>
              </Button>
            </div>
          )}

          {/* 5. 전체 완료 (풀스크린 초대형 최종 순위판) */}
          {phase === "finished" && (
            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center space-y-10 text-center">
              <div className="space-y-3">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/15 text-primary">
                  <Trophy className="h-11 w-11" />
                </div>
                <p className="text-lg font-bold text-primary">전체 큐시트 진행 완료</p>
                <h2 className="text-6xl font-black tracking-tight sm:text-8xl">최종 팀 순위</h2>
              </div>

              {renderScoreGraph()}

              <p className="text-lg font-bold text-muted-foreground">
                총 {items.length}문제 중 정답{" "}
                {Object.values(outcomes).filter((v) => v === "correct").length}개
              </p>

              <div className="flex flex-wrap justify-center gap-4">
                {reviewSlide?.enabled ? (
                  <Button
                    size="lg"
                    className="h-20 px-12 text-2xl font-black"
                    onClick={() => setPhase("review")}
                  >
                    <Star className="h-6 w-6 fill-current" /> 평점 남기기 화면으로{" "}
                    <KeyCap>Space</KeyCap>
                  </Button>
                ) : mode === "live" && onFinishAll ? (
                  <Button
                    size="lg"
                    className="h-20 px-12 text-2xl font-black"
                    onClick={onFinishAll}
                  >
                    시상식 · 평점 화면으로 이동 <KeyCap>Space</KeyCap>
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    className="h-20 px-12 text-2xl font-black"
                    onClick={handleResetAll}
                  >
                    <RotateCcw className="h-6 w-6" /> 처음부터 다시 테스트 <KeyCap>Space</KeyCap>
                  </Button>
                )}
                {onClose && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-20 px-10 text-2xl font-bold"
                    onClick={onClose}
                  >
                    닫기 <KeyCap>ESC</KeyCap>
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* 마지막 슬라이드: 진행자(MC) & 모임판 평점 남기기 */}
          {phase === "review" && reviewSlide && (
            <div className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-between gap-12 rounded-3xl bg-gradient-to-br from-[#1C1410] via-[#111010] to-[#1A1311] p-12 text-white sm:p-16">
              <div className="flex flex-1 flex-col items-start space-y-6 text-left">
                <span className="font-mono text-base font-black tracking-widest text-[#FF5E2B] uppercase sm:text-xl">
                  {reviewSlide.badge}
                </span>
                <h2 className="text-5xl font-black tracking-tight sm:text-7xl">
                  {reviewSlide.title}
                </h2>
                <p className="text-xl font-medium text-zinc-300 sm:text-2xl">
                  {reviewSlide.subtitle}
                </p>

                <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 px-6 py-4">
                  <span className="text-sm font-bold text-zinc-400">오늘의 진행자</span>
                  <span className="text-2xl font-black text-white">{reviewSlide.mcName}</span>
                  <div className="ml-2 flex items-center gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className="h-6 w-6 fill-amber-400" />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  {mode === "live" && onFinishAll ? (
                    <Button
                      size="lg"
                      className="h-16 px-10 text-xl font-black"
                      onClick={onFinishAll}
                    >
                      최종 평점 집계 보기 <KeyCap>Space</KeyCap>
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      className="h-16 px-10 text-xl font-black"
                      onClick={handleResetAll}
                    >
                      <RotateCcw className="h-5 w-5" /> 처음부터 다시 테스트 <KeyCap>Space</KeyCap>
                    </Button>
                  )}
                  {onClose && (
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-16 px-8 text-xl font-bold"
                      onClick={onClose}
                    >
                      닫기 <KeyCap>ESC</KeyCap>
                    </Button>
                  )}
                </div>
              </div>

              <div className="hidden shrink-0 flex-col items-center rounded-3xl border border-white/15 bg-white/10 p-8 text-center backdrop-blur-md lg:flex">
                <div className="rounded-2xl bg-white p-4 shadow-2xl">
                  <QRCode value={`${joinUrl}?tab=review`} size={230}>
                    <QRCodeSvg />
                  </QRCode>
                </div>
                <p className="mt-4 text-base font-black text-white">평점 · 후기 남기기 QR</p>
                <p className="mt-1 text-sm text-zinc-400">스마트폰으로 스캔해 별점을 남겨주세요</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 카운트다운 중: 사방 테두리 번쩍임 + 화면 정중앙 반투명 초대형 3-2-1 오버레이 */}
      {effectivePhase === "countdown" && countdownNum > 0 && (
        <>
          <div
            key={`border-flash-${countdownNum}`}
            className={`animate-stage-border-flash pointer-events-none fixed inset-0 z-40 border-solid ${
              countdownNum === 1
                ? "border-red-500 shadow-[inset_0_0_90px_rgba(239,68,68,0.55)]"
                : countdownNum === 2
                  ? "border-orange-500 shadow-[inset_0_0_80px_rgba(249,115,22,0.5)]"
                  : "border-amber-400 shadow-[inset_0_0_70px_rgba(251,191,36,0.45)]"
            }`}
          />
          <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center">
            <span
              key={`center-num-${countdownNum}`}
              className={`animate-countdown-pop select-none font-mono text-[16rem] font-black leading-none sm:text-[24rem] ${
                countdownNum === 1
                  ? "text-red-500/35 drop-shadow-[0_0_60px_rgba(239,68,68,0.45)]"
                  : countdownNum === 2
                    ? "text-orange-500/35 drop-shadow-[0_0_60px_rgba(249,115,22,0.45)]"
                    : "text-amber-400/35 drop-shadow-[0_0_60px_rgba(251,191,36,0.4)]"
              }`}
            >
              {countdownNum}
            </span>
          </div>
        </>
      )}

      {/* 우측 하단 플로팅 배율 조절 + 전체화면 컨트롤 */}
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-1 rounded-xl border border-border bg-card/90 p-1.5 shadow-xl backdrop-blur">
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
        <span className="mx-0.5 h-5 w-px bg-border" />
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          aria-label={isFullscreen ? "전체화면 종료" : "전체화면"}
          title={isFullscreen ? "전체화면 종료 (F)" : "전체화면 (F)"}
          onClick={toggleFullscreen}
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

import { RECREATION_GAMES } from "./mock-data";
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
} from "./question-bank";

export type CoverThemeId =
  | "orange"
  | "blue"
  | "emerald"
  | "purple"
  | "rose"
  | "gold"
  | "midnight"
  | "white"
  | "cream"
  | "photo";

export type StageFontId = "gmarket" | "pretendard" | "system";

export const STAGE_FONTS: Array<{
  id: StageFontId;
  label: string;
  description: string;
  fontFamily: string;
}> = [
  {
    id: "gmarket",
    label: "G마켓 산스",
    description: "행사·레크레이션 기본 추천",
    fontFamily: '"GmarketSans", "Pretendard Variable", sans-serif',
  },
  {
    id: "pretendard",
    label: "프리텐다드",
    description: "깔끔한 세미나·워크샵용",
    fontFamily: '"Pretendard Variable", -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: "system",
    label: "모던 고딕",
    description: "가독성 중심 기본 서체",
    fontFamily: 'system-ui, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
  },
];

export interface CoverSlideConfig {
  badge: string;
  title: string;
  subtitle: string;
  theme: CoverThemeId;
  customAccent?: string;
  font?: StageFontId;
  showQr?: boolean;
}

export interface QrLobbySlideConfig {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
}

export interface ReviewSlideConfig {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  mcName: string;
}

export interface TeamNamingSlideConfig {
  badge: string;
  title: string;
  subtitle: string;
}

export interface CustomPresentationSlide {
  id: string;
  badge: string;
  title: string;
  body: string;
  highlight?: string;
  theme: CoverThemeId;
}

export type FaceCropFocus = "eyes" | "nose" | "mouth" | "full";

export interface CustomQuestionDraft {
  id: string;
  prompt: string;
  clue?: string;
  answer: string;
  hint?: string;
  points?: number;
  youtubeUrl?: string;
  startSec?: number;
  imageUrl?: string;
  cropFocus?: FaceCropFocus;
  puzzleOrder?: number[];
}

export interface CustomGameConfig {
  title: string;
  ruleGuide: string;
  rules?: string[];
  wrongPenalty?: number;
  questions: CustomQuestionDraft[];
}

export const PRESENTATION_SLIDE_PREFIX = "slide:";
export const TEAM_NAMING_SLIDE_ID = "team-naming";

export function isPresentationSlideId(id: string): boolean {
  return id.startsWith(PRESENTATION_SLIDE_PREFIX);
}

export function isTeamNamingSlideId(id: string): boolean {
  return id === TEAM_NAMING_SLIDE_ID || id.startsWith(`${TEAM_NAMING_SLIDE_ID}:`);
}

export const COVER_THEMES: Array<{
  id: CoverThemeId;
  label: string;
  swatch: string;
  accentHex: string;
  isLight?: boolean;
  bgClass: string;
  stageBgClass: string;
  accentClass: string;
}> = [
  {
    id: "orange",
    label: "비비드 오렌지",
    swatch: "#FF5E2B",
    accentHex: "#FF5E2B",
    bgClass: "bg-gradient-to-br from-[#1A1311] via-[#111010] to-[#2B140C]",
    stageBgClass: "bg-gradient-to-b from-[#16110F] via-[#111010] to-[#1A100C]",
    accentClass: "text-[#FF5E2B]",
  },
  {
    id: "white",
    label: "클린 화이트",
    swatch: "#FFFFFF",
    accentHex: "#FF5E2B",
    isLight: true,
    bgClass: "bg-gradient-to-br from-[#FFFFFF] via-[#F8FAFC] to-[#F1F5F9]",
    stageBgClass: "bg-gradient-to-b from-[#FFFFFF] via-[#F8FAFC] to-[#F1F5F9]",
    accentClass: "text-[#FF5E2B]",
  },
  {
    id: "cream",
    label: "웜 크림",
    swatch: "#F5EFE6",
    accentHex: "#EA580C",
    isLight: true,
    bgClass: "bg-gradient-to-br from-[#FFFDF9] via-[#FAF6EE] to-[#F3EAD8]",
    stageBgClass: "bg-gradient-to-b from-[#FFFDF9] via-[#FAF6EE] to-[#F4ECDF]",
    accentClass: "text-[#EA580C]",
  },
  {
    id: "blue",
    label: "코발트 블루",
    swatch: "#38BDF8",
    accentHex: "#38BDF8",
    bgClass: "bg-gradient-to-br from-[#0F172A] via-[#0B1120] to-[#172554]",
    stageBgClass: "bg-gradient-to-b from-[#0B1120] via-[#090F1C] to-[#101C3A]",
    accentClass: "text-sky-400",
  },
  {
    id: "emerald",
    label: "에메랄드",
    swatch: "#34D399",
    accentHex: "#34D399",
    bgClass: "bg-gradient-to-br from-[#0B1914] via-[#0D1311] to-[#064E3B]",
    stageBgClass: "bg-gradient-to-b from-[#0A1410] via-[#0B110F] to-[#08241C]",
    accentClass: "text-emerald-400",
  },
  {
    id: "purple",
    label: "네온 바이올렛",
    swatch: "#A78BFA",
    accentHex: "#A78BFA",
    bgClass: "bg-gradient-to-br from-[#181026] via-[#110D1A] to-[#2E1065]",
    stageBgClass: "bg-gradient-to-b from-[#130D1F] via-[#0F0B17] to-[#1E1038]",
    accentClass: "text-violet-400",
  },
  {
    id: "rose",
    label: "코랄 로즈",
    swatch: "#FB7185",
    accentHex: "#FB7185",
    bgClass: "bg-gradient-to-br from-[#231016] via-[#140D10] to-[#4C0519]",
    stageBgClass: "bg-gradient-to-b from-[#1A0D12] via-[#120B0E] to-[#2B0A14]",
    accentClass: "text-rose-400",
  },
  {
    id: "gold",
    label: "로열 골드",
    swatch: "#FBBF24",
    accentHex: "#FBBF24",
    bgClass: "bg-gradient-to-br from-[#1F190E] via-[#12100C] to-[#422006]",
    stageBgClass: "bg-gradient-to-b from-[#17130B] via-[#110F0B] to-[#261708]",
    accentClass: "text-amber-400",
  },
  {
    id: "midnight",
    label: "미드나잇 모노",
    swatch: "#E4E4E7",
    accentHex: "#E4E4E7",
    bgClass: "bg-gradient-to-br from-[#18181B] via-[#09090B] to-[#27272A]",
    stageBgClass: "bg-gradient-to-b from-[#121215] via-[#09090B] to-[#18181B]",
    accentClass: "text-zinc-200",
  },
  {
    id: "photo",
    label: "현장 실사",
    swatch: "#FF5E2B",
    accentHex: "#FF5E2B",
    bgClass: "bg-zinc-950",
    stageBgClass: "bg-[#111010]",
    accentClass: "text-[#FF5E2B]",
  },
];

export type GameCategoryId = "all" | "icebreaking" | "speed" | "teamwork" | "media";

export const GAME_CATEGORIES: Array<{
  id: GameCategoryId;
  label: string;
  description: string;
}> = [
  { id: "all", label: "전체 게임", description: "모든 레크레이션 게임" },
  {
    id: "icebreaking",
    label: "아이스브레이킹 · 몸풀기",
    description: "분위기 띄우기 좋은 무료 가벼운 게임",
  },
  {
    id: "speed",
    label: "스피드 · 버저 대결",
    description: "순발력과 타이밍으로 승부하는 본 게임",
  },
  {
    id: "teamwork",
    label: "팀워크 · 심리전",
    description: "협동심과 눈치 싸움이 빛나는 게임",
  },
  {
    id: "media",
    label: "음악 · 인물 퀴즈",
    description: "노래 전주와 사진으로 즐기는 예능 퀴즈",
  },
];

export function getGameCategory(gameId: string): Exclude<GameCategoryId, "all"> {
  if (
    gameId === "chosung-quiz" ||
    gameId === "word-chain" ||
    gameId === "reverse-word" ||
    gameId === "speed-charades"
  ) {
    return "icebreaking";
  }
  if (gameId === "first-buzzer") {
    return "speed";
  }
  if (gameId === "telepathy" || gameId === "liar-game") {
    return "teamwork";
  }
  return "media";
}

export const PRESENTATION_TEMPLATES: Array<{
  templateId: string;
  label: string;
  description: string;
  badge: string;
  title: string;
  body: string;
  highlight: string;
  theme: CoverThemeId;
}> = [
  {
    templateId: "blank",
    label: "자유 프레젠테이션",
    description: "오프닝 멘트, 일정표, 안내 문구를 PPT처럼 자유롭게 작성합니다.",
    badge: "PRESENTATION",
    title: "오늘의 행사 안내",
    body: "진행자 안내에 따라 팀별로 자리를 정리해 주세요.\n모든 게임은 스마트폰 QR로 실시간 참여합니다.",
    highlight: "우승 팀에게는 특별한 상품이 준비되어 있습니다",
    theme: "orange",
  },
  {
    templateId: "rules",
    label: "진행 규칙 · 점수 안내",
    description: "게임 시작 전 전체 규칙과 배점 방식을 한눈에 보여줍니다.",
    badge: "HOW TO PLAY",
    title: "레크레이션 진행 규칙",
    body: "1. 스마트폰으로 방에 입장한 뒤 팀을 선택해 주세요.\n2. 문제가 나오면 3·2·1 카운트 후 버저를 눌러 정답을 외칩니다.\n3. 최종 합산 점수가 가장 높은 팀이 우승합니다.",
    highlight: "정답 +100점 · 오답 시 다른 팀에게 바로 기회!",
    theme: "blue",
  },
  {
    templateId: "break",
    label: "쉬는 시간 · 공지",
    description: "게임 사이 휴식 시간이나 이동 공지를 띄워둘 때 사용합니다.",
    badge: "BREAK TIME",
    title: "잠시 쉬는 시간입니다",
    body: "화장실 및 간식 타임 후 10분 뒤에 2부 게임이 시작됩니다.\n스마트폰 연결은 그대로 유지해 주세요.",
    highlight: "2부에는 점수 2배 찬스 라운드가 기다리고 있습니다",
    theme: "emerald",
  },
  {
    templateId: "prize",
    label: "상품 · 시상 안내",
    description: "우승 상품과 특별상 구성을 미리 공개해 현장 텐션을 끌어올립니다.",
    badge: "PRIZE & AWARD",
    title: "오늘의 우승 상품 공개",
    body: "1등 팀: 치킨 & 피자 기프티콘 전원 증정\n2등 팀: 스타벅스 아메리카노 전원 증정\nMVP 특별상: 깜짝 선물 증정",
    highlight: "끝까지 포기하지 마세요! 마지막 역전 찬스가 있습니다",
    theme: "photo",
  },
];

export function createDefaultCover(roomTitle: string): CoverSlideConfig {
  return {
    badge: "2026 RECREATION LIVE",
    title: roomTitle || "우리 모임 레크레이션",
    subtitle: "QR 코드를 스캔해서 지금 바로 입장해 주세요",
    theme: "orange",
    showQr: true,
  };
}

export function createDefaultQrLobby(): QrLobbySlideConfig {
  return {
    enabled: true,
    badge: "STEP 1 · QR 입장",
    title: "스마트폰으로 QR을 찍고 팀에 합류하세요",
    subtitle: "앱 설치·회원가입 없이 닉네임만 입력하면 바로 참여됩니다",
  };
}

export function createDefaultReviewSlide(): ReviewSlideConfig {
  return {
    enabled: true,
    badge: "THANK YOU",
    title: "오늘 레크레이션 어떠셨나요?",
    subtitle: "QR을 스캔해 진행자와 모임판에 별점과 한 줄 후기를 남겨주세요",
    mcName: "오늘의 진행자",
  };
}

export function createDefaultTeamNamingSlide(): TeamNamingSlideConfig {
  return {
    badge: "TEAM BUILDING",
    title: "우리 팀 이름을 정해주세요!",
    subtitle: "각 팀 대표가 팀명을 외치면 진행자가 화면에 바로 입력합니다",
  };
}

export const FUN_TEAM_NAME_POOL = [
  "어벤져스",
  "불타는 고구마",
  "우승은 우리 것",
  "텐션 폭발조",
  "막내 온 탑",
  "치킨은 못 참지",
  "갓생 살자",
  "분위기 메이커",
  "전원 만점조",
  "꿀잼 보장단",
  "오늘의 주인공",
  "역전승 예약",
];

export function createPresentationSlideFromTemplate(templateId: string): CustomPresentationSlide {
  const tpl =
    PRESENTATION_TEMPLATES.find((t) => t.templateId === templateId) ?? PRESENTATION_TEMPLATES[0]!;
  return {
    id: `${PRESENTATION_SLIDE_PREFIX}${Date.now()}`,
    badge: tpl.badge,
    title: tpl.title,
    body: tpl.body,
    highlight: tpl.highlight,
    theme: tpl.theme,
  };
}

export function buildPresetGameConfig(gameId: string, desiredCount?: number): CustomGameConfig {
  const meta = RECREATION_GAMES.find((g) => g.id === gameId);
  const title = meta?.title ?? gameId;
  const count = desiredCount ?? DEFAULT_GAME_QUESTION_COUNTS[gameId] ?? 10;

  if (gameId === "chosung-quiz") {
    return {
      title,
      ruleGuide: "위에 나오는 설명과 초성을 보고 정답을 외치세요!",
      rules: [
        `총 ${count}문제가 연속 출제됩니다`,
        "화면에 나오는 설명과 초성을 보고 3·2·1 카운트 후 버저를 누르세요",
        "오답일 경우 다시 카운트다운 후 다른 팀에게 기회가 열립니다",
      ],
      questions: CHOSUNG_BANK.slice(0, count).map((q, i) => ({
        id: `c-${i + 1}`,
        prompt: q.chosung,
        clue: `${q.category} · ${q.clue}`,
        answer: q.answer,
        hint: q.hint,
      })),
    };
  }

  if (gameId === "word-chain") {
    return {
      title,
      ruleGuide: "앞 두 글자를 보고 이어지는 뒷 두 글자를 외치세요!",
      rules: [
        `총 ${count}문제가 연속 출제됩니다`,
        "앞 두 글자를 보고 3초 안에 이어지는 단어를 외치세요",
        "정답을 맞히면 팀 점수가 올라갑니다",
      ],
      questions: WORD_CHAIN_BANK.slice(0, count).map((q, i) => ({
        id: `w-${i + 1}`,
        prompt: `${q.front} ??`,
        clue: q.category,
        answer: `${q.front}${q.back}`,
        hint: `뒷글자: ${q.back}`,
      })),
    };
  }

  if (gameId === "reverse-word") {
    return {
      title,
      ruleGuide: "제시된 단어를 거꾸로 외치세요!",
      rules: [
        `총 ${count}문제가 연속 출제됩니다`,
        "화면에 뜬 단어를 머릿속으로 뒤집어 거꾸로 외치세요",
        "정답을 먼저 외친 팀이 점수를 획득합니다",
      ],
      questions: REVERSE_WORD_BANK.slice(0, count).map((q, i) => ({
        id: `r-${i + 1}`,
        prompt: q.word,
        answer: q.reversed,
      })),
    };
  }

  if (gameId === "face-crop") {
    return {
      title,
      ruleGuide: "잘려서 뒤섞인 얼굴 조각 퍼즐을 보고 누구인지 가장 먼저 외치세요!",
      rules: [
        `총 ${count}장의 얼굴 조각 퍼즐이 출제됩니다`,
        "잘려서 뒤섞인 얼굴 조각들을 보고 누구인지 버저를 눌러 외치세요",
        "힌트 보기 [H]를 누르면 일부 조각이 제자리로 돌아오고, 정답 공개 시 원본 사진이 공개됩니다",
      ],
      questions: Array.from({ length: Math.min(count, 5) }, (_, i) => ({
        id: `fc-${i + 1}`,
        prompt: `${i + 1}번 인물 — 뒤섞인 얼굴 조각의 주인공은?`,
        clue: "얼굴 조각 퍼즐",
        answer: `${i + 1}번 정답 이름 입력`,
        hint: "소속/직책 또는 특징 힌트 입력",
        points: 100,
        puzzleOrder: [4, 7, 1, 8, 0, 5, 2, 6, 3],
      })),
    };
  }

  if (gameId === "person-quiz") {
    return {
      title,
      ruleGuide: "사진이 뜨면 3초 안에 인물 이름을 외치세요!",
      rules: [
        `총 ${count}장의 인물 사진이 출제됩니다`,
        "사진을 보자마자 버저를 누르고 인물 이름을 외치세요",
        "동기·교수님·연예인 사진을 자유롭게 업로드해 출제할 수 있습니다",
      ],
      questions: Array.from({ length: Math.min(count, 5) }, (_, i) => ({
        id: `pq-${i + 1}`,
        prompt: `${i + 1}번 인물 — 이 사람은 누구일까요?`,
        clue: "인물 퀴즈 (3초 컷)",
        answer: `${i + 1}번 인물 이름 입력`,
        hint: "힌트 입력",
        points: 100,
        cropFocus: "full" as FaceCropFocus,
      })),
    };
  }

  if (gameId === "movie-sound") {
    return {
      title,
      ruleGuide: "명대사·OST 소리 5초를 듣고 어떤 영화인지 가장 먼저 외치세요!",
      rules: [
        `총 ${count}편의 영화 소리 클립이 출제됩니다`,
        "5초 듣기(또는 3초·10초)를 재생한 뒤 버저를 눌러 영화 제목을 외치세요",
        "오답 시 다시 카운트다운 후 다른 팀에게 기회가 열립니다",
      ],
      questions: MOVIE_SOUND_BANK.slice(0, count).map((m, i) => ({
        id: `mv-${i + 1}`,
        prompt: `${i + 1}번 영화 — 5초 소리를 듣고 영화 제목을 맞혀보세요`,
        clue: m.clue,
        answer: m.title,
        hint: m.hint,
        points: 100,
        youtubeUrl: `https://www.youtube.com/watch?v=${m.youtubeId}`,
        startSec: m.startSec,
      })),
    };
  }

  if (gameId === "music-intro") {
    return {
      title,
      ruleGuide: "전주 1·3·5초를 듣고 가수와 곡명을 맞히세요!",
      rules: [
        `총 ${count}곡의 노래 전주가 출제됩니다`,
        "1초 · 3초 · 5초 듣기 후 버저를 눌러 가수와 곡명을 외치세요",
        "오답 시 다시 카운트다운 후 다른 팀에게 기회가 열립니다",
      ],
      questions: MUSIC_INTRO_BANK.slice(0, count).map((m, i) => ({
        id: `m-${i + 1}`,
        prompt: `${i + 1}번 곡 — 전주를 듣고 가수와 곡명을 맞혀보세요`,
        answer: `${m.artist} - ${m.title}`,
        hint: `가수: ${m.artist.slice(0, 1)}...`,
        youtubeUrl: `https://www.youtube.com/watch?v=${m.youtubeId}`,
        startSec: m.startSec,
      })),
    };
  }

  if (gameId === "telepathy") {
    return {
      title,
      ruleGuide: "하나 둘 셋! 팀원 전원이 같은 답이나 포즈를 통일하면 성공!",
      rules: [
        `총 ${count}라운드가 진행됩니다`,
        "도전 팀을 고른 뒤 하나·둘·셋 카운트에 맞춰 동시에 답이나 포즈를 외칩니다",
        "팀원 전원이 일치하면 +100점 획득!",
      ],
      questions: TELEPATHY_BANK.slice(0, count).map((t, i) => ({
        id: `t-${i + 1}`,
        prompt: t.prompt,
        clue: `카테고리 · ${t.category}`,
        answer: t.example,
      })),
    };
  }

  if (gameId === "liar-game") {
    return {
      title,
      ruleGuide: "제시어를 모르는 단 1명의 라이어를 찾아내세요!",
      rules: [
        `총 ${count}라운드가 진행됩니다`,
        "제시어를 돌아가며 한 마디씩 설명해 라이어를 추리하세요",
        "시민이 라이어를 검거하면 시민 승, 라이어가 제시어를 맞히면 라이어 역전승!",
      ],
      questions: LIAR_GAME_BANK.slice(0, count).map((l, i) => ({
        id: `l-${i + 1}`,
        prompt: `카테고리: ${l.category} — 돌아가며 설명을 시작하세요`,
        clue: l.category,
        answer: l.keyword,
      })),
    };
  }

  if (gameId === "speed-charades") {
    return {
      title,
      ruleGuide: "말없이 몸짓만으로 제시어를 설명하세요!",
      rules: [
        `총 ${count}개 제시어가 출제됩니다`,
        "설명자는 말없이 몸짓으로만 표현하고 팀원이 정답을 맞힙니다",
        "제한 시간 안에 가장 많이 맞힌 팀이 승리합니다",
      ],
      questions: CHARADES_BANK.slice(0, count).map((word, i) => ({
        id: `s-${i + 1}`,
        prompt: word,
        answer: word,
      })),
    };
  }

  return {
    title,
    ruleGuide: "문제를 확인하고 버저를 누른 뒤 정답을 외치세요!",
    rules: [
      `총 ${count}문제가 연속 출제됩니다`,
      "문제가 나온 뒤 3·2·1 카운트다운이 끝나면 타이밍에 맞춰 버저를 누르세요",
      "오답 시 다시 카운트다운 후 다른 팀에게 기회가 열립니다",
    ],
    questions: BUZZER_QUIZ_BANK.slice(0, count).map((b, i) => ({
      id: `b-${i + 1}`,
      prompt: b.prompt,
      clue: b.category,
      answer: b.answer,
      hint: b.hint,
    })),
  };
}

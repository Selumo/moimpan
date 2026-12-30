export type GameMode = "mc" | "qr" | "hybrid";

export type OccasionTag = "MT" | "송년회" | "워크샵" | "회식" | "동아리" | "수련회";

export const OCCASION_TAGS: OccasionTag[] = ["MT", "송년회", "워크샵", "회식", "동아리", "수련회"];

export interface RecreationGame {
  id: string;
  title: string;
  description: string;
  category: "quiz" | "party" | "social" | "toolkit";
  mode: GameMode;
  requiresLogin: boolean;
  durationMin: number;
  recommendedPlayers: string;
  occasions: OccasionTag[];
  /** 실제 게임 플레이 캡쳐본이 준비되면 이미지 경로로 교체 */
  thumbnailUrl?: string;
}

export interface TeamEntry {
  id: string;
  name: string;
  members: number;
  score: number;
  isBot?: boolean;
  lastDelta?: number;
}

export interface SoundEffectItem {
  key: string;
  label: string;
  freq: number;
}

export const SOUND_EFFECTS: SoundEffectItem[] = [
  { key: "1", label: "딩동댕", freq: 880 },
  { key: "2", label: "땡", freq: 180 },
  { key: "3", label: "드럼롤", freq: 120 },
  { key: "4", label: "박수", freq: 520 },
  { key: "5", label: "부저", freq: 1000 },
  { key: "6", label: "팡파레", freq: 660 },
];

export const RECREATION_GAMES: RecreationGame[] = [
  // 비로그인 즉시 실행 (4종)
  {
    id: "chosung-quiz",
    title: "초성 퀴즈",
    description: "화면에 뜬 초성을 보고 먼저 정답을 외치는 게임",
    category: "quiz",
    mode: "mc",
    requiresLogin: false,
    durationMin: 10,
    recommendedPlayers: "4~100명",
    occasions: ["MT", "송년회", "워크샵", "회식", "동아리", "수련회"],
  },
  {
    id: "word-chain",
    title: "이어 말하기",
    description: "네 글자·속담·사자성어 앞글자 보고 3초 안에 이어 말하기",
    category: "quiz",
    mode: "mc",
    requiresLogin: false,
    durationMin: 10,
    recommendedPlayers: "4~60명",
    occasions: ["MT", "회식", "동아리", "수련회"],
  },
  {
    id: "reverse-word",
    title: "거꾸로 말해요 아하",
    description: "화면에 뜬 단어를 3초 안에 거꾸로 외치는 무한도전 스피드 게임",
    category: "party",
    mode: "mc",
    requiresLogin: false,
    durationMin: 10,
    recommendedPlayers: "4~50명",
    occasions: ["MT", "회식", "동아리"],
  },
  {
    id: "speed-charades",
    title: "몸으로 말해요 · 고요 속의 외침",
    description: "대형 제시어 띄우고 Space 키로 정답과 패스 카운트",
    category: "party",
    mode: "mc",
    requiresLogin: false,
    durationMin: 15,
    recommendedPlayers: "6~50명",
    occasions: ["MT", "송년회", "워크샵", "수련회"],
  },

  // 구글 로그인 무료 해금 (11종)
  {
    id: "face-crop",
    title: "얼굴 조각 맞히기",
    description: "눈·코·입 일부 확대 조각 보고 누구인지 맞히기 (사진 자동 조각)",
    category: "quiz",
    mode: "hybrid",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "4~100명",
    occasions: ["MT", "송년회", "워크샵", "동아리"],
  },
  {
    id: "person-quiz",
    title: "인물 퀴즈 (3초 컷)",
    description: "3초 안에 이름 외치기, 동기·교수님·원하는 사진 업로드",
    category: "quiz",
    mode: "hybrid",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "4~100명",
    occasions: ["MT", "송년회", "워크샵", "동아리", "수련회"],
  },
  {
    id: "music-intro",
    title: "노래 1초 듣기",
    description: "유튜브 전주 1초 듣고 QR 버저로 가장 먼저 제목 외치기",
    category: "quiz",
    mode: "qr",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "4~200명",
    occasions: ["MT", "송년회", "회식", "동아리"],
  },
  {
    id: "movie-sound",
    title: "영화 소리 5초 듣기",
    description: "명대사·OST 소리 5초만 듣고 어떤 영화인지 가장 먼저 맞히기",
    category: "quiz",
    mode: "qr",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "4~200명",
    occasions: ["MT", "송년회", "워크샵", "회식", "동아리"],
  },
  {
    id: "telepathy",
    title: "일심동체 텔레파시",
    description: "제시어 보고 팀원들이 폰에 같은 답을 쓰면 성공하는 무한도전 게임",
    category: "social",
    mode: "qr",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "4~100명",
    occasions: ["MT", "워크샵", "송년회", "동아리", "수련회"],
  },
  {
    id: "same-voice",
    title: "이구동성",
    description: "4글자 단어를 1글자씩 동시에 외치고 상대 팀이 맞히는 게임",
    category: "party",
    mode: "hybrid",
    requiresLogin: true,
    durationMin: 10,
    recommendedPlayers: "8~60명",
    occasions: ["MT", "수련회", "동아리"],
  },
  {
    id: "hunmin",
    title: "훈민정음 (외래어 금지)",
    description: "지락실 대표 게임. 외래어 쓰면 참여자 폰 신고 버저로 즉시 적발",
    category: "party",
    mode: "qr",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "4~40명",
    occasions: ["MT", "회식", "동아리"],
  },
  {
    id: "random-dance",
    title: "랜덤 플레이 댄스",
    description: "유튜브 임베드 곡이 랜덤 전환되는 지락실 스타일 댄스 서바이벌",
    category: "party",
    mode: "mc",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "6~100명",
    occasions: ["MT", "송년회", "수련회", "동아리"],
  },
  {
    id: "live-speed-quiz",
    title: "실시간 스피드 퀴즈",
    description: "폰으로 OX·객관식 풀고 실시간 순위 대결",
    category: "quiz",
    mode: "qr",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "4~300명",
    occasions: ["송년회", "워크샵", "수련회"],
  },
  {
    id: "liar-game",
    title: "라이어 게임",
    description: "각자 폰으로 제시어 받고 투표로 라이어 찾기",
    category: "social",
    mode: "qr",
    requiresLogin: true,
    durationMin: 20,
    recommendedPlayers: "4~20명",
    occasions: ["MT", "회식", "동아리"],
  },
  {
    id: "first-buzzer",
    title: "선착순 퀴즈 버저",
    description: "누가 제일 먼저 눌렀는지 0.01초 단위로 표시",
    category: "toolkit",
    mode: "qr",
    requiresLogin: true,
    durationMin: 10,
    recommendedPlayers: "4~200명",
    occasions: ["MT", "송년회", "워크샵", "수련회"],
  },
  {
    id: "who-is-most",
    title: "지목 투표 · 밸런스",
    description: "가장 그럴 것 같은 사람 익명 투표로 바로 공개",
    category: "social",
    mode: "qr",
    requiresLogin: true,
    durationMin: 15,
    recommendedPlayers: "5~100명",
    occasions: ["MT", "회식", "워크샵", "송년회", "동아리"],
  },
];

export const FREE_TOOLKIT_ITEMS = [
  {
    id: "big-timer",
    title: "대형 타이머",
    description: "뒷자리까지 크게 보이는 전체화면 카운트다운",
    requiresLogin: false,
    occasions: ["MT", "송년회", "워크샵", "수련회"] as OccasionTag[],
  },
  {
    id: "penalty-roulette",
    title: "벌칙 · 경품 룰렛",
    description: "팀이나 참가자 명단 그대로 돌리는 추첨 원판",
    requiresLogin: false,
    occasions: ["MT", "송년회", "회식", "워크샵"] as OccasionTag[],
  },
];

export const INITIAL_TEAMS: TeamEntry[] = [
  { id: "team-1", name: "1팀", members: 6, score: 420, lastDelta: 120 },
  { id: "team-2", name: "2팀", members: 5, score: 385, lastDelta: 85 },
  { id: "team-3", name: "3팀", members: 6, score: 310, lastDelta: 60 },
  { id: "team-4", name: "4팀", members: 5, score: 265, lastDelta: 40 },
];

export const ROULETTE_PRESETS = [
  "팀 대표 10초 성대모사",
  "다음 라운드 점수 -50점",
  "진행자에게 칭찬 3가지 하기",
  "전체 인원 음료 서빙",
  "랜덤 댄스 15초",
  "벌칙 면제권",
];

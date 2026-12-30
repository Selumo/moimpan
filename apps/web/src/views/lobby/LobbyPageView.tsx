"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lock,
  LogOut,
  Mail,
  QrCode,
  Search,
  Sparkles,
  Tv,
  X,
} from "lucide-react";
import {
  FREE_TOOLKIT_ITEMS,
  RECREATION_GAMES,
  type OccasionTag,
  type RecreationGame,
} from "@/entities/recreation/model/mock-data";
import {
  getGameCategory,
  type GameCategoryId,
} from "@/entities/recreation/model/presentation-deck";
import { GameThumbnail } from "@/entities/recreation/ui/GameThumbnail";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { ClickSpark } from "@/shared/ui/motion/click-spark";
import { TiltedCard } from "@/shared/ui/motion/tilted-card";
import { BorderBeam } from "@/shared/ui/primitives/border-beam";
import { Button } from "@/shared/ui/primitives/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/primitives/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/primitives/dropdown-menu";
import { Input } from "@/shared/ui/primitives/input";
import { LightRays } from "@/shared/ui/primitives/light-rays";
import { Particles } from "@/shared/ui/primitives/particles";
import { FeedbackWidget } from "@/widgets/feedback/FeedbackWidget";

export interface LobbyPageViewProps {
  initialLoggedIn?: boolean;
  authStatus?: "loading" | "authenticated" | "guest";
  userName?: string;
  recentRoom?: { code: string; title: string } | null;
  initialOccasion?: string;
  initialCategory?: string;
  initialQuery?: string;
  creatingGameId?: string | null;
  loggingOut?: boolean;
  joiningRoom?: boolean;
  joinError?: string | null;
  onClearJoinError?: () => void;
  actionError?: string | null;
  onClearActionError?: () => void;
  actionNotice?: string | null;
  onClearActionNotice?: () => void;
  onRetryAction?: () => void;
  onRetryCreateRoom?: () => void;
  onCancelCreateRoom?: () => void;
  onCreateRoom?: (initialGameId?: string) => void;
  onJoinRoom?: (code: string) => void;
  onResumeRoom?: (code: string) => void;
  onOpenFreeGame?: (gameId: string) => void;
  onOpenRooms?: () => void;
  onOpenStudio?: () => void;
  onGoogleLogin?: (redirectPath?: string) => void | Promise<void>;
  onLogout?: () => void;
}

type OccasionGroupId = "all" | "mt-club" | "workshop-dinner" | "year-end-retreat";

const OCCASION_GROUPS: { id: OccasionGroupId; label: string; tags: OccasionTag[] }[] = [
  { id: "all", label: "전체 모임", tags: [] },
  { id: "mt-club", label: "#MT · 동아리", tags: ["MT", "동아리"] },
  { id: "workshop-dinner", label: "#워크샵 · 회식", tags: ["워크샵", "회식"] },
  { id: "year-end-retreat", label: "#송년회 · 수련회", tags: ["송년회", "수련회"] },
];

const FAQ_ITEMS = [
  {
    q: "정말 100명 이상 모여도 무료인가요?",
    a: "네. 유료 결제나 인원 제한 없이 100% 무료입니다. 비로그인으로 무료 몸풀기 게임·도구를 바로 쓸 수 있고, 진행자(MC)만 구글 로그인하면 전체 단체 게임과 전광판이 열립니다.",
  },
  {
    q: "참가자도 앱을 설치하거나 회원가입해야 하나요?",
    a: "아니요. 참가자는 스마트폰 카메라로 큰 화면의 QR을 스캔하거나 상단에 5자리 방 코드만 입력하면 앱 설치·로그인 없이 3초 만에 참여합니다.",
  },
  {
    q: "진행이 처음인데 현장에서 실수할까 봐 걱정돼요.",
    a: "방을 만든 뒤 '로봇 팀 넣기' 버튼으로 가상 참가자를 채워 혼자 미리 리허설해 볼 수 있습니다. Space 키 하나로 다음 문제·정답 공개까지 이어집니다.",
  },
  {
    q: "팀 인원이 달라도 공정하게 점수가 계산되나요?",
    a: "팀전 모드에서는 인원이 많은 팀이 유리해지지 않도록 팀원 평균 점수로 자동 보정되며, 원하면 진행자가 응원 점수나 ×2/×3 배수도 바로 적용할 수 있습니다.",
  },
] as const;

const TOTAL_GAMES_COUNT = RECREATION_GAMES.length;
const INITIAL_MEMBER_PREVIEW_COUNT = 6;
const RECOMMENDED_START_IDS = new Set(["person-quiz", "music-intro"]);

function getModeLabel(mode: RecreationGame["mode"]) {
  if (mode === "qr") return "폰으로 참여";
  if (mode === "mc") return "화면만 진행";
  return "화면 · 폰 참여";
}

const GAME_SPECIFIC_FLOW: Record<string, { mc: string; player: string }> = {
  "face-crop": {
    mc: "3×3 가려진 사진 조각을 한 칸씩 열어 힌트를 주고, 정답을 공개합니다.",
    player: "큰 화면의 확대된 조각을 보고 스마트폰 선착순 버저를 눌러 이름을 외칩니다.",
  },
  "person-quiz": {
    mc: "동기·팀원·유명인 사진을 3초 타이머와 함께 띄우고 정답/땡 효과음으로 판정합니다.",
    player: "사진이 뜨자마자 3초 안에 이름을 외치거나 폰 버저로 도전합니다.",
  },
  "music-intro": {
    mc: "유튜브 곡의 전주를 1·3·5초 단위로 숨김 재생하고 1등 버저 응답자를 호명합니다.",
    player: "노래를 듣자마자 스마트폰 버저를 눌러 0.01초 단위 선착순 1등을 노립니다.",
  },
  "movie-sound": {
    mc: "영상 없이 명대사·OST 5초 클립만 들려주고 정답 영화 제목을 공개합니다.",
    player: "소리만 듣고 스마트폰 버저를 눌러 영화 제목을 맞힙니다.",
  },
  telepathy: {
    mc: "제시어를 띄우고 팀원 전원의 응답을 동시에 공개해 일치율과 구멍 멤버를 발표합니다.",
    player: "제시어를 보고 팀원들과 통할 것 같은 단어를 스마트폰에 입력해 제출합니다.",
  },
  "same-voice": {
    mc: "4글자 단어를 팀원별 1글자씩 배정하고 카운트다운에 맞춰 동시 발음을 진행합니다.",
    player: "내 스마트폰에 배정된 1글자를 확인하고 신호에 맞춰 팀원들과 동시에 외칩니다.",
  },
  hunmin: {
    mc: "외래어 금지 타이머를 켜고 적발 횟수와 팀 감점 현황을 전광판에 실시간 표시합니다.",
    player: "대화 중 외래어를 말한 사람을 발견하면 스마트폰 신고 버저로 즉시 적발합니다.",
  },
  "random-dance": {
    mc: "등록해 둔 유튜브 곡을 랜덤으로 끊어 재생하며 통과·탈락을 원클릭으로 판정합니다.",
    player: "음악이 바뀌는 순간 무대 앞으로 나와 안무를 이어가며 서바이벌에 도전합니다.",
  },
  "live-speed-quiz": {
    mc: "OX·4지선다·주관식 문제를 띄우고 속도 보너스가 반영된 실시간 순위를 공개합니다.",
    player: "스마트폰에서 빠르게 정답을 고를수록 높은 속도 보너스 점수를 획득합니다.",
  },
  "liar-game": {
    mc: "주제를 선택해 비밀 카드를 자동 배부하고, 토론 타이머와 라이어 투표 결과를 공개합니다.",
    player: "내 폰의 비밀 카드(시민=제시어 / 라이어=정체 숨기기)를 확인하고 토론 후 투표합니다.",
  },
  "first-buzzer": {
    mc: "구두·PPT 문제를 출제하고 서버 시각 기준 0.01초 단위 1~3등 순서로 정답 기회를 줍니다.",
    player: "정답을 아는 순간 스마트폰의 대형 버저를 가장 빠르게 누릅니다.",
  },
  "who-is-most": {
    mc: "익명 지목 투표나 A/B 밸런스 질문을 띄우고 실시간 비율 막대 그래프를 공개합니다.",
    player: "입장한 참가자 중 가장 어울리는 사람이나 A/B 선택지를 스마트폰으로 익명 투표합니다.",
  },
};

function getGameFlowPreview(game: RecreationGame) {
  const specific = GAME_SPECIFIC_FLOW[game.id];
  if (specific) return specific;
  if (game.mode === "qr") {
    return {
      mc: "큰 화면에 문제·타이머와 실시간 집계 결과를 띄웁니다.",
      player: "참가자가 스마트폰에서 버저·투표·정답을 즉시 제출합니다.",
    };
  }
  if (game.mode === "mc") {
    return {
      mc: "진행자가 큰 화면과 Space 키로 제시어·정답·효과음을 조종합니다.",
      player: "폰 조작 없이 다 같이 큰 화면을 보고 소리 내어 참여합니다.",
    };
  }
  return {
    mc: "큰 화면에 힌트·음악·사진을 띄우고 진행자가 판정합니다.",
    player: "참가자가 폰으로 선착순 버저나 응답을 보내 점수를 쌓습니다.",
  };
}

function getChipClass(active: boolean) {
  return active
    ? "inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 rounded-full border border-primary/45 bg-accent px-4 text-xs font-bold text-accent-foreground transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    : "inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 rounded-full border border-border bg-secondary px-4 text-xs font-semibold text-muted-foreground transition hover:border-muted-foreground/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
}

function GoogleLogoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

const CATEGORY_LABELS: Partial<Record<GameCategoryId, string>> = {
  all: "전체 분류",
  speed: "스피드 · 버저",
  teamwork: "팀워크 · 심리",
  media: "음악 · 인물",
};

function parseOccasionGroup(value?: string): OccasionGroupId {
  if (value === "mt-club" || value === "workshop-dinner" || value === "year-end-retreat") {
    return value;
  }
  return "all";
}

function parseCategory(value?: string): GameCategoryId {
  if (value === "speed" || value === "teamwork" || value === "media") return value;
  return "all";
}

function syncFiltersToUrl(occasion: OccasionGroupId, category: GameCategoryId, query: string) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  if (occasion === "all") params.delete("occasion");
  else params.set("occasion", occasion);
  if (category === "all") params.delete("category");
  else params.set("category", category);
  const trimmed = query.trim();
  if (!trimmed) params.delete("q");
  else params.set("q", trimmed);
  const nextSearch = params.toString();
  const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", nextUrl);
}

export function LobbyPageView({
  initialLoggedIn = false,
  authStatus,
  userName,
  recentRoom = null,
  initialOccasion,
  initialCategory,
  initialQuery,
  creatingGameId = null,
  loggingOut = false,
  joiningRoom = false,
  joinError = null,
  onClearJoinError,
  actionError = null,
  onClearActionError,
  actionNotice = null,
  onClearActionNotice,
  onRetryAction,
  onRetryCreateRoom,
  onCancelCreateRoom,
  onCreateRoom,
  onJoinRoom,
  onResumeRoom,
  onOpenFreeGame,
  onOpenRooms,
  onOpenStudio,
  onGoogleLogin,
  onLogout,
}: LobbyPageViewProps) {
  const isExternallyControlledAuth = Boolean(onGoogleLogin || onLogout || authStatus);
  const [localLoggedIn, setLocalLoggedIn] = React.useState(initialLoggedIn);
  const isAuthLoading = authStatus === "loading";
  const isLoggedIn = isExternallyControlledAuth ? initialLoggedIn : localLoggedIn;

  const [roomCode, setRoomCode] = React.useState("");
  const [codeFeedback, setCodeFeedback] = React.useState<{
    kind: "error" | "hint";
    text: string;
  } | null>(null);
  const [selectedOccasionGroup, setSelectedOccasionGroup] = React.useState<OccasionGroupId>(() =>
    parseOccasionGroup(initialOccasion)
  );
  const [selectedCategory, setSelectedCategory] = React.useState<GameCategoryId>(() =>
    parseCategory(initialCategory)
  );
  const [searchQuery, setSearchQuery] = React.useState(() => initialQuery ?? "");
  const [showAllMemberGames, setShowAllMemberGames] = React.useState(false);
  const [guideModalOpen, setGuideModalOpen] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [loginModalTarget, setLoginModalTarget] = React.useState<{
    game?: RecreationGame;
    title: string;
    callbackURL: string;
    description?: string;
  } | null>(null);
  const [loginLoading, setLoginLoading] = React.useState(false);
  const [pendingAuthAction, setPendingAuthAction] = React.useState<
    "create-room" | "open-studio" | null
  >(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const roomCodeInputRef = React.useRef<HTMLInputElement>(null);
  const [announcedFilterSummary, setAnnouncedFilterSummary] = React.useState("");

  // 비에러 알림 토스트 4초 자동 해제
  React.useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // authStatus === "loading" 중 클릭한 액션을 인증 확인 직후 자동 실행 (로딩 피드백 + 레이스 컨디션 0%)
  React.useEffect(() => {
    if (isAuthLoading || !pendingAuthAction) return;
    const queued = pendingAuthAction;
    const timer = window.setTimeout(() => {
      setPendingAuthAction(null);
      if (queued === "create-room") {
        if (!isLoggedIn) {
          setLoginModalTarget({
            title: "MC 진행 방 만들기",
            callbackURL: "/?autostart=__hero__",
          });
        } else if (onCreateRoom) {
          onCreateRoom();
        } else {
          setNotice("진행 방을 열었습니다. QR코드를 화면에 띄워보세요.");
        }
      } else if (queued === "open-studio") {
        if (!isLoggedIn) {
          setLoginModalTarget({
            title: "커스텀 퀴즈 스튜디오",
            callbackURL: "/studio",
            description:
              "우리 모임 사진, TMI 문제, 유튜브 노래 구간을 나만의 문제집으로 저장하려면 구글 3초 로그인이 필요합니다.",
          });
        } else if (onOpenStudio) {
          onOpenStudio();
        } else {
          setNotice("커스텀 퀴즈 스튜디오로 이동합니다.");
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isAuthLoading, pendingAuthAction, isLoggedIn, onCreateRoom, onOpenStudio]);

  // '/' 키로 게임 검색창 즉시 포커스 (입력 필드 및 다이얼로그 밖에서만 동작)
  React.useEffect(() => {
    const onSlashKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (loginModalTarget || guideModalOpen || document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onSlashKey);
    return () => window.removeEventListener("keydown", onSlashKey);
  }, [loginModalTarget, guideModalOpen]);

  const isAnyRoomCreating = Boolean(creatingGameId);
  const activeGroup = OCCASION_GROUPS.find((g) => g.id === selectedOccasionGroup);

  const matchOccasion = (tags: OccasionTag[]) => {
    if (selectedOccasionGroup === "all" || !activeGroup) return true;
    return activeGroup.tags.some((t) => tags.includes(t));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchQuery = (title: string, description: string) =>
    !normalizedQuery ||
    title.toLowerCase().includes(normalizedQuery) ||
    description.toLowerCase().includes(normalizedQuery);

  const freeGames = RECREATION_GAMES.filter(
    (g) => !g.requiresLogin && matchOccasion(g.occasions) && matchQuery(g.title, g.description)
  );
  const freeTools = FREE_TOOLKIT_ITEMS.filter(
    (t) => matchOccasion(t.occasions) && matchQuery(t.title, t.description)
  );
  const occasionMatchedMemberGames = RECREATION_GAMES.filter(
    (g) => g.requiresLogin && matchOccasion(g.occasions) && matchQuery(g.title, g.description)
  );
  const memberGames = occasionMatchedMemberGames.filter(
    (g) => selectedCategory === "all" || getGameCategory(g.id) === selectedCategory
  );
  const hasAnyActiveFilter =
    selectedOccasionGroup !== "all" || selectedCategory !== "all" || Boolean(normalizedQuery);
  const isAllEmpty = freeGames.length === 0 && freeTools.length === 0 && memberGames.length === 0;
  const totalVisibleGamesCount = freeGames.length + memberGames.length;
  const totalVisibleToolsCount = freeTools.length;

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setAnnouncedFilterSummary(
        `표시 중인 게임 ${totalVisibleGamesCount}종, 진행 도구 ${totalVisibleToolsCount}종`
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [totalVisibleGamesCount, totalVisibleToolsCount]);

  React.useEffect(() => {
    if (joinError) {
      roomCodeInputRef.current?.focus();
    }
  }, [joinError]);
  const shouldShowSection2 =
    !isAllEmpty &&
    !(
      Boolean(normalizedQuery) &&
      selectedCategory === "all" &&
      memberGames.length === 0 &&
      (freeGames.length > 0 || freeTools.length > 0)
    );

  const updateOccasionGroup = (next: OccasionGroupId) => {
    setSelectedOccasionGroup(next);
    syncFiltersToUrl(next, selectedCategory, searchQuery);
  };

  const updateCategory = (next: GameCategoryId) => {
    setSelectedCategory(next);
    syncFiltersToUrl(selectedOccasionGroup, next, searchQuery);
  };

  const updateSearchQuery = (next: string) => {
    setSearchQuery(next);
    syncFiltersToUrl(selectedOccasionGroup, selectedCategory, next);
  };

  const handleAnchorNavigate = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: "icebreaking" | "group-games"
  ) => {
    const isHidden =
      (sectionId === "icebreaking" && freeGames.length === 0 && freeTools.length === 0) ||
      (sectionId === "group-games" && !shouldShowSection2);
    if (!isHidden) return;
    e.preventDefault();
    resetFilters();
    setNotice("전체 목록을 보기 위해 필터를 초기화했어요.");
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      });
    });
  };

  const canToggleMemberList =
    selectedCategory === "all" &&
    selectedOccasionGroup === "all" &&
    !normalizedQuery &&
    memberGames.length > INITIAL_MEMBER_PREVIEW_COUNT;

  const shouldCollapseMemberList = canToggleMemberList && !showAllMemberGames;

  const visibleMemberGames = shouldCollapseMemberList
    ? memberGames.slice(0, INITIAL_MEMBER_PREVIEW_COUNT)
    : memberGames;

  const resetFilters = () => {
    setSelectedOccasionGroup("all");
    setSelectedCategory("all");
    setSearchQuery("");
    syncFiltersToUrl("all", "all", "");
  };

  const handleJoinSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (joiningRoom) return;
    const cleaned = roomCode.replace(/\D/g, "");
    if (cleaned.length !== 5) {
      setCodeFeedback({
        kind: "error",
        text: "화면에 표시된 숫자 5자리 방 코드를 입력해 주세요.",
      });
      roomCodeInputRef.current?.focus();
      return;
    }
    setCodeFeedback(null);
    if (onJoinRoom) {
      onJoinRoom(cleaned);
      return;
    }
    setNotice(`${cleaned}번 방으로 바로 입장합니다.`);
  };

  const handleRoomCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digits = raw.replace(/\D/g, "").slice(0, 5);
    setRoomCode(digits);
    if (joinError) onClearJoinError?.();
    // 유효한 5자리 숫자가 완성된 붙여넣기("482-91", "방코드: 48291")에는 경고하지 않음
    if (digits.length < 5 && raw.replace(/\D/g, "").length < raw.length) {
      setCodeFeedback({ kind: "hint", text: "숫자 5자리만 입력할 수 있어요." });
      return;
    }
    if (codeFeedback) setCodeFeedback(null);
  };

  const handleHeroCreateRoom = () => {
    if (isAnyRoomCreating || pendingAuthAction === "create-room") return;
    if (isAuthLoading) {
      setPendingAuthAction("create-room");
      return;
    }
    if (!isLoggedIn) {
      setLoginModalTarget({
        title: "MC 진행 방 만들기",
        callbackURL: "/?autostart=__hero__",
      });
      return;
    }
    if (onCreateRoom) {
      onCreateRoom();
      return;
    }
    setNotice("진행 방을 열었습니다. QR코드를 화면에 띄워보세요.");
  };

  const handleMemberGameClick = (game: RecreationGame) => {
    if (isAnyRoomCreating) return;
    setLoginModalTarget({
      game,
      title: game.title,
      callbackURL: `/?autostart=${game.id}`,
    });
  };

  const handleConfirmModalGameRoom = () => {
    if (!loginModalTarget?.game || isAnyRoomCreating) return;
    const game = loginModalTarget.game;
    setLoginModalTarget(null);
    if (onCreateRoom) {
      onCreateRoom(game.id);
      return;
    }
    setNotice(`'${game.title}' 진행 방을 열었습니다.`);
  };

  const handleDirectStartGameRoom = (game: RecreationGame) => {
    if (isAnyRoomCreating) return;
    if (onCreateRoom) {
      onCreateRoom(game.id);
      return;
    }
    setNotice(`'${game.title}' 진행 방을 열었습니다.`);
  };

  const handleOpenStudioClick = () => {
    if (pendingAuthAction === "open-studio") return;
    if (isAuthLoading) {
      setPendingAuthAction("open-studio");
      return;
    }
    if (!isLoggedIn) {
      setLoginModalTarget({
        title: "커스텀 퀴즈 스튜디오",
        callbackURL: "/studio",
        description:
          "우리 모임 사진, TMI 문제, 유튜브 노래 구간을 나만의 문제집으로 저장하려면 구글 3초 로그인이 필요합니다.",
      });
      return;
    }
    if (onOpenStudio) {
      onOpenStudio();
      return;
    }
    setNotice("커스텀 퀴즈 스튜디오로 이동합니다.");
  };

  const triggerGoogleLogin = async (redirectPath?: string) => {
    if (loginLoading) return;
    if (onGoogleLogin) {
      setLoginLoading(true);
      try {
        await onGoogleLogin(redirectPath ?? loginModalTarget?.callbackURL ?? "/");
      } finally {
        setLoginLoading(false);
      }
      return;
    }
    setLocalLoggedIn(true);
    setLoginModalTarget(null);
  };

  const activeToastMessage = isAnyRoomCreating
    ? "진행 방을 만들고 있어요. 잠시만 기다려 주세요..."
    : loggingOut
      ? "로그아웃하는 중이에요..."
      : (actionError ?? actionNotice ?? notice);
  const isErrorToast = !isAnyRoomCreating && !loggingOut && Boolean(actionError);
  const retryHandler = onRetryAction ?? onRetryCreateRoom;

  return (
    <ClickSpark
      sparkColor="#ff5e2b"
      sparkSize={18}
      sparkRadius={38}
      sparkCount={10}
      duration={480}
      className="min-h-screen bg-background text-foreground antialiased"
    >
      <a
        href="#main-content"
        className="pointer-events-none fixed left-4 top-4 z-50 inline-flex min-h-11 -translate-y-24 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground opacity-0 transition-transform focus:pointer-events-auto focus:translate-y-0 focus:opacity-100 focus:outline-2 focus:outline-offset-2 focus:outline-foreground"
      >
        본문으로 건너뛰기
      </a>

      {/* 상단 네비게이션 */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-3">
          <Link
            href="/"
            aria-label="모임판 홈"
            className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <MoimpanLogo size="md" />
          </Link>

          <nav aria-label="주요 메뉴" className="flex items-center gap-2">
            <a
              href="#icebreaking"
              onClick={(e) => handleAnchorNavigate(e, "icebreaking")}
              className="hidden min-h-11 items-center rounded-lg px-3 text-xs font-bold text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:inline-flex"
            >
              무료 맛보기
            </a>
            <a
              href="#group-games"
              onClick={(e) => handleAnchorNavigate(e, "group-games")}
              className="hidden min-h-11 items-center rounded-lg px-3 text-xs font-bold text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:inline-flex"
            >
              단체 게임
            </a>
            <Button
              size="sm"
              variant="ghost"
              disabled={pendingAuthAction === "open-studio"}
              className={
                isLoggedIn
                  ? "hidden min-h-11 text-xs font-bold text-muted-foreground hover:bg-secondary hover:text-foreground sm:inline-flex"
                  : "min-h-11 text-xs font-bold text-muted-foreground hover:bg-secondary hover:text-foreground"
              }
              onClick={handleOpenStudioClick}
            >
              {pendingAuthAction === "open-studio" ? "확인 중..." : "커스텀 퀴즈"}
            </Button>

            {isAuthLoading ? (
              <div
                role="status"
                aria-busy="true"
                aria-label="로그인 상태 확인 중"
                className="h-11 w-28 animate-pulse rounded-lg border border-border bg-secondary"
              />
            ) : isLoggedIn ? (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  className="min-h-11 border border-border px-3 text-xs font-bold text-foreground hover:border-primary/50"
                  onClick={() =>
                    onOpenRooms ? onOpenRooms() : setNotice("내 행사 리스트로 이동합니다.")
                  }
                >
                  내 행사
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="min-h-11 gap-1 px-2.5 text-xs font-bold text-foreground hover:bg-secondary"
                      aria-label={`${userName ?? "김진행"} 계정 메뉴 열기`}
                    >
                      <span className="max-w-[76px] truncate">{userName ?? "김진행"}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-muted-foreground"
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-48 rounded-xl border-border bg-card p-1.5 text-foreground"
                  >
                    <DropdownMenuItem
                      className="min-h-11 cursor-pointer gap-2 rounded-lg text-xs font-semibold sm:hidden"
                      onSelect={handleOpenStudioClick}
                    >
                      <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
                      커스텀 퀴즈
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-border sm:hidden" />
                    <DropdownMenuItem
                      disabled={loggingOut}
                      className="min-h-11 cursor-pointer gap-2 rounded-lg text-xs font-semibold text-destructive focus:text-destructive"
                      onSelect={() => (onLogout ? onLogout() : setLocalLoggedIn(false))}
                    >
                      <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
                      {loggingOut ? "로그아웃 중..." : "로그아웃"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                disabled={loginLoading}
                className="min-h-11 gap-2 border border-border bg-secondary px-3.5 text-xs font-bold text-foreground hover:border-primary/50"
                onClick={() => void triggerGoogleLogin("/")}
              >
                <GoogleLogoIcon />
                {loginLoading ? "이동 중..." : "구글 로그인"}
              </Button>
            )}
          </nav>
        </div>
      </header>

      <main id="main-content">
        {/* 참여자 방 코드 빠른 입장 상단 스트립 */}
        <div className="border-b border-border bg-card/90">
          <div className="mx-auto max-w-6xl px-5 py-2.5">
            <form
              onSubmit={handleJoinSubmit}
              noValidate
              className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-foreground">참여자이신가요?</span>
                <span className="text-xs text-muted-foreground sm:hidden">
                  숫자 5자리로 3초 입장
                </span>
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  앱 설치·로그인 없이 숫자 5자리 코드로 바로 입장
                </span>
              </div>
              <div className="flex flex-col gap-1 sm:items-end">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:flex-initial">
                    <Input
                      ref={roomCodeInputRef}
                      value={roomCode}
                      onChange={handleRoomCodeChange}
                      inputMode="numeric"
                      enterKeyHint="go"
                      autoComplete="one-time-code"
                      placeholder="방 코드 5자리 (예: 48291)"
                      aria-label="5자리 방 코드"
                      aria-invalid={codeFeedback?.kind === "error" || Boolean(joinError)}
                      aria-describedby={
                        codeFeedback || joinError ? "room-code-feedback" : undefined
                      }
                      className="h-11 w-full min-w-[180px] rounded-xl border border-input bg-muted pl-3.5 pr-11 font-mono text-base font-bold tracking-widest text-foreground placeholder:font-sans placeholder:text-xs placeholder:font-medium placeholder:tracking-normal placeholder:text-muted-foreground sm:w-56 sm:text-sm"
                    />
                    {roomCode.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRoomCode("");
                          setCodeFeedback(null);
                          onClearJoinError?.();
                        }}
                        className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                        aria-label="방 코드 지우기"
                      >
                        <X aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    variant={roomCode.length === 5 && !joiningRoom ? "default" : "secondary"}
                    disabled={joiningRoom}
                    className={
                      roomCode.length === 5 && !joiningRoom
                        ? "h-11 shrink-0 rounded-xl px-4 text-xs font-bold"
                        : "h-11 shrink-0 rounded-xl border border-border px-4 text-xs font-bold text-foreground hover:border-primary/60 hover:bg-secondary/80"
                    }
                  >
                    {joiningRoom ? "확인 중..." : "방 입장하기"}
                  </Button>
                </div>
                {(joinError || codeFeedback) && (
                  <p
                    id="room-code-feedback"
                    role={joinError || codeFeedback?.kind === "error" ? "alert" : "status"}
                    className={
                      joinError || codeFeedback?.kind === "error"
                        ? "text-xs font-medium text-destructive"
                        : "text-xs font-medium text-muted-foreground"
                    }
                  >
                    {joinError ?? codeFeedback?.text}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* 전역 고정 토스트 (방 생성 중 · 에러 · 알림 모두 뷰포트 상단에서 즉시 인지) */}
        {activeToastMessage && (
          <div
            role={isErrorToast ? "alert" : "status"}
            className="fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 rounded-xl border border-border bg-card/95 px-4 py-3 text-sm text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-3">
              <span className={isErrorToast ? "font-semibold text-destructive" : "font-medium"}>
                {activeToastMessage}
              </span>
              {isAnyRoomCreating ? (
                onCancelCreateRoom && (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="min-h-10 shrink-0 px-3 text-xs font-bold"
                    onClick={onCancelCreateRoom}
                  >
                    취소
                  </Button>
                )
              ) : !loggingOut ? (
                <div className="flex shrink-0 items-center gap-1">
                  {isErrorToast && retryHandler && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="min-h-10 px-3 text-xs font-bold"
                      onClick={() => {
                        onClearActionError?.();
                        retryHandler();
                      }}
                    >
                      다시 시도
                    </Button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (actionError) onClearActionError?.();
                      if (actionNotice) onClearActionNotice?.();
                      setNotice(null);
                    }}
                    className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    aria-label="알림 닫기"
                  >
                    <X aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* 라이브 방송 무대 히어로 (LightRays + Floating Stage Sparks + Broadcast Stage Preview) */}
        <section className="relative isolate overflow-hidden bg-background text-foreground">
          {/* 배경 레이어 1: 무대 조명 그라데이션 & 원근 플로어 그리드 */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-30">
            {/* 상단·우측 웜 오렌지 무대 백라이트 */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(95% 80% at 74% 12%, rgba(255, 94, 43, 0.24) 0%, rgba(154, 52, 18, 0.13) 34%, rgba(17, 16, 16, 0) 68%), radial-gradient(70% 65% at 18% 92%, rgba(255, 138, 91, 0.12) 0%, rgba(17, 16, 16, 0) 62%)",
              }}
            />

            {/* 서서히 호흡하는 무대 스포트라이트 */}
            <div
              className="animate-hero-spotlight absolute left-1/2 -top-28 h-[420px] w-[780px] -translate-x-1/2 rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(255, 94, 43, 0.22) 0%, rgba(255, 180, 153, 0.08) 42%, transparent 72%)",
              }}
            />

            {/* 하단 원근 무대 플로어 그리드 */}
            <div
              className="absolute inset-x-0 bottom-0 h-[58%] overflow-hidden opacity-[0.34]"
              style={{
                perspective: "460px",
                maskImage:
                  "linear-gradient(to top, black 12%, rgba(0,0,0,0.45) 55%, transparent 95%)",
                WebkitMaskImage:
                  "linear-gradient(to top, black 12%, rgba(0,0,0,0.45) 55%, transparent 95%)",
              }}
            >
              <div
                className="absolute -inset-x-[30%] -bottom-12 h-[220%] origin-bottom"
                style={{
                  transform: "rotateX(64deg)",
                  backgroundImage:
                    "linear-gradient(to right, rgba(255, 154, 118, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 154, 118, 0.18) 1px, transparent 1px)",
                  backgroundSize: "64px 48px",
                }}
              />
            </div>

            {/* 하단 무대 수평선 글로우 라인 */}
            <div
              className="absolute inset-x-0 bottom-0 h-px opacity-50"
              style={{
                background:
                  "linear-gradient(90deg, transparent 5%, rgba(255, 94, 43, 0.65) 50%, transparent 95%)",
              }}
            />

            {/* 미세 필름 그레인 텍스처 (다크 밴딩 방지) */}
            <div
              className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
              }}
            />
          </div>

          {/* 배경 레이어 2: 상단 트러스 무대 라이트 레이 (LightRays) */}
          <LightRays
            className="-z-20 opacity-90"
            count={6}
            color="rgba(255, 110, 58, 0.22)"
            blur={42}
            speed={13}
            length="78%"
          />

          {/* 배경 레이어 3: 마우스에 반응하는 무대 불꽃 파티클 (Particles) */}
          <Particles
            className="pointer-events-none absolute inset-0 -z-20 h-full w-full"
            quantity={52}
            staticity={42}
            ease={60}
            size={0.75}
            color="#ff9d76"
            vy={-0.14}
          />

          {/* 가독성 스크림 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-background/80 via-background/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-background via-transparent to-background/25"
          />

          <div className="mx-auto grid min-h-[480px] max-w-6xl items-center gap-10 px-5 py-14 sm:min-h-[540px] sm:py-20 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="max-w-xl space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                MT · 송년회 · 워크샵 실시간 MC 무대
              </div>

              <h1 className="text-[clamp(1.85rem,8vw,2.4rem)] font-black leading-[1.15] tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
                단체 게임 준비,
                <br />
                <span className="inline-flex items-center whitespace-nowrap">
                  이거 하나로 끝내세요
                  <svg
                    viewBox="0 0 36 52"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className="ml-1.5 inline-block h-9 w-6 origin-bottom rotate-12 text-primary sm:ml-2 sm:h-14 sm:w-9"
                  >
                    <path
                      d="M11 6C11 2.68629 13.6863 0 17 0H21C24.3137 0 27 2.68629 27 6L24.5 31C24.2 33.8 21.9 36 19 36C16.1 36 13.8 33.8 13.5 31L11 6Z"
                      fill="currentColor"
                    />
                    <circle cx="19" cy="45.5" r="5.5" fill="currentColor" />
                  </svg>
                </span>
              </h1>

              <p className="max-w-md text-base leading-relaxed text-foreground/85 sm:text-lg">
                큰 화면에 띄우고 QR만 보여주면 팀 나누기, 실시간 전광판, 효과음, 인기 게임{" "}
                {TOTAL_GAMES_COUNT}종까지 전부 무료예요.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  size="lg"
                  disabled={isAnyRoomCreating || pendingAuthAction === "create-room"}
                  className="h-12 gap-2 px-6 text-sm font-bold shadow-[0_0_28px_rgba(255,94,43,0.32)]"
                  onClick={handleHeroCreateRoom}
                >
                  {creatingGameId === "__hero__"
                    ? "방 만드는 중..."
                    : pendingAuthAction === "create-room"
                      ? "로그인 상태 확인 중..."
                      : "무료로 방 만들기"}
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Button>
                {isLoggedIn && recentRoom ? (
                  <Button
                    size="lg"
                    variant="secondary"
                    className="h-12 gap-1.5 border border-border bg-secondary/90 px-5 text-sm font-semibold text-foreground hover:border-primary/50 hover:bg-secondary"
                    onClick={() =>
                      onResumeRoom
                        ? onResumeRoom(recentRoom.code)
                        : setNotice(`'${recentRoom.title}' 방(${recentRoom.code})을 이어서 엽니다.`)
                    }
                  >
                    최근 방 이어하기 ({recentRoom.code})
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    variant="secondary"
                    asChild
                    className="h-12 border border-border bg-secondary/85 px-5 text-sm font-semibold text-foreground backdrop-blur-sm hover:border-primary/40 hover:bg-secondary"
                  >
                    <Link
                      href="/play/free/chosung-quiz"
                      onClick={(e) => {
                        if (onOpenFreeGame) {
                          e.preventDefault();
                          onOpenFreeGame("chosung-quiz");
                        }
                      }}
                    >
                      초성 퀴즈 바로 체험
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            {/* 우측 라이브 전광판 무대 프리뷰 카드 (데스크탑) */}
            <div className="hidden lg:block" aria-hidden="true">
              <TiltedCard rotateAmplitude={5} scaleOnHover={1.015}>
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#171514]/90 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.65)] backdrop-blur-md">
                  <BorderBeam
                    size={160}
                    duration={9}
                    colorFrom="#ff5e2b"
                    colorTo="#ffb499"
                    borderWidth={1.5}
                  />

                  {/* 상단 방송 상태바 */}
                  <div className="flex items-center justify-between border-b border-white/8 pb-3.5">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/15 px-2 py-0.5 text-[11px] font-black tracking-wider text-primary">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        LIVE STAGE
                      </span>
                      <span className="font-mono text-xs font-bold text-foreground/75">#48291</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                      <QrCode className="h-3 w-3 text-primary" />
                      42명 참여 중
                    </span>
                  </div>

                  {/* 중앙 메인 퀴즈 전광판 */}
                  <div className="relative my-4 overflow-hidden rounded-xl border border-white/8 bg-gradient-to-b from-[#221d1b] to-[#141211] px-5 py-6 text-center">
                    <div
                      className="pointer-events-none absolute inset-x-0 -top-12 h-28 blur-2xl"
                      style={{
                        background:
                          "radial-gradient(ellipse at center, rgba(255, 94, 43, 0.28), transparent 70%)",
                      }}
                    />
                    <p className="text-[11px] font-bold tracking-widest text-primary/90">
                      ROUND 04 · 초성 퀴즈
                    </p>
                    <div className="mt-3 flex items-center justify-center gap-2.5">
                      {["ㅁ", "ㅇ", "ㅍ"].map((ch) => (
                        <span
                          key={ch}
                          className="inline-flex h-14 w-14 items-center justify-center rounded-xl border border-primary/35 bg-[#1b1715] text-2xl font-black text-foreground shadow-[0_6px_20px_rgba(255,94,43,0.18)]"
                        >
                          {ch}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
                      <Sparkles className="h-3 w-3" />
                      1팀 불꽃남자 정답! +200점
                    </div>
                  </div>

                  {/* 하단 실시간 팀 전광판 */}
                  <div className="space-y-2.5">
                    {[
                      { rank: "1", name: "1팀 불꽃남자", score: "1,420", pct: "92%", active: true },
                      {
                        rank: "2",
                        name: "2팀 야근요정",
                        score: "1,280",
                        pct: "78%",
                        active: false,
                      },
                      {
                        rank: "3",
                        name: "3팀 치킨먹자",
                        score: "1,150",
                        pct: "66%",
                        active: false,
                      },
                    ].map((team) => (
                      <div key={team.rank} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-2 font-bold text-foreground/90">
                            <span
                              className={
                                team.active
                                  ? "inline-flex h-5 w-5 items-center justify-center rounded-md bg-primary text-[11px] font-black text-primary-foreground"
                                  : "inline-flex h-5 w-5 items-center justify-center rounded-md bg-white/8 text-[11px] font-bold text-muted-foreground"
                              }
                            >
                              {team.rank}
                            </span>
                            {team.name}
                          </span>
                          <span className="font-mono text-xs font-bold text-foreground/80">
                            {team.score}점
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/6">
                          <div
                            className={
                              team.active
                                ? "h-full rounded-full bg-gradient-to-r from-primary to-[#ff9d76]"
                                : "h-full rounded-full bg-white/25"
                            }
                            style={{ width: team.pct }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TiltedCard>
            </div>
          </div>
        </section>

        {/* MC 3단계 진행 흐름 & 리허설 안심 스트립 (평이한 일상 한글 표현) */}
        <section className="border-y border-border bg-card/60">
          <div className="mx-auto grid max-w-6xl gap-4 px-5 py-6 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Tv aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">1. 방 열고 로봇 팀으로 리허설</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  구글 3초 로그인 후 혼자서도 가상 팀을 넣어 현장처럼 미리 연습할 수 있어요.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <QrCode aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">2. 큰 화면에 QR 띄우면 3초 입장</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  참가자는 앱 설치·로그인 없이 카메라로 QR만 찍으면 스마트폰 참여 화면이 열려요.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Sparkles aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">
                  3. 게임 순서표 · 전광판 · 효과음 한 번에
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Space 키 하나로 넘기면 인원이 다른 팀도 평균 점수로 공정하게 자동 계산돼요.
                </p>
                <button
                  type="button"
                  onClick={() => setGuideModalOpen(true)}
                  className="mt-1 inline-flex min-h-11 items-center rounded-lg text-xs font-bold text-foreground underline decoration-primary/70 underline-offset-4 transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-9"
                >
                  MC 단축키 가이드 보기
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-14 px-5 py-12 sm:py-16">
          {/* 모임 상황별 4그룹 필터 + 전체 게임·도구 검색 바 */}
          <section className="flex flex-col gap-3 border-b border-border pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="w-full text-xs font-bold text-muted-foreground sm:mr-1 sm:w-auto">
                어디서 하시나요?
              </span>
              {OCCASION_GROUPS.map((group) => (
                <button
                  key={group.id}
                  type="button"
                  aria-pressed={selectedOccasionGroup === group.id}
                  className={getChipClass(selectedOccasionGroup === group.id)}
                  onClick={() => updateOccasionGroup(group.id)}
                >
                  {group.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={(e) => updateSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== "Escape") return;
                    if (searchQuery) {
                      updateSearchQuery("");
                    } else {
                      e.currentTarget.blur();
                    }
                  }}
                  placeholder="게임 · 도구 검색"
                  aria-label="전체 게임 및 진행 도구 검색"
                  className="h-11 w-full rounded-full border border-border bg-secondary pl-9 pr-11 text-base text-foreground placeholder:text-xs placeholder:text-muted-foreground sm:h-10 sm:w-52 sm:text-xs"
                />
                {searchQuery.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => updateSearchQuery("")}
                    className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    aria-label="검색어 지우기"
                  >
                    <X aria-hidden="true" className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 items-center rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs text-muted-foreground sm:inline-flex"
                  >
                    /
                  </kbd>
                )}
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                게임 {totalVisibleGamesCount}종 · 도구 {totalVisibleToolsCount}종
              </span>
              <span aria-live="polite" aria-atomic="true" className="sr-only">
                {announcedFilterSummary}
              </span>
              {selectedCategory !== "all" && (
                <button
                  type="button"
                  onClick={() => updateCategory("all")}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full border border-primary/45 bg-accent px-3 text-xs font-bold text-accent-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-primary sm:min-h-10"
                  aria-label={`분류 필터 ${CATEGORY_LABELS[selectedCategory]} 해제`}
                >
                  <span>분류: {CATEGORY_LABELS[selectedCategory]}</span>
                  <X aria-hidden="true" className="h-3 w-3" />
                </button>
              )}
              {hasAnyActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-11 items-center rounded-lg px-2.5 text-xs font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary sm:min-h-10"
                >
                  초기화
                </button>
              )}
            </div>
            {shouldShowSection2 && (freeGames.length > 0 || freeTools.length > 0) && (
              <div className="flex items-center md:hidden">
                <a
                  href="#group-games"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-secondary px-3.5 text-xs font-bold text-foreground transition hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <span>단체 게임 {memberGames.length}종 바로가기</span>
                  <ChevronDown aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                </a>
              </div>
            )}
          </section>

          {/* 전체 검색/필터 결과 0건 통합 안내 */}
          {freeGames.length === 0 && freeTools.length === 0 && memberGames.length === 0 && (
            <section
              role="status"
              aria-live="polite"
              className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-6 py-14 text-center"
            >
              <p className="text-base font-bold text-foreground">
                {normalizedQuery
                  ? `‘${searchQuery.trim()}’에 맞는 게임이나 도구가 없습니다.`
                  : "선택한 필터 조건에 맞는 게임이나 도구가 없습니다."}
              </p>
              <p className="text-sm text-muted-foreground">
                다른 키워드로 검색하거나 필터를 초기화해 전체 {TOTAL_GAMES_COUNT}종 게임을
                살펴보세요.
              </p>
              <Button
                size="sm"
                variant="secondary"
                className="mt-1 min-h-11"
                onClick={resetFilters}
              >
                필터 초기화
              </Button>
            </section>
          )}

          {/* 섹션 1: 가입 없이 바로 쓰는 무료 몸풀기 게임 · 도구 (검색 중 0건이고 섹션 2에 결과가 있으면 자동 숨김) */}
          {(freeGames.length > 0 || freeTools.length > 0) && (
            <section id="icebreaking" className="scroll-mt-20 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-balance text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                    {freeGames.length === 0
                      ? "가입 없이 바로 쓰는 무료 진행 도구"
                      : "가입 없이 바로 쓰는 무료 몸풀기 게임"}
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {freeGames.length === 0
                      ? "큰 화면 타이머와 추첨 룰렛을 설치·로그인 없이 바로 띄워 진행하세요."
                      : "본격적인 레크레이션 전에 분위기를 가볍게 띄워보세요. 클릭 즉시 큰 화면으로 열립니다."}
                  </p>
                </div>
                <span className="text-xs font-bold text-muted-foreground">
                  {freeGames.length === 0
                    ? `무료 도구 ${freeTools.length}종`
                    : freeTools.length > 0
                      ? `무료 게임 ${freeGames.length}종 · 도구 ${freeTools.length}종`
                      : `무료 게임 ${freeGames.length}종`}
                </span>
              </div>

              {freeGames.length > 0 && (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {freeGames.map((game) => (
                    <TiltedCard key={game.id} className="h-full">
                      <Link
                        href={`/play/free/${game.id}`}
                        onClick={(e) => {
                          if (onOpenFreeGame) {
                            e.preventDefault();
                            onOpenFreeGame(game.id);
                          }
                        }}
                        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <GameThumbnail
                          gameId={game.id}
                          thumbnailUrl={game.thumbnailUrl}
                          alt={`${game.title} 플레이 화면`}
                        />
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <span className="block text-xs font-medium text-muted-foreground">
                              {getModeLabel(game.mode)}
                            </span>
                            <h3 className="mt-1 text-base font-extrabold tracking-tight text-foreground">
                              {game.title}
                            </h3>
                            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                              {game.description}
                            </p>
                          </div>
                          <div className="mt-5 flex items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs">
                            <span className="text-muted-foreground">
                              {game.durationMin}분 · {game.recommendedPlayers}
                            </span>
                            <span className="shrink-0 font-bold text-foreground/80 transition group-hover:text-primary group-focus-visible:text-primary">
                              바로 시작
                            </span>
                          </div>
                        </div>
                      </Link>
                    </TiltedCard>
                  ))}
                </div>
              )}

              {/* 무료 진행 도구 2종 분리 스트립 */}
              {freeTools.length > 0 && (
                <div className="grid gap-4 pt-2 sm:grid-cols-2">
                  {freeTools.map((tool) => (
                    <Link
                      key={tool.id}
                      href={`/play/free/${tool.id}`}
                      onClick={(e) => {
                        if (onOpenFreeGame) {
                          e.preventDefault();
                          onOpenFreeGame(tool.id);
                        }
                      }}
                      className="group flex items-center justify-between gap-4 rounded-2xl border border-border bg-card px-5 py-4 text-left transition hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <div>
                        <span className="text-xs font-bold text-muted-foreground">
                          무료 진행 도구
                        </span>
                        <h3 className="mt-0.5 text-base font-extrabold tracking-tight text-foreground">
                          {tool.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {tool.description}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-foreground/80 transition group-hover:text-primary group-focus-visible:text-primary">
                        바로 열기
                        <ArrowRight
                          aria-hidden="true"
                          className="h-3.5 w-3.5 transition group-hover:translate-x-0.5"
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 섹션 2: 로그인하면 무료로 열리는 QR 단체 게임 (전체 0건 또는 무료 검색 일치 전용 시 중복 숨김) */}
          {shouldShowSection2 && (
            <section id="group-games" className="scroll-mt-20 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-balance text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                    로그인하면 무료로 열리는 단체 · 예능 게임
                  </h2>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    구글 로그인 한 번이면 인원 제한 없이 실시간 전광판, 효과음 보드, 커스텀 퀴즈까지
                    전부 무료로 쓸 수 있어요.
                  </p>
                  {((selectedOccasionGroup !== "all" && activeGroup) || normalizedQuery) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      {selectedOccasionGroup !== "all" && activeGroup && (
                        <button
                          type="button"
                          onClick={() => updateOccasionGroup("all")}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/45 bg-accent px-3.5 text-xs font-bold text-accent-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-10"
                        >
                          <span>상황: {activeGroup.label}</span>
                          <X aria-hidden="true" className="h-3 w-3" />
                        </button>
                      )}
                      {normalizedQuery && (
                        <button
                          type="button"
                          onClick={() => updateSearchQuery("")}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/45 bg-accent px-3.5 text-xs font-bold text-accent-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-h-10"
                        >
                          <span>검색어: ‘{searchQuery.trim()}’</span>
                          <X aria-hidden="true" className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* 단일 축 분류 필터 (정확히 4개 이하 유지) */}
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "all", label: "전체 분류" },
                      { id: "speed", label: "스피드 · 버저" },
                      { id: "teamwork", label: "팀워크 · 심리" },
                      { id: "media", label: "음악 · 인물" },
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      aria-pressed={selectedCategory === cat.id}
                      className={getChipClass(selectedCategory === cat.id)}
                      onClick={() => updateCategory(cat.id)}
                    >
                      {cat.label}
                    </button>
                  ))}
                  <span className="ml-1 text-xs font-bold text-muted-foreground">
                    {memberGames.length}종
                  </span>
                  {selectedCategory !== "all" && (
                    <button
                      type="button"
                      onClick={() => updateCategory("all")}
                      className="inline-flex min-h-11 items-center rounded-lg px-2.5 text-xs font-bold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary sm:min-h-10"
                    >
                      분류 초기화
                    </button>
                  )}
                </div>
              </div>

              {memberGames.length === 0 ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-6 py-12 text-center"
                >
                  <p className="text-sm font-semibold text-foreground">
                    {normalizedQuery
                      ? `‘${searchQuery.trim()}’ 검색 결과 중 선택한 분류에 맞는 단체 게임이 없습니다.`
                      : "선택한 필터 조건에 맞는 단체 게임이 없습니다."}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {selectedCategory !== "all" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="min-h-11"
                        onClick={() => updateCategory("all")}
                      >
                        분류만 초기화
                      </Button>
                    )}
                    <Button size="sm" variant="outline" className="min-h-11" onClick={resetFilters}>
                      전체 필터 초기화
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <div id="member-games-grid" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {visibleMemberGames.map((game) => {
                      const isThisCreating = creatingGameId === game.id;
                      const cardBody = (
                        <>
                          <GameThumbnail
                            gameId={game.id}
                            thumbnailUrl={game.thumbnailUrl}
                            alt={`${game.title} 플레이 화면`}
                          />

                          <div className="flex flex-1 flex-col justify-between p-5">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-muted-foreground">
                                  {getModeLabel(game.mode)}
                                </span>
                                {RECOMMENDED_START_IDS.has(game.id) && (
                                  <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-accent-foreground">
                                    첫 진행 추천
                                  </span>
                                )}
                              </div>
                              <h3 className="mt-1.5 text-lg font-extrabold tracking-tight text-foreground">
                                {game.title}
                              </h3>
                              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                                {game.description}
                              </p>
                            </div>

                            {!isLoggedIn && (
                              <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                                <span className="text-muted-foreground">
                                  {game.durationMin}분 · {game.recommendedPlayers}
                                </span>
                                <span className="inline-flex items-center gap-1 font-bold text-foreground/80 transition group-hover:text-primary group-focus-visible:text-primary">
                                  {!isAuthLoading && (
                                    <Lock aria-hidden="true" className="h-3 w-3" />
                                  )}
                                  규칙 보기 · 열기
                                </span>
                              </div>
                            )}
                          </div>
                        </>
                      );

                      if (isLoggedIn) {
                        return (
                          <TiltedCard key={game.id} className="h-full">
                            <article
                              className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition-colors hover:border-primary focus-within:border-primary ${
                                isAnyRoomCreating ? "opacity-60" : ""
                              }`}
                            >
                              <button
                                type="button"
                                disabled={isAnyRoomCreating}
                                onClick={() => handleMemberGameClick(game)}
                                aria-label={`${game.title} 규칙 미리보기`}
                                className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary disabled:pointer-events-none"
                              >
                                {cardBody}
                              </button>
                              <div className="flex items-center justify-between gap-2 border-t border-border/60 px-5 py-2.5 text-xs">
                                <span className="text-muted-foreground">
                                  {game.durationMin}분 · {game.recommendedPlayers}
                                </span>
                                <button
                                  type="button"
                                  disabled={isAnyRoomCreating}
                                  onClick={() => handleDirectStartGameRoom(game)}
                                  className="inline-flex min-h-11 items-center rounded-lg px-2.5 font-bold text-foreground/85 transition hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary disabled:pointer-events-none sm:min-h-9"
                                >
                                  {isThisCreating ? "방 만드는 중..." : "바로 방 열기"}
                                </button>
                              </div>
                            </article>
                          </TiltedCard>
                        );
                      }

                      return (
                        <TiltedCard key={game.id} className="h-full">
                          <button
                            type="button"
                            disabled={isAnyRoomCreating}
                            onClick={() => handleMemberGameClick(game)}
                            className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-60"
                          >
                            {cardBody}
                          </button>
                        </TiltedCard>
                      );
                    })}
                  </div>

                  {canToggleMemberList && (
                    <div className="flex justify-center pt-2">
                      <Button
                        size="lg"
                        variant="secondary"
                        aria-expanded={showAllMemberGames}
                        aria-controls="member-games-grid"
                        className="h-11 gap-2 border border-border px-6 text-xs font-bold hover:border-primary/60"
                        onClick={() => setShowAllMemberGames((prev) => !prev)}
                      >
                        {showAllMemberGames ? (
                          <>
                            간단히 보기
                            <ChevronUp aria-hidden="true" className="h-4 w-4" />
                          </>
                        ) : (
                          <>
                            전체 {memberGames.length}종 게임 모두 보기
                            <ChevronDown aria-hidden="true" className="h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* 커스텀 퀴즈 스튜디오 독립 스포트라이트 (필터-그리드 흐름 방해 없이 하단 배치) */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card px-6 py-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Sparkles aria-hidden="true" className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-balance text-lg font-extrabold tracking-tight text-foreground">
                  우리 모임 사진 · 유튜브 곡으로 직접 문제 만들기
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  동기 얼굴 조각 맞히기, 우리 팀 TMI, 노래 1초 듣기 문제집을 커스텀 퀴즈
                  스튜디오에서 미리 만들어 방에서 바로 꺼내 쓸 수 있어요.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="secondary"
              className="min-h-11 shrink-0 gap-1.5 border border-border px-4 text-xs font-bold hover:border-primary/60"
              onClick={handleOpenStudioClick}
            >
              커스텀 퀴즈 스튜디오 열기
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Button>
          </section>

          {/* 현장 진행자 자주 묻는 질문 (접이식 FAQ) */}
          <section id="faq" className="scroll-mt-20 space-y-4">
            <div>
              <h2 className="text-xl font-black tracking-tight text-foreground">
                진행 전 자주 묻는 질문
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                무료 범위, 참가자 입장 방식, 사전 리허설까지 한 번에 확인하세요.
              </p>
            </div>
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
              {FAQ_ITEMS.map((item) => (
                <details key={item.q} className="group px-5 py-4">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-sm font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
                    <span>{item.q}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-muted-foreground transition group-open:rotate-180"
                    />
                  </summary>
                  <p className="pb-1 pt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* 하단 리허설 유도 마무리 CTA 밴드 (Peak-End 완성) */}
          <section className="rounded-2xl border border-border bg-card px-6 py-8 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-8">
            <div className="space-y-1.5">
              <h2 className="text-balance text-xl font-black tracking-tight text-foreground">
                행사 전 긴장되시나요? 로봇 팀으로 1분만 미리 리허설해 보세요
              </h2>
              <p className="text-sm text-muted-foreground">
                방 생성부터 QR 입장 화면, 효과음 보드, 누적 전광판까지 혼자서도 미리 눌러볼 수
                있어요.
              </p>
            </div>
            <Button
              size="lg"
              disabled={isAnyRoomCreating || pendingAuthAction === "create-room"}
              className="mt-5 h-12 shrink-0 gap-2 px-6 text-sm font-bold sm:mt-0"
              onClick={handleHeroCreateRoom}
            >
              {creatingGameId === "__hero__"
                ? "방 만드는 중..."
                : pendingAuthAction === "create-room"
                  ? "로그인 상태 확인 중..."
                  : "무료로 방 만들기"}
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Button>
          </section>
        </div>
      </main>

      {/* 미니멀 신뢰 푸터 (44px 터치 타겟 + 우측 하단 플로팅 위젯 안전 여백) */}
      <footer className="border-t border-border bg-card/40">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 pb-24 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:pb-20">
          <div className="flex flex-wrap items-center gap-3">
            <MoimpanLogo size="sm" />
            <span>100% 무료 한국형 MC · QR 레크레이션 플랫폼</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#icebreaking"
              onClick={(e) => handleAnchorNavigate(e, "icebreaking")}
              className="inline-flex min-h-11 items-center rounded-lg px-2.5 transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              무료 맛보기
            </a>
            <a
              href="#group-games"
              onClick={(e) => handleAnchorNavigate(e, "group-games")}
              className="inline-flex min-h-11 items-center rounded-lg px-2.5 transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              단체 게임
            </a>
            <a
              href="#faq"
              className="inline-flex min-h-11 items-center rounded-lg px-2.5 transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              자주 묻는 질문
            </a>
            <button
              type="button"
              onClick={handleOpenStudioClick}
              className="inline-flex min-h-11 items-center rounded-lg px-2.5 transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              커스텀 퀴즈
            </button>
            <a
              href="mailto:support@moimpan.kr"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 font-medium text-foreground transition hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Mail aria-hidden="true" className="h-3.5 w-3.5" />
              support@moimpan.kr
            </a>
          </div>
        </div>
      </footer>

      {/* 접근성 표준 Radix Dialog 로그인 + 선택한 게임 실제 진행 규칙 미리보기 모달 */}
      <Dialog
        open={Boolean(loginModalTarget)}
        onOpenChange={(open) => {
          if (!open) setLoginModalTarget(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-md border-0 bg-transparent p-0 shadow-none"
        >
          <TiltedCard rotateAmplitude={3.5} scaleOnHover={1.008}>
            <div className="relative grid gap-4 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
              <DialogClose
                aria-label="모달 닫기"
                className="absolute right-4 top-4 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </DialogClose>

              <DialogHeader className="space-y-2 pr-10 text-left">
                <div className="mb-1">
                  <MoimpanLogo size="sm" />
                </div>
                <DialogTitle className="text-xl font-black tracking-tight text-foreground">
                  {loginModalTarget?.title}
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                  {loginModalTarget?.game
                    ? `${loginModalTarget.game.description} (${getModeLabel(loginModalTarget.game.mode)} · ${loginModalTarget.game.durationMin}분 · ${loginModalTarget.game.recommendedPlayers})`
                    : (loginModalTarget?.description ??
                      `구글 로그인 한 번이면 ${TOTAL_GAMES_COUNT}종 전체 게임, 참여자 QR 실시간 연동, 누적 전광판, 커스텀 퀴즈까지 결제 없이 바로 열 수 있어요.`)}
                </DialogDescription>
              </DialogHeader>

              {loginModalTarget?.game && (
                <div className="space-y-3">
                  <div className="overflow-hidden rounded-xl border border-border">
                    <GameThumbnail
                      gameId={loginModalTarget.game.id}
                      thumbnailUrl={loginModalTarget.game.thumbnailUrl}
                      alt={`${loginModalTarget.game.title} 진행 화면 미리보기`}
                    />
                  </div>
                  <div className="space-y-1.5 rounded-xl border border-border bg-secondary/70 p-3.5 text-xs">
                    <p className="font-bold text-foreground">어떻게 진행하나요?</p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold text-foreground">MC 큰 화면:</span>{" "}
                      {getGameFlowPreview(loginModalTarget.game).mc}
                    </p>
                    <p className="text-muted-foreground">
                      <span className="font-semibold text-foreground">참가자 폰:</span>{" "}
                      {getGameFlowPreview(loginModalTarget.game).player}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-2 space-y-3">
                {isAuthLoading ? (
                  <Button size="lg" disabled className="h-12 w-full text-sm font-black">
                    로그인 상태 확인 중...
                  </Button>
                ) : isLoggedIn && loginModalTarget?.game ? (
                  <Button
                    size="lg"
                    disabled={isAnyRoomCreating}
                    onClick={handleConfirmModalGameRoom}
                    className="h-12 w-full gap-2 text-sm font-black"
                  >
                    {isAnyRoomCreating ? "방 만드는 중..." : "이 게임으로 방 만들기"}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    size="lg"
                    disabled={loginLoading}
                    onClick={() => void triggerGoogleLogin()}
                    className="h-12 w-full gap-2.5 text-sm font-black"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white">
                      <GoogleLogoIcon />
                    </span>
                    {loginLoading ? "구글 로그인으로 이동 중..." : "구글 계정으로 3초 만에 시작"}
                  </Button>
                )}
                <p className="text-center text-xs text-muted-foreground">
                  {isLoggedIn && loginModalTarget?.game
                    ? "방 생성 후 ‘로봇 팀 넣기’로 혼자 리허설할 수 있어요 · Space 키로 진행"
                    : "참가자는 로그인 필요 없음 · 진행자(MC)만 로그인하면 100% 무료"}
                </p>
              </div>
            </div>
          </TiltedCard>
        </DialogContent>
      </Dialog>

      {/* MC 단축키 · 현장 진행 빠른 가이드 모달 */}
      <Dialog open={guideModalOpen} onOpenChange={setGuideModalOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-md border-0 bg-transparent p-0 shadow-none"
        >
          <TiltedCard rotateAmplitude={3.5} scaleOnHover={1.008}>
            <div className="relative grid gap-4 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
              <DialogClose
                aria-label="가이드 닫기"
                className="absolute right-4 top-4 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </DialogClose>

              <DialogHeader className="space-y-2 pr-10 text-left">
                <div className="mb-1">
                  <MoimpanLogo size="sm" />
                </div>
                <DialogTitle className="text-xl font-black tracking-tight text-foreground">
                  MC 단축키 · 현장 진행 가이드
                </DialogTitle>
                <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                  빔프로젝터 앞에서 마우스 없이 키보드나 프레젠터 클리커만으로 매끄럽게 진행할 수
                  있어요.
                </DialogDescription>
              </DialogHeader>

              <ul className="space-y-2 rounded-xl border border-border bg-secondary/70 p-4 text-xs">
                {[
                  { key: "Space", desc: "다음 문제 · 정답 공개 · 라운드 진행" },
                  { key: "Q", desc: "참가자 QR 입장 코드 전체화면 띄우기" },
                  { key: "F", desc: "빔프로젝터 전체화면 전환" },
                  { key: "C", desc: "응원 점수 · ×2/×3 배수 보너스 즉시 반영" },
                  { key: "1~6", desc: "박수 · 딩동댕 · 땡 · 드럼롤 효과음 재생" },
                  { key: "리허설", desc: "방 설정에서 ‘로봇 팀 넣기’로 혼자 1분 미리 연습" },
                ].map((item) => (
                  <li key={item.key} className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">{item.desc}</span>
                    <kbd className="shrink-0 rounded-md border border-border bg-background px-2 py-0.5 font-mono text-xs font-bold text-foreground">
                      {item.key}
                    </kbd>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <Button
                  size="lg"
                  disabled={isAnyRoomCreating || pendingAuthAction === "create-room"}
                  onClick={() => {
                    setGuideModalOpen(false);
                    handleHeroCreateRoom();
                  }}
                  className="h-12 flex-1 gap-2 text-sm font-black"
                >
                  무료로 방 만들기
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => setGuideModalOpen(false)}
                  className="h-12 px-5 text-sm font-bold"
                >
                  닫기
                </Button>
              </div>
            </div>
          </TiltedCard>
        </DialogContent>
      </Dialog>

      {/* 첫 페이지 전용 플로팅 문의 위젯 */}
      <FeedbackWidget />
    </ClickSpark>
  );
}

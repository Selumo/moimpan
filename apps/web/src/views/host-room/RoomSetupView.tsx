"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  Play,
  Plus,
  QrCode,
  Shuffle,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { RECREATION_GAMES } from "@/entities/recreation/model/mock-data";
import {
  COVER_THEMES,
  GAME_CATEGORIES,
  PRESENTATION_TEMPLATES,
  STAGE_FONTS,
  TEAM_NAMING_SLIDE_ID,
  buildPresetGameConfig,
  createDefaultCover,
  createDefaultQrLobby,
  createDefaultReviewSlide,
  createDefaultTeamNamingSlide,
  createPresentationSlideFromTemplate,
  getGameCategory,
  isPresentationSlideId,
  isTeamNamingSlideId,
  type CoverSlideConfig,
  type CustomGameConfig,
  type CustomPresentationSlide,
  type CustomQuestionDraft,
  type GameCategoryId,
  type QrLobbySlideConfig,
  type ReviewSlideConfig,
  type TeamNamingSlideConfig,
} from "@/entities/recreation/model/presentation-deck";
import { DEFAULT_GAME_QUESTION_COUNTS } from "@/entities/recreation/model/question-bank";
import {
  FacePuzzleGrid,
  generateShuffledPuzzleOrder,
} from "@/entities/recreation/ui/FacePuzzleGrid";
import { GameThumbnail } from "@/entities/recreation/ui/GameThumbnail";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { QRCode, QRCodeSvg } from "@/shared/ui/primitives/qr-code";
import { RoomFullTestModal } from "./RoomFullTestModal";

interface RoomSetupSnapshot {
  id: string;
  code: string;
  title: string;
  mode: "team" | "solo";
  status: "lobby" | "hub" | "stage" | "podium" | "closed";
  cueSheet: string[];
  activeGameState?: {
    coverSlide?: CoverSlideConfig;
    qrLobbySlide?: QrLobbySlideConfig;
    reviewSlide?: ReviewSlideConfig;
    teamNamingSlide?: TeamNamingSlideConfig;
    customGames?: Record<string, CustomGameConfig>;
    customSlides?: Record<string, CustomPresentationSlide>;
    gameCounts?: Record<string, number>;
    [key: string]: unknown;
  };
  teams: Array<{
    id: string;
    name: string;
    score: number;
    members: number;
  }>;
  participants?: Array<{
    id: string;
    teamId: string | null;
    nickname: string;
  }>;
}

type SelectedSlide = "cover" | "qr-lobby" | "review" | number;
type AddModalTab = "all" | "ppt" | Exclude<GameCategoryId, "all">;

export function RoomSetupView({ roomCode }: { roomCode: string }) {
  const router = useRouter();
  const [room, setRoom] = React.useState<RoomSetupSnapshot | null>(null);
  const [title, setTitle] = React.useState("");
  const [mode, setMode] = React.useState<"team" | "solo">("team");

  const [cover, setCover] = React.useState<CoverSlideConfig>(() => createDefaultCover(""));
  const [qrLobby, setQrLobby] = React.useState<QrLobbySlideConfig>(() => createDefaultQrLobby());
  const [reviewSlide, setReviewSlide] = React.useState<ReviewSlideConfig>(() =>
    createDefaultReviewSlide()
  );
  const [teamNamingSlide, setTeamNamingSlide] = React.useState<TeamNamingSlideConfig>(() =>
    createDefaultTeamNamingSlide()
  );
  const [customGames, setCustomGames] = React.useState<Record<string, CustomGameConfig>>({});
  const [customSlides, setCustomSlides] = React.useState<Record<string, CustomPresentationSlide>>(
    {}
  );

  const [selectedSlide, setSelectedSlide] = React.useState<SelectedSlide>("cover");
  const [selectedQuestionIdx, setSelectedQuestionIdx] = React.useState<number | "intro">("intro");

  const [addModalOpen, setAddModalOpen] = React.useState(false);
  const [addModalTab, setAddModalTab] = React.useState<AddModalTab>("all");
  const [rightPanelOpen, setRightPanelOpen] = React.useState(true);
  const [teamModalOpen, setTeamModalOpen] = React.useState(false);
  const [testMode, setTestMode] = React.useState<"full" | "single" | null>(null);

  const [newTeamName, setNewTeamName] = React.useState("");
  const [editingTeamId, setEditingTeamId] = React.useState<string | null>(null);
  const [editingTeamName, setEditingTeamName] = React.useState("");
  const [savedToast, setSavedToast] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const origin = React.useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "https://moimpan.kr"
  );

  React.useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await fetch(`/api/v1/rooms/${roomCode}`);
        const json = (await res.json()) as {
          ok: boolean;
          data?: RoomSetupSnapshot;
          error?: { message: string };
        };
        if (!active) return;
        if (!json.ok || !json.data) {
          setError(json.error?.message ?? "행사를 찾을 수 없습니다.");
          return;
        }
        const data = json.data;
        setRoom(data);
        setTitle(data.title);
        setMode(data.mode);
        setCover({
          ...createDefaultCover(data.title),
          ...data.activeGameState?.coverSlide,
        });
        setQrLobby({
          ...createDefaultQrLobby(),
          ...data.activeGameState?.qrLobbySlide,
        });
        setReviewSlide({
          ...createDefaultReviewSlide(),
          ...data.activeGameState?.reviewSlide,
        });
        setTeamNamingSlide({
          ...createDefaultTeamNamingSlide(),
          ...data.activeGameState?.teamNamingSlide,
        });
        setCustomSlides(data.activeGameState?.customSlides ?? {});

        // 큐시트 게임별 기본 프리셋 자동 채우기
        const savedGames = data.activeGameState?.customGames ?? {};
        const hydrated: Record<string, CustomGameConfig> = { ...savedGames };
        for (const gid of data.cueSheet) {
          if (!isPresentationSlideId(gid) && !isTeamNamingSlideId(gid) && !hydrated[gid]) {
            hydrated[gid] = buildPresetGameConfig(gid, data.activeGameState?.gameCounts?.[gid]);
          }
        }
        setCustomGames(hydrated);
        setError(null);
      } catch {
        if (active) setError("서버 연결에 실패했습니다.");
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [roomCode]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAddModalOpen(false);
        setTeamModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const flashSaved = React.useCallback(() => {
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 1500);
  }, []);

  const patchRoom = React.useCallback(
    async (payload: Record<string, unknown>) => {
      const res = await fetch(`/api/v1/rooms/${roomCode}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; data?: RoomSetupSnapshot };
      if (json.ok && json.data) {
        setRoom(json.data);
        flashSaved();
      }
    },
    [flashSaved, roomCode]
  );

  const persistDeck = React.useCallback(
    async (overrides?: {
      cover?: CoverSlideConfig;
      qrLobby?: QrLobbySlideConfig;
      reviewSlide?: ReviewSlideConfig;
      teamNamingSlide?: TeamNamingSlideConfig;
      customGames?: Record<string, CustomGameConfig>;
      customSlides?: Record<string, CustomPresentationSlide>;
      cueSheet?: string[];
      title?: string;
      mode?: "team" | "solo";
    }) => {
      if (!room) return;
      const nextCover = overrides?.cover ?? cover;
      const nextQrLobby = overrides?.qrLobby ?? qrLobby;
      const nextReview = overrides?.reviewSlide ?? reviewSlide;
      const nextTeamNaming = overrides?.teamNamingSlide ?? teamNamingSlide;
      const nextGames = overrides?.customGames ?? customGames;
      const nextSlides = overrides?.customSlides ?? customSlides;
      const counts: Record<string, number> = {};
      for (const [gid, cfg] of Object.entries(nextGames)) {
        counts[gid] = cfg.questions.length;
      }
      await patchRoom({
        title: (overrides?.title ?? title).trim() || room.title,
        mode: overrides?.mode ?? mode,
        cueSheet: overrides?.cueSheet ?? room.cueSheet,
        activeGameState: {
          ...room.activeGameState,
          coverSlide: nextCover,
          qrLobbySlide: nextQrLobby,
          reviewSlide: nextReview,
          teamNamingSlide: nextTeamNaming,
          customGames: nextGames,
          customSlides: nextSlides,
          gameCounts: counts,
        },
      });
    },
    [
      cover,
      customGames,
      customSlides,
      mode,
      patchRoom,
      qrLobby,
      reviewSlide,
      room,
      teamNamingSlide,
      title,
    ]
  );

  const handleMoveItem = async (index: number, direction: -1 | 1) => {
    if (!room) return;
    const target = index + direction;
    if (target < 0 || target >= room.cueSheet.length) return;
    const next = [...room.cueSheet];
    const tmp = next[index]!;
    next[index] = next[target]!;
    next[target] = tmp;
    setSelectedSlide(target);
    await persistDeck({ cueSheet: next });
  };

  const handleAddGame = async (gameId: string) => {
    if (!room) return;
    const nextCue = [...room.cueSheet, gameId];
    const nextGames = customGames[gameId]
      ? customGames
      : { ...customGames, [gameId]: buildPresetGameConfig(gameId) };
    setCustomGames(nextGames);
    setAddModalOpen(false);
    setSelectedSlide(nextCue.length - 1);
    setSelectedQuestionIdx("intro");
    await persistDeck({ customGames: nextGames, cueSheet: nextCue });
  };

  const handleAddPresentationSlide = async (templateId: string) => {
    if (!room) return;
    const slide = createPresentationSlideFromTemplate(templateId);
    const nextCue = [...room.cueSheet, slide.id];
    const nextSlides = { ...customSlides, [slide.id]: slide };
    setCustomSlides(nextSlides);
    setAddModalOpen(false);
    setSelectedSlide(nextCue.length - 1);
    await persistDeck({ customSlides: nextSlides, cueSheet: nextCue });
  };

  const handleAddTeamNamingSlide = async () => {
    if (!room) return;
    const existingIdx = room.cueSheet.findIndex((id) => isTeamNamingSlideId(id));
    if (existingIdx !== -1) {
      setAddModalOpen(false);
      setSelectedSlide(existingIdx);
      return;
    }
    const nextCue = [TEAM_NAMING_SLIDE_ID, ...room.cueSheet];
    setAddModalOpen(false);
    setSelectedSlide(0);
    await persistDeck({ cueSheet: nextCue });
  };

  const handleRemoveItem = async (index: number) => {
    if (!room) return;
    const nextCue = room.cueSheet.filter((_, i) => i !== index);
    if (typeof selectedSlide === "number") {
      setSelectedSlide(
        nextCue.length === 0 ? "cover" : Math.max(0, Math.min(selectedSlide, nextCue.length - 1))
      );
    }
    setSelectedQuestionIdx(0);
    await persistDeck({ cueSheet: nextCue });
  };

  const updateGameConfig = (
    gameId: string,
    updater: (prev: CustomGameConfig) => CustomGameConfig
  ) => {
    setCustomGames((prev) => {
      const currentCfg = prev[gameId] ?? buildPresetGameConfig(gameId);
      return { ...prev, [gameId]: updater(currentCfg) };
    });
  };

  const updateQuestionField = (
    gameId: string,
    qIdx: number,
    patch: Partial<CustomQuestionDraft>
  ) => {
    updateGameConfig(gameId, (cfg) => ({
      ...cfg,
      questions: cfg.questions.map((q, i) => (i === qIdx ? { ...q, ...patch } : q)),
    }));
  };

  const updatePresentationSlide = (slideId: string, patch: Partial<CustomPresentationSlide>) => {
    setCustomSlides((prev) => {
      const cur = prev[slideId];
      if (!cur) return prev;
      return { ...prev, [slideId]: { ...cur, ...patch } };
    });
  };

  const handleResetGamePreset = async (gameId: string, count: number) => {
    const preset = buildPresetGameConfig(gameId, count);
    const nextGames = { ...customGames, [gameId]: preset };
    setCustomGames(nextGames);
    setSelectedQuestionIdx(0);
    await persistDeck({ customGames: nextGames });
  };

  const handleAddQuestionToGame = (gameId: string) => {
    updateGameConfig(gameId, (cfg) => {
      const nextQ: CustomQuestionDraft = {
        id: `q-${Date.now()}`,
        prompt: gameId === "chosung-quiz" ? "ㄱㅊㅉㄱ" : "새 문제를 직접 입력하세요",
        clue: gameId === "chosung-quiz" ? "음식 · 직접 입력한 문제" : undefined,
        answer: "정답 입력",
        hint: "추가 힌트 입력",
      };
      setSelectedQuestionIdx(cfg.questions.length);
      return { ...cfg, questions: [...cfg.questions, nextQ] };
    });
  };

  const handleDeleteQuestion = (gameId: string, qIdx: number) => {
    updateGameConfig(gameId, (cfg) => {
      if (cfg.questions.length <= 1) return cfg;
      const filtered = cfg.questions.filter((_, i) => i !== qIdx);
      setSelectedQuestionIdx(Math.max(0, Math.min(qIdx, filtered.length - 1)));
      return { ...cfg, questions: filtered };
    });
  };

  const handleUploadQuestionImage = (gameId: string, qIdx: number, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        const currentCfg = customGames[gameId] ?? buildPresetGameConfig(gameId);
        const autoOrder = gameId === "face-crop" ? generateShuffledPuzzleOrder(3) : undefined;
        const nextGames = {
          ...customGames,
          [gameId]: {
            ...currentCfg,
            questions: currentCfg.questions.map((q, i) =>
              i === qIdx
                ? { ...q, imageUrl: dataUrl, ...(autoOrder ? { puzzleOrder: autoOrder } : {}) }
                : q
            ),
          },
        };
        setCustomGames(nextGames);
        void persistDeck({ customGames: nextGames });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // 팀 관리 액션
  const handleAddTeam = async () => {
    if (!newTeamName.trim()) return;
    const res = await fetch(`/api/v1/rooms/${roomCode}/teams`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newTeamName.trim() }),
    });
    const json = (await res.json()) as { ok: boolean; data?: RoomSetupSnapshot };
    if (json.ok && json.data) {
      setRoom(json.data);
      setNewTeamName("");
      flashSaved();
    }
  };

  const handleRandomTeamNames = async () => {
    const res = await fetch(`/api/v1/rooms/${roomCode}/teams/randomize-names`, {
      method: "POST",
    });
    const json = (await res.json()) as { ok: boolean; data?: RoomSetupSnapshot };
    if (json.ok && json.data) {
      setRoom(json.data);
      flashSaved();
    }
  };

  const handleRenameTeam = async (teamId: string) => {
    if (!editingTeamName.trim()) {
      setEditingTeamId(null);
      return;
    }
    const res = await fetch(`/api/v1/rooms/${roomCode}/teams/${teamId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editingTeamName.trim() }),
    });
    const json = (await res.json()) as { ok: boolean; data?: RoomSetupSnapshot };
    if (json.ok && json.data) {
      setRoom(json.data);
      flashSaved();
    }
    setEditingTeamId(null);
  };

  const handleDeleteTeam = async (teamId: string) => {
    const res = await fetch(`/api/v1/rooms/${roomCode}/teams/${teamId}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { ok: boolean; data?: RoomSetupSnapshot };
    if (json.ok && json.data) {
      setRoom(json.data);
      flashSaved();
    }
  };

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] p-6 text-zinc-900">
        <p className="text-base font-black">{error}</p>
        <Button
          className="mt-4 bg-zinc-900 text-white hover:bg-zinc-800"
          onClick={() => router.push("/rooms")}
        >
          내 행사 목록으로
        </Button>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] text-sm text-zinc-500">
        프리젠테이션 에디터를 불러오는 중...
      </div>
    );
  }

  const joinUrl = `${origin}/play/${room.code}`;
  const activeCueId = typeof selectedSlide === "number" ? room.cueSheet[selectedSlide] : null;
  const activeIsPpt = activeCueId ? isPresentationSlideId(activeCueId) : false;
  const activeIsTeamNaming = activeCueId ? isTeamNamingSlideId(activeCueId) : false;
  const activePptSlide = activeCueId && activeIsPpt ? (customSlides[activeCueId] ?? null) : null;
  const activeGameId = activeCueId && !activeIsPpt && !activeIsTeamNaming ? activeCueId : null;
  const activeGameConfig = activeGameId
    ? (customGames[activeGameId] ?? buildPresetGameConfig(activeGameId))
    : null;
  const numericQIdx = typeof selectedQuestionIdx === "number" ? selectedQuestionIdx : 0;
  const activeQuestion =
    activeGameConfig?.questions[numericQIdx] ?? activeGameConfig?.questions[0] ?? null;
  const activeGameRules =
    activeGameConfig?.rules && activeGameConfig.rules.length > 0
      ? activeGameConfig.rules
      : activeGameConfig
        ? [
            `총 ${activeGameConfig.questions.length}문제가 연속 출제됩니다`,
            activeGameConfig.ruleGuide || "문제를 확인하고 진행하세요",
          ]
        : [];

  const coverTheme = COVER_THEMES.find((t) => t.id === cover.theme) ?? COVER_THEMES[0]!;
  const activeCoverAccent = cover.customAccent || coverTheme.accentHex;
  const activeStageFont =
    STAGE_FONTS.find((f) => f.id === (cover.font ?? "gmarket")) ?? STAGE_FONTS[0]!;
  const totalSlidesCount =
    1 + (qrLobby.enabled ? 1 : 0) + room.cueSheet.length + (reviewSlide.enabled ? 1 : 0);

  return (
    <div className="admin-surface flex h-screen flex-col overflow-hidden bg-[#F3F4F6] text-zinc-900 antialiased">
      {/* 상단 PPT 에디터 화이트 툴바 */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/rooms")}
            className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> 내 행사
          </button>
          <span className="h-4 w-px bg-zinc-200" />
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setCover((c) => ({ ...c, title: e.target.value }));
            }}
            onBlur={() => void persistDeck({ cover: { ...cover, title }, title })}
            className="w-44 truncate rounded-md border border-transparent px-2 py-1 text-sm font-black text-zinc-950 hover:border-zinc-300 focus:border-zinc-900 focus:outline-none sm:w-64"
          />
          <span className="hidden rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] font-bold text-zinc-500 sm:inline">
            #{room.code}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              <Check className="h-3.5 w-3.5" /> 저장됨
            </span>
          )}
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 border-zinc-300 bg-white text-xs font-semibold text-zinc-800 hover:bg-zinc-100"
            onClick={() => setTeamModalOpen(true)}
          >
            <Users className="h-3.5 w-3.5" /> 팀 세팅 ({room.teams.length}팀)
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 border-zinc-300 bg-white text-xs font-bold text-zinc-900 hover:bg-zinc-100"
            onClick={() => void persistDeck()}
          >
            저장
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 border-zinc-300 bg-white text-xs font-bold text-zinc-900 hover:bg-zinc-100"
            onClick={async () => {
              await persistDeck();
              setTestMode("full");
            }}
          >
            <Play className="h-3 w-3" /> 전체 테스트
          </Button>
          <Button
            size="sm"
            className="h-8 gap-1.5 bg-[#FF5E2B] text-xs font-bold text-white hover:bg-[#e54e1f]"
            onClick={async () => {
              await persistDeck();
              const firstGame = room.cueSheet.find(
                (id) => !isPresentationSlideId(id) && !isTeamNamingSlideId(id)
              );
              await patchRoom({
                status: "stage",
                activeGameId: firstGame ?? "chosung-quiz",
              });
              router.push(`/host/${room.code}`);
            }}
          >
            <Play className="h-3 w-3" /> 현장 시작 (QR)
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 gap-1.5 border-zinc-300 bg-white text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
            onClick={() => setRightPanelOpen((v) => !v)}
            title={rightPanelOpen ? "속성 패널 닫기" : "속성 패널 열기"}
          >
            {rightPanelOpen ? (
              <PanelRightClose className="h-3.5 w-3.5" />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" />
            )}
            <span className="hidden lg:inline">속성</span>
          </Button>
        </div>
      </header>

      {/* 본문: 좌측 슬라이드 썸네일 덱 + 우측 WYSIWYG 16:9 프리젠테이션 캔버스 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 좌측 PPT 슬라이드 패널 */}
        <aside className="flex w-68 shrink-0 flex-col border-r border-zinc-200 bg-white">
          <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
            <div>
              <p className="text-xs font-black text-zinc-900">슬라이드 ({totalSlidesCount})</p>
              <p className="text-[11px] text-zinc-500">표지 · QR · 게임 · 평점</p>
            </div>
            <Button
              size="sm"
              className="h-7 gap-1 bg-zinc-900 px-2.5 text-[11px] font-bold text-white hover:bg-zinc-800"
              onClick={() => {
                setAddModalTab("all");
                setAddModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> 추가
            </Button>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3">
            {/* SLIDE 1: 표지 / 썸네일 (QR 내장) */}
            <button
              type="button"
              onClick={() => setSelectedSlide("cover")}
              className={`group w-full rounded-xl border-2 p-2 text-left transition ${
                selectedSlide === "cover"
                  ? "border-zinc-900 bg-zinc-50"
                  : "border-zinc-200 bg-white hover:border-zinc-300"
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-zinc-500">
                <span>SLIDE 1</span>
                <span className="rounded bg-zinc-200/80 px-1.5 py-0.5 text-zinc-700">
                  표지 {cover.showQr !== false ? "· QR" : ""}
                </span>
              </div>
              <div
                className={`relative flex aspect-video w-full items-center justify-between overflow-hidden rounded-lg p-3 text-white ${coverTheme.bgClass}`}
              >
                {cover.theme === "photo" && (
                  <img
                    src="/images/hero-recreation.jpg"
                    alt="표지 배경"
                    className="absolute inset-0 h-full w-full object-cover opacity-35"
                  />
                )}
                <div className="relative z-10 min-w-0 flex-1 pr-2 text-left">
                  <p className={`truncate text-[8px] font-bold ${coverTheme.accentClass}`}>
                    {cover.badge}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] font-black leading-tight">
                    {cover.title || title}
                  </p>
                </div>
                {cover.showQr !== false && (
                  <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-white p-1 text-zinc-900">
                    <QrCode className="h-7 w-7" />
                  </div>
                )}
              </div>
            </button>

            {/* SLIDE 2: QR 입장 · 참가 현황 슬라이드 */}
            <div
              onClick={() => setSelectedSlide("qr-lobby")}
              className={`cursor-pointer rounded-xl border-2 p-2 transition ${
                selectedSlide === "qr-lobby"
                  ? "border-zinc-900 bg-zinc-50"
                  : "border-zinc-200 bg-white hover:border-zinc-300"
              } ${!qrLobby.enabled ? "opacity-55" : ""}`}
            >
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-zinc-500">
                <span>SLIDE 2 · QR 참가 현황</span>
                <button
                  type="button"
                  title={qrLobby.enabled ? "슬라이드 숨기기" : "슬라이드 표시"}
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = { ...qrLobby, enabled: !qrLobby.enabled };
                    setQrLobby(next);
                    void persistDeck({ qrLobby: next });
                  }}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900"
                >
                  {qrLobby.enabled ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                </button>
              </div>
              <div className="flex aspect-video w-full items-center justify-between rounded-lg bg-[#111010] p-3 text-white">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white p-1 text-zinc-900">
                  <QrCode className="h-8 w-8" />
                </div>
                <div className="min-w-0 flex-1 pl-2.5 text-left">
                  <p className="font-mono text-[9px] font-bold text-[#FF5E2B]">#{room.code}</p>
                  <p className="mt-0.5 truncate text-[11px] font-black">실시간 참가 · 팀 현황</p>
                  <p className="text-[9px] text-zinc-400">
                    {room.participants?.length ?? 0}명 · {room.teams.length}팀
                  </p>
                </div>
              </div>
            </div>

            {/* SLIDE 3 ~ N: 게임 & PPT 슬라이드 */}
            {room.cueSheet.map((itemId, idx) => {
              const active = selectedSlide === idx;
              const slideNumber = idx + (qrLobby.enabled ? 3 : 2);
              const isPpt = isPresentationSlideId(itemId);
              const isTeamNaming = isTeamNamingSlideId(itemId);

              if (isTeamNaming) {
                return (
                  <div
                    key={`${itemId}-${idx}`}
                    onClick={() => setSelectedSlide(idx)}
                    className={`cursor-pointer rounded-xl border-2 p-2 transition ${
                      active
                        ? "border-zinc-900 bg-zinc-50"
                        : "border-zinc-200 bg-white hover:border-zinc-300"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-zinc-500">
                      <span>SLIDE {slideNumber} · 팀명 정하기</span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleMoveItem(idx, -1);
                          }}
                          className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === room.cueSheet.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleMoveItem(idx, 1);
                          }}
                          className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleRemoveItem(idx);
                          }}
                          className="rounded p-0.5 text-zinc-400 hover:bg-red-100 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex aspect-video w-full flex-col justify-between rounded-lg bg-gradient-to-br from-[#1C1410] to-[#111010] p-2.5 text-white">
                      <span className="font-mono text-[8px] font-black text-[#FF5E2B]">
                        TEAM BUILDING
                      </span>
                      <div className="grid grid-cols-2 gap-1">
                        {room.teams.slice(0, 4).map((t) => (
                          <span
                            key={t.id}
                            className="truncate rounded bg-white/10 px-1.5 py-0.5 text-center text-[8px] font-bold"
                          >
                            {t.name}
                          </span>
                        ))}
                      </div>
                      <p className="truncate text-center text-[9px] font-black">
                        {teamNamingSlide.title}
                      </p>
                    </div>
                  </div>
                );
              }

              if (isPpt) {
                const slide = customSlides[itemId];
                const pptTheme =
                  COVER_THEMES.find((t) => t.id === slide?.theme) ?? COVER_THEMES[0]!;
                return (
                  <div
                    key={`${itemId}-${idx}`}
                    onClick={() => setSelectedSlide(idx)}
                    className={`cursor-pointer rounded-xl border-2 p-2 transition ${
                      active
                        ? "border-zinc-900 bg-zinc-50"
                        : "border-zinc-200 bg-white hover:border-zinc-300"
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-zinc-500">
                      <span>SLIDE {slideNumber} · PPT</span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleMoveItem(idx, -1);
                          }}
                          className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === room.cueSheet.length - 1}
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleMoveItem(idx, 1);
                          }}
                          className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void handleRemoveItem(idx);
                          }}
                          className="rounded p-0.5 text-zinc-400 hover:bg-red-100 hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div
                      className={`flex aspect-video w-full flex-col items-center justify-center rounded-lg p-3 text-center text-white ${pptTheme.bgClass}`}
                    >
                      <p className={`text-[8px] font-bold ${pptTheme.accentClass}`}>
                        {slide?.badge ?? "PPT"}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] font-black leading-tight">
                        {slide?.title ?? "프레젠테이션 슬라이드"}
                      </p>
                    </div>
                  </div>
                );
              }

              const cfg = customGames[itemId] ?? buildPresetGameConfig(itemId);
              return (
                <div
                  key={`${itemId}-${idx}`}
                  onClick={() => {
                    setSelectedSlide(idx);
                    setSelectedQuestionIdx("intro");
                  }}
                  className={`cursor-pointer rounded-xl border-2 p-2 transition ${
                    active
                      ? "border-zinc-900 bg-zinc-50"
                      : "border-zinc-200 bg-white hover:border-zinc-300"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-zinc-500">
                    <span>
                      SLIDE {slideNumber} · {cfg.questions.length}문제
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleMoveItem(idx, -1);
                        }}
                        className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === room.cueSheet.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleMoveItem(idx, 1);
                        }}
                        className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleRemoveItem(idx);
                        }}
                        className="rounded p-0.5 text-zinc-400 hover:bg-red-100 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-lg border border-zinc-200">
                    <GameThumbnail gameId={itemId} alt={cfg.title} />
                  </div>
                  <p className="mt-1.5 truncate text-xs font-black text-zinc-900">{cfg.title}</p>
                </div>
              );
            })}

            {/* LAST SLIDE: 마지막 평점 남기기 슬라이드 */}
            <div
              onClick={() => setSelectedSlide("review")}
              className={`cursor-pointer rounded-xl border-2 p-2 transition ${
                selectedSlide === "review"
                  ? "border-zinc-900 bg-zinc-50"
                  : "border-zinc-200 bg-white hover:border-zinc-300"
              } ${!reviewSlide.enabled ? "opacity-55" : ""}`}
            >
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold text-zinc-500">
                <span>LAST · 평점 남기기</span>
                <button
                  type="button"
                  title={reviewSlide.enabled ? "엔딩 평점 숨기기" : "엔딩 평점 표시"}
                  onClick={(e) => {
                    e.stopPropagation();
                    const next = { ...reviewSlide, enabled: !reviewSlide.enabled };
                    setReviewSlide(next);
                    void persistDeck({ reviewSlide: next });
                  }}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900"
                >
                  {reviewSlide.enabled ? (
                    <Eye className="h-3 w-3" />
                  ) : (
                    <EyeOff className="h-3 w-3" />
                  )}
                </button>
              </div>
              <div className="flex aspect-video w-full flex-col items-center justify-center rounded-lg bg-gradient-to-br from-[#1C1613] to-[#111010] p-3 text-center text-white">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-3 w-3 fill-amber-400" />
                  ))}
                </div>
                <p className="mt-1.5 line-clamp-1 text-[11px] font-black">{reviewSlide.title}</p>
                <p className="text-[9px] text-zinc-400">진행자 & 모임판 평점 QR</p>
              </div>
            </div>
          </div>

          <div className="border-t border-zinc-200 p-3">
            <Button
              className="w-full gap-1.5 bg-zinc-900 text-xs font-bold text-white hover:bg-zinc-800"
              onClick={() => {
                setAddModalTab("all");
                setAddModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> 추가
            </Button>
          </div>
        </aside>

        {/* 중앙 메인: WYSIWYG 16:9 프리젠테이션 캔버스 */}
        <main
          className="flex flex-1 flex-col items-center justify-between overflow-y-auto p-6"
          style={{ fontFamily: activeStageFont.fontFamily }}
        >
          {selectedSlide === "cover" ? (
            /* SLIDE 1: 표지 + QR 내장 에디터 (상단 테마/옵션은 우측 속성 패널로 이동) */
            <div className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-3">
              <div className="flex w-full items-center justify-between">
                <div>
                  <h2 className="text-sm font-black text-zinc-900">
                    SLIDE 1 · 표지 {cover.showQr !== false ? "(QR 내장)" : ""}
                  </h2>
                  <p className="text-xs text-zinc-500">
                    글자를 클릭해 바로 수정하고, 테마·폰트·QR 설정은 오른쪽 패널에서 조절하세요.
                  </p>
                </div>
              </div>

              {/* 16:9 표지 캔버스 */}
              <div
                className={`relative flex aspect-video w-full items-center justify-between gap-8 overflow-hidden rounded-2xl border border-zinc-300 p-10 shadow-xl ${coverTheme.bgClass} ${
                  coverTheme.isLight ? "text-zinc-950" : "text-white"
                }`}
              >
                {cover.theme === "photo" && (
                  <>
                    <img
                      src="/images/hero-recreation.jpg"
                      alt="표지 배경"
                      className="absolute inset-0 h-full w-full object-cover opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/50" />
                  </>
                )}

                <div
                  className={`relative z-10 flex flex-1 flex-col gap-4 ${
                    cover.showQr !== false ? "items-start text-left" : "items-center text-center"
                  }`}
                >
                  <input
                    value={cover.badge}
                    onChange={(e) => setCover((c) => ({ ...c, badge: e.target.value }))}
                    onBlur={() => void persistDeck()}
                    style={{ color: activeCoverAccent }}
                    className={`w-full max-w-md rounded-lg border border-transparent bg-transparent font-mono text-sm font-black tracking-widest uppercase transition hover:border-white/25 focus:border-white/50 focus:bg-black/30 focus:outline-none sm:text-base ${
                      cover.showQr !== false ? "text-left" : "text-center"
                    }`}
                  />
                  <input
                    value={cover.title}
                    onChange={(e) => {
                      setCover((c) => ({ ...c, title: e.target.value }));
                      setTitle(e.target.value);
                    }}
                    onBlur={() => void persistDeck({ cover, title: cover.title })}
                    className={`w-full rounded-xl border border-transparent bg-transparent text-4xl font-black tracking-tight transition sm:text-5xl ${
                      coverTheme.isLight
                        ? "text-zinc-950 hover:border-zinc-400/50 focus:border-zinc-900 focus:bg-white/70"
                        : "text-white hover:border-white/25 focus:border-white/50 focus:bg-black/30"
                    } focus:outline-none ${cover.showQr !== false ? "text-left" : "text-center"}`}
                  />
                  <input
                    value={cover.subtitle}
                    onChange={(e) => setCover((c) => ({ ...c, subtitle: e.target.value }))}
                    onBlur={() => void persistDeck()}
                    className={`w-full max-w-2xl rounded-lg border border-transparent bg-transparent text-base font-semibold transition sm:text-xl ${
                      coverTheme.isLight
                        ? "text-zinc-600 hover:border-zinc-400/50 focus:border-zinc-900 focus:bg-white/70"
                        : "text-zinc-300 hover:border-white/25 focus:border-white/50 focus:bg-black/30"
                    } focus:outline-none ${cover.showQr !== false ? "text-left" : "text-center"}`}
                  />
                </div>

                {/* 표지 우측 내장 QR 코드 카드 */}
                {cover.showQr !== false && (
                  <div className="relative z-10 flex w-60 shrink-0 flex-col items-center rounded-2xl border border-white/15 bg-white/10 p-5 text-center backdrop-blur-md">
                    <div className="rounded-xl bg-white p-3 shadow-lg">
                      <QRCode value={joinUrl} size={156}>
                        <QRCodeSvg />
                      </QRCode>
                    </div>
                    <p className="mt-3 text-[11px] font-bold text-zinc-300">
                      스마트폰 QR 스캔 입장
                    </p>
                    <p className="mt-0.5 font-mono text-2xl font-black tracking-widest text-white">
                      #{room.code}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : selectedSlide === "qr-lobby" ? (
            /* SLIDE 2: QR 입장 · 실시간 참가 현황 슬라이드 에디터 */
            <div className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4">
              <div className="flex w-full items-center justify-between">
                <div>
                  <h2 className="text-sm font-black text-zinc-900">
                    SLIDE 2 · QR 입장 및 실시간 참가 현황
                  </h2>
                  <p className="text-xs text-zinc-500">
                    현장 시작 시 참가자들이 QR로 들어오는 현황과 팀 배정 상태를 실시간으로
                    보여줍니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...qrLobby, enabled: !qrLobby.enabled };
                    setQrLobby(next);
                    void persistDeck({ qrLobby: next });
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold ${
                    qrLobby.enabled
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 bg-white text-zinc-600"
                  }`}
                >
                  {qrLobby.enabled ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  {qrLobby.enabled ? "슬라이드 표시 중" : "슬라이드 숨김"}
                </button>
              </div>

              <div className="flex aspect-video w-full flex-col justify-between rounded-2xl border border-zinc-300 bg-[#111010] p-8 text-white shadow-xl sm:p-10">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <input
                      value={qrLobby.badge}
                      onChange={(e) => setQrLobby((q) => ({ ...q, badge: e.target.value }))}
                      onBlur={() => void persistDeck()}
                      className="w-full max-w-sm rounded border border-transparent bg-transparent font-mono text-xs font-black tracking-widest text-[#FF5E2B] uppercase hover:border-white/20 focus:border-white/40 focus:outline-none"
                    />
                    <input
                      value={qrLobby.title}
                      onChange={(e) => setQrLobby((q) => ({ ...q, title: e.target.value }))}
                      onBlur={() => void persistDeck()}
                      className="mt-1 w-full rounded-lg border border-transparent bg-transparent text-2xl font-black text-white hover:border-white/20 focus:border-white/40 focus:outline-none sm:text-3xl"
                    />
                    <input
                      value={qrLobby.subtitle}
                      onChange={(e) => setQrLobby((q) => ({ ...q, subtitle: e.target.value }))}
                      onBlur={() => void persistDeck()}
                      className="mt-1 w-full rounded border border-transparent bg-transparent text-sm text-zinc-400 hover:border-white/20 focus:border-white/40 focus:outline-none"
                    />
                  </div>
                  <div className="shrink-0 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-right">
                    <p className="text-[11px] font-bold text-zinc-400">실시간 접속</p>
                    <p className="font-mono text-2xl font-black text-[#FF5E2B]">
                      {room.participants?.length ?? 0}명
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid flex-1 grid-cols-1 items-center gap-6 sm:grid-cols-[240px_1fr]">
                  <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-white/5 p-5">
                    <div className="rounded-xl bg-white p-3">
                      <QRCode value={joinUrl} size={160}>
                        <QRCodeSvg />
                      </QRCode>
                    </div>
                    <p className="mt-3 font-mono text-2xl font-black tracking-widest text-white">
                      #{room.code}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {room.teams.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-base font-black text-white">{t.name}</span>
                          <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-xs font-bold text-zinc-300">
                            {t.members}명
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-zinc-500">
                          현장 시작 시 팀원 닉네임이 실시간으로 채워집니다
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : selectedSlide === "review" ? (
            /* LAST SLIDE: 마지막 평점 남기기 슬라이드 에디터 */
            <div className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4">
              <div className="flex w-full items-center justify-between">
                <div>
                  <h2 className="text-sm font-black text-zinc-900">
                    LAST SLIDE · 엔딩 평점 남기기
                  </h2>
                  <p className="text-xs text-zinc-500">
                    모든 게임이 끝난 뒤 진행자(MC) 평점과 모임판 후기를 QR로 바로 받습니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...reviewSlide, enabled: !reviewSlide.enabled };
                    setReviewSlide(next);
                    void persistDeck({ reviewSlide: next });
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-bold ${
                    reviewSlide.enabled
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 bg-white text-zinc-600"
                  }`}
                >
                  {reviewSlide.enabled ? (
                    <Eye className="h-3.5 w-3.5" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" />
                  )}
                  {reviewSlide.enabled ? "엔딩 평점 ON" : "엔딩 평점 OFF"}
                </button>
              </div>

              <div className="relative flex aspect-video w-full items-center justify-between gap-8 overflow-hidden rounded-2xl border border-zinc-300 bg-gradient-to-br from-[#1C1410] via-[#111010] to-[#1A1311] p-10 text-white shadow-xl">
                <div className="flex flex-1 flex-col items-start gap-4 text-left">
                  <input
                    value={reviewSlide.badge}
                    onChange={(e) => setReviewSlide((r) => ({ ...r, badge: e.target.value }))}
                    onBlur={() => void persistDeck()}
                    className="w-full max-w-xs rounded border border-transparent bg-transparent font-mono text-sm font-black tracking-widest text-[#FF5E2B] uppercase hover:border-white/20 focus:border-white/40 focus:outline-none"
                  />
                  <input
                    value={reviewSlide.title}
                    onChange={(e) => setReviewSlide((r) => ({ ...r, title: e.target.value }))}
                    onBlur={() => void persistDeck()}
                    className="w-full rounded-xl border border-transparent bg-transparent text-4xl font-black tracking-tight text-white hover:border-white/20 focus:border-white/40 focus:outline-none sm:text-5xl"
                  />
                  <input
                    value={reviewSlide.subtitle}
                    onChange={(e) => setReviewSlide((r) => ({ ...r, subtitle: e.target.value }))}
                    onBlur={() => void persistDeck()}
                    className="w-full rounded-lg border border-transparent bg-transparent text-base font-semibold text-zinc-300 hover:border-white/20 focus:border-white/40 focus:outline-none sm:text-lg"
                  />

                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/15 bg-white/5 px-4 py-3">
                    <span className="text-xs font-bold text-zinc-400">진행자(MC)</span>
                    <input
                      value={reviewSlide.mcName}
                      onChange={(e) => setReviewSlide((r) => ({ ...r, mcName: e.target.value }))}
                      onBlur={() => void persistDeck()}
                      className="w-44 rounded bg-transparent text-sm font-black text-white focus:outline-none"
                    />
                    <div className="ml-2 flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="h-4 w-4 fill-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex w-60 shrink-0 flex-col items-center rounded-2xl border border-white/15 bg-white/10 p-5 text-center backdrop-blur-md">
                  <div className="rounded-xl bg-white p-3 shadow-lg">
                    <QRCode value={`${joinUrl}?tab=review`} size={156}>
                      <QRCodeSvg />
                    </QRCode>
                  </div>
                  <p className="mt-3 text-xs font-bold text-white">평점 · 후기 남기기</p>
                  <p className="mt-0.5 text-[11px] text-zinc-400">10초 만에 별점 제출</p>
                </div>
              </div>
            </div>
          ) : activeIsTeamNaming ? (
            /* 팀명 정하기 슬라이드 WYSIWYG 에디터 */
            <div className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4">
              <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-black text-zinc-900">
                    팀명 정하기 슬라이드 (현장 실시간 수정 지원)
                  </h2>
                  <p className="text-xs text-zinc-500">
                    현장 진행 중에도 각 팀 이름을 클릭해 바로 입력하거나 랜덤 팀명을 뽑을 수
                    있습니다.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 border-zinc-300 bg-white text-xs font-bold text-zinc-800 hover:bg-zinc-100"
                    onClick={() => void handleRandomTeamNames()}
                  >
                    <Shuffle className="h-3.5 w-3.5" /> 랜덤 팀명 뽑기
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 border-zinc-300 bg-white text-xs font-bold text-zinc-800 hover:bg-zinc-100"
                    onClick={() => setTeamModalOpen(true)}
                  >
                    <Users className="h-3.5 w-3.5" /> 팀 추가 · 삭제
                  </Button>
                </div>
              </div>

              <div className="flex aspect-video w-full flex-col justify-between rounded-2xl border border-zinc-300 bg-gradient-to-br from-[#1A1311] via-[#111010] to-[#1D120D] p-8 text-white shadow-xl sm:p-10">
                <div className="text-center">
                  <input
                    value={teamNamingSlide.badge}
                    onChange={(e) => setTeamNamingSlide((s) => ({ ...s, badge: e.target.value }))}
                    onBlur={() => void persistDeck()}
                    className="w-full max-w-xs rounded border border-transparent bg-transparent text-center font-mono text-xs font-black tracking-widest text-[#FF5E2B] uppercase hover:border-white/20 focus:border-white/40 focus:outline-none"
                  />
                  <input
                    value={teamNamingSlide.title}
                    onChange={(e) => setTeamNamingSlide((s) => ({ ...s, title: e.target.value }))}
                    onBlur={() => void persistDeck()}
                    className="mt-1 w-full rounded-xl border border-transparent bg-transparent text-center text-3xl font-black text-white hover:border-white/20 focus:border-white/40 focus:outline-none sm:text-4xl"
                  />
                  <input
                    value={teamNamingSlide.subtitle}
                    onChange={(e) =>
                      setTeamNamingSlide((s) => ({ ...s, subtitle: e.target.value }))
                    }
                    onBlur={() => void persistDeck()}
                    className="mt-1 w-full rounded border border-transparent bg-transparent text-center text-sm font-medium text-zinc-400 hover:border-white/20 focus:border-white/40 focus:outline-none"
                  />
                </div>

                <div className="my-4 grid flex-1 items-center gap-3 sm:grid-cols-2">
                  {room.teams.map((t, i) => (
                    <div
                      key={t.id}
                      className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3.5"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF5E2B] font-mono text-base font-black text-white">
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="mb-1 flex items-center gap-1 text-[10px] font-bold text-zinc-400">
                          <Pencil className="h-3 w-3 text-[#FF5E2B]" /> {i + 1}번 팀 이름 입력
                        </p>
                        <input
                          defaultValue={t.name}
                          key={`${t.id}-${t.name}`}
                          placeholder="팀 이름을 입력하세요"
                          onBlur={(e) => {
                            const v = e.target.value.trim();
                            if (v && v !== t.name) {
                              setEditingTeamName(v);
                              void fetch(`/api/v1/rooms/${roomCode}/teams/${t.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ name: v }),
                              })
                                .then((r) => r.json())
                                .then((j: { ok: boolean; data?: RoomSetupSnapshot }) => {
                                  if (j.ok && j.data) {
                                    setRoom(j.data);
                                    flashSaved();
                                  }
                                });
                            }
                          }}
                          className="w-full rounded-lg border border-white/25 bg-black/40 px-3 py-1.5 text-lg font-black text-white placeholder:text-zinc-500 focus:border-[#FF5E2B] focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-center text-xs text-zinc-500">
                  각 팀 이름을 클릭하면 여기서도 바로 수정할 수 있습니다
                </p>
              </div>
            </div>
          ) : activeIsPpt && activePptSlide ? (
            /* PPT 일반 프레젠테이션 슬라이드 에디터 */
            (() => {
              const pptTheme =
                COVER_THEMES.find((t) => t.id === activePptSlide.theme) ?? COVER_THEMES[0]!;
              return (
                <div className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4">
                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-black text-white">
                        PPT SLIDE
                      </span>
                      <span className="text-sm font-black text-zinc-900">
                        {activePptSlide.title}
                      </span>
                      <span className="text-xs text-zinc-500">
                        — 글자를 클릭해 바로 수정하세요 (테마는 표지 설정을 따릅니다)
                      </span>
                    </div>
                  </div>

                  <div
                    className={`relative flex aspect-video w-full flex-col justify-between overflow-hidden rounded-2xl border border-zinc-300 p-10 shadow-xl sm:p-12 ${coverTheme.bgClass} ${
                      coverTheme.isLight ? "text-zinc-950" : "text-white"
                    }`}
                  >
                    {cover.theme === "photo" && (
                      <>
                        <img
                          src="/images/hero-recreation.jpg"
                          alt="PPT 배경"
                          className="absolute inset-0 h-full w-full object-cover opacity-30"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/60" />
                      </>
                    )}

                    <div className="relative z-10 flex flex-1 flex-col justify-center gap-5">
                      <input
                        value={activePptSlide.badge}
                        onChange={(e) =>
                          updatePresentationSlide(activePptSlide.id, { badge: e.target.value })
                        }
                        onBlur={() => void persistDeck()}
                        className={`w-full max-w-md rounded border border-transparent bg-transparent font-mono text-sm font-black tracking-widest uppercase hover:border-white/25 focus:border-white/50 focus:outline-none ${pptTheme.accentClass}`}
                      />
                      <input
                        value={activePptSlide.title}
                        onChange={(e) =>
                          updatePresentationSlide(activePptSlide.id, { title: e.target.value })
                        }
                        onBlur={() => void persistDeck()}
                        placeholder="슬라이드 대제목 입력"
                        className="w-full rounded-xl border border-transparent bg-transparent text-4xl font-black tracking-tight text-white hover:border-white/25 focus:border-white/50 focus:bg-black/25 focus:outline-none sm:text-5xl"
                      />
                      <textarea
                        rows={4}
                        value={activePptSlide.body}
                        onChange={(e) =>
                          updatePresentationSlide(activePptSlide.id, { body: e.target.value })
                        }
                        onBlur={() => void persistDeck()}
                        placeholder="안내 문구나 본문을 자유롭게 작성하세요 (줄바꿈 지원)"
                        className="w-full resize-none rounded-xl border border-transparent bg-transparent text-lg font-medium leading-relaxed text-zinc-200 hover:border-white/25 focus:border-white/50 focus:bg-black/25 focus:outline-none sm:text-xl"
                      />
                    </div>

                    <div className="relative z-10 mt-4 rounded-xl border border-white/15 bg-white/10 px-5 py-3 backdrop-blur-sm">
                      <input
                        value={activePptSlide.highlight ?? ""}
                        onChange={(e) =>
                          updatePresentationSlide(activePptSlide.id, {
                            highlight: e.target.value,
                          })
                        }
                        onBlur={() => void persistDeck()}
                        placeholder="하단 강조 배너 문구 (선택)"
                        className="w-full bg-transparent text-center text-base font-black text-white placeholder:text-zinc-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            /* 게임 슬라이드 WYSIWYG 인라인 에디터 + 하단 PPT 미리보기 필름스트립 */
            activeGameId &&
            activeGameConfig &&
            activeQuestion && (
              <div className="flex w-full max-w-5xl flex-1 flex-col justify-center gap-4">
                {/* 캔버스 상단 컨트롤 바 */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-zinc-900 px-2 py-0.5 font-mono text-xs font-black text-white">
                      GAME
                    </span>
                    <span className="text-sm font-black text-zinc-900">
                      {activeGameConfig.title}
                    </span>
                    <span className="text-xs text-zinc-500">
                      — 아래 화면에서 글자를 클릭해 바로 수정하세요
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-zinc-500">프리셋:</span>
                    {[5, 10, 15, 20].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => void handleResetGamePreset(activeGameId, cnt)}
                        className={`rounded-md border px-2 py-1 font-mono text-xs font-bold ${
                          activeGameConfig.questions.length === cnt
                            ? "border-zinc-900 bg-zinc-900 text-white"
                            : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                        }`}
                      >
                        {cnt}문제
                      </button>
                    ))}
                  </div>
                </div>

                {/* 16:9 실제 다크 프로젝터 무대 캔버스 (인트로 설명·규칙 또는 문제 편집) */}
                {selectedQuestionIdx === "intro" ? (
                  <div
                    className={`flex aspect-video w-full flex-col items-center justify-between rounded-2xl border border-zinc-300 p-8 text-center text-white shadow-xl sm:p-10 ${coverTheme.stageBgClass}`}
                  >
                    <div className="flex w-full flex-col items-center gap-2">
                      <span
                        className="rounded-full px-4 py-1 font-mono text-xs font-black text-white"
                        style={{ backgroundColor: activeCoverAccent }}
                      >
                        게임 설명 · 규칙 안내
                      </span>
                      <input
                        value={activeGameConfig.title}
                        onChange={(e) =>
                          updateGameConfig(activeGameId, (cfg) => ({
                            ...cfg,
                            title: e.target.value,
                          }))
                        }
                        onBlur={() => void persistDeck()}
                        className="w-full max-w-2xl rounded-xl border border-transparent bg-transparent text-center text-4xl font-black tracking-tight text-white hover:border-white/20 focus:border-white/40 focus:bg-white/5 focus:outline-none sm:text-5xl"
                      />
                      <input
                        value={activeGameConfig.ruleGuide}
                        onChange={(e) =>
                          updateGameConfig(activeGameId, (cfg) => ({
                            ...cfg,
                            ruleGuide: e.target.value,
                          }))
                        }
                        onBlur={() => void persistDeck()}
                        placeholder="게임 한 줄 설명을 입력하세요"
                        className="w-full max-w-3xl rounded-lg border border-transparent bg-transparent text-center text-base font-bold text-zinc-300 hover:border-white/20 focus:border-white/40 focus:bg-white/5 focus:outline-none sm:text-xl"
                      />
                    </div>

                    <div className="my-3 w-full max-w-2xl space-y-2.5 text-left">
                      {activeGameRules.map((ruleText, rIdx) => (
                        <div
                          key={rIdx}
                          className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5"
                        >
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-black text-white"
                            style={{ backgroundColor: activeCoverAccent }}
                          >
                            {rIdx + 1}
                          </span>
                          <input
                            value={ruleText}
                            onChange={(e) => {
                              const nextRules = activeGameRules.map((r, i) =>
                                i === rIdx ? e.target.value : r
                              );
                              updateGameConfig(activeGameId, (cfg) => ({
                                ...cfg,
                                rules: nextRules,
                              }));
                            }}
                            onBlur={() => void persistDeck()}
                            className="w-full bg-transparent text-sm font-bold text-white focus:outline-none sm:text-base"
                          />
                          {activeGameRules.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const nextRules = activeGameRules.filter((_, i) => i !== rIdx);
                                updateGameConfig(activeGameId, (cfg) => ({
                                  ...cfg,
                                  rules: nextRules,
                                }));
                              }}
                              className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-red-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      {activeGameRules.length < 4 && (
                        <button
                          type="button"
                          onClick={() =>
                            updateGameConfig(activeGameId, (cfg) => ({
                              ...cfg,
                              rules: [...activeGameRules, "새 규칙 문구를 입력하세요"],
                            }))
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-dashed border-white/25 px-3 py-1.5 text-xs font-bold text-zinc-300 hover:border-white/50 hover:text-white"
                        >
                          <Plus className="h-3.5 w-3.5" /> 규칙 줄 추가
                        </button>
                      )}
                    </div>

                    <p className="text-xs font-semibold text-zinc-400">
                      테스트와 현장 시작 모두 이 설명·규칙 화면이 게임 시작 전에 동일하게 표시됩니다
                    </p>
                  </div>
                ) : (
                  <div
                    className={`flex aspect-video w-full flex-col justify-between rounded-2xl border border-zinc-300 p-8 text-center text-white shadow-xl sm:p-10 ${coverTheme.stageBgClass}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-left">
                      <div className="flex items-center gap-2.5">
                        <input
                          value={activeGameConfig.title}
                          onChange={(e) =>
                            updateGameConfig(activeGameId, (cfg) => ({
                              ...cfg,
                              title: e.target.value,
                            }))
                          }
                          onBlur={() => void persistDeck()}
                          style={{ backgroundColor: activeCoverAccent }}
                          className="w-48 rounded-lg px-3 py-1 text-sm font-black text-white focus:outline-none focus:ring-2 focus:ring-white/60"
                        />
                        <span className="font-mono text-xl font-black text-white">
                          {numericQIdx + 1}번 문제
                        </span>
                        <span className="font-mono text-sm font-bold text-zinc-400">
                          / 총 {activeGameConfig.questions.length}문제
                        </span>
                      </div>
                      <span className="rounded-full bg-white/10 px-3 py-1 font-mono text-xs font-black text-zinc-200">
                        +{activeQuestion.points ?? 100}점
                        {(activeGameConfig.wrongPenalty ?? 0) > 0
                          ? ` · 오답 -${activeGameConfig.wrongPenalty}점`
                          : ""}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col items-center justify-center gap-4">
                      {/* 얼굴 조각 맞히기 (자동 자르기 & 셔플) / 인물 퀴즈 사진 업로드 */}
                      {(activeGameId === "face-crop" || activeGameId === "person-quiz") && (
                        <div className="flex flex-wrap items-center justify-center gap-5">
                          {activeQuestion.imageUrl ? (
                            activeGameId === "face-crop" ? (
                              <FacePuzzleGrid
                                imageUrl={activeQuestion.imageUrl}
                                order={activeQuestion.puzzleOrder}
                                className="h-40 w-40 rounded-2xl border-2 border-white/25 sm:h-48 sm:w-48"
                              />
                            ) : (
                              <div className="relative h-40 w-40 overflow-hidden rounded-2xl border-2 border-white/25 bg-black/50 shadow-lg sm:h-48 sm:w-48">
                                <img
                                  src={activeQuestion.imageUrl}
                                  alt="문제 사진"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            )
                          ) : (
                            <div className="flex h-40 w-40 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/25 bg-black/40 p-3 text-center text-zinc-400 sm:h-48 sm:w-48">
                              <ImagePlus className="h-7 w-7" />
                              <span className="mt-1.5 text-[11px] font-bold">
                                사진을 업로드하세요
                              </span>
                            </div>
                          )}

                          <div className="flex flex-col items-start gap-2 text-left">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-black text-zinc-900 shadow-sm hover:bg-zinc-100">
                                <ImagePlus className="h-3.5 w-3.5" />
                                {activeQuestion.imageUrl ? "사진 변경하기" : "사진 파일 선택"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) handleUploadQuestionImage(activeGameId, numericQIdx, f);
                                  }}
                                />
                              </label>

                              {activeGameId === "face-crop" && activeQuestion.imageUrl && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const gridSize =
                                      activeQuestion.puzzleOrder?.length === 4 ? 2 : 3;
                                    const nextOrder = generateShuffledPuzzleOrder(gridSize);
                                    const nextGames = {
                                      ...customGames,
                                      [activeGameId]: {
                                        ...activeGameConfig,
                                        questions: activeGameConfig.questions.map((q, i) =>
                                          i === numericQIdx ? { ...q, puzzleOrder: nextOrder } : q
                                        ),
                                      },
                                    };
                                    setCustomGames(nextGames);
                                    void persistDeck({ customGames: nextGames });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#FF5E2B] px-3 py-2 text-xs font-black text-white hover:bg-[#e54e1f]"
                                >
                                  <Shuffle className="h-3.5 w-3.5" /> 다시 섞기
                                </button>
                              )}
                            </div>

                            {activeGameId === "face-crop" && (
                              <div className="flex items-center gap-1.5">
                                {(
                                  [
                                    { size: 2 as const, label: "2×2 (4조각 · 쉬움)" },
                                    { size: 3 as const, label: "3×3 (9조각 · 추천)" },
                                  ] as const
                                ).map((opt) => {
                                  const active =
                                    (activeQuestion.puzzleOrder?.length === 4 ? 2 : 3) === opt.size;
                                  return (
                                    <button
                                      key={opt.size}
                                      type="button"
                                      onClick={() => {
                                        const nextOrder = generateShuffledPuzzleOrder(opt.size);
                                        const nextGames = {
                                          ...customGames,
                                          [activeGameId]: {
                                            ...activeGameConfig,
                                            questions: activeGameConfig.questions.map((q, i) =>
                                              i === numericQIdx
                                                ? { ...q, puzzleOrder: nextOrder }
                                                : q
                                            ),
                                          },
                                        };
                                        setCustomGames(nextGames);
                                        void persistDeck({ customGames: nextGames });
                                      }}
                                      className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                                        active
                                          ? "bg-white text-zinc-950"
                                          : "bg-white/10 text-zinc-300 hover:bg-white/20"
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            <p className="text-[11px] text-zinc-400">
                              {activeGameId === "face-crop"
                                ? "사진을 올리면 자동으로 잘라서 뒤섞입니다 · 정답 공개 시 원본 복원!"
                                : "동기·교수님·연예인 사진을 자유롭게 올려보세요"}
                            </p>
                          </div>
                        </div>
                      )}

                      {(activeGameId === "chosung-quiz" || activeQuestion.clue !== undefined) && (
                        <input
                          value={activeQuestion.clue ?? ""}
                          onChange={(e) =>
                            updateQuestionField(activeGameId, numericQIdx, {
                              clue: e.target.value,
                            })
                          }
                          onBlur={() => void persistDeck()}
                          placeholder="문제 설명 (예: 일상 · 얼죽아 직장인 국룰)"
                          className="w-full max-w-2xl rounded-2xl border border-amber-400/40 bg-amber-500/15 px-5 py-2.5 text-center text-xl font-black text-amber-300 focus:border-amber-300 focus:outline-none sm:text-2xl"
                        />
                      )}

                      <textarea
                        rows={activeGameId === "chosung-quiz" ? 1 : 2}
                        value={activeQuestion.prompt}
                        onChange={(e) =>
                          updateQuestionField(activeGameId, numericQIdx, {
                            prompt: e.target.value,
                          })
                        }
                        onBlur={() => void persistDeck()}
                        placeholder="출제 문제 또는 초성 입력"
                        className={`w-full resize-none break-keep text-balance rounded-2xl border border-transparent bg-transparent text-center font-black leading-snug tracking-tight text-white transition hover:border-white/20 focus:border-white/40 focus:bg-white/5 focus:outline-none ${
                          activeGameId === "chosung-quiz"
                            ? "text-5xl tracking-[0.25em] sm:text-7xl"
                            : "text-3xl sm:text-4xl"
                        }`}
                      />

                      {(activeGameId === "music-intro" || activeGameId === "movie-sound") && (
                        <div className="flex w-full max-w-xl items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                          <input
                            value={activeQuestion.youtubeUrl ?? ""}
                            onChange={(e) =>
                              updateQuestionField(activeGameId, numericQIdx, {
                                youtubeUrl: e.target.value,
                              })
                            }
                            onBlur={() => void persistDeck()}
                            placeholder="유튜브 링크 (https://www.youtube.com/watch?v=...)"
                            className="flex-1 bg-transparent font-mono text-xs text-zinc-200 focus:outline-none"
                          />
                          <input
                            type="number"
                            min={0}
                            value={activeQuestion.startSec ?? 0}
                            onChange={(e) =>
                              updateQuestionField(activeGameId, numericQIdx, {
                                startSec: Math.max(0, Number(e.target.value) || 0),
                              })
                            }
                            onBlur={() => void persistDeck()}
                            className="w-16 rounded bg-black/40 px-2 py-1 text-center font-mono text-xs text-white focus:outline-none"
                          />
                          <span className="text-xs text-zinc-400">초</span>
                        </div>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {activeGameId === "music-intro" ? (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5">
                            <span
                              className="shrink-0 text-xs font-black"
                              style={{ color: activeCoverAccent }}
                            >
                              가수
                            </span>
                            <input
                              value={activeQuestion.answer.split(/\s*-\s*/)[0] ?? ""}
                              onChange={(e) => {
                                const songPart = activeQuestion.answer.split(/\s*-\s*/)[1] ?? "";
                                updateQuestionField(activeGameId, numericQIdx, {
                                  answer: `${e.target.value} - ${songPart}`,
                                });
                              }}
                              onBlur={() => void persistDeck()}
                              placeholder="가수 이름"
                              className="w-full bg-transparent text-sm font-black text-white focus:outline-none"
                            />
                          </div>
                          <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2.5">
                            <span
                              className="shrink-0 text-xs font-black"
                              style={{ color: activeCoverAccent }}
                            >
                              곡명
                            </span>
                            <input
                              value={activeQuestion.answer.split(/\s*-\s*/)[1] ?? ""}
                              onChange={(e) => {
                                const artistPart = activeQuestion.answer.split(/\s*-\s*/)[0] ?? "";
                                updateQuestionField(activeGameId, numericQIdx, {
                                  answer: `${artistPart} - ${e.target.value}`,
                                });
                              }}
                              onBlur={() => void persistDeck()}
                              placeholder="곡 이름"
                              className="w-full bg-transparent text-sm font-black text-white focus:outline-none"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5">
                          <span
                            className="shrink-0 text-xs font-black"
                            style={{ color: activeCoverAccent }}
                          >
                            정답
                          </span>
                          <input
                            value={activeQuestion.answer}
                            onChange={(e) =>
                              updateQuestionField(activeGameId, numericQIdx, {
                                answer: e.target.value,
                              })
                            }
                            onBlur={() => void persistDeck()}
                            className="w-full bg-transparent text-base font-black text-white focus:outline-none"
                          />
                        </div>
                      )}
                      <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5">
                        <span className="shrink-0 text-xs font-bold text-zinc-400">추가 힌트</span>
                        <input
                          value={activeQuestion.hint ?? ""}
                          onChange={(e) =>
                            updateQuestionField(activeGameId, numericQIdx, {
                              hint: e.target.value,
                            })
                          }
                          onBlur={() => void persistDeck()}
                          placeholder="힌트 보기 시 공개될 문구"
                          className="w-full bg-transparent text-sm font-semibold text-zinc-200 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 하단: PPT 스타일 16:9 미리보기 필름스트립 (맨 앞 게임 설명 + 문제들 + 문제 추가) */}
                <div className="rounded-xl border border-zinc-200 bg-white p-3 shadow-xs">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <p className="text-xs font-black text-zinc-800">
                      {selectedQuestionIdx === "intro"
                        ? `게임 설명 · 규칙 슬라이드 (총 ${activeGameConfig.questions.length}문제)`
                        : `문제 미리보기 (${numericQIdx + 1} / ${activeGameConfig.questions.length})`}
                    </p>
                    {selectedQuestionIdx !== "intro" && activeGameConfig.questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(activeGameId, numericQIdx)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold text-zinc-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" /> 현재 문제 삭제
                      </button>
                    )}
                  </div>

                  <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1">
                    {/* 맨 앞: 게임 설명 · 규칙 인트로 미리보기 카드 */}
                    <button
                      type="button"
                      onClick={() => setSelectedQuestionIdx("intro")}
                      className={`group flex w-36 shrink-0 flex-col overflow-hidden rounded-lg border-2 text-left transition ${
                        selectedQuestionIdx === "intro"
                          ? "border-[#FF5E2B] ring-2 ring-[#FF5E2B]/20"
                          : "border-zinc-200 hover:border-zinc-400"
                      }`}
                    >
                      <div
                        className={`flex aspect-video w-full flex-col items-center justify-center p-2 text-center text-white ${coverTheme.bgClass}`}
                      >
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[8px] font-black text-white"
                          style={{ backgroundColor: activeCoverAccent }}
                        >
                          게임 설명
                        </span>
                        <p className="mt-1 line-clamp-1 text-[11px] font-black">
                          {activeGameConfig.title}
                        </p>
                        <p className="line-clamp-1 text-[8px] text-zinc-300">
                          {activeGameConfig.ruleGuide}
                        </p>
                      </div>
                    </button>

                    {activeGameConfig.questions.map((q, qIdx) => {
                      const isSelected = selectedQuestionIdx === qIdx;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setSelectedQuestionIdx(qIdx)}
                          className={`group flex w-36 shrink-0 flex-col overflow-hidden rounded-lg border-2 text-left transition ${
                            isSelected
                              ? "border-[#FF5E2B] ring-2 ring-[#FF5E2B]/20"
                              : "border-zinc-200 hover:border-zinc-400"
                          }`}
                        >
                          {/* 16:9 다크 미리보기 썸네일 */}
                          <div className="flex aspect-video w-full flex-col justify-between bg-[#111010] p-2 text-white">
                            <div className="flex items-center justify-between">
                              <span className="rounded bg-[#FF5E2B] px-1.5 py-0.5 font-mono text-[9px] font-black">
                                Q{qIdx + 1}
                              </span>
                              {q.clue && (
                                <span className="max-w-[80px] truncate text-[8px] font-semibold text-amber-300">
                                  {q.clue}
                                </span>
                              )}
                            </div>
                            <p className="line-clamp-1 text-center text-xs font-black text-white">
                              {q.prompt}
                            </p>
                            <p className="truncate text-center text-[9px] font-semibold text-zinc-400">
                              답: {q.answer}
                            </p>
                          </div>
                        </button>
                      );
                    })}

                    {/* 맨 오른쪽 점선 + 문제 추가 카드 */}
                    <button
                      type="button"
                      onClick={() => handleAddQuestionToGame(activeGameId)}
                      className="flex aspect-video w-36 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50 text-zinc-500 transition hover:border-zinc-900 hover:bg-zinc-100 hover:text-zinc-900"
                    >
                      <Plus className="h-5 w-5" />
                      <span className="text-[11px] font-bold">문제 추가</span>
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </main>

        {/* 우측 접고 펼 수 있는 컨텍스트 속성 인스펙터 패널 (항상 현재 선택된 슬라이드 전용 설정) */}
        {rightPanelOpen && (
          <aside className="flex w-72 shrink-0 flex-col border-l border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <div>
                <p className="text-xs font-black text-zinc-900">
                  {selectedSlide === "cover"
                    ? "표지 · 전체 디자인"
                    : selectedSlide === "qr-lobby"
                      ? "QR 참가 현황 설정"
                      : selectedSlide === "review"
                        ? "엔딩 평점 설정"
                        : activeIsTeamNaming
                          ? "팀명 정하기 설정"
                          : activeIsPpt
                            ? "PPT 슬라이드 설정"
                            : "게임 슬라이드 설정"}
                </p>
                <p className="text-[11px] text-zinc-500">선택된 슬라이드 전용</p>
              </div>
              <button
                type="button"
                aria-label="속성 패널 닫기"
                onClick={() => setRightPanelOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {/* 공통 상단: 이 슬라이드만 바로 테스트 */}
              <Button
                size="sm"
                className="w-full gap-1.5 bg-[#FF5E2B] text-xs font-bold text-white hover:bg-[#e54e1f]"
                onClick={async () => {
                  await persistDeck();
                  setTestMode("single");
                }}
              >
                <Play className="h-3.5 w-3.5" /> 이 슬라이드만 테스트
              </Button>

              {/* 1. 표지(SLIDE 1): 전체 컬러 템플릿 + 포인트 색 + 전체 폰트 + 표지 QR ON/OFF */}
              {selectedSlide === "cover" && (
                <>
                  <section className="space-y-2 border-b border-zinc-100 pb-4">
                    <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                      표지 QR 옵션
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const next = { ...cover, showQr: cover.showQr === false };
                        setCover(next);
                        void persistDeck({ cover: next });
                      }}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition ${
                        cover.showQr !== false
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <QrCode className="h-3.5 w-3.5" /> 표지에 QR 코드 표시
                      </span>
                      <span className="font-mono text-[11px]">
                        {cover.showQr !== false ? "ON" : "OFF"}
                      </span>
                    </button>
                  </section>

                  <section className="space-y-2 border-b border-zinc-100 pb-4">
                    <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                      전체 컬러 템플릿
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      여기서 한 번 설정하면 모든 슬라이드에 적용됩니다.
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {COVER_THEMES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            const next = { ...cover, theme: t.id, customAccent: undefined };
                            setCover(next);
                            void persistDeck({ cover: next });
                          }}
                          className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-[11px] font-bold transition ${
                            cover.theme === t.id
                              ? "border-zinc-900 bg-zinc-900 text-white"
                              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                          }`}
                        >
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-zinc-300"
                            style={{ backgroundColor: t.swatch }}
                          />
                          <span className="truncate">{t.label}</span>
                        </button>
                      ))}
                    </div>
                    <label className="mt-2 flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-bold text-zinc-700 hover:bg-zinc-100">
                      <span>포인트 색 직접 선택</span>
                      <input
                        type="color"
                        value={activeCoverAccent}
                        onChange={(e) => setCover((c) => ({ ...c, customAccent: e.target.value }))}
                        onBlur={() => void persistDeck()}
                        className="h-5 w-7 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                  </section>

                  <section className="space-y-2">
                    <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                      전체 폰트 설정
                    </p>
                    <div className="space-y-1.5">
                      {STAGE_FONTS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            const next = { ...cover, font: f.id };
                            setCover(next);
                            void persistDeck({ cover: next });
                          }}
                          style={{ fontFamily: f.fontFamily }}
                          className={`flex w-full flex-col rounded-lg border px-3 py-2 text-left transition ${
                            (cover.font ?? "gmarket") === f.id
                              ? "border-zinc-900 bg-zinc-900 text-white"
                              : "border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50"
                          }`}
                        >
                          <span className="text-xs font-black">{f.label}</span>
                          <span
                            className={`text-[10px] ${
                              (cover.font ?? "gmarket") === f.id ? "text-zinc-300" : "text-zinc-500"
                            }`}
                          >
                            {f.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                </>
              )}

              {/* 2. QR 참가 현황 슬라이드 전용 설정 */}
              {selectedSlide === "qr-lobby" && (
                <section className="space-y-2">
                  <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                    슬라이드 노출
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...qrLobby, enabled: !qrLobby.enabled };
                      setQrLobby(next);
                      void persistDeck({ qrLobby: next });
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition ${
                      qrLobby.enabled
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-zinc-50 text-zinc-700"
                    }`}
                  >
                    <span>QR 참가 현황 슬라이드</span>
                    <span className="font-mono text-[11px]">{qrLobby.enabled ? "ON" : "OFF"}</span>
                  </button>
                </section>
              )}

              {/* 3. 팀명 정하기 슬라이드 전용 설정 */}
              {activeIsTeamNaming && (
                <section className="space-y-2.5">
                  <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                    팀 구성 관리 ({room.teams.length}팀)
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full gap-1.5 border-zinc-300 bg-white text-xs font-bold text-zinc-800"
                    onClick={() => void handleRandomTeamNames()}
                  >
                    <Shuffle className="h-3.5 w-3.5" /> 랜덤 팀명 뽑기
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full gap-1.5 border-zinc-300 bg-white text-xs font-bold text-zinc-800"
                    onClick={() => setTeamModalOpen(true)}
                  >
                    <Users className="h-3.5 w-3.5" /> 팀 추가 · 삭제
                  </Button>
                </section>
              )}

              {/* 4. PPT 슬라이드 전용 설정 */}
              {activeIsPpt && activePptSlide && (
                <section className="space-y-2">
                  <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                    PPT 슬라이드 안내
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-500">
                    배경 테마와 폰트는 첫 페이지(표지) 설정을 자동으로 따릅니다. 캔버스에서
                    제목·본문·강조 배너를 자유롭게 클릭해 수정하세요.
                  </p>
                </section>
              )}

              {/* 5. 게임 슬라이드 전용 설정: 문제 수 / 정답 배점 / 오답 감점 */}
              {activeGameId && activeGameConfig && activeQuestion && (
                <>
                  <section className="space-y-2 border-b border-zinc-100 pb-4">
                    <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                      문제 수 프리셋
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[5, 10, 15, 20].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => void handleResetGamePreset(activeGameId, cnt)}
                          className={`rounded-md border py-1.5 font-mono text-xs font-bold transition ${
                            activeGameConfig.questions.length === cnt
                              ? "border-zinc-900 bg-zinc-900 text-white"
                              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-2 border-b border-zinc-100 pb-4">
                    <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                      정답 배점 (
                      {selectedQuestionIdx === "intro" ? "1번 문제" : `${numericQIdx + 1}번 문제`})
                    </p>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[50, 100, 200, 300].map((pts) => (
                        <button
                          key={pts}
                          type="button"
                          onClick={() => {
                            updateQuestionField(activeGameId, numericQIdx, { points: pts });
                            const nextGames = {
                              ...customGames,
                              [activeGameId]: {
                                ...activeGameConfig,
                                questions: activeGameConfig.questions.map((q, i) =>
                                  i === numericQIdx ? { ...q, points: pts } : q
                                ),
                              },
                            };
                            void persistDeck({ customGames: nextGames });
                          }}
                          className={`rounded-md border py-1.5 font-mono text-xs font-bold transition ${
                            (activeQuestion.points ?? 100) === pts
                              ? "border-zinc-900 bg-zinc-900 text-white"
                              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                          }`}
                        >
                          +{pts}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Input
                        type="number"
                        min={10}
                        step={10}
                        value={activeQuestion.points ?? 100}
                        onChange={(e) =>
                          updateQuestionField(activeGameId, numericQIdx, {
                            points: Math.max(10, Number(e.target.value) || 100),
                          })
                        }
                        onBlur={() => void persistDeck()}
                        className="h-8 border-zinc-300 bg-white font-mono text-xs text-zinc-900"
                      />
                      <span className="shrink-0 text-xs font-bold text-zinc-500">점</span>
                    </div>
                  </section>

                  <section className="space-y-2">
                    <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                      오답 감점 설정
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      버저를 누르고 틀렸을 때 팀 점수를 깎을지 설정합니다.
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { val: 0, label: "감점 없음" },
                        { val: 50, label: "-50점" },
                        { val: 100, label: "-100점" },
                      ].map((opt) => (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => {
                            const nextGames = {
                              ...customGames,
                              [activeGameId]: {
                                ...activeGameConfig,
                                wrongPenalty: opt.val,
                              },
                            };
                            setCustomGames(nextGames);
                            void persistDeck({ customGames: nextGames });
                          }}
                          className={`rounded-md border py-1.5 text-[11px] font-bold transition ${
                            (activeGameConfig.wrongPenalty ?? 0) === opt.val
                              ? "border-zinc-900 bg-zinc-900 text-white"
                              : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </section>
                </>
              )}

              {/* 6. 마지막 평점 남기기 슬라이드 전용 설정 */}
              {selectedSlide === "review" && (
                <section className="space-y-3">
                  <p className="text-[11px] font-black tracking-wider text-zinc-500 uppercase">
                    엔딩 평점 옵션
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const next = { ...reviewSlide, enabled: !reviewSlide.enabled };
                      setReviewSlide(next);
                      void persistDeck({ reviewSlide: next });
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition ${
                      reviewSlide.enabled
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-zinc-50 text-zinc-700"
                    }`}
                  >
                    <span>엔딩 평점 슬라이드</span>
                    <span className="font-mono text-[11px]">
                      {reviewSlide.enabled ? "ON" : "OFF"}
                    </span>
                  </button>
                </section>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* 개선된 슬라이드 추가 모달 (PPT 프레젠테이션 + 레크레이션 게임 카탈로그, 우측 상단 X / ESC) */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          onClick={() => setAddModalOpen(false)}
        >
          <div
            className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 모달 헤더 */}
            <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
              <div>
                <h3 className="text-base font-black text-zinc-950">슬라이드 추가</h3>
                <p className="mt-0.5 text-xs text-zinc-500">
                  PPT 안내 슬라이드나 레크레이션 게임을 선택하면 덱에 바로 추가됩니다.
                </p>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 탭 필터 바 (세분화) */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-100 bg-zinc-50/70 px-6 py-2.5">
              {(
                [
                  { id: "all", label: "전체 보기" },
                  { id: "ppt", label: "프레젠테이션 · 팀명" },
                  { id: "icebreaking", label: "아이스브레이킹 · 몸풀기" },
                  { id: "speed", label: "스피드 · 버저" },
                  { id: "teamwork", label: "팀워크 · 심리" },
                  { id: "media", label: "음악 · 인물" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAddModalTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    addModalTab === tab.id
                      ? "bg-zinc-900 text-white shadow-xs"
                      : "text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-950"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* 모달 본문 */}
            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {(addModalTab === "all" || addModalTab === "ppt") && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-xs font-black tracking-wider text-zinc-500 uppercase">
                      프레젠테이션 슬라이드 (PPT)
                    </h4>
                    <span className="text-[11px] text-zinc-400">4종 템플릿</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {/* 팀명 정하기 인터랙티브 슬라이드 카드 */}
                    <button
                      type="button"
                      onClick={() => void handleAddTeamNamingSlide()}
                      className="group flex flex-col overflow-hidden rounded-xl border-2 border-[#FF5E2B]/40 bg-white text-left transition hover:-translate-y-0.5 hover:border-[#FF5E2B] hover:shadow-md"
                    >
                      <div className="flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-[#2B140C] via-[#111010] to-[#1A1311] p-3 text-center text-white">
                        <span className="font-mono text-[8px] font-black text-[#FF5E2B]">
                          INTERACTIVE
                        </span>
                        <p className="mt-1 text-xs font-black">우리 팀 이름 정하기</p>
                      </div>
                      <div className="p-3">
                        <p className="text-xs font-black text-zinc-950 group-hover:text-[#FF5E2B]">
                          팀명 정하기 슬라이드
                        </p>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
                          현장에서 팀 이름을 직접 입력하거나 랜덤 추천으로 정합니다.
                        </p>
                      </div>
                    </button>

                    {PRESENTATION_TEMPLATES.map((tpl) => {
                      const t = COVER_THEMES.find((c) => c.id === tpl.theme) ?? COVER_THEMES[0]!;
                      return (
                        <button
                          key={tpl.templateId}
                          type="button"
                          onClick={() => void handleAddPresentationSlide(tpl.templateId)}
                          className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-zinc-900 hover:shadow-md"
                        >
                          <div
                            className={`flex aspect-video w-full flex-col items-center justify-center p-3 text-center text-white ${t.bgClass}`}
                          >
                            <span className={`font-mono text-[8px] font-black ${t.accentClass}`}>
                              {tpl.badge}
                            </span>
                            <p className="mt-1 line-clamp-1 text-xs font-black">{tpl.title}</p>
                          </div>
                          <div className="p-3">
                            <p className="text-xs font-black text-zinc-950 group-hover:text-[#FF5E2B]">
                              {tpl.label}
                            </p>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
                              {tpl.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {addModalTab !== "ppt" && (
                <section>
                  <div className="mb-3 flex items-center justify-between">
                    <h4 className="text-xs font-black tracking-wider text-zinc-500 uppercase">
                      {addModalTab === "all"
                        ? "레크레이션 게임 슬라이드"
                        : (GAME_CATEGORIES.find((c) => c.id === addModalTab)?.label ?? "게임")}
                    </h4>
                    <span className="text-[11px] text-zinc-400">기본 프리셋 문제 자동 포함</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {RECREATION_GAMES.filter(
                      (g) => addModalTab === "all" || getGameCategory(g.id) === addModalTab
                    ).map((game) => {
                      const presetCount = DEFAULT_GAME_QUESTION_COUNTS[game.id] ?? 10;
                      const catLabel =
                        GAME_CATEGORIES.find((c) => c.id === getGameCategory(game.id))?.label ??
                        "게임";
                      return (
                        <button
                          key={game.id}
                          type="button"
                          onClick={() => void handleAddGame(game.id)}
                          className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-zinc-900 hover:shadow-md"
                        >
                          <div className="relative w-full">
                            <GameThumbnail gameId={game.id} alt={`${game.title} 미리보기`} />
                            <span className="absolute left-2 top-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                              {catLabel}
                            </span>
                            <span className="absolute right-2 bottom-2 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                              기본 {presetCount}문제
                            </span>
                          </div>
                          <div className="p-3.5">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-black text-zinc-950 group-hover:text-[#FF5E2B]">
                                {game.title}
                              </p>
                              <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600">
                                {game.mode === "qr" ? "QR 참여" : "MC 진행"}
                              </span>
                            </div>
                            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-zinc-500">
                              {game.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 팀 세팅 모달 (우측 상단 X / ESC) */}
      {teamModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setTeamModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="text-base font-black text-zinc-950">
                  팀 구성 ({room.teams.length}팀)
                </h3>
                <p className="text-xs text-zinc-500">팀명과 진행 방식을 미리 설정해 두세요.</p>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setTeamModalOpen(false)}
                className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMode("team");
                    void persistDeck({ mode: "team" });
                  }}
                  className={`rounded-md border px-3 py-1.5 text-xs font-bold ${
                    mode === "team"
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 bg-white text-zinc-700"
                  }`}
                >
                  팀전
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("solo");
                    void persistDeck({ mode: "solo" });
                  }}
                  className={`rounded-md border px-3 py-1.5 text-xs font-bold ${
                    mode === "solo"
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-300 bg-white text-zinc-700"
                  }`}
                >
                  개인전
                </button>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-8 gap-1.5 border-zinc-300 bg-white text-xs font-semibold text-zinc-800"
                onClick={() => void handleRandomTeamNames()}
              >
                <Shuffle className="h-3.5 w-3.5" /> 랜덤 팀명
              </Button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {room.teams.map((team) => (
                <div
                  key={team.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2"
                >
                  {editingTeamId === team.id ? (
                    <Input
                      autoFocus
                      value={editingTeamName}
                      onChange={(e) => setEditingTeamName(e.target.value)}
                      onBlur={() => void handleRenameTeam(team.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleRenameTeam(team.id);
                      }}
                      className="h-7 border-zinc-400 bg-white text-xs font-bold text-zinc-900"
                    />
                  ) : (
                    <span className="truncate text-sm font-bold text-zinc-900">{team.name}</span>
                  )}

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTeamId(team.id);
                        setEditingTeamName(team.name);
                      }}
                      className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-900"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    {room.teams.length > 2 && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteTeam(team.id)}
                        className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              <Input
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleAddTeam();
                }}
                placeholder="추가할 팀 이름 입력"
                className="border-zinc-300 bg-white text-xs text-zinc-900"
              />
              <Button
                size="sm"
                className="bg-zinc-900 font-bold text-white hover:bg-zinc-800"
                onClick={() => void handleAddTeam()}
              >
                팀 추가
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 전체 테스트 / 이 슬라이드만 테스트 모달 */}
      <RoomFullTestModal
        open={testMode !== null}
        roomCode={room.code}
        roomTitle={title || room.title}
        cueSheet={testMode === "single" && activeCueId ? [activeCueId] : room.cueSheet}
        initialPhase={
          testMode === "single"
            ? selectedSlide === "cover"
              ? "cover"
              : selectedSlide === "qr-lobby"
                ? "qr_lobby"
                : selectedSlide === "review"
                  ? "review"
                  : activeIsTeamNaming
                    ? "team_naming"
                    : activeIsPpt
                      ? "ppt_slide"
                      : "intro"
            : undefined
        }
        coverSlide={cover}
        qrLobbySlide={qrLobby}
        reviewSlide={reviewSlide}
        teamNamingSlide={teamNamingSlide}
        customGames={customGames}
        customSlides={customSlides}
        teams={room.teams.map((t) => ({ id: t.id, name: t.name, score: t.score }))}
        onClose={() => setTestMode(null)}
      />
    </div>
  );
}

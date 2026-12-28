"use client";

import React from "react";
import { Check, Copy, Minus, Pencil, Plus, Shuffle, Trash2 } from "lucide-react";
import {
  INITIAL_TEAMS,
  OCCASION_TAGS,
  RECREATION_GAMES,
  ROULETTE_PRESETS,
  type OccasionTag,
  type SoundEffectItem,
  type TeamEntry,
} from "@/entities/recreation/model/mock-data";
import { GameThumbnail } from "@/entities/recreation/ui/GameThumbnail";
import { Badge } from "@/shared/ui/primitives/badge";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { Kbd } from "@/shared/ui/primitives/kbd";
import { Progress } from "@/shared/ui/primitives/progress";
import { QRCode, QRCodeSvg } from "@/shared/ui/primitives/qr-code";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { PartyToolkitBar } from "@/widgets/party-toolkit/PartyToolkitBar";

export type HostStageMode = "lobby" | "hub" | "stage" | "podium";

export interface HostRoomViewProps {
  initialStage?: HostStageMode;
  roomCode?: string;
}

export function HostRoomView({ initialStage = "lobby", roomCode = "48291" }: HostRoomViewProps) {
  const [stage, setStage] = React.useState<HostStageMode>(initialStage);
  const [teamMode, setTeamMode] = React.useState<"team" | "solo">("team");
  const [teams, setTeams] = React.useState<TeamEntry[]>(INITIAL_TEAMS);
  const [cueSheet, setCueSheet] = React.useState<string[]>([
    "chosung-quiz",
    "live-speed-quiz",
    "first-buzzer",
    "liar-game",
  ]);
  const [multiplier, setMultiplier] = React.useState<1 | 2 | 3>(1);
  const [playType, setPlayType] = React.useState<"all" | "rep">("all");
  const [isLivePlaying, setIsLivePlaying] = React.useState(false);
  const [activeSoundKey, setActiveSoundKey] = React.useState<string | null>(null);
  const [soundToast, setSoundToast] = React.useState<string | null>(null);
  const [muted, setMuted] = React.useState(false);
  const [openToolModal, setOpenToolModal] = React.useState<
    "timer" | "roulette" | "cheer" | "teams" | "qr" | null
  >(null);
  const [rouletteResult, setRouletteResult] = React.useState<string>(ROULETTE_PRESETS[0] ?? "");
  const [copied, setCopied] = React.useState(false);
  const [hubOccasion, setHubOccasion] = React.useState<OccasionTag | "all">("all");
  const [stageGame, setStageGame] = React.useState<"buzzer" | "face-crop" | "music">("buzzer");
  const [totalRounds, setTotalRounds] = React.useState<3 | 5 | 10>(5);
  const [revealedTiles, setRevealedTiles] = React.useState<number[]>([4]);
  const [previewBuzzed, setPreviewBuzzed] = React.useState(false);
  const [editingTeamId, setEditingTeamId] = React.useState<string | null>(null);
  const [editingTeamName, setEditingTeamName] = React.useState("");
  const [newTeamName, setNewTeamName] = React.useState("");

  const FUN_TEAM_NAMES = [
    "불꽃호랑이",
    "치킨무한",
    "월급루팡",
    "퇴근요정",
    "MT에이스",
    "막차사수",
    "열정만수르",
    "분위기메이커",
  ];

  const renameTeam = (teamId: string, nextName: string) => {
    const trimmed = nextName.trim();
    if (!trimmed) return;
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, name: trimmed } : t)));
    setEditingTeamId(null);
  };

  const addCustomTeam = () => {
    const name = newTeamName.trim() || `${teams.length + 1}팀`;
    setTeams((prev) => [...prev, { id: `team-${Date.now()}`, name, members: 0, score: 0 }]);
    setNewTeamName("");
  };

  const applyRandomTeamNames = () => {
    setTeams((prev) =>
      prev.map((t, idx) => ({
        ...t,
        name: `${idx + 1}팀 ${FUN_TEAM_NAMES[idx % FUN_TEAM_NAMES.length] ?? "에이스"}`,
      }))
    );
  };

  const removeTeam = (teamId: string) => {
    if (teams.length <= 2) return;
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
  };

  const filteredHubGames = RECREATION_GAMES.filter(
    (g) => hubOccasion === "all" || g.occasions.includes(hubOccasion)
  );

  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const joinUrl = `https://moimpan.kr/play/${roomCode}`;

  const addBotTeam = () => {
    const botIndex = teams.filter((t) => t.isBot).length + 1;
    setTeams((prev) => [
      ...prev,
      {
        id: `bot-${Date.now()}`,
        name: `테스트 ${botIndex}팀`,
        members: 4,
        score: 200 + botIndex * 35,
        isBot: true,
      },
    ]);
  };

  const adjustScore = (teamId: string, delta: number) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? {
              ...t,
              score: Math.max(0, t.score + delta * multiplier),
              lastDelta: delta * multiplier,
            }
          : t
      )
    );
  };

  const toggleCueSheet = (gameId: string) => {
    setCueSheet((prev) =>
      prev.includes(gameId) ? prev.filter((id) => id !== gameId) : [...prev, gameId]
    );
  };

  const handleSound = (sfx: SoundEffectItem) => {
    setActiveSoundKey(sfx.key);
    setSoundToast(`${sfx.label} 효과음 재생`);
    window.setTimeout(() => {
      setActiveSoundKey(null);
    }, 650);
  };

  const spinRoulette = () => {
    const pick = ROULETTE_PRESETS[Math.floor(Math.random() * ROULETTE_PRESETS.length)];
    if (pick) setRouletteResult(pick);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground antialiased">
      {/* 상단 MC 헤더 */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-3">
        <div className="flex items-center gap-3">
          <MoimpanLogo variant="mark" size="sm" />
          <span className="text-sm font-black tracking-tight">2026 동아리 MT</span>
          <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-bold text-muted-foreground">
            방 코드 {roomCode}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
          {[
            { id: "lobby", label: "대기실" },
            { id: "hub", label: "게임 선택" },
            { id: "stage", label: "진행 화면" },
            { id: "podium", label: "시상식" },
          ].map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={stage === item.id ? "default" : "ghost"}
              className="h-7 px-3 text-xs font-semibold"
              onClick={() => setStage(item.id as HostStageMode)}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs font-medium"
            onClick={() => setTeamMode((m) => (m === "team" ? "solo" : "team"))}
          >
            {teamMode === "team" ? "팀전 (평균 점수)" : "개인전"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-8 text-xs font-semibold"
            onClick={addBotTeam}
          >
            로봇 팀 넣어보기
          </Button>
        </div>
      </header>

      {soundToast && (
        <div className="pointer-events-none fixed right-6 top-16 z-40 rounded-full border border-border bg-card/95 px-4 py-1.5 text-xs font-bold shadow-lg backdrop-blur">
          {soundToast}
        </div>
      )}

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col p-5 sm:p-8">
        {/* 1. 대기실 */}
        {stage === "lobby" && (
          <div className="grid flex-1 items-start gap-8 lg:grid-cols-[400px_1fr]">
            <div className="rounded-3xl border border-border bg-card p-7 shadow-sm">
              <h2 className="text-2xl font-black tracking-tight">QR 찍고 들어오세요</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">
                앱 설치 없이 카메라로 바로 입장할 수 있어요.
              </p>

              <div className="mt-6 flex justify-center rounded-2xl border border-border bg-white p-5">
                <QRCode value={joinUrl} size={210}>
                  <QRCodeSvg />
                </QRCode>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">입장 코드</p>
                  <p className="font-mono text-3xl font-black tracking-[0.2em]">{roomCode}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-xs"
                  onClick={() => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1500);
                  }}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "복사됨" : "링크 복사"}
                </Button>
              </div>

              <Button size="lg" className="mt-4 w-full font-bold" onClick={() => setStage("hub")}>
                게임 고르러 가기
                <Kbd className="ml-2 text-[10px]">Space</Kbd>
              </Button>
            </div>

            <div className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { title: "인원이 달라도 공정하게", desc: "팀원 평균 점수로 자동 계산돼요." },
                  {
                    title: "폰 1대로 돌아가며 참여",
                    desc: "팀 대표 한 명만 접속해도 진행할 수 있어요.",
                  },
                  {
                    title: "늦게 와도 중간 합류",
                    desc: "게임 중에도 화면 구석 QR로 바로 들어와요.",
                  },
                ].map((step) => (
                  <div key={step.title} className="rounded-2xl border border-border bg-card p-4">
                    <p className="text-sm font-bold">{step.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl border border-border bg-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                  <div>
                    <h3 className="text-lg font-black tracking-tight">
                      참가 현황 · {teams.length}팀 ({teams.reduce((s, t) => s + t.members, 0)}명)
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      팀 이름을 직접 바꾸거나 재밌는 팀명을 랜덤으로 지어줄 수 있어요.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-xs"
                      onClick={applyRandomTeamNames}
                    >
                      <Shuffle className="h-3.5 w-3.5" />
                      랜덤 팀명 짓기
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setStage("hub")}>
                      게임 목록으로
                    </Button>
                  </div>
                </div>

                {/* 새 팀 직접 추가 바 */}
                <div className="mb-4 flex gap-2">
                  <Input
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addCustomTeam();
                    }}
                    placeholder="새 팀 이름 입력 (예: 개발팀, 불꽃1조)"
                    className="h-9 text-xs"
                    maxLength={16}
                  />
                  <Button
                    size="sm"
                    className="h-9 shrink-0 px-4 text-xs font-bold"
                    onClick={addCustomTeam}
                  >
                    + 팀 추가
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {teams.map((team) => {
                    const isEditing = editingTeamId === team.id;
                    return (
                      <div
                        key={team.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/20 p-4"
                      >
                        <div className="min-w-0 flex-1">
                          {isEditing ? (
                            <div className="flex items-center gap-1.5">
                              <Input
                                value={editingTeamName}
                                onChange={(e) => setEditingTeamName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") renameTeam(team.id, editingTeamName);
                                  if (e.key === "Escape") setEditingTeamId(null);
                                }}
                                className="h-7 px-2 text-xs font-bold"
                                maxLength={16}
                                autoFocus
                              />
                              <Button
                                size="icon"
                                className="h-7 w-7 shrink-0"
                                onClick={() => renameTeam(team.id, editingTeamName)}
                              >
                                <Check className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <p className="truncate text-sm font-bold">{team.name}</p>
                              <button
                                type="button"
                                className="text-muted-foreground hover:text-foreground"
                                aria-label="팀명 수정"
                                onClick={() => {
                                  setEditingTeamId(team.id);
                                  setEditingTeamName(team.name);
                                }}
                              >
                                <Pencil className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {team.members}명 {team.isBot ? "· 테스트 팀" : "· 입장 완료"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-sm font-black tabular-nums">
                            {team.score}점
                          </span>
                          {teams.length > 2 && (
                            <button
                              type="button"
                              className="text-muted-foreground hover:text-destructive"
                              aria-label="팀 삭제"
                              onClick={() => removeTeam(team.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. 게임 선택 + 전광판 */}
        {stage === "hub" && (
          <div className="grid flex-1 items-start gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground">
                    진행 순서 ({cueSheet.length})
                  </span>
                  {cueSheet.map((id, idx) => {
                    const g = RECREATION_GAMES.find((item) => item.id === id);
                    if (!g) return null;
                    return (
                      <Badge key={id} variant="secondary" className="font-medium">
                        {idx + 1}. {g.title}
                      </Badge>
                    );
                  })}
                </div>
                <Button size="sm" className="font-bold" onClick={() => setStage("stage")}>
                  다음 게임 시작
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  size="sm"
                  variant={hubOccasion === "all" ? "default" : "outline"}
                  className="h-7 rounded-full px-3 text-xs"
                  onClick={() => setHubOccasion("all")}
                >
                  전체
                </Button>
                {OCCASION_TAGS.map((tag) => (
                  <Button
                    key={tag}
                    size="sm"
                    variant={hubOccasion === tag ? "default" : "outline"}
                    className="h-7 rounded-full px-3 text-xs"
                    onClick={() => setHubOccasion(tag)}
                  >
                    #{tag}
                  </Button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredHubGames.map((game) => {
                  const inCue = cueSheet.includes(game.id);
                  return (
                    <div
                      key={game.id}
                      className={`group flex flex-col overflow-hidden rounded-2xl border bg-card transition ${
                        inCue ? "border-foreground/50" : "border-border"
                      }`}
                    >
                      <GameThumbnail
                        gameId={game.id}
                        thumbnailUrl={game.thumbnailUrl}
                        alt={`${game.title} 플레이 화면`}
                      />
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-base font-extrabold tracking-tight">
                              {game.title}
                            </h3>
                            <Button
                              size="sm"
                              variant={inCue ? "default" : "ghost"}
                              className="h-6 px-2 text-[11px]"
                              onClick={() => toggleCueSheet(game.id)}
                            >
                              {inCue ? "순서 포함" : "+ 순서"}
                            </Button>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {game.description}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
                          <span className="text-[11px] text-muted-foreground">
                            {game.durationMin}분 · {game.mode === "mc" ? "MC 진행" : "QR 참여"}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs font-semibold"
                            onClick={() => setStage("stage")}
                          >
                            실행
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 우측 전광판 + 미니 QR */}
            <aside className="space-y-4">
              <div className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between pb-4">
                  <div>
                    <h3 className="text-base font-black tracking-tight">실시간 순위</h3>
                    <p className="text-xs text-muted-foreground">현재 배수 ×{multiplier}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => setStage("podium")}
                  >
                    시상식
                  </Button>
                </div>
                <div className="space-y-2">
                  {sortedTeams.map((team, idx) => (
                    <div
                      key={team.id}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/25 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-5 font-mono text-xs font-black text-muted-foreground">
                          {idx + 1}위
                        </span>
                        <span className="text-sm font-bold">{team.name}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => adjustScore(team.id, -10)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="min-w-11 text-right font-mono text-sm font-black tabular-nums">
                          {team.score}
                        </span>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => adjustScore(team.id, 10)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-dashed border-border bg-card p-4">
                <div className="rounded-xl border border-border bg-white p-1.5">
                  <QRCode value={joinUrl} size={64}>
                    <QRCodeSvg />
                  </QRCode>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold">중간 합류 QR</p>
                  <p className="font-mono text-lg font-black tracking-wider">{roomCode}</p>
                  <button
                    type="button"
                    className="text-[11px] text-muted-foreground underline"
                    onClick={() => setOpenToolModal("qr")}
                  >
                    Q 눌러 크게 보기
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* 3. 진행 화면 (룰 + 라이브 무대) */}
        {stage === "stage" && (
          <div className="flex flex-1 flex-col gap-5">
            {/* 상단 게임 전환 스트립 */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "buzzer", label: "선착순 퀴즈 버저" },
                  { id: "face-crop", label: "얼굴 조각 맞히기" },
                  { id: "music", label: "노래 1초 듣기" },
                ].map((g) => (
                  <Button
                    key={g.id}
                    size="sm"
                    variant={stageGame === g.id ? "default" : "outline"}
                    className="h-8 rounded-full px-3.5 text-xs font-semibold"
                    onClick={() => {
                      setStageGame(g.id as "buzzer" | "face-crop" | "music");
                      setIsLivePlaying(false);
                    }}
                  >
                    {g.label}
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs"
                  onClick={() => setStage("hub")}
                >
                  게임 목록으로
                </Button>
                <Button
                  size="sm"
                  variant={isLivePlaying ? "outline" : "secondary"}
                  className="text-xs font-semibold"
                  onClick={() => setIsLivePlaying((v) => !v)}
                >
                  {isLivePlaying ? "룰 안내 보기" : "라이브 무대 미리보기"}
                </Button>
              </div>
            </div>

            {!isLivePlaying ? (
              <div className="grid flex-1 items-stretch gap-6 lg:grid-cols-[1.35fr_0.85fr]">
                {/* 좌측: 게임 브리핑 + 3단계 규칙 + 설정 + 시작 CTA */}
                <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-10">
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="px-2.5 py-0.5 text-xs font-semibold">
                        QR 실시간 연동
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
                        현재 점수 배수 ×{multiplier}
                      </Badge>
                    </div>

                    <div>
                      <h2 className="text-4xl font-black tracking-tight sm:text-5xl">
                        {stageGame === "buzzer" && "선착순 퀴즈 버저"}
                        {stageGame === "face-crop" && "얼굴 조각 맞히기"}
                        {stageGame === "music" && "노래 1초 듣기"}
                      </h2>
                      <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
                        {stageGame === "buzzer" &&
                          "진행자가 말로 내는 문제, 노래 1초 듣기, 사진 퀴즈까지 가장 먼저 버저를 누른 팀을 0.01초 단위로 표시해요."}
                        {stageGame === "face-crop" &&
                          "9조각으로 가려진 얼굴을 한 칸씩 열어 누구인지 맞히는 게임이에요. 적게 열수록 더 높은 점수를 받아요."}
                        {stageGame === "music" &&
                          "유튜브 영상과 제목을 가린 채 전주 1초만 들려줘요. 가장 먼저 QR 버저를 누른 팀이 가수와 곡명을 외칩니다."}
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      {(stageGame === "buzzer"
                        ? [
                            {
                              step: "1단계",
                              title: "문제 출제",
                              desc: "MC가 구두나 화면으로 문제를 냅니다.",
                            },
                            {
                              step: "2단계",
                              title: "0.01초 버저",
                              desc: "가장 먼저 누른 1~3위 팀이 즉시 표시돼요.",
                            },
                            {
                              step: "3단계",
                              title: "정답 판정",
                              desc: "오답 시 자동으로 2위 팀에 기회가 넘어가요.",
                            },
                          ]
                        : stageGame === "face-crop"
                          ? [
                              {
                                step: "1단계",
                                title: "조각 공개",
                                desc: "MC가 3×3 타일 중 한 칸씩 클릭해 엽니다.",
                              },
                              {
                                step: "2단계",
                                title: "선착순 도전",
                                desc: "알아챈 팀이 폰 버저를 누르고 이름을 외쳐요.",
                              },
                              {
                                step: "3단계",
                                title: "차등 점수",
                                desc: "2조각 이내 100점, 많이 열수록 점수가 줄어요.",
                              },
                            ]
                          : [
                              {
                                step: "1단계",
                                title: "전주 1초 재생",
                                desc: "영상은 가리고 설정한 1초 구간만 재생돼요.",
                              },
                              {
                                step: "2단계",
                                title: "버저 선착순",
                                desc: "가장 먼저 누른 팀이 가수·곡명을 외칩니다.",
                              },
                              {
                                step: "3단계",
                                title: "힌트 확장",
                                desc: "못 맞히면 MC가 3초 듣기로 힌트를 늘려줘요.",
                              },
                            ]
                      ).map((rule) => (
                        <div
                          key={rule.step}
                          className="rounded-2xl border border-border bg-muted/35 p-4"
                        >
                          <span className="font-mono text-[11px] font-bold text-primary">
                            {rule.step}
                          </span>
                          <p className="mt-1.5 text-sm font-extrabold">{rule.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {rule.desc}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-6 border-t border-border/70 pt-5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-muted-foreground">참여 방식</span>
                        <div className="flex rounded-lg border border-border bg-muted/40 p-0.5">
                          <Button
                            size="sm"
                            variant={playType === "all" ? "default" : "ghost"}
                            className="h-7 px-3 text-xs"
                            onClick={() => setPlayType("all")}
                          >
                            팀원 모두
                          </Button>
                          <Button
                            size="sm"
                            variant={playType === "rep" ? "default" : "ghost"}
                            className="h-7 px-3 text-xs"
                            onClick={() => setPlayType("rep")}
                          >
                            팀 대표 1명
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-muted-foreground">라운드</span>
                        <div className="flex rounded-lg border border-border bg-muted/40 p-0.5">
                          {([3, 5, 10] as const).map((r) => (
                            <Button
                              key={r}
                              size="sm"
                              variant={totalRounds === r ? "default" : "ghost"}
                              className="h-7 px-2.5 font-mono text-xs"
                              onClick={() => setTotalRounds(r)}
                            >
                              {r}R
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Button
                      size="lg"
                      className="h-12 flex-1 px-8 text-base font-black sm:flex-none"
                      onClick={() => setIsLivePlaying(true)}
                    >
                      게임 시작하기
                      <Kbd className="ml-2.5 text-[10px]">Space</Kbd>
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 px-5 text-sm font-semibold"
                      onClick={() => setIsLivePlaying(true)}
                    >
                      연습 라운드 (점수 미반영)
                    </Button>
                  </div>
                </div>

                {/* 우측: 참여자 스마트폰 실제 인터랙션 프리뷰 */}
                <div className="flex flex-col items-center justify-between rounded-3xl border border-border bg-muted/30 p-7">
                  <div className="w-full text-center">
                    <p className="text-xs font-bold text-foreground">참여자 스마트폰 화면</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      직접 눌러서 참가자 반응을 미리 확인해 보세요.
                    </p>
                  </div>

                  <div className="my-5 w-[256px] rounded-[2.4rem] border-[6px] border-foreground/85 bg-background p-5 shadow-2xl">
                    <div className="mx-auto mb-5 h-1.5 w-14 rounded-full bg-muted" />
                    <div className="space-y-4 text-center">
                      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                        <span className="font-mono font-bold">#{roomCode}</span>
                        <span className="font-semibold text-foreground">1팀 · 김민수</span>
                      </div>
                      <p className="pt-1 text-sm font-extrabold">
                        {stageGame === "music"
                          ? "노래 제목 알면 지금 누르세요"
                          : stageGame === "face-crop"
                            ? "누군지 알면 지금 누르세요"
                            : "정답 알면 지금 누르세요"}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewBuzzed(true);
                          window.setTimeout(() => setPreviewBuzzed(false), 1200);
                        }}
                        className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl transition active:scale-95"
                      >
                        <span className="text-2xl font-black tracking-tight">
                          {previewBuzzed ? "0.38초!" : "누르기"}
                        </span>
                        <span className="mt-0.5 text-[10px] opacity-85">
                          {previewBuzzed ? "1등 접수됨" : "0.01초 단위 판정"}
                        </span>
                      </button>
                      <p className="text-[11px] text-muted-foreground">
                        {playType === "all"
                          ? "팀원 누구나 먼저 누르면 팀 기회"
                          : "팀 대표자 1명만 활성화"}
                      </p>
                    </div>
                  </div>

                  <div className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-4 py-2.5 text-xs">
                    <span className="text-muted-foreground">현재 연결된 참가자</span>
                    <span className="font-mono font-black text-foreground">22명 대기 중</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/70 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded-md bg-primary px-2.5 py-1 font-mono text-xs font-black text-primary-foreground">
                      ROUND 03 / {String(totalRounds).padStart(2, "0")}
                    </span>
                    <span className="text-base font-black">
                      {stageGame === "buzzer" && "선착순 퀴즈 버저"}
                      {stageGame === "face-crop" && "얼굴 조각 맞히기"}
                      {stageGame === "music" && "노래 1초 듣기"}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[10px] font-semibold text-muted-foreground">남은 시간</p>
                      <p className="font-mono text-2xl font-black leading-none tabular-nums text-primary">
                        00:12
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setIsLivePlaying(false)}>
                      룰 화면
                    </Button>
                  </div>
                </div>

                {stageGame === "face-crop" ? (
                  <div className="my-6 grid items-center gap-8 lg:grid-cols-[1fr_340px]">
                    <div className="flex flex-col items-center">
                      <p className="mb-3 text-xs font-semibold text-muted-foreground">
                        타일을 클릭해 한 조각씩 열어주세요 (현재 {revealedTiles.length}/9 공개 ·
                        예상 +
                        {revealedTiles.length <= 2 ? 100 : revealedTiles.length <= 4 ? 70 : 40}
                        점)
                      </p>
                      <div className="grid w-full max-w-[360px] grid-cols-3 gap-2 rounded-2xl border border-border bg-muted/40 p-3">
                        {Array.from({ length: 9 }).map((_, idx) => {
                          const open = revealedTiles.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setRevealedTiles((prev) =>
                                  prev.includes(idx) ? prev : [...prev, idx]
                                )
                              }
                              className={`flex aspect-square items-center justify-center rounded-xl font-mono text-lg font-black transition ${
                                open
                                  ? "border-2 border-primary bg-primary/15 text-primary"
                                  : "bg-card text-muted-foreground hover:bg-muted"
                              }`}
                            >
                              {open ? "공개" : idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-4 rounded-2xl border border-border bg-muted/25 p-5">
                      <p className="text-xs font-bold text-muted-foreground">선착순 도전자</p>
                      <p className="text-2xl font-black">1팀 · 김민수</p>
                      <p className="font-mono text-xs text-muted-foreground">0.41초 만에 버저</p>
                      <div className="flex flex-col gap-2 pt-2">
                        <Button
                          className="font-bold"
                          onClick={() => {
                            adjustScore("team-1", revealedTiles.length <= 2 ? 100 : 70);
                            handleSound({ key: "1", label: "딩동댕", freq: 880 });
                          }}
                        >
                          정답 인정 (+{(revealedTiles.length <= 2 ? 100 : 70) * multiplier}점)
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setRevealedTiles([0, 1, 2, 3, 4, 5, 6, 7, 8])}
                        >
                          전체 사진 공개
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setRevealedTiles([4])}>
                          조각 초기화
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="my-8 grid items-center gap-6 lg:grid-cols-[1fr_320px]">
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-muted/25 px-6 py-10 text-center">
                      <span className="rounded-full bg-primary/15 px-4 py-1 font-mono text-sm font-black text-primary">
                        0.38초 · 전체 1위
                      </span>
                      <h2 className="mt-4 text-5xl font-black tracking-tight sm:text-6xl">
                        1팀 · 김민수
                      </h2>
                      <p className="mt-3 text-sm text-muted-foreground">
                        {stageGame === "music"
                          ? "전주 1초 재생 완료 · 정답을 외쳐주세요"
                          : "가장 먼저 버저를 눌렀습니다. 정답을 외쳐주세요."}
                      </p>

                      <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Button
                          size="lg"
                          className="h-12 bg-emerald-600 px-7 font-bold text-white hover:bg-emerald-700"
                          onClick={() => {
                            adjustScore("team-1", 50);
                            handleSound({ key: "1", label: "딩동댕", freq: 880 });
                          }}
                        >
                          정답 (+{50 * multiplier}점)
                        </Button>
                        <Button
                          size="lg"
                          variant="destructive"
                          className="h-12 px-6 font-bold"
                          onClick={() => handleSound({ key: "2", label: "땡", freq: 180 })}
                        >
                          오답 · 2위 팀 기회
                        </Button>
                        <Button
                          size="lg"
                          variant="outline"
                          className="h-12"
                          onClick={() => setStage("podium")}
                        >
                          시상식 이동
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-5">
                      <p className="text-xs font-bold text-muted-foreground">실시간 버저 순위</p>
                      {[
                        { rank: "1위", team: "1팀 · 김민수", diff: "0.38초", active: true },
                        { rank: "2위", team: "2팀 · 이서연", diff: "+0.14초", active: false },
                        { rank: "3위", team: "3팀 · 박지훈", diff: "+0.29초", active: false },
                      ].map((row) => (
                        <div
                          key={row.rank}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-3 ${
                            row.active
                              ? "border-primary bg-primary/10"
                              : "border-border/70 bg-card/60"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-black text-muted-foreground">
                              {row.rank}
                            </span>
                            <span className="text-sm font-bold">{row.team}</span>
                          </div>
                          <span className="font-mono text-xs font-bold">{row.diff}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1.5 border-t border-border/70 pt-4">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>실시간 연결 22 / 22명</span>
                    <span className="font-mono">100%</span>
                  </div>
                  <Progress value={100} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. 시상식 */}
        {stage === "podium" && (
          <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-border bg-card p-8 text-center sm:p-12">
            <h2 className="text-4xl font-black tracking-tight">최종 우승 팀</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              참가자 폰에도 최종 순위가 함께 표시됩니다.
            </p>

            <div className="mt-12 grid w-full max-w-3xl grid-cols-3 items-end gap-5">
              {sortedTeams[1] && (
                <div className="flex flex-col items-center">
                  <p className="text-base font-bold">{sortedTeams[1].name}</p>
                  <p className="font-mono text-xl font-black text-muted-foreground tabular-nums">
                    {sortedTeams[1].score}점
                  </p>
                  <div className="mt-4 flex h-28 w-full items-center justify-center rounded-t-2xl border border-border bg-muted/60 text-2xl font-black">
                    2위
                  </div>
                </div>
              )}
              {sortedTeams[0] && (
                <div className="flex flex-col items-center">
                  <p className="text-xl font-black">{sortedTeams[0].name}</p>
                  <p className="font-mono text-3xl font-black tabular-nums">
                    {sortedTeams[0].score}점
                  </p>
                  <div className="mt-4 flex h-44 w-full items-center justify-center rounded-t-2xl bg-primary text-3xl font-black text-primary-foreground shadow-lg">
                    1위
                  </div>
                </div>
              )}
              {sortedTeams[2] && (
                <div className="flex flex-col items-center">
                  <p className="text-base font-bold">{sortedTeams[2].name}</p>
                  <p className="font-mono text-xl font-black text-muted-foreground tabular-nums">
                    {sortedTeams[2].score}점
                  </p>
                  <div className="mt-4 flex h-20 w-full items-center justify-center rounded-t-2xl border border-border bg-muted/40 text-xl font-black text-muted-foreground">
                    3위
                  </div>
                </div>
              )}
            </div>

            {/* 실시간 MC 진행자 평점 리포트 스트립 */}
            <div className="mt-8 flex w-full max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/30 px-5 py-3.5 text-left">
              <div>
                <p className="text-xs font-bold text-muted-foreground">
                  참가자가 보낸 오늘의 MC 평점 (실시간)
                </p>
                <p className="mt-0.5 text-sm font-black">
                  ★ 4.9 / 5.0{" "}
                  <span className="font-normal text-muted-foreground">
                    · 18명 참여 · &quot;진행 텐션 최고였어요!&quot;
                  </span>
                </p>
              </div>
              <Button size="sm" variant="outline" className="text-xs">
                후기 전체 보기
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button
                size="lg"
                className="font-bold"
                onClick={() => handleSound({ key: "6", label: "팡파레", freq: 660 })}
              >
                팡파레 재생
              </Button>
              <Button size="lg" variant="outline" onClick={() => setOpenToolModal("roulette")}>
                꼴찌 벌칙 룰렛
              </Button>
              <Button size="lg" variant="ghost" onClick={() => setStage("hub")}>
                게임 목록으로
              </Button>
            </div>
          </div>
        )}
      </main>

      {openToolModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4">
              <h3 className="text-base font-black">
                {openToolModal === "cheer" && "응원 점수 주기"}
                {openToolModal === "roulette" && "벌칙 · 경품 룰렛"}
                {openToolModal === "timer" && "대형 타이머"}
                {openToolModal === "qr" && "참가자 QR 확대"}
                {openToolModal === "teams" && "랜덤 팀 나누기"}
              </h3>
              <Button size="sm" variant="ghost" onClick={() => setOpenToolModal(null)}>
                닫기
              </Button>
            </div>

            {openToolModal === "cheer" && (
              <div className="space-y-2">
                {teams.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between rounded-xl border border-border p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-bold">{t.name}</span>
                      <span className="font-mono text-xs text-muted-foreground">{t.score}점</span>
                    </div>
                    <Button size="sm" onClick={() => adjustScore(t.id, 30)}>
                      +{30 * multiplier}점
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {openToolModal === "roulette" && (
              <div className="space-y-4 text-center">
                <div className="rounded-2xl border border-border bg-muted/40 px-5 py-10 text-lg font-black">
                  {rouletteResult}
                </div>
                <Button className="w-full font-bold" onClick={spinRoulette}>
                  다시 돌리기
                </Button>
              </div>
            )}

            {openToolModal === "timer" && (
              <div className="space-y-4 text-center">
                <p className="font-mono text-6xl font-black tabular-nums">00:30</p>
                <div className="flex justify-center gap-2">
                  <Button size="sm" variant="outline">
                    15초
                  </Button>
                  <Button size="sm" variant="outline">
                    30초
                  </Button>
                  <Button size="sm" variant="outline">
                    60초
                  </Button>
                  <Button size="sm">시작</Button>
                </div>
              </div>
            )}

            {openToolModal === "qr" && (
              <div className="flex flex-col items-center space-y-3">
                <div className="rounded-2xl bg-white p-4">
                  <QRCode value={joinUrl} size={220}>
                    <QRCodeSvg />
                  </QRCode>
                </div>
                <p className="font-mono text-3xl font-black tracking-[0.2em]">{roomCode}</p>
              </div>
            )}

            {openToolModal === "teams" && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  현재 입장한 22명을 원하는 팀 수로 랜덤 배정해요.
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <Button variant="outline">2팀</Button>
                  <Button>4팀</Button>
                  <Button variant="outline">6팀</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <PartyToolkitBar
        multiplier={multiplier}
        onMultiplierChange={setMultiplier}
        onOpenTool={(tool) => setOpenToolModal(tool)}
        onTriggerSound={handleSound}
        activeSoundKey={activeSoundKey}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
      />
    </div>
  );
}

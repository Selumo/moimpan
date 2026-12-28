"use client";

import React from "react";
import { ArrowRight, Check, Star } from "lucide-react";
import { INITIAL_TEAMS } from "@/entities/recreation/model/mock-data";
import { Button } from "@/shared/ui/primitives/button";
import { Input } from "@/shared/ui/primitives/input";
import { Progress } from "@/shared/ui/primitives/progress";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";

export type PlayerScreenState = "join" | "buzzer" | "quiz" | "liar" | "result";

export interface PlayerMobileViewProps {
  initialScreen?: PlayerScreenState;
}

export function PlayerMobileView({ initialScreen = "join" }: PlayerMobileViewProps) {
  const [screen, setScreen] = React.useState<PlayerScreenState>(initialScreen);
  const [nickname, setNickname] = React.useState("김민수");
  const [selectedTeamId, setSelectedTeamId] = React.useState(INITIAL_TEAMS[0]?.id ?? "team-1");
  const [buzzedTime, setBuzzedTime] = React.useState<string | null>(null);
  const [selectedChoice, setSelectedChoice] = React.useState<number | null>(null);
  const [revealSecret, setRevealSecret] = React.useState(false);
  const [mcRating, setMcRating] = React.useState<number>(0);
  const [serviceRating, setServiceRating] = React.useState<number>(0);
  const [reviewComment, setReviewComment] = React.useState("");
  const [reviewSaved, setReviewSaved] = React.useState(false);

  const selectedTeam = INITIAL_TEAMS.find((t) => t.id === selectedTeamId) ?? INITIAL_TEAMS[0];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/30 p-5 antialiased">
      <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-border bg-card p-1 shadow-xs">
        {[
          { id: "join", label: "입장" },
          { id: "buzzer", label: "선착순 버저" },
          { id: "quiz", label: "지목 투표" },
          { id: "liar", label: "라이어 카드" },
          { id: "result", label: "종료 화면" },
        ].map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={screen === item.id ? "default" : "ghost"}
            className="h-7 px-3 text-xs font-semibold"
            onClick={() => setScreen(item.id as PlayerScreenState)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <div className="flex h-[740px] w-full max-w-[390px] flex-col overflow-hidden rounded-[2.5rem] border-[6px] border-foreground/85 bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b border-border bg-card px-5 py-3.5">
          <div className="flex items-center gap-2">
            <MoimpanLogo variant="mark" size="sm" />
            <span className="font-mono text-xs font-bold">방 #48291</span>
          </div>
          {screen !== "join" && selectedTeam && (
            <span className="text-xs font-semibold">
              {selectedTeam.name} · {nickname}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-6">
          {screen === "join" && (
            <div className="flex flex-1 flex-col justify-between">
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">2026 동아리 MT</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    이름과 팀을 고르면 바로 참여할 수 있어요.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold">이름</label>
                  <Input
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="이름 입력"
                    className="h-12 rounded-xl border-2 border-border bg-card px-3.5 text-base font-bold focus-visible:border-primary dark:bg-card"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold">팀 선택</label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {INITIAL_TEAMS.map((team) => {
                      const active = selectedTeamId === team.id;
                      return (
                        <button
                          key={team.id}
                          type="button"
                          onClick={() => setSelectedTeamId(team.id)}
                          className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition ${
                            active
                              ? "border-primary bg-primary/10"
                              : "border-border bg-card hover:border-foreground/30"
                          }`}
                        >
                          <span className="text-base font-extrabold">{team.name}</span>
                          <span className="mt-1 text-xs text-muted-foreground">
                            {team.members}명
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                className="h-12 w-full font-bold"
                onClick={() => setScreen("buzzer")}
              >
                입장하기
              </Button>
            </div>
          )}

          {screen === "buzzer" && (
            <div className="flex flex-1 flex-col items-center justify-between py-4 text-center">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground">3라운드 · 선착순 버저</p>
                <h3 className="text-lg font-black">정답 알면 바로 누르세요</h3>
              </div>

              <button
                type="button"
                onClick={() => setBuzzedTime("0.38초 · 1등")}
                className="flex h-56 w-56 flex-col items-center justify-center rounded-full bg-rose-600 text-white shadow-2xl transition active:scale-95"
              >
                <span className="text-4xl font-black">누르기</span>
                <span className="mt-1 text-xs opacity-85">0.01초 단위 판정</span>
              </button>

              <div className="w-full space-y-2">
                {buzzedTime ? (
                  <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-3 font-mono text-sm font-black text-emerald-600 dark:text-emerald-400">
                    {buzzedTime}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">누르면 큰 화면에 바로 표시돼요.</p>
                )}
                <Button variant="ghost" size="sm" onClick={() => setBuzzedTime(null)}>
                  초기화
                </Button>
              </div>
            </div>
          )}

          {screen === "quiz" && (
            <div className="flex flex-1 flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>익명 지목 투표</span>
                  <span className="font-mono">08초</span>
                </div>
                <Progress value={68} />
                <div className="rounded-2xl border border-border bg-card p-4 text-base font-extrabold leading-snug">
                  무인도에 떨어져도 제일 잘 살아남을 것 같은 사람은?
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 py-4">
                {["김민수", "이서연", "박지훈", "최유진"].map((name, idx) => {
                  const selected = selectedChoice === idx;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setSelectedChoice(idx)}
                      className={`flex h-28 flex-col items-center justify-center rounded-2xl border-2 text-lg font-black transition active:scale-95 ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:border-foreground/30"
                      }`}
                    >
                      <span>{name}</span>
                      {selected && <Check className="mt-1.5 h-4 w-4" />}
                    </button>
                  );
                })}
              </div>

              <p className="text-center text-xs text-muted-foreground">
                {selectedChoice !== null
                  ? "투표 완료. 큰 화면을 봐주세요."
                  : "익명으로 집계됩니다."}
              </p>
            </div>
          )}

          {screen === "liar" && (
            <div className="flex flex-1 flex-col items-center justify-between py-4 text-center">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-muted-foreground">
                  라이어 게임 · 주제 음식
                </p>
                <p className="text-xs text-muted-foreground">
                  옆 사람 안 보이게 가리고 확인하세요.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRevealSecret((v) => !v)}
                className="flex h-64 w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-border bg-card p-6 transition"
              >
                {revealSecret ? (
                  <>
                    <span className="text-xs font-semibold text-muted-foreground">
                      당신은 시민입니다
                    </span>
                    <span className="mt-3 text-4xl font-black tracking-tight">떡볶이</span>
                    <span className="mt-5 text-[11px] text-muted-foreground">
                      다시 누르면 숨겨져요
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-base font-extrabold">눌러서 제시어 확인</span>
                    <span className="mt-1.5 text-xs text-muted-foreground">화면 가리고 보세요</span>
                  </>
                )}
              </button>

              <Button
                variant="outline"
                className="w-full font-semibold"
                onClick={() => setScreen("quiz")}
              >
                라이어 투표하러 가기
              </Button>
            </div>
          )}

          {screen === "result" && (
            <div className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto text-center">
              <div className="space-y-4 pt-2">
                <div>
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    최종 1위
                  </span>
                  <h2 className="mt-2.5 text-3xl font-black tracking-tight">1팀 우승</h2>
                  <p className="mt-1 font-mono text-sm font-bold text-muted-foreground">
                    420점 · MVP 김민수
                  </p>
                </div>

                <div className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card py-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">참여 게임</p>
                    <p className="mt-0.5 font-mono text-sm font-black">4개</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">최고 기록</p>
                    <p className="mt-0.5 font-mono text-sm font-black">0.38초</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">정답률</p>
                    <p className="mt-0.5 font-mono text-sm font-black">88%</p>
                  </div>
                </div>

                {/* 인라인 원탭 듀얼 평점 (MC 진행자 + 모임판 서비스) */}
                <div className="space-y-3 rounded-2xl border border-border bg-card p-3.5 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">오늘 MC 진행 어땠나요?</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => {
                            setMcRating(star);
                            setReviewSaved(false);
                          }}
                          className="p-0.5 transition hover:scale-110"
                          aria-label={`MC 평점 ${star}점`}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              star <= mcRating
                                ? "fill-primary text-primary"
                                : "text-muted-foreground/40"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-2.5">
                    <span className="text-xs font-bold">모임판 게임 어땠나요?</span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => {
                            setServiceRating(star);
                            setReviewSaved(false);
                          }}
                          className="p-0.5 transition hover:scale-110"
                          aria-label={`모임판 평점 ${star}점`}
                        >
                          <Star
                            className={`h-4 w-4 ${
                              star <= serviceRating
                                ? "fill-primary text-primary"
                                : "text-muted-foreground/40"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {(mcRating > 0 || serviceRating > 0) && (
                    <div className="space-y-2 border-t border-border/60 pt-2.5">
                      {reviewSaved ? (
                        <p className="text-center text-[11px] font-bold text-emerald-500">
                          소중한 평점과 응원이 MC와 모임판에 저장되었어요!
                        </p>
                      ) : (
                        <div className="flex gap-1.5">
                          <Input
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="MC 응원이나 한 줄 후기 (선택)"
                            className="h-8 text-xs"
                            maxLength={80}
                          />
                          <Button
                            size="sm"
                            className="h-8 shrink-0 px-3 text-xs font-bold"
                            onClick={() => setReviewSaved(true)}
                          >
                            저장
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-border bg-card p-3.5 text-left">
                <p className="text-xs font-black">다음 모임에서도 직접 진행해 보세요</p>
                <Button className="h-10 w-full gap-1.5 text-xs font-bold">
                  무료로 방 만들기
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

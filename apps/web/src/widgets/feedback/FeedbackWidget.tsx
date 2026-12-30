"use client";

import React from "react";
import { Check, MessageCircle, Send, X } from "lucide-react";
import { trackUmamiEvent } from "@/shared/integrations/umami";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { TiltedCard } from "@/shared/ui/motion/tilted-card";
import { Button } from "@/shared/ui/primitives/button";
import { Textarea } from "@/shared/ui/primitives/textarea";

export interface FeedbackWidgetProps {
  defaultOpen?: boolean;
}

type InquiryType = "game" | "improve" | "bug";

/**
 * Chatwoot 연동용 우측 하단 플로팅 문의/피드백 위젯 (홈 로비 · 퀴즈 스튜디오 전용).
 * 실제 배포 시 Chatwoot 토큰이 있으면 공식 위젯과 연동됩니다.
 */
export function FeedbackWidget({ defaultOpen = false }: FeedbackWidgetProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [type, setType] = React.useState<InquiryType>("game");
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const moreButtonRef = React.useRef<HTMLButtonElement>(null);

  const closeWidget = React.useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  React.useEffect(() => {
    if (!open) return;
    if (submitted) {
      window.requestAnimationFrame(() => moreButtonRef.current?.focus());
    } else {
      window.requestAnimationFrame(() => textareaRef.current?.focus());
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeWidget(true);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        closeWidget(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, submitted, closeWidget]);

  // 공식 Chatwoot 토큰이 설정된 환경에서는 중복 방지를 위해 공식 위젯만 노출
  if (process.env.NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch("/api/v1/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ type, message: trimmed }),
      });
      if (!res.ok) {
        setSubmitError("의견 전송에 실패했습니다. 잠시 후 다시 시도해 주세요.");
        return;
      }
      trackUmamiEvent("feedback_submitted", { type });
      setSubmitted(true);
      setMessage("");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setSubmitError("전송이 지연되고 있습니다. 네트워크를 확인한 뒤 다시 보내주세요.");
      } else {
        setSubmitError("네트워크 연결을 확인한 뒤 다시 보내주세요.");
      }
    } finally {
      window.clearTimeout(timer);
      setSubmitting(false);
    }
  };

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <TiltedCard rotateAmplitude={3.5} scaleOnHover={1.008}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="모임판 문의 및 제안"
            className="max-h-[calc(100dvh-6rem)] w-[min(360px,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-border bg-card text-card-foreground shadow-[0_8px_24px_rgba(0,0,0,0.35)]"
          >
            {/* 상단 헤더 */}
            <div className="flex items-center justify-between border-b border-border bg-secondary px-5 py-3.5 text-foreground">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <MoimpanLogo variant="mark" size="sm" />
                  <span className="text-sm font-black">모임판 문의 · 제안</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  추가됐으면 하는 게임이나 개선점을 알려주세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => closeWidget(true)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                aria-label="문의 창 닫기"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>

            {/* 본문 */}
            <div className="p-5">
              {submitted ? (
                <div role="status" className="space-y-4 py-6 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <Check aria-hidden="true" className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-black">소중한 의견이 접수되었어요</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      보내주신 내용을 빠르게 검토해 다음 업데이트에 반영할게요.
                    </p>
                  </div>
                  <Button
                    ref={moreButtonRef}
                    size="sm"
                    variant="secondary"
                    className="min-h-11"
                    onClick={() => {
                      setSubmitted(false);
                      setSubmitError(null);
                    }}
                  >
                    추가로 의견 남기기
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <span
                      id="feedback-type-label"
                      className="text-xs font-bold text-muted-foreground"
                    >
                      문의 유형
                    </span>
                    <div
                      role="group"
                      aria-labelledby="feedback-type-label"
                      className="grid grid-cols-3 gap-1.5"
                    >
                      {[
                        { id: "game", label: "게임 추가" },
                        { id: "improve", label: "개선 제안" },
                        { id: "bug", label: "버그 제보" },
                      ].map((item) => {
                        const active = type === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            className={
                              active
                                ? "min-h-11 rounded-lg border border-primary/45 bg-accent px-2 text-xs font-bold text-accent-foreground transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                                : "min-h-11 rounded-lg border border-border bg-secondary px-2 text-xs font-semibold text-muted-foreground transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            }
                            onClick={() => setType(item.id as InquiryType)}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Textarea
                      ref={textareaRef}
                      value={message}
                      maxLength={1000}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (submitError) setSubmitError(null);
                      }}
                      rows={6}
                      aria-label="문의 내용"
                      placeholder={
                        type === "game"
                          ? "예: '딸기 당근 수박 참외 메론' 게임이나 사투리 퀴즈도 넣어주세요!"
                          : type === "improve"
                            ? "예: 타이머 종료 효과음을 여러 개 중에 고를 수 있으면 좋겠어요."
                            : "예: 모바일에서 버저를 눌렀을 때 반응이 느렸어요."
                      }
                      className="min-h-[144px] resize-none text-base leading-relaxed sm:text-sm"
                    />
                    <div className="flex items-center justify-between gap-2 text-xs">
                      {submitError ? (
                        <p role="alert" className="font-medium text-destructive">
                          {submitError}
                        </p>
                      ) : (
                        <span className="text-muted-foreground">최대 1,000자</span>
                      )}
                      <span className="font-mono text-muted-foreground tabular-nums">
                        {message.length}/1000
                      </span>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="h-11 w-full gap-1.5 font-bold"
                    disabled={!message.trim() || submitting}
                  >
                    <Send aria-hidden="true" className="h-3.5 w-3.5" />
                    {submitting ? "의견 보내는 중..." : "의견 보내기"}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    평일 기준 빠르게 확인합니다 ·{" "}
                    <a
                      href="mailto:support@moimpan.kr"
                      className="underline underline-offset-2 transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      support@moimpan.kr
                    </a>
                  </p>
                </form>
              )}
            </div>
          </div>
        </TiltedCard>
      )}

      {/* 절제된 차콜 플로팅 버튼 (모바일도 '문의' 라벨 병기로 아이콘 전용 탐색 제거) */}
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        onClick={() => (open ? closeWidget(false) : setOpen(true))}
        className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-border bg-card/95 px-3.5 text-xs font-bold text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-sm transition hover:border-primary/60 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95 sm:px-4"
        aria-label={open ? "닫기 — 모임판 문의 창 닫기" : "문의 · 제안 열기"}
      >
        {open ? (
          <X aria-hidden="true" className="h-4 w-4 text-muted-foreground" />
        ) : (
          <MessageCircle aria-hidden="true" className="h-4 w-4 text-primary" />
        )}
        <span className="sm:hidden">{open ? "닫기" : "문의"}</span>
        <span className="hidden sm:inline">{open ? "닫기" : "문의 · 제안"}</span>
      </button>
    </div>
  );
}

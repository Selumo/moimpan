"use client";

import React from "react";
import { Check, MessageCircle, Send, X } from "lucide-react";
import { trackUmamiEvent } from "@/shared/integrations/umami";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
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
  const [submitted, setSubmitted] = React.useState(false);

  // 공식 Chatwoot 토큰이 설정된 환경에서는 중복 방지를 위해 공식 위젯만 노출
  if (process.env.NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) return;
    try {
      await fetch("/api/v1/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, message: trimmed }),
      });
      trackUmamiEvent("feedback_submitted", { type });
    } catch {
      // Storybook 등 오프라인 프리뷰 환경에서도 UX 유지
    }
    setSubmitted(true);
    setMessage("");
  };

  return (
    <div className="fixed bottom-9 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-[340px] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl sm:w-[360px]">
          {/* 상단 헤더 */}
          <div className="flex items-center justify-between border-b border-border bg-primary px-5 py-4 text-primary-foreground">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <MoimpanLogo variant="mark" size="sm" className="text-white" />
                <span className="text-sm font-black">모임판 문의 · 제안</span>
              </div>
              <p className="text-[11px] opacity-90">
                추가됐으면 하는 게임이나 개선점을 알려주세요!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-primary-foreground/80 transition hover:bg-black/15 hover:text-primary-foreground"
              aria-label="문의 창 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 본문 */}
          <div className="p-5">
            {submitted ? (
              <div className="space-y-4 py-6 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                  <Check className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-black">소중한 의견이 접수되었어요</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    보내주신 내용을 빠르게 검토해 다음 업데이트에 반영할게요.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false);
                  }}
                >
                  추가로 의견 남기기
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-muted-foreground">문의 유형</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "game", label: "게임 추가" },
                      { id: "improve", label: "개선 제안" },
                      { id: "bug", label: "버그 제보" },
                    ].map((item) => (
                      <Button
                        key={item.id}
                        type="button"
                        size="sm"
                        variant={type === item.id ? "default" : "outline"}
                        className="h-8 text-xs font-semibold"
                        onClick={() => setType(item.id as InquiryType)}
                      >
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={7}
                    placeholder={
                      type === "game"
                        ? "예: '딸기 당근 수박 참외 메론' 게임이나 사투리 퀴즈도 넣어주세요!"
                        : type === "improve"
                          ? "예: 타이머 종료 효과음을 여러 개 중에 고를 수 있으면 좋겠어요."
                          : "예: 모바일에서 버저를 눌렀을 때 반응이 느렸어요."
                    }
                    className="min-h-[168px] resize-none text-xs leading-relaxed"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full gap-1.5 font-bold"
                  disabled={!message.trim()}
                >
                  <Send className="h-3.5 w-3.5" />
                  의견 보내기
                </Button>
                <p className="text-center text-[10px] text-muted-foreground">
                  Powered by Chatwoot · 평일 기준 빠르게 확인합니다
                </p>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 플로팅 버튼 */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-13 items-center gap-2 rounded-full bg-primary px-4 text-sm font-extrabold text-primary-foreground shadow-xl transition hover:scale-[1.03] active:scale-95"
        aria-label="게임 추가 요청 및 문의하기"
      >
        {open ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        <span>{open ? "닫기" : "게임 요청 · 문의"}</span>
      </button>
    </div>
  );
}

"use client";

import React from "react";
import { Volume2, VolumeX } from "lucide-react";
import { SOUND_EFFECTS, type SoundEffectItem } from "@/entities/recreation/model/mock-data";
import { Button } from "@/shared/ui/primitives/button";
import { Kbd } from "@/shared/ui/primitives/kbd";
import { Separator } from "@/shared/ui/primitives/separator";

export interface PartyToolkitBarProps {
  multiplier: 1 | 2 | 3;
  onMultiplierChange?: (next: 1 | 2 | 3) => void;
  onOpenTool?: (tool: "timer" | "roulette" | "cheer" | "teams" | "qr") => void;
  onTriggerSound?: (sfx: SoundEffectItem) => void;
  activeSoundKey?: string | null;
  muted?: boolean;
  onToggleMute?: () => void;
}

export function PartyToolkitBar({
  multiplier,
  onMultiplierChange,
  onOpenTool,
  onTriggerSound,
  activeSoundKey,
  muted = false,
  onToggleMute,
}: PartyToolkitBarProps) {
  const cycleMultiplier = () => {
    const next = multiplier === 1 ? 2 : multiplier === 2 ? 3 : 1;
    onMultiplierChange?.(next);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card/95 px-5 py-2.5 backdrop-blur">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1.5 text-xs font-semibold text-muted-foreground">진행 도구</span>
        <Button
          size="sm"
          variant="ghost"
          className="h-8 text-xs font-medium"
          onClick={() => onOpenTool?.("teams")}
        >
          팀 나누기
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-8 text-xs font-medium"
          onClick={() => onOpenTool?.("timer")}
        >
          타이머
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-8 text-xs font-medium"
          onClick={() => onOpenTool?.("roulette")}
        >
          벌칙 룰렛
        </Button>
        <Button
          size="sm"
          variant="secondary"
          className="h-8 gap-1.5 text-xs font-semibold"
          onClick={() => onOpenTool?.("cheer")}
        >
          응원 점수
          <Kbd className="text-[10px]">C</Kbd>
        </Button>
        <Button
          size="sm"
          variant={multiplier > 1 ? "default" : "outline"}
          className="h-8 font-mono text-xs font-bold"
          onClick={cycleMultiplier}
        >
          점수 ×{multiplier}
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
        <span className="px-2 text-[11px] font-medium text-muted-foreground">효과음</span>
        {SOUND_EFFECTS.map((sfx) => {
          const isActive = activeSoundKey === sfx.key;
          return (
            <Button
              key={sfx.key}
              size="sm"
              variant={isActive ? "default" : "ghost"}
              className="h-7 gap-1.5 px-2.5 text-xs font-medium"
              onClick={() => onTriggerSound?.(sfx)}
            >
              <span>{sfx.label}</span>
              <Kbd className="text-[10px] opacity-70">{sfx.key}</Kbd>
            </Button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="outline"
          className="h-8 gap-1.5 text-xs font-medium"
          onClick={() => onOpenTool?.("qr")}
        >
          QR 크게 보기
          <Kbd className="text-[10px]">Q</Kbd>
        </Button>
        <Separator orientation="vertical" className="h-4" />
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8"
          onClick={onToggleMute}
          aria-label={muted ? "음소거 해제" : "음소거"}
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-destructive" />
          ) : (
            <Volume2 className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

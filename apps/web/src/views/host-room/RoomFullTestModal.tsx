"use client";

import React from "react";
import type {
  CoverSlideConfig,
  CustomGameConfig,
  CustomPresentationSlide,
  QrLobbySlideConfig,
  ReviewSlideConfig,
  TeamNamingSlideConfig,
} from "@/entities/recreation/model/presentation-deck";
import { LiveStageEngine, type StageTeam } from "./LiveStageEngine";

const DEFAULT_TEST_TEAMS: StageTeam[] = [
  { id: "t1", name: "1팀", score: 0 },
  { id: "t2", name: "2팀", score: 0 },
  { id: "t3", name: "3팀", score: 0 },
  { id: "t4", name: "4팀", score: 0 },
];

export interface RoomFullTestModalProps {
  open: boolean;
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
  initialPhase?: "cover" | "qr_lobby" | "team_naming" | "ppt_slide" | "intro" | "review";
  teams?: StageTeam[];
  onClose: () => void;
}

export function RoomFullTestModal({
  open,
  roomCode,
  roomTitle,
  cueSheet,
  gameCounts,
  coverSlide,
  qrLobbySlide,
  reviewSlide,
  teamNamingSlide,
  customGames,
  customSlides,
  initialPhase,
  teams,
  onClose,
}: RoomFullTestModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <LiveStageEngine
        mode="test"
        roomCode={roomCode}
        roomTitle={roomTitle}
        cueSheet={cueSheet}
        gameCounts={gameCounts}
        coverSlide={coverSlide}
        qrLobbySlide={qrLobbySlide}
        reviewSlide={reviewSlide}
        teamNamingSlide={teamNamingSlide}
        customGames={customGames}
        customSlides={customSlides}
        initialPhase={initialPhase}
        teams={teams && teams.length > 0 ? teams : DEFAULT_TEST_TEAMS}
        onClose={onClose}
      />
    </div>
  );
}

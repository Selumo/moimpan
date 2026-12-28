import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { MoimpanLogo } from "@/shared/ui/moimpan-logo";
import { HostRoomView } from "@/views/host-room/HostRoomView";
import { LobbyPageView } from "@/views/lobby/LobbyPageView";
import { PlayerMobileView } from "@/views/player-mobile/PlayerMobileView";
import { QuizStudioView } from "@/views/quiz-studio/QuizStudioView";

const meta: Meta = {
  title: "Pages/Moimpan",
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <div className="-m-6">
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const BrandLogoShowcase: StoryObj = {
  name: "00. Brand Logo (모임판 로고)",
  render: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 bg-background p-10 text-foreground">
      <div className="grid w-full max-w-4xl gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center gap-6 rounded-3xl border border-border bg-white p-12 text-zinc-950">
          <MoimpanLogo size="lg" />
          <div className="flex items-center gap-6">
            <MoimpanLogo size="md" />
            <MoimpanLogo size="sm" />
            <MoimpanLogo variant="mark" size="md" />
          </div>
          <span className="text-xs text-zinc-500">Light Surface</span>
        </div>

        <div className="flex flex-col items-center justify-center gap-6 rounded-3xl border border-zinc-800 bg-zinc-950 p-12 text-white">
          <MoimpanLogo size="lg" />
          <div className="flex items-center gap-6">
            <MoimpanLogo size="md" />
            <MoimpanLogo size="sm" />
            <MoimpanLogo variant="mark" size="md" />
          </div>
          <span className="text-xs text-zinc-400">Dark Surface</span>
        </div>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-card px-6 py-4">
        <img src="/favicon.svg" alt="모임판 파비콘" className="h-10 w-10 rounded-lg shadow-xs" />
        <div className="text-left">
          <p className="text-sm font-bold">Favicon / App Icon</p>
          <p className="font-mono text-xs text-muted-foreground">/favicon.svg · 32×32 Vector</p>
        </div>
      </div>
    </div>
  ),
};

export const HomeLobbyGuest: StoryObj = {
  name: "01. Home Lobby (비로그인)",
  render: () => <LobbyPageView initialLoggedIn={false} />,
};

export const HomeLobbyMember: StoryObj = {
  name: "02. Home Lobby (로그인 해금)",
  render: () => <LobbyPageView initialLoggedIn={true} />,
};

export const HostRoomLobby: StoryObj = {
  name: "03. MC Room — 대기실 (QR)",
  render: () => <HostRoomView initialStage="lobby" />,
};

export const HostRoomHub: StoryObj = {
  name: "04. MC Room — 게임 허브 & 전광판",
  render: () => <HostRoomView initialStage="hub" />,
};

export const HostRoomStage: StoryObj = {
  name: "05. MC Room — 게임 룰 & 라이브",
  render: () => <HostRoomView initialStage="stage" />,
};

export const HostRoomPodium: StoryObj = {
  name: "06. MC Room — 최종 시상식",
  render: () => <HostRoomView initialStage="podium" />,
};

export const PlayerMobile: StoryObj = {
  name: "07. Player Mobile — 참여자 화면",
  render: () => <PlayerMobileView initialScreen="join" />,
};

export const CustomQuizStudio: StoryObj = {
  name: "08. Custom Quiz Studio",
  render: () => <QuizStudioView />,
};

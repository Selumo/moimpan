"use client";

import React from "react";
import { useParams } from "next/navigation";
import { LivePlayerMobileView } from "@/views/player-mobile/LivePlayerMobileView";

export default function PlayerJoinPage() {
  const params = useParams<{ roomCode: string }>();
  return <LivePlayerMobileView roomCode={params.roomCode ?? ""} />;
}

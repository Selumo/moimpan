"use client";

import React from "react";
import { useParams } from "next/navigation";
import { LiveHostRoomView } from "@/views/host-room/LiveHostRoomView";

export default function HostRoomPage() {
  const params = useParams<{ roomId: string }>();
  return <LiveHostRoomView roomCode={params.roomId ?? ""} />;
}

import React from "react";
import { FreeGamePlayView } from "@/views/free-game/FreeGamePlayView";

export const dynamic = "force-dynamic";

export default async function FreeGamePage({ params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params;
  const initialSeed = Math.floor(Math.random() * 1_000_000_000) + 1;
  return <FreeGamePlayView gameId={gameId || "chosung-quiz"} initialSeed={initialSeed} />;
}

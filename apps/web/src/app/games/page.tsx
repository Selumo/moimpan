import type { Metadata } from "next";
import { headers } from "next/headers";
import { auth } from "@repo/api";
import { LiveLobbyView } from "@/views/lobby/LiveLobbyView";

export const metadata: Metadata = {
  title: "게임 탐색",
  description:
    "MT·워크샵·송년회·회식에서 바로 쓰는 무료 맛보기 게임, 인기 단체 게임 16종, 진행 도구를 한눈에 탐색하세요.",
};

interface GamesPageProps {
  searchParams: Promise<{
    occasion?: string;
    category?: string;
    q?: string;
  }>;
}

export default async function GamesPage({ searchParams }: GamesPageProps) {
  let initialUser: { name: string; email: string } | null = null;
  let initialAuthStatus: "authenticated" | "guest" = "guest";

  try {
    const requestHeaders = await headers();
    const session = await auth.api.getSession({ headers: requestHeaders });
    if (session?.user) {
      initialUser = {
        name: session.user.name,
        email: session.user.email,
      };
      initialAuthStatus = "authenticated";
    }
  } catch {
    initialAuthStatus = "guest";
  }

  const params = await searchParams;

  return (
    <LiveLobbyView
      initialAuthStatus={initialAuthStatus}
      initialUser={initialUser}
      initialOccasion={params.occasion}
      initialCategory={params.category}
      initialQuery={params.q}
    />
  );
}

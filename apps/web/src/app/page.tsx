import { headers } from "next/headers";
import { auth } from "@repo/api";
import { LiveLobbyView } from "@/views/lobby/LiveLobbyView";

interface PageProps {
  searchParams: Promise<{
    occasion?: string;
    category?: string;
    q?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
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
  const hasCatalogQuery = Boolean(params.occasion || params.category || params.q);

  return (
    <LiveLobbyView
      variant={hasCatalogQuery ? "catalog" : "home"}
      initialAuthStatus={initialAuthStatus}
      initialUser={initialUser}
      initialOccasion={params.occasion}
      initialCategory={params.category}
      initialQuery={params.q}
    />
  );
}

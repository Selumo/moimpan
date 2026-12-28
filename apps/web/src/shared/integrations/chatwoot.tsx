"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

declare global {
  interface Window {
    chatwootSettings?: {
      hideMessageBubble?: boolean;
      position?: "left" | "right";
      locale?: string;
      type?: "standard" | "expanded_bubble";
    };
    chatwootSDK?: {
      run: (config: { websiteToken: string; baseUrl: string }) => void;
    };
    $chatwoot?: {
      setUser: (
        identifier: string,
        user: { email?: string; name?: string; avatar_url?: string }
      ) => void;
      toggle: (state?: "open" | "close") => void;
      toggleBubbleVisibility?: (state: "show" | "hide") => void;
      reset: () => void;
    };
  }
}

/**
 * Chatwoot CS 라이브 채팅 위젯
 * 어드민 행사 리스트(/rooms)에서만 노출하고,
 * 홈(/), 프리젠테이션 에디터(/host/star/setup), 라이브 무대(/host/*), 참여자 모바일(/play/*)에서는 완전히 숨깁니다.
 */
export function ChatwootWidget() {
  const pathname = usePathname();
  const baseUrl = process.env.NEXT_PUBLIC_CHATWOOT_BASE_URL?.replace(/\/$/, "");
  const websiteToken = process.env.NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN;

  const isAllowedPath = pathname === "/rooms";

  React.useEffect(() => {
    const syncVisibility = () => {
      if (window.$chatwoot?.toggleBubbleVisibility) {
        window.$chatwoot.toggleBubbleVisibility(isAllowedPath ? "show" : "hide");
      }
      const nodes = document.querySelectorAll<HTMLElement>(
        ".woot-widget-bubble, .woot-widget-holder, .woot--bubble-holder"
      );
      nodes.forEach((el) => {
        el.style.display = isAllowedPath ? "" : "none";
      });
    };

    syncVisibility();
    const timer = window.setTimeout(syncVisibility, 400);
    return () => window.clearTimeout(timer);
  }, [isAllowedPath, pathname]);

  if (!baseUrl || !websiteToken || !isAllowedPath) return null;

  return (
    <Script
      id="chatwoot-sdk"
      src={`${baseUrl}/packs/js/sdk.js`}
      strategy="afterInteractive"
      onLoad={() => {
        window.chatwootSettings = {
          position: "right",
          locale: "ko",
          type: "standard",
        };
        window.chatwootSDK?.run({ websiteToken, baseUrl });
      }}
    />
  );
}

export function identifyChatwootUser(user: {
  id: string;
  email: string;
  name?: string;
  image?: string;
}) {
  if (typeof window !== "undefined" && window.$chatwoot) {
    window.$chatwoot.setUser(user.id, {
      email: user.email,
      name: user.name,
      avatar_url: user.image,
    });
  }
}

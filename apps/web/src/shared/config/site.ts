const env: Record<string, string | undefined> = typeof process !== "undefined" ? process.env : {};

export const siteConfig = {
  name: "모임판",
  shortName: "모임판",
  tagline: "단체 게임 준비, 이거 하나로 끝내세요",
  description:
    "MT·송년회·워크샵·회식 진행자를 위한 100% 무료 올인원 레크레이션 플랫폼. 큰 화면 MC 진행 + QR 3초 참여, 실시간 전광판, 효과음, 15종 단체 게임.",
  url: env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  locale: "ko_KR",
  language: "ko",

  ogImage: "/images/hero-recreation.jpg",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterHandle: "@moimpan",

  verification: {
    google: env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ?? "",
  },

  organization: {
    name: "모임판 (Moimpan)",
    email: "support@moimpan.kr",
    logo: "/favicon.svg",
    sameAs: [] as string[],
  },

  faqs: [
    {
      question: "참가자도 회원가입이나 앱 설치가 필요한가요?",
      answer:
        "아니요. 참가자는 스마트폰 카메라로 QR을 스캔하거나 5자리 방 코드만 입력하면 앱 설치·로그인 없이 3초 만에 참여할 수 있습니다.",
    },
    {
      question: "정말 무료인가요? 인원 제한이 없나요?",
      answer:
        "네. 비로그인으로도 초성 퀴즈·이어 말하기·타이머·룰렛을 바로 쓸 수 있고, Google 로그인 한 번으로 15종 전체 게임과 실시간 전광판을 무료로 이용할 수 있습니다.",
    },
  ],
} as const;

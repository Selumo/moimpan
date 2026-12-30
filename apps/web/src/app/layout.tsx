import type { Metadata } from "next";
import { siteConfig } from "@/shared/config/site";
import { IntegrationsProvider } from "@/shared/integrations/provider";
import { DefaultSiteJsonLd } from "@/shared/seo/json-ld";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "모임판",
    "MT 레크레이션",
    "단체 게임",
    "QR 퀴즈",
    "인물 퀴즈",
    "라이어 게임",
    "송년회 게임",
  ],
  icons: {
    icon: "/favicon.svg",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogImage,
        width: siteConfig.ogImageWidth,
        height: siteConfig.ogImageHeight,
        alt: `${siteConfig.name} — ${siteConfig.tagline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    creator: siteConfig.twitterHandle,
    images: [siteConfig.ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(siteConfig.verification.google
    ? {
        verification: {
          google: siteConfig.verification.google,
        },
      }
    : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang={siteConfig.language}
      data-theme="moimpan"
      data-font="gmarket-sans"
      className="dark"
      suppressHydrationWarning
    >
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @font-face {
                font-family: "GmarketSans";
                src: url("https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSansLight.woff") format("woff");
                font-weight: 300;
                font-style: normal;
              }
              @font-face {
                font-family: "GmarketSans";
                src: url("https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSansMedium.woff") format("woff");
                font-weight: 500;
                font-style: normal;
              }
              @font-face {
                font-family: "GmarketSans";
                src: url("https://fastly.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSansBold.woff") format("woff");
                font-weight: 700 900;
                font-style: normal;
              }
            `,
          }}
        />
        <DefaultSiteJsonLd />
      </head>
      <body style={{ fontFamily: "var(--font-active)" }}>
        {children}
        <IntegrationsProvider />
      </body>
    </html>
  );
}

import React from "react";
import { siteConfig } from "@/shared/config/site";

interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * SEO / GEO / AEO용 구조화 데이터(JSON-LD) 인젝터
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
  );
}

/** 기본 사이트 + 조직 + 소프트웨어 앱 + FAQ 통합 JSON-LD (AEO/GEO 최적화) */
export function DefaultSiteJsonLd() {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteConfig.url}/#organization`,
        name: siteConfig.organization.name,
        url: siteConfig.url,
        logo: `${siteConfig.url}${siteConfig.organization.logo}`,
        email: siteConfig.organization.email,
        sameAs: siteConfig.organization.sameAs,
      },
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.name,
        description: siteConfig.description,
        inLanguage: siteConfig.language,
        publisher: { "@id": `${siteConfig.url}/#organization` },
      },
      {
        "@type": "SoftwareApplication",
        name: siteConfig.name,
        applicationCategory: "EntertainmentApplication",
        operatingSystem: "Web, iOS, Android",
        inLanguage: siteConfig.language,
        description: siteConfig.description,
        url: siteConfig.url,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "KRW",
          availability: "https://schema.org/InStock",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: siteConfig.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };

  return <JsonLd data={graph} />;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script type="application/ld+json">
      {JSON.stringify(data).replace(/</g, '\\u003c')}
    </script>
  );
}

export function organizationSchema(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'VIDLOAD',
    url: `${siteUrl}/`,
    logo: `${siteUrl}/android-chrome-512x512.png`,
  };
}

export function webSiteSchema(siteUrl: string, inLanguage = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'VIDLOAD',
    url: `${siteUrl}/`,
    inLanguage,
  };
}

export function webPageSchema(url: string, name: string, description: string, inLanguage = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    url,
    description,
    inLanguage,
  };
}

export function webAppSchema(siteUrl: string, name: string, url: string, description: string, inLanguage = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url,
    description,
    applicationCategory: 'MultimediaApplication',
    operatingSystem: 'Any (Web Browser)',
    isAccessibleForFree: true,
    inLanguage,
    provider: { '@type': 'Organization', name: 'VIDLOAD', url: `${siteUrl}/` },
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(item => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
}

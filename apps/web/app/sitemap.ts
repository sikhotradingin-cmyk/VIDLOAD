import type { MetadataRoute } from 'next';
import { locales } from '@vidload/shared';
import { buildHreflangAlternates, getToolHref, TOOL_KEYS, type ToolKey } from './lib/i18n';
import { ALLOW_INDEXING, SITE_URL } from './lib/site-config';

const LAST_MOD = '2026-12-24';

export default function sitemap(): MetadataRoute.Sitemap {
  if (!ALLOW_INDEXING) return [];

  const entries: MetadataRoute.Sitemap = [];
  const toolList: ToolKey[] = ['home', ...TOOL_KEYS];
  for (const tool of toolList) {
    const alternates = { languages: buildHreflangAlternates(tool, SITE_URL) };
    for (const locale of locales) {
      entries.push({
        url: `${SITE_URL}${getToolHref(tool, locale)}`,
        lastModified: LAST_MOD,
        changeFrequency: tool === 'home' ? 'weekly' : 'monthly',
        priority: tool === 'home' ? (locale === 'en' ? 1.0 : 0.8) : locale === 'en' ? 0.9 : 0.7,
        alternates,
      });
    }
  }

  for (const infoPath of ['/about/', '/contact/', '/faq/', '/privacy-policy/', '/terms-of-service/', '/copyright/', '/disclaimer/']) {
    entries.push({
      url: `${SITE_URL}${infoPath}`,
      lastModified: LAST_MOD,
      changeFrequency: 'monthly',
      priority: 0.4,
    });
  }

  return entries;
}

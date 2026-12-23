import { describe, expect, it } from 'vitest';
import { localeConfig, locales } from '@vidload/shared';
import {
  buildHreflangAlternates,
  findToolBySlug,
  getToolHref,
  TOOL_KEYS,
  TOOL_SLUGS,
  TRANSLATIONS,
} from '../apps/web/app/lib/i18n.js';

describe('V5.0 international SEO, hreflang, and route validation', () => {
  it('defines complete translations and valid localized slugs for all 15 languages', () => {
    for (const loc of locales) {
      const t = TRANSLATIONS[loc];
      expect(t.htmlLang).toBeTruthy();
      expect(t.dir).toBe(localeConfig[loc].direction);
      expect(t.checkBtn.length).toBeGreaterThan(0);
      expect(t.submitBtn.length).toBeGreaterThan(0);
      expect(t.rightsNotice.length).toBeGreaterThan(0);
      expect(t.ytGuideBadge.length).toBeGreaterThan(0);
      expect(t.urlPlaceholder.length).toBeGreaterThan(0);
      for (const tool of TOOL_KEYS) {
        const slug = TOOL_SLUGS[tool][loc];
        expect(/^[a-z0-9-]+$/.test(slug)).toBe(true);
        expect(findToolBySlug(loc, slug)).toBe(tool);
      }
    }
  });

  it('produces reciprocal hreflang maps including x-default for home and every tool', () => {
    for (const tool of ['home', ...TOOL_KEYS] as const) {
      const alts = buildHreflangAlternates(tool, 'https://vidload.in');
      expect(alts['x-default']).toBe(`https://vidload.in${getToolHref(tool, 'en')}`);
      expect(Object.keys(alts)).toHaveLength(16); // 15 locales + x-default
      for (const loc of locales) {
        const key = loc === 'pt-BR' ? 'pt-BR' : loc;
        expect(alts[key]).toBe(`https://vidload.in${getToolHref(tool, loc)}`);
      }
    }
  });
});

import { expect, it } from 'vitest';
import { locales, localeConfig, localizedPath, routePlan } from '@vidload/shared';

it('preserves one English URL and 15 distinct locale directories including RTL Arabic and Urdu', () => {
  expect(locales).toHaveLength(15);
  expect(localizedPath('/instagram/video/', 'en')).toBe('/instagram/video/');
  expect(localizedPath('/instagram/video/', 'pt-BR')).toBe('/pt-br/instagram/video/');
  expect(localizedPath('/', 'ar')).toBe('/ar/');
  expect(localizedPath('/', 'ur')).toBe('/ur/');
  expect(localeConfig.ar.direction).toBe('rtl');
  expect(localeConfig.ur.direction).toBe('rtl');
  expect(new Set(locales.map(l => localizedPath('/tools/', l))).size).toBe(15);
});

it('rejects query strings and path traversal in localized routes', () => {
  for (const path of ['/tools/?url=private', '//evil/', '/en', '/../../']) {
    expect(() => localizedPath(path, 'hi')).toThrow();
  }
  expect(routePlan.filter(([, state]) => state === 'scaffold').map(([path]) => path)).toEqual(['/']);
});

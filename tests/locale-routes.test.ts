import { expect, it } from 'vitest';
import { locales, localeConfig, localizedPath, routePlan } from '@vidload/shared';
it('preserves one English URL and distinct locale directories including RTL Arabic', () => {
  expect(localizedPath('/instagram/video/', 'en')).toBe('/instagram/video/');
  expect(localizedPath('/instagram/video/', 'pt-BR')).toBe('/pt-br/instagram/video/');
  expect(localizedPath('/', 'ar')).toBe('/ar/'); expect(localeConfig.ar.direction).toBe('rtl');
  expect(new Set(locales.map(l=>localizedPath('/tools/', l))).size).toBe(9);
});
it('does not publish unfinished locales or turn query strings into landing routes', () => {
  expect(Object.values(localeConfig).some(l=>l.published)).toBe(false);
  for (const path of ['/tools/?url=private', '//evil/', '/en', '/../../']) expect(() => localizedPath(path, 'hi')).toThrow();
  expect(routePlan.filter(([,state]) => state === 'scaffold').map(([path])=>path)).toEqual(['/']);
});

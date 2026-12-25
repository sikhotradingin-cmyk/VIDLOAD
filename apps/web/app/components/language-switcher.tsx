'use client';
import { useRouter } from 'next/navigation';
import { localeConfig, locales, type Locale } from '@vidload/shared';
import { getToolHref, type ToolKey } from '../lib/i18n';
import { trackEvent } from '../lib/site-config';

export function LanguageSwitcher({ locale, tool }: { locale: Locale; tool: ToolKey }) {
  const router = useRouter();

  function onChange(nextLocale: Locale) {
    try {
      localStorage.setItem('vidload_locale', nextLocale);
    } catch {
      /* ignore storage restrictions */
    }
    trackEvent('language_changed', { locale: nextLocale, page: getToolHref(tool, nextLocale) });
    router.push(getToolHref(tool, nextLocale));
  }

  return (
    <label className="lang-switcher">
      <span className="sr-only">Language</span>
      <select
        aria-label="Select language"
        value={locale}
        onChange={e => onChange(e.target.value as Locale)}
      >
        {locales.map(code => (
          <option key={code} value={code}>
            {localeConfig[code].nativeName}
          </option>
        ))}
      </select>
    </label>
  );
}

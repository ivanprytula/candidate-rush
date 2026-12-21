import { en, type MessageKey, type PluralBase } from './en';
import { uk } from './uk';

export type Locale = 'en' | 'uk';

/** Kept apart from the save file: language is a preference, not progress. */
export const LOCALE_STORAGE_KEY = 'candidate-rush.locale';

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStorage(): StorageLike | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // Access to localStorage can throw in some privacy modes.
  }
  return null;
}

export function isLocale(value: unknown): value is Locale {
  return value === 'en' || value === 'uk';
}

export function readLocale(storage: StorageLike | null = defaultStorage()): Locale {
  if (!storage) return 'en';
  try {
    const stored = storage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : 'en';
  } catch {
    return 'en';
  }
}

export function writeLocale(
  locale: Locale,
  storage: StorageLike | null = defaultStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Private mode / quota: the in-memory locale still applies this session.
  }
}

let currentLocale: Locale = 'en';

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function otherLocale(locale: Locale = currentLocale): Locale {
  return locale === 'en' ? 'uk' : 'en';
}

/**
 * Read the stored locale and reflect it on the document. Called once at boot,
 * before any UI is constructed, so every component renders in the right voice.
 */
export function initLocale(): Locale {
  currentLocale = readLocale();
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLocale;
    document.title = t('app.title');
    const stage = document.querySelector<HTMLElement>('#stage');
    if (stage) stage.setAttribute('aria-label', t('app.stageLabel'));
    const canvas = document.querySelector<HTMLCanvasElement>('#game');
    if (canvas) canvas.setAttribute('aria-label', t('app.canvasLabel'));
  }
  return currentLocale;
}

function dictionary(): Record<MessageKey, string> {
  return currentLocale === 'uk' ? uk : en;
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  return interpolate(dictionary()[key] ?? en[key] ?? key, vars);
}

/** Plural-aware lookup: `tp('plural.items', 5)` picks the UA many-form. */
export function tp(
  base: PluralBase,
  count: number,
  vars?: Record<string, string | number>,
): string {
  const form =
    typeof Intl !== 'undefined' && Intl.PluralRules
      ? new Intl.PluralRules(currentLocale).select(count)
      : count === 1
        ? 'one'
        : 'other';
  const dict = dictionary();
  const exact = `${base}.${form}` as MessageKey;
  const fallback = `${base}.other` as MessageKey;
  const many = `${base}.many` as MessageKey;
  const template = dict[exact] ?? dict[fallback] ?? dict[many] ?? en[fallback] ?? exact;
  return interpolate(template, { n: count, ...vars });
}

export { en, uk };
export type { MessageKey, PluralBase };

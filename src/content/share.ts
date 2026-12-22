/**
 * Self-contained share links. Everything lives in the URL hash — no backend,
 * no accounts, no localStorage writes, no personal data.
 */
import { t, tp } from '../i18n';

export interface SharedReceipt {
  v: 1;
  ending: string;
  reason: string;
  offered: boolean;
  score: number;
  threshold: number;
  /** Percentage the required bar moved from the available loot. */
  variance: number;
  /** 0–100 satirical market-absurdity reading. */
  absurdity: number;
  technologies: number;
  fragments: number;
  rank: string;
  difficulty: string;
  streak: number;
}

const PARAM = 'receipt=';

/** A receipt is display-only data from a peer; bound and clamp every field. */
const MAX_TEXT_LENGTH = 200;
const MAX_COUNT = 1_000_000;

function receiptText(value: unknown, max = MAX_TEXT_LENGTH): string {
  return typeof value === 'string' ? value.slice(0, max) : '';
}

function receiptNumber(value: unknown, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
  return Math.min(max, Math.max(min, value));
}

function receiptCount(value: unknown): number {
  return Math.round(receiptNumber(value, 0, MAX_COUNT));
}

export function encodeReceipt(receipt: SharedReceipt): string {
  const bytes = new TextEncoder().encode(JSON.stringify(receipt));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeReceipt(encoded: string): SharedReceipt | null {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const value = parsed as Record<string, unknown>;
    if (
      value.v !== 1 ||
      typeof value.ending !== 'string' ||
      typeof value.reason !== 'string' ||
      typeof value.score !== 'number' ||
      !Number.isFinite(value.score) ||
      typeof value.threshold !== 'number' ||
      !Number.isFinite(value.threshold)
    ) {
      return null;
    }
    // Rebuild from the known fields only: unknown keys and wrong types never
    // reach consumers, and every number is finite and bounded.
    return {
      v: 1,
      ending: receiptText(value.ending),
      reason: receiptText(value.reason),
      offered: value.offered === true,
      score: receiptNumber(value.score, 0, MAX_COUNT),
      threshold: receiptNumber(value.threshold, 0, MAX_COUNT),
      variance: receiptNumber(value.variance, -1000, 1000),
      absurdity: receiptNumber(value.absurdity, 0, 100),
      technologies: receiptCount(value.technologies),
      fragments: receiptCount(value.fragments),
      rank: receiptText(value.rank),
      difficulty: receiptText(value.difficulty),
      streak: receiptCount(value.streak),
    };
  } catch {
    return null;
  }
}

export function receiptUrl(receipt: SharedReceipt): string {
  const { origin, pathname, search } = window.location;
  return `${origin}${pathname}${search}#${PARAM}${encodeReceipt(receipt)}`;
}

export function readReceiptFromLocation(): SharedReceipt | null {
  const hash = window.location.hash.replace(/^#/, '');
  if (!hash.startsWith(PARAM)) return null;
  return decodeReceipt(hash.slice(PARAM.length));
}

export function clearReceiptFromLocation(): void {
  if (window.location.hash.startsWith(`#${PARAM}`)) {
    history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }
}

export function receiptCopyText(receipt: SharedReceipt): string {
  const move = receipt.variance >= 0 ? `+${receipt.variance}%` : `${receipt.variance}%`;
  const verdict = receipt.offered ? t('receipt.copyVerdictOffer') : t('receipt.copyVerdictReject');
  return [
    `${receipt.rank} · ${receipt.difficulty}`,
    `${receipt.ending} — ${receipt.reason}`,
    t('receipt.copyScore', {
      score: Math.round(receipt.score).toLocaleString('en-US'),
      threshold: Math.round(receipt.threshold).toLocaleString('en-US'),
      move,
    }),
    t('receipt.copyCollection', {
      technologies: tp('plural.technologies', receipt.technologies),
      fragments: tp('plural.fragments', receipt.fragments),
      absurdity: Math.round(receipt.absurdity),
    }),
    t('receipt.copyStreak', {
      rejections: tp('plural.rejections', receipt.streak),
      verdict,
    }),
  ].join('\n');
}

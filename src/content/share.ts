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
    if (!parsed || typeof parsed !== 'object') return null;
    const value = parsed as Record<string, unknown>;
    if (
      value.v !== 1 ||
      typeof value.ending !== 'string' ||
      typeof value.reason !== 'string' ||
      typeof value.score !== 'number' ||
      typeof value.threshold !== 'number'
    ) {
      return null;
    }
    return parsed as SharedReceipt;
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

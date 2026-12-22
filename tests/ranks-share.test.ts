import { describe, expect, it } from 'vitest';
import { dossierRank, dossierPoints } from '../src/content/ranks';
import {
  decodeReceipt,
  encodeReceipt,
  receiptCopyText,
  type SharedReceipt,
} from '../src/content/share';
import { frankenstackTitle, SKILL_COMBINATIONS } from '../src/content/knowledgeGraph';
import { FRAGMENTS } from '../src/content/knowledge';

const receipt: SharedReceipt = {
  v: 1,
  ending: 'Rejected by a model you trained',
  reason: '“We went with a more human candidate.”',
  offered: false,
  score: 1240,
  threshold: 1310,
  variance: 14,
  absurdity: 62,
  technologies: 18,
  fragments: 41,
  rank: 'Shortlisted (Allegedly)',
  difficulty: 'Capitalism',
  streak: 7,
};

describe('dossier rank', () => {
  it('rises with collection and achievement progress', () => {
    expect(dossierRank(0, 0, 0).title).toBe('Applicant');
    expect(dossierRank(10, 20, 0).title).toBe('Paper Candidate');
    expect(dossierRank(30, 30, 2).title).toBe('Shortlisted (Allegedly)');
    expect(dossierRank(46, 90, 4).title).toBe('Unreasonably Qualified');
    expect(dossierRank(46, 138, 6).title).toBe('Verified Human (Temporarily)');
  });

  it('reports progress toward the next title', () => {
    const rank = dossierRank(10, 50, 0);
    expect(dossierPoints(10, 50, 0)).toBe(80);
    expect(rank.nextTitle).toBe('Shortlisted (Allegedly)');
    expect(rank.progress).toBeGreaterThan(0);
    expect(rank.progress).toBeLessThan(1);
    expect(dossierRank(46, 138, 6).nextTitle).toBeNull();
  });
});

describe('share receipts', () => {
  it('round-trips a full receipt through the URL-safe encoding', () => {
    const encoded = encodeReceipt(receipt);
    expect(encoded).not.toMatch(/[+/=]/);
    expect(decodeReceipt(encoded)).toEqual(receipt);
    expect(decodeReceipt('not a receipt')).toBeNull();
  });

  it('rebuilds crafted receipts from bounded known fields only', () => {
    const crafted = btoa(
      JSON.stringify({
        v: 1,
        ending: 'E',
        reason: 'R',
        score: 10,
        threshold: 5,
        absurdity: 9999,
        technologies: -4,
        fragments: 'many',
        rank: 42,
        streak: 1e12,
        extra: '<script>alert(1)</script>',
      }),
    )
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    const decoded = decodeReceipt(crafted);
    expect(decoded).not.toBeNull();
    expect(decoded!.absurdity).toBe(100);
    expect(decoded!.technologies).toBe(0);
    expect(decoded!.fragments).toBe(0);
    expect(decoded!.rank).toBe('');
    expect(decoded!.streak).toBe(1_000_000);
    expect(Object.keys(decoded!)).not.toContain('extra');

    // Non-finite numbers (Infinity from an oversized JSON literal) are rejected.
    const infinite = btoa('{"v":1,"ending":"E","reason":"R","score":1e999,"threshold":0}')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    expect(decodeReceipt(infinite)).toBeNull();
  });

  it('produces a funny, informative text version', () => {
    const text = receiptCopyText(receipt);
    expect(text).toContain('Shortlisted (Allegedly)');
    expect(text).toContain('Score 1,240 / bar 1,310');
    expect(text).toContain('+14%');
    expect(text).toContain('7 rejections in a row');
  });
});

describe('frankenstack and bizarre combos', () => {
  it('assembles a deterministic title from collected items', () => {
    expect(frankenstackTitle([])).toBe('Empty Dossier, High Hopes');
    const title = frankenstackTitle(['python', 'sql']);
    expect(title).toContain('Python');
    expect(title).toContain('SQL');
    expect(frankenstackTitle(['sql', 'python'])).toBe(frankenstackTitle(['python', 'sql']));
  });

  it('adds label-only bizarre combos without changing existing scoring', () => {
    const scoringCombos = SKILL_COMBINATIONS.filter((combo) => combo.bonusPoints > 0);
    const labelCombos = SKILL_COMBINATIONS.filter((combo) => combo.bonusPoints === 0);
    expect(scoringCombos.length).toBeGreaterThanOrEqual(9);
    expect(labelCombos.length).toBeGreaterThanOrEqual(12);
    for (const combo of SKILL_COMBINATIONS) {
      expect(combo.requiredFragments.length).toBeGreaterThanOrEqual(3);
      for (const id of combo.requiredFragments) expect(FRAGMENTS[id]).toBeDefined();
    }
  });
});

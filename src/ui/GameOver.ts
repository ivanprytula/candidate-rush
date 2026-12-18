import { formatScore, hideElement, isShown, showElement } from './dom';
import type { KnowledgeCollection } from './KnowledgeJournal';
import { renderKnowledgeGroups } from './KnowledgeJournal';
import type { OfferResult } from '../systems/OfferSystem';
import {
  SCORE_CATEGORIES,
  SCORE_LABELS,
  type ScoreBreakdown,
} from '../systems/ScoringSystem';

export interface GameOverData {
  careerName: string;
  score: number;
  maxScore: number;
  /** Sum of collectible points the market placed in this run. */
  lootScore: number;
  /** 0–100 satirical reading of accumulated absurdity. */
  absurdity: number;
  rank: string;
  frankenstack: string;
  streak: number;
  breakdown: ScoreBreakdown;
  offer: OfferResult;
  knowledge: KnowledgeCollection;
  statistics: {
    technologyCount: number;
    fragmentCount: number;
    combinationCount: number;
    milestonesReached: number;
    challengeCount: number;
    technicalScore: number;
  };
  difficultyName: string;
  newlyUnlockedAchievements: string[];
  /** True when the 2026 verdict is provisional and 2030 can still be played. */
  canContinue?: boolean;
}

export interface GameOverCallbacks {
  onReplay: () => void;
  onChangeCareer: () => void;
  onProfile: () => void;
  onJournal: () => void;
  onShare: () => void;
  onContinue?: () => void;
  onFinalize?: () => void;
}

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

/** Final market decision, run score and end-of-run knowledge. */
export class GameOver {
  private readonly el: HTMLDivElement;
  private readonly cardEl: HTMLElement;

  constructor(root: HTMLElement, callbacks: GameOverCallbacks) {
    this.el = document.createElement('div');
    this.el.className = 'overlay gameover-overlay hidden';
    root.appendChild(this.el);

    this.cardEl = document.createElement('div');
    this.cardEl.className = 'gameover-card';
    this.cardEl.setAttribute('role', 'dialog');
    this.cardEl.setAttribute('aria-modal', 'true');
    this.el.appendChild(this.cardEl);

    this.cardEl.addEventListener('click', (e) => {
      const target = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-act]');
      if (!target) return;
      if (target.dataset.act === 'replay') callbacks.onReplay();
      else if (target.dataset.act === 'menu') callbacks.onChangeCareer();
      else if (target.dataset.act === 'profile') callbacks.onProfile();
      else if (target.dataset.act === 'journal') callbacks.onJournal();
      else if (target.dataset.act === 'share') callbacks.onShare();
      else if (target.dataset.act === 'continue') callbacks.onContinue?.();
      else if (target.dataset.act === 'finalize') callbacks.onFinalize?.();
    });
  }

  show(data: GameOverData): void {
    const { breakdown, offer } = data;
    const career = esc(data.careerName);
    const variance = data.lootScore > 0 ? Math.round((offer.threshold / data.lootScore - 1) * 100) : 0;
    const clearancePct = Math.round(offer.clearance * 100);

    const rows: string[] = [];
    for (const category of SCORE_CATEGORIES) {
      const count = breakdown.counts[category];
      if (count <= 0) continue;
      rows.push(`
        <div class="bd-row">
          <span class="bd-label">${SCORE_LABELS[category]}</span>
          <span class="bd-count">&times;${count}</span>
          <span class="bd-pts pos">+${formatScore(breakdown.points[category])}</span>
        </div>`);
    }
    if (breakdown.penalties > 0) {
      rows.push(`
        <div class="bd-row">
          <span class="bd-label">${SCORE_LABELS.penalty}</span>
          <span class="bd-count"></span>
          <span class="bd-pts neg">-${formatScore(breakdown.penalties)}</span>
        </div>`);
    }
    const breakdownHtml =
      rows.length > 0
        ? rows.join('')
        : `<div class="bd-empty">Nothing collected. Bold strategy.</div>`;

    const bannerClass = offer.offered ? 'offer' : 'reject';
    const provisional = Boolean(data.canContinue);
    const headline = provisional ? `Provisional — ${offer.endingLabel}` : offer.endingLabel;
    const sub = provisional
      ? 'The 2026 bar was drawn after you finished. 2030 has not reviewed you yet.'
      : 'The bar was drawn after you finished. Nothing personal.';

    const reasonLabel = offer.offered ? 'HOW THIS HAPPENED' : 'THE REASON';
    const reasonText = offer.reason;

    const achievementsHtml =
      data.newlyUnlockedAchievements.length > 0
        ? `<div class="gameover-achievements">Achievement unlocked: ${data.newlyUnlockedAchievements.map(esc).join(' · ')}</div>`
        : '';
    const stats = [
      ['Technologies collected', data.statistics.technologyCount],
      ['Knowledge fragments', data.statistics.fragmentCount],
      ['Combinations unlocked', data.statistics.combinationCount],
      ['Milestones reached', data.statistics.milestonesReached],
      ['Recruitment challenges', data.statistics.challengeCount],
      ['Technical points', data.statistics.technicalScore],
    ];
    const statsHtml = stats
      .map(
        ([label, value]) => `
          <div class="run-stat">
            <span>${label}</span>
            <b>${value}</b>
          </div>`,
      )
      .join('');
    const technologyCount = new Set(data.knowledge.technologyIds).size;
    const fragmentCount = new Set(data.knowledge.fragmentIds).size;
    const knowledgeHtml = `
      <section class="run-knowledge">
        <header class="run-knowledge-head">
          <div>
            <h2>Knowledge collected</h2>
            <p>${technologyCount} technologies · ${fragmentCount} fragments. Definitions live here, not in the running lane.</p>
          </div>
        </header>
        ${renderKnowledgeGroups(data.knowledge)}
      </section>`;

    this.cardEl.innerHTML = `
      <div class="gameover-content">
        <div class="result-banner ${bannerClass}">
          <div class="result-headline-row">
            <div class="result-headline-copy">
              <h1>${esc(headline)}</h1>
              <p class="result-difficulty">${career} · ${esc(data.difficultyName)} conditions</p>
              <p class="result-sub">${esc(sub)}</p>
            </div>
            <div class="decision-stamp" aria-label="${offer.offered ? 'Offer' : 'Rejected'}">${offer.offered ? 'OFFER' : 'REJECTED'}</div>
          </div>
          ${achievementsHtml}
        </div>
        <div class="result-body">
          <section class="result-performance">
            <div class="result-total">
              <span class="lbl">ARCADE SCORE</span>
              <span class="val">${formatScore(data.score)}</span>
              <span class="of">/ ${formatScore(data.maxScore)} possible</span>
            </div>
            <div class="market-verdict">
              <h2 class="group-label">Market verdict</h2>
              <div class="verdict-rows">
                <div><span>Required bar</span><b>${formatScore(offer.threshold)} <small>(market moved ${variance >= 0 ? '+' : ''}${variance}%)</small></b></div>
                <div><span>Bar cleared</span><b>${clearancePct}%</b></div>
                <div><span>Absurdity index</span><b>${Math.round(data.absurdity)}%</b></div>
                <div><span>Frankenstack</span><b>${esc(data.frankenstack)}</b></div>
                <div><span>Dossier</span><b>${esc(data.rank)} · ${data.streak} rejection${data.streak === 1 ? '' : 's'}</b></div>
              </div>
            </div>
            <div class="result-reason ${offer.offered ? 'offer-note' : ''}">
              <span class="reason-label">${reasonLabel}</span>
              <span class="reason-text">${esc(reasonText)}</span>
            </div>
          </section>
          <section class="run-statistics">
            <h2 class="group-label">Run receipt</h2>
            <div class="run-stat-grid">${statsHtml}</div>
          </section>
          <section class="breakdown">
            <h2 class="group-label">Score ledger</h2>
            ${breakdownHtml}
          </section>
        </div>
        ${knowledgeHtml}
      </div>
      <div class="gameover-actions">
        ${provisional
          ? '<button type="button" class="btn btn-primary" data-act="continue">Continue to 2030 <span class="key">ENTER</span></button>'
          : ''}
        <button type="button" class="${provisional ? 'btn' : 'btn btn-primary'}" data-act="${provisional ? 'finalize' : 'replay'}">${provisional ? 'Take this result' : 'Run again'} ${provisional ? '' : '<span class="key">ENTER</span>'}</button>
        <button type="button" class="btn" data-act="journal">Open journal</button>
        <button type="button" class="btn" data-act="profile">Profile & journal</button>
        <button type="button" class="btn" data-act="share">Share receipt</button>
        <button type="button" class="btn" data-act="menu">Home</button>
      </div>`;
    showElement(this.el);
    this.cardEl.querySelector<HTMLElement>('.gameover-content')!.scrollTop = 0;
    (document.activeElement as HTMLElement | null)?.blur();
  }

  hide(): void {
    hideElement(this.el);
    (document.activeElement as HTMLElement | null)?.blur();
  }

  focusJournal(): void {
    this.cardEl.querySelector<HTMLButtonElement>('[data-act="journal"]')?.focus({ preventScroll: true });
  }

  /** Focus the leading action: Continue when the verdict is provisional. */
  focusReplay(): void {
    const selector = this.cardEl.querySelector('[data-act="continue"]')
      ? '[data-act="continue"]'
      : '[data-act="replay"]';
    this.cardEl.querySelector<HTMLButtonElement>(selector)?.focus({ preventScroll: true });
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}

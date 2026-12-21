import { formatScore, hideElement, isShown, showElement } from './dom';
import type { KnowledgeCollection } from './KnowledgeJournal';
import { renderKnowledgeGroups } from './KnowledgeJournal';
import type { OfferResult } from '../systems/OfferSystem';
import {
  SCORE_CATEGORIES,
  SCORE_LABELS,
  type ScoreBreakdown,
} from '../systems/ScoringSystem';
import { t, tp } from '../i18n';
import { scoreLabel } from '../i18n/content';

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
          <span class="bd-label">${scoreLabel(category, SCORE_LABELS[category])}</span>
          <span class="bd-count">&times;${count}</span>
          <span class="bd-pts pos">+${formatScore(breakdown.points[category])}</span>
        </div>`);
    }
    if (breakdown.penalties > 0) {
      rows.push(`
        <div class="bd-row">
          <span class="bd-label">${scoreLabel('penalty', SCORE_LABELS.penalty)}</span>
          <span class="bd-count"></span>
          <span class="bd-pts neg">-${formatScore(breakdown.penalties)}</span>
        </div>`);
    }
    const breakdownHtml =
      rows.length > 0
        ? rows.join('')
        : `<div class="bd-empty">${t('results.nothingCollected')}</div>`;

    const bannerClass = offer.offered ? 'offer' : 'reject';
    const provisional = Boolean(data.canContinue);
    const headline = provisional
      ? `${t('results.provisional')} — ${offer.endingLabel}`
      : offer.endingLabel;
    const sub = provisional ? t('results.subProvisional') : t('results.subFinal');

    const reasonLabel = offer.offered ? t('results.howHappened') : t('results.reason');
    const reasonText = offer.reason;

    const achievementsHtml =
      data.newlyUnlockedAchievements.length > 0
        ? `<div class="gameover-achievements">${t('results.achievementUnlocked', { names: data.newlyUnlockedAchievements.map(esc).join(' · ') })}</div>`
        : '';
    const stats = [
      [scoreLabel('technology', SCORE_LABELS.technology), data.statistics.technologyCount],
      [scoreLabel('fragment', SCORE_LABELS.fragment), data.statistics.fragmentCount],
      [t('results.combinationsUnlocked'), data.statistics.combinationCount],
      [scoreLabel('milestone', SCORE_LABELS.milestone), data.statistics.milestonesReached],
      [scoreLabel('challengeBonus', SCORE_LABELS.challengeBonus), data.statistics.challengeCount],
      [t('results.technicalPoints'), data.statistics.technicalScore],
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
            <h2>${t('results.knowledgeCollected')}</h2>
            <p>${t('results.knowledgeSub', {
              technologies: tp('plural.technologies', technologyCount),
              fragments: tp('plural.fragments', fragmentCount),
            })}</p>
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
              <p class="result-difficulty">${t('results.conditions', { career, difficulty: esc(data.difficultyName) })}</p>
              <p class="result-sub">${esc(sub)}</p>
            </div>
            <div class="decision-stamp" aria-label="${offer.offered ? t('results.offer') : t('results.rejected')}">${offer.offered ? t('results.stampOffer') : t('results.stampRejected')}</div>
          </div>
          ${achievementsHtml}
        </div>
        <div class="result-body">
          <section class="result-performance">
            <div class="result-total">
              <span class="lbl">${t('results.arcadeScore')}</span>
              <span class="val">${formatScore(data.score)}</span>
              <span class="of">${t('results.possible', { max: formatScore(data.maxScore) })}</span>
            </div>
            <div class="market-verdict">
              <h2 class="group-label">${t('results.marketVerdict')}</h2>
              <div class="verdict-rows">
                <div><span>${t('results.requiredBar')}</span><b>${formatScore(offer.threshold)} <small>${t('results.marketMoved', { variance: `${variance >= 0 ? '+' : ''}${variance}%` })}</small></b></div>
                <div><span>${t('results.barCleared')}</span><b>${clearancePct}%</b></div>
                <div><span>${t('results.absurdityIndex')}</span><b>${Math.round(data.absurdity)}%</b></div>
                <div><span>${t('results.frankenstack')}</span><b>${esc(data.frankenstack)}</b></div>
                <div><span>${t('results.dossier')}</span><b>${esc(data.rank)} · ${tp('plural.rejections', data.streak)}</b></div>
              </div>
            </div>
            <div class="result-reason ${offer.offered ? 'offer-note' : ''}">
              <span class="reason-label">${reasonLabel}</span>
              <span class="reason-text">${esc(reasonText)}</span>
            </div>
          </section>
          <section class="run-statistics">
            <h2 class="group-label">${t('results.runReceipt')}</h2>
            <div class="run-stat-grid">${statsHtml}</div>
          </section>
          <section class="breakdown">
            <h2 class="group-label">${t('results.scoreLedger')}</h2>
            ${breakdownHtml}
          </section>
        </div>
        ${knowledgeHtml}
      </div>
      <div class="gameover-actions">
        ${provisional
          ? `<button type="button" class="btn btn-primary" data-act="continue">${t('results.continue2030')} <span class="key">ENTER</span></button>`
          : ''}
        <button type="button" class="${provisional ? 'btn' : 'btn btn-primary'}" data-act="${provisional ? 'finalize' : 'replay'}">${provisional ? t('results.takeResult') : t('results.runAgain')} ${provisional ? '' : '<span class="key">ENTER</span>'}</button>
        <button type="button" class="btn" data-act="journal">${t('results.openJournal')}</button>
        <button type="button" class="btn" data-act="profile">${t('results.profileJournal')}</button>
        <button type="button" class="btn" data-act="share">${t('results.shareReceipt')}</button>
        <button type="button" class="btn" data-act="menu">${t('results.home')}</button>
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

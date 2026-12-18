import { formatScore, hideElement, isShown, showElement } from './dom';
import type { CareerEvaluation, OfferResult } from '../systems/OfferSystem';
import {
  SCORE_CATEGORIES,
  SCORE_LABELS,
  type ScoreBreakdown,
} from '../systems/ScoringSystem';

export interface GameOverData {
  careerName: string;
  score: number;
  maxScore: number;
  breakdown: ScoreBreakdown;
  offer: OfferResult;
  best: number;
  isNewHigh: boolean;
  vacancyTitle: string;
  evaluation: CareerEvaluation;
}

export interface GameOverCallbacks {
  onReplay: () => void;
  onChangeCareer: () => void;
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

/** Final evaluation: score breakdown, offer/rejection and replay actions. */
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
    });
  }

  show(data: GameOverData): void {
    const { breakdown, offer } = data;
    const chancePct = Math.round(offer.chance * 100);
    const career = esc(data.careerName);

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
    const headline = offer.offered ? 'JOB OFFER' : 'REJECTION';
    const sub = offer.offered
      ? `Lucky you. Offer probability was ${chancePct}% — the dice rolled your way.`
      : `Offer probability was ${chancePct}%. The dice said no, and the industry provided a reason.`;

    const reasonLabel = offer.offered ? 'NEXT STEP' : 'REASON GIVEN';
    const reasonText = offer.offered
      ? 'Sign the offer before someone remembers the budget freeze.'
      : (offer.reason ?? 'No reason given.');

    const bestHtml = data.isNewHigh
      ? `<span class="new-high">NEW BEST</span>`
      : '';
    const evaluationRows = [
      ['Skill match', data.evaluation.skillMatch],
      ['Knowledge', data.evaluation.knowledge],
      ['Career progression', data.evaluation.careerProgression],
    ]
      .map(
        ([label, value]) => `
          <div class="evaluation-row">
            <span>${label}</span>
            <b>${value}%</b>
            <div class="evaluation-track"><i style="width:${value}%"></i></div>
          </div>`,
      )
      .join('');

    this.cardEl.innerHTML = `
      <div class="result-banner ${bannerClass}">
        <div class="kicker">FINAL DECISION &mdash; ${career}</div>
        <h1>${headline}</h1>
        <p class="result-sub">${esc(sub)}</p>
      </div>
      <div class="result-body">
        <div class="evaluation">
          <div class="group-label">Match for ${esc(data.vacancyTitle)}</div>
          ${evaluationRows}
        </div>
        <div class="breakdown">
          <div class="group-label">Score breakdown</div>
          ${breakdownHtml}
        </div>
        <div class="result-meta">
          <div class="result-total">
            <span class="lbl">FINAL SCORE</span>
            <span class="val">${formatScore(data.score)}</span>
            <span class="of">/ ${formatScore(data.maxScore)} potential</span>
          </div>
          <div class="result-chance">Offer probability: <b>${chancePct}%</b> ${offer.offered ? '(the dice were kind)' : '(the dice said no)'}</div>
          <div class="result-reason ${offer.offered ? 'offer-note' : ''}">
            <span class="reason-label">${reasonLabel}</span>
            <span class="reason-text">${esc(reasonText)}</span>
          </div>
          <div class="result-best">Best for ${career}: <b>${formatScore(data.best)}</b> ${bestHtml}</div>
        </div>
      </div>
      <div class="gameover-actions">
        <button type="button" class="btn btn-primary" data-act="replay">Run again <span class="key">ENTER</span></button>
        <button type="button" class="btn" data-act="menu">Change career</button>
      </div>`;
    showElement(this.el);
    this.cardEl.scrollTop = 0;
    (document.activeElement as HTMLElement | null)?.blur();
  }

  hide(): void {
    hideElement(this.el);
    (document.activeElement as HTMLElement | null)?.blur();
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}

import type { CareerDef, CareerProfile } from '../career/CareerProfile';
import { CAREERS } from '../career/careerData';
import { COLLECTIBLE_BY_ID } from '../content/collectibles';
import { blurActive, formatScore, hideElement, isShown, showElement } from './dom';

export interface MenuSaveView {
  lastCareerId: string | null;
  preferredByCareer: Record<string, string[]>;
  highScores: Record<string, number>;
}

export interface MainMenuCallbacks {
  onStart: (profile: CareerProfile) => void;
}

/**
 * Career selection screen. The player picks a career direction and toggles
 * which optional collectibles they prefer to chase.
 */
export class MainMenu {
  private readonly el: HTMLDivElement;
  private selectedCareerId: string = CAREERS[0].id;
  private selectedOptional = new Set<string>();
  private save: MenuSaveView = { lastCareerId: null, preferredByCareer: {}, highScores: {} };
  private detailEl: HTMLElement | null = null;
  private startBtn: HTMLButtonElement | null = null;

  constructor(root: HTMLElement, private readonly callbacks: MainMenuCallbacks) {
    this.el = document.createElement('div');
    this.el.className = 'screen menu-screen hidden';
    root.appendChild(this.el);
  }

  show(save: MenuSaveView): void {
    this.save = save;
    const savedId = save.lastCareerId;
    const initial = savedId && CAREERS.some((c) => c.id === savedId) ? savedId : CAREERS[0].id;
    this.renderShell();
    this.selectCareer(initial, true);
    showElement(this.el);
  }

  hide(): void {
    hideElement(this.el);
    blurActive();
  }

  get visible(): boolean {
    return isShown(this.el);
  }

  private renderShell(): void {
    this.el.innerHTML = `
      <div class="menu-panel">
        <header class="menu-head">
          <div class="menu-logo">CAREER <span>SURVIVAL</span></div>
          <p class="menu-sub">One job hunt. Three eras. <b>1998</b> &rarr; <b>2010</b> &rarr; <b>2026</b>.</p>
        </header>
        <div class="menu-body">
          <div class="career-list" role="listbox" aria-label="Career directions">
            ${CAREERS.map(
              (c) => `
              <button type="button" class="career-btn" data-career="${c.id}" role="option" aria-selected="false">
                <span class="cb-top">
                  <span class="cb-name">${c.name}</span>
                  <span class="cb-best">Best ${formatScore(this.save.highScores[c.id] ?? 0)}</span>
                </span>
                <span class="cb-tag">${c.tagline}</span>
              </button>`,
            ).join('')}
          </div>
          <div class="career-detail" id="career-detail"></div>
        </div>
        <footer class="menu-foot">
          <span><kbd>SPACE</kbd> / <kbd>&uarr;</kbd> double jump</span>
          <span><kbd>&larr;</kbd> <kbd>&rarr;</kbd> / <kbd>A</kbd> <kbd>D</kbd> move</span>
          <span><kbd>&darr;</kbd> slide</span>
          <span><kbd>ESC</kbd> pause</span>
          <span class="foot-note">Collect tech, grab its knowledge fragments, survive the process.</span>
        </footer>
      </div>`;

    this.detailEl = this.el.querySelector<HTMLElement>('#career-detail');
    this.el.querySelectorAll<HTMLButtonElement>('.career-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.career;
        if (id) this.selectCareer(id, true);
      });
    });
  }

  private selectCareer(careerId: string, focusStart: boolean): void {
    const career = CAREERS.find((c) => c.id === careerId) ?? CAREERS[0];
    this.selectedCareerId = career.id;

    const allowedOptional = new Set(career.optional);
    const saved = this.save.preferredByCareer[career.id];
    if (saved) {
      this.selectedOptional = new Set(saved.filter((id) => allowedOptional.has(id)));
    } else {
      this.selectedOptional = new Set(career.optional);
    }

    this.el.querySelectorAll<HTMLButtonElement>('.career-btn').forEach((btn) => {
      const active = btn.dataset.career === career.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    this.renderDetail(career);
    if (focusStart) this.startBtn?.focus();
  }

  private renderDetail(career: CareerDef): void {
    if (!this.detailEl) return;

    const reqChips = career.required
      .map((id) => {
        const name = COLLECTIBLE_BY_ID[id]?.name ?? id;
        return `<span class="chip chip-required" title="Required — +10 points when collected">${name}</span>`;
      })
      .join('');

    const optChips = career.optional
      .map((id) => {
        const name = COLLECTIBLE_BY_ID[id]?.name ?? id;
        const on = this.selectedOptional.has(id);
        const title = on ? 'Preferred — spawns more often' : 'Not preferred';
        return `<button type="button" class="chip chip-optional ${on ? 'on' : 'off'}" data-optional="${id}" aria-pressed="${on}" title="${title}">${name}</button>`;
      })
      .join('');

    const optionalBlock =
      career.optional.length > 0
        ? `<div class="chips">${optChips}</div>
           <p class="detail-hint">Prioritized skills appear more often (~70%). Other skills still show up occasionally.</p>`
        : `<p class="detail-hint">Every technology is required. Good luck.</p>`;

    const best = this.save.highScores[career.id] ?? 0;

    this.detailEl.innerHTML = `
      <div class="detail-head">
        <h2>${career.name}</h2>
        <p class="detail-tag">${career.tagline}</p>
      </div>
      <div class="detail-group">
        <div class="group-label">Required technologies <span>+10 each</span></div>
        <div class="chips">${reqChips}</div>
      </div>
      <div class="detail-group">
        <div class="group-label">Skill preferences <span>+5 each &middot; click to toggle priority</span></div>
        ${optionalBlock}
      </div>
      <div class="detail-actions">
        <button type="button" class="btn btn-primary start-btn">Start run <span class="key">ENTER</span></button>
        <span class="detail-best">Best for this career: <b>${formatScore(best)}</b></span>
      </div>`;

    this.startBtn = this.detailEl.querySelector<HTMLButtonElement>('.start-btn');
    this.startBtn?.addEventListener('click', () => this.start());

    this.detailEl.querySelectorAll<HTMLButtonElement>('[data-optional]').forEach((chip) => {
      chip.addEventListener('click', (event) => {
        const id = chip.dataset.optional;
        if (!id) return;
        if (this.selectedOptional.has(id)) this.selectedOptional.delete(id);
        else this.selectedOptional.add(id);
        const on = this.selectedOptional.has(id);
        chip.classList.toggle('on', on);
        chip.classList.toggle('off', !on);
        chip.setAttribute('aria-pressed', String(on));
        chip.title = on ? 'Preferred — spawns more often' : 'Not preferred';
        // Pointer toggles hand focus back to Start so SPACE / ENTER still starts
        // the run. Keyboard activations (detail === 0) keep focus on the chip.
        if (event.detail > 0) this.startBtn?.focus();
      });
    });
  }

  private start(): void {
    const career = CAREERS.find((c) => c.id === this.selectedCareerId) ?? CAREERS[0];
    const preferredIds = [
      ...career.required,
      ...career.optional.filter((id) => this.selectedOptional.has(id)),
    ];
    this.callbacks.onStart({ careerId: career.id, preferredIds });
  }
}

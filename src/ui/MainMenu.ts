import type { CareerDef, CareerProfile } from '../career/CareerProfile';
import { CAREERS } from '../career/careerData';
import { DIFFICULTIES, getDifficulty, type DifficultyId } from '../content/difficulties';
import { blurActive, formatScore, hideElement, isShown, showElement } from './dom';

export interface MenuSaveView {
  lastCareerId: string | null;
  lastDifficultyId: string;
  highScores: Record<string, number>;
}

export interface MainMenuCallbacks {
  onStart: (profile: CareerProfile) => void;
  onProfile: () => void;
}

/**
 * The player picks a role for flavor and spawn weighting, not a required build.
 */
export class MainMenu {
  private readonly el: HTMLDivElement;
  private selectedCareerId: string = CAREERS[0].id;
  private selectedDifficultyId: DifficultyId = 'realistic';
  private save: MenuSaveView = {
    lastCareerId: null,
    lastDifficultyId: 'realistic',
    highScores: {},
  };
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
    this.selectedDifficultyId = getDifficulty(save.lastDifficultyId).id;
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

  focusStart(): void {
    this.startBtn?.focus({ preventScroll: true });
  }

  private renderShell(): void {
    this.el.innerHTML = `
      <div class="menu-panel">
        <header class="menu-head">
          <div class="menu-brand">
            <div class="menu-logo"><span>CAREER</span><strong>SURVIVAL</strong></div>
            <span class="menu-edition">THE JOB-HUNT ARCADE</span>
          </div>
          <div class="era-route" aria-label="Three eras: 1998, 2010, 2026">
            <span class="era-stop era-1998"><b>1998</b><small>SIMPLER TIMES</small></span>
            <i aria-hidden="true"></i>
            <span class="era-stop era-2010"><b>2010</b><small>PORTAL AGE</small></span>
            <i aria-hidden="true"></i>
            <span class="era-stop era-2026"><b>2026</b><small>AI APOCALYPSE</small></span>
          </div>
          <button type="button" class="btn menu-profile-btn">Player record</button>
        </header>
        <div class="menu-body">
          <section class="role-select-panel" aria-label="Choose your career archetype">
            <div class="role-list-head">
              <span>Pick your applicant</span>
              <small>10 CAREER ARCHETYPES</small>
            </div>
            <div class="career-list">
            ${CAREERS.map(
              (c) => `
              <button type="button" class="career-btn" data-career="${c.id}" aria-pressed="false">
                <span class="career-mark" aria-hidden="true">${this.roleMark(c.id)}</span>
                <span class="career-copy">
                  <span class="cb-name">${c.name}</span>
                  <span class="cb-tag">${c.tagline}</span>
                </span>
                <span class="cb-best" aria-label="Best score ${formatScore(this.save.highScores[c.id] ?? 0)}">${formatScore(this.save.highScores[c.id] ?? 0)}</span>
              </button>`,
            ).join('')}
            </div>
          </section>
          <section class="career-detail" id="career-detail" aria-live="polite"></section>
        </div>
        <footer class="menu-foot">
          <span class="control-hint"><kbd>SPACE</kbd> / <kbd>W</kbd> jump twice</span>
          <span class="control-hint"><kbd>A</kbd> <kbd>D</kbd> steer</span>
          <span class="control-hint"><kbd>S</kbd> slide</span>
          <span class="control-hint"><kbd>ESC</kbd> pause</span>
          <span class="foot-note">Collect tech. Keep the fragments. The market remains unreasonable.</span>
        </footer>
      </div>`;

    this.detailEl = this.el.querySelector<HTMLElement>('#career-detail');
    this.el.querySelector<HTMLButtonElement>('.menu-profile-btn')?.addEventListener('click', () => {
      this.callbacks.onProfile();
    });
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

    this.el.querySelectorAll<HTMLButtonElement>('.career-btn').forEach((btn) => {
      const active = btn.dataset.career === career.id;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    this.renderDetail(career);
    if (focusStart) this.startBtn?.focus({ preventScroll: true });
  }

  private renderDetail(career: CareerDef): void {
    if (!this.detailEl) return;
    const best = this.save.highScores[career.id] ?? 0;

    this.detailEl.innerHTML = `
      <div class="detail-fileline">
        <span>APPLICANT FILE <b>${career.id.toUpperCase()}</b></span>
        <span class="detail-best">PERSONAL BEST <b>${formatScore(best)}</b></span>
      </div>
      <div class="detail-identity">
        <div class="candidate-portrait" aria-hidden="true">
          <svg viewBox="0 0 160 170" role="presentation">
            <rect x="4" y="4" width="152" height="162" fill="#d3bd8c"/>
            <path d="M22 146h116" stroke="#6b5b3e" stroke-width="4"/>
            <path d="M46 145v-30c0-20 13-31 34-31s34 11 34 31v30" fill="#35525a" stroke="#182521" stroke-width="5"/>
            <path d="M65 91h30l-5 18-10 9-10-9z" fill="#f1dfb8" stroke="#182521" stroke-width="3"/>
            <path d="M77 106h7l5 31-9 10-9-10z" fill="#bd513f" stroke="#182521" stroke-width="3"/>
            <path d="M59 53c0-17 9-28 22-28s23 11 23 28v20c0 16-10 27-23 27S59 89 59 73z" fill="#e1ae78" stroke="#182521" stroke-width="5"/>
            <path d="M57 57c0-25 12-38 27-38 18 0 27 15 24 38l-8-10-12-10c-7 9-17 14-31 14z" fill="#49382a" stroke="#182521" stroke-width="5"/>
            <path d="M72 69h3m16 0h3" stroke="#182521" stroke-width="4" stroke-linecap="square"/>
            <path d="M76 83q7 5 14 0" fill="none" stroke="#8c493b" stroke-width="3"/>
            <path d="M38 131l-12 12 13 5 12-13m59-5 13 13-13 5-12-13" fill="#e8dfc7" stroke="#182521" stroke-width="4"/>
            <path d="M24 147h25m62 0h25" stroke="#bd513f" stroke-width="5"/>
          </svg>
          <span>RUNNER 01 · STILL EMPLOYABLE</span>
        </div>
        <div class="detail-head">
          <h2>${career.name}</h2>
          <p class="detail-tag">${career.tagline}</p>
        </div>
      </div>
      <p class="role-context"><b>Role flavor:</b> related items may appear more often. Nothing is required; the final decision is still the market’s.</p>
      <div class="detail-config">
        <div class="detail-difficulty">
          <label for="difficulty-select">Market difficulty</label>
          <select id="difficulty-select">
            ${DIFFICULTIES.map(
              (difficulty) =>
                `<option value="${difficulty.id}" ${difficulty.id === this.selectedDifficultyId ? 'selected' : ''}>${difficulty.name}</option>`,
            ).join('')}
          </select>
          <p class="difficulty-hint">${getDifficulty(this.selectedDifficultyId).description}</p>
        </div>
      </div>
      <div class="detail-actions">
        <span class="detail-disclaimer">No build checks. No guaranteed offer.</span>
        <button type="button" class="btn btn-primary start-btn">PLAY <span class="key">ENTER</span></button>
      </div>`;

    this.startBtn = this.detailEl.querySelector<HTMLButtonElement>('.start-btn');
    this.startBtn?.addEventListener('click', () => this.start());
    const difficultySelect = this.detailEl.querySelector<HTMLSelectElement>('#difficulty-select');
    const difficultyHint = this.detailEl.querySelector<HTMLElement>('.difficulty-hint');
    difficultySelect?.addEventListener('change', () => {
      this.selectedDifficultyId = getDifficulty(difficultySelect.value).id;
      if (difficultyHint) difficultyHint.textContent = getDifficulty(this.selectedDifficultyId).description;
    });
  }

  private start(): void {
    const career = CAREERS.find((c) => c.id === this.selectedCareerId) ?? CAREERS[0];
    this.callbacks.onStart({
      careerId: career.id,
      difficultyId: this.selectedDifficultyId,
    });
  }

  private roleMark(careerId: string): string {
    const marks: Record<string, string> = {
      backend: 'BE',
      frontend: 'FE',
      fullstack: 'FS',
      ai: 'AI',
      'ai-product': 'PX',
      platform: 'OPS',
      qa: 'QA',
      ux: 'UX',
      data: 'DE',
      product: 'PM',
    };
    return marks[careerId] ?? careerId.slice(0, 2).toUpperCase();
  }
}

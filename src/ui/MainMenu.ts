import type { CareerDef, CareerProfile } from '../career/CareerProfile';
import { CAREERS } from '../career/careerData';
import { LEVELS } from '../levels';
import { getPalette } from '../render/Palette';
import { COLLECTIBLE_BY_ID } from '../content/collectibles';
import { DIFFICULTIES, getDifficulty, type DifficultyId } from '../content/difficulties';
import { techLogoUrl } from '../render/logos';
import { CAREER_CODES, CAREER_ICONS } from './careerIcons';
import { blurActive, formatScore, hideElement, isShown, showElement } from './dom';
import './menu.css';

export interface MenuSaveView {
  lastCareerId: string | null;
  lastDifficultyId: string;
  highScores: Record<string, number>;
}

export interface MainMenuCallbacks {
  onStart: (profile: CareerProfile) => void;
  onProfile: () => void;
}

type MenuView = 'title' | 'apply';

/**
 * Arcade cabinet shell. The title screen is an attract mode; role and market
 * selection live on a separate application screen.
 */
export class MainMenu {
  private readonly el: HTMLDivElement;
  private view: MenuView = 'title';
  private selectedCareerId: string = CAREERS[0].id;
  private selectedDifficultyId: DifficultyId = 'realistic';
  private save: MenuSaveView = {
    lastCareerId: null,
    lastDifficultyId: 'realistic',
    highScores: {},
  };
  private detailEl: HTMLElement | null = null;
  private helpOpen = false;
  private eraIndex = -1;

  constructor(
    root: HTMLElement,
    private readonly callbacks: MainMenuCallbacks,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'screen menu-screen hidden';
    root.appendChild(this.el);
    window.addEventListener('keydown', (event) => this.handleKey(event));
  }

  show(save: MenuSaveView): void {
    this.save = save;
    const savedId = save.lastCareerId;
    this.selectedCareerId = savedId && CAREERS.some((c) => c.id === savedId) ? savedId : CAREERS[0].id;
    this.selectedDifficultyId = getDifficulty(save.lastDifficultyId).id;
    showElement(this.el);
    this.showTitle();
  }

  hide(): void {
    this.helpOpen = false;
    hideElement(this.el);
    blurActive();
  }

  get visible(): boolean {
    return isShown(this.el);
  }

  focusStart(): void {
    this.el
      .querySelector<HTMLButtonElement>('.title-start, .start-btn')
      ?.focus({ preventScroll: true });
  }

  /** Keeps the marquee bulbs and billboard in sync with the attract-mode era. */
  setEra(index: number): void {
    if (index === this.eraIndex) return;
    this.eraIndex = index;
    if (this.view !== 'title' || !this.visible) return;

    this.el.querySelectorAll('.era-bulb').forEach((bulb, i) => {
      bulb.classList.toggle('active', i === index);
    });
    const ad = LEVELS[index]?.attractAd;
    if (!ad) return;
    const kicker = this.el.querySelector('.billboard-kicker');
    const line = this.el.querySelector('.billboard-line');
    const fine = this.el.querySelector('.billboard-fine');
    if (kicker) kicker.textContent = ad.kicker;
    if (line) line.textContent = ad.line;
    if (fine) fine.textContent = ad.fine;
  }

  // ── Views ────────────────────────────────────────────────────────────

  private showTitle(): void {
    this.view = 'title';
    this.helpOpen = false;
    this.eraIndex = -1;
    this.render();
    this.el.querySelector<HTMLButtonElement>('.title-start')?.focus({ preventScroll: true });
  }

  private showApply(): void {
    this.view = 'apply';
    this.helpOpen = false;
    this.render();
    this.selectCareer(this.selectedCareerId, true);
  }

  private render(): void {
    this.el.innerHTML = this.view === 'title' ? this.titleMarkup() : this.applyMarkup();
    if (this.view === 'title') this.bindTitle();
    else this.bindApply();
  }

  // ── Title screen ─────────────────────────────────────────────────────

  private titleMarkup(): string {
    const eraIndex = Math.max(0, this.eraIndex);
    const ad = (LEVELS[eraIndex] ?? LEVELS[0]).attractAd;
    const bulbs = LEVELS.map(
      (level, index) => `
        ${index > 0 ? '<span class="bulb-rail" aria-hidden="true"></span>' : ''}
        <span class="era-bulb${index === eraIndex ? ' active' : ''}" data-era="${level.id}" style="--bulb:${getPalette(level.palette).accent}">
          <i aria-hidden="true"></i><b>${level.id}</b><small>${level.title.toUpperCase()}</small>
        </span>`,
    ).join('');
    return `
      <div class="cabinet">
        <header class="cabinet-marquee">
          <div class="marquee-brand">
            <div class="marquee-logo"><span>CANDIDATE</span><strong>RUSH</strong></div>
            <span class="marquee-edition">THE JOB-HUNT ARCADE</span>
          </div>
          <div class="era-bulbs" aria-label="Eras: ${LEVELS.map((level) => level.id).join(', ')}">
            ${bulbs}
          </div>
        </header>
        <div class="cabinet-screen title-screen">
          <div class="screen-effects" aria-hidden="true"></div>
          <p class="attract-prompt" aria-hidden="true"><span>▶</span> INSERT COIN · PRESS ENTER</p>
          <aside class="attract-billboard" aria-label="Job advertisement">
            <span class="billboard-kicker">${ad.kicker}</span>
            <p class="billboard-line">${ad.line}</p>
            <p class="billboard-fine">${ad.fine}</p>
            <span class="billboard-phone">CALL 1-800-UNPAID</span>
          </aside>
          <section class="menu-help hidden" aria-label="How to play">
            <header class="menu-help-head">
              <h2>HOW TO PLAY</h2>
              <button type="button" class="btn menu-help-close">CLOSE</button>
            </header>
            <dl class="menu-help-list">
              <div><dt><kbd>SPACE</kbd> / <kbd>W</kbd></dt><dd>Jump. Twice, if the market allows.</dd></div>
              <div><dt><kbd>A</kbd> <kbd>D</kbd></dt><dd>Steer through the recruitment hazards.</dd></div>
              <div><dt><kbd>S</kbd></dt><dd>Slide under the paperwork.</dd></div>
              <div><dt><kbd>1</kbd>–<kbd>4</kbd></dt><dd>Answer interview challenges.</dd></div>
              <div><dt><kbd>ESC</kbd></dt><dd>Pause, or decline a challenge.</dd></div>
            </dl>
            <p class="menu-help-note">Collect tech. Keep the fragments. The market remains unreasonable.</p>
          </section>
        </div>
        <footer class="cabinet-deck title-deck">
          <div class="deck-actions">
            <button type="button" class="btn btn-primary title-start">APPLY NOW <span class="key">ENTER</span></button>
            <button type="button" class="btn title-secondary menu-profile-btn">PLAYER RECORD</button>
            <button type="button" class="btn title-secondary menu-help-btn" aria-expanded="false">HOW TO PLAY</button>
          </div>
          <span class="cabinet-credit">UNDERSTAFFED SOFTWARE · EST. 1998</span>
        </footer>
      </div>`;
  }

  private bindTitle(): void {
    this.el.querySelector<HTMLButtonElement>('.title-start')?.addEventListener('click', () => {
      this.showApply();
    });
    this.el.querySelector<HTMLButtonElement>('.menu-profile-btn')?.addEventListener('click', () => {
      this.callbacks.onProfile();
    });
    this.el.querySelector<HTMLButtonElement>('.menu-help-btn')?.addEventListener('click', () => {
      this.toggleHelp(!this.helpOpen);
    });
    this.el.querySelector<HTMLButtonElement>('.menu-help-close')?.addEventListener('click', () => {
      this.toggleHelp(false);
    });
  }

  private toggleHelp(open: boolean): void {
    this.helpOpen = open;
    this.el.querySelector('.menu-help')?.classList.toggle('hidden', !open);
    this.el.querySelector('.menu-help-btn')?.setAttribute('aria-expanded', String(open));
    if (open) {
      this.el.querySelector<HTMLButtonElement>('.menu-help-close')?.focus({ preventScroll: true });
    } else {
      this.el.querySelector<HTMLButtonElement>('.menu-help-btn')?.focus({ preventScroll: true });
    }
  }

  // ── Application screen ──────────────────────────────────────────────

  private applyMarkup(): string {
    const difficulty = getDifficulty(this.selectedDifficultyId);
    return `
      <div class="cabinet">
        <header class="cabinet-marquee apply-marquee">
          <button type="button" class="btn marquee-back">◀ TITLE</button>
          <div class="marquee-title">
            <span class="marquee-kicker">FORM CS-2026</span>
            <h1>APPLICATION FORM</h1>
          </div>
          <div class="marquee-meta"><span>MARKET</span><b>${difficulty.name.toUpperCase()}</b></div>
        </header>
        <div class="cabinet-screen apply-screen">
          <section class="career-select" aria-label="Choose your career archetype">
            <div class="career-grid-head">
              <span>01 · PICK YOUR APPLICANT</span>
              <small>10 ARCHETYPES</small>
            </div>
            <div class="career-grid">
              ${CAREERS.map((c) => {
                const best = this.save.highScores[c.id] ?? 0;
                return `
                <button type="button" class="career-card" data-career="${c.id}" aria-pressed="false" tabindex="-1">
                  <span class="card-top">
                    <span class="card-ref">${CAREER_CODES[c.id] ?? '??'}</span>
                    <span class="card-best" aria-label="Best score ${formatScore(best)}">${best > 0 ? formatScore(best) : 'NEW'}</span>
                  </span>
                  <span class="card-icon" aria-hidden="true">${CAREER_ICONS[c.id] ?? ''}</span>
                  <span class="card-name">${c.name}</span>
                </button>`;
              }).join('')}
            </div>
            <p class="career-grid-note">Role is flavor and spawn bias. Never eligibility.</p>
          </section>
          <section class="career-detail" id="career-detail" aria-live="polite"></section>
        </div>
        <footer class="cabinet-deck apply-deck">
          <p class="deck-status">The final decision is still the market’s.</p>
          <button type="button" class="btn btn-primary start-btn">SUBMIT APPLICATION</button>
        </footer>
      </div>`;
  }

  private bindApply(): void {
    this.detailEl = this.el.querySelector<HTMLElement>('#career-detail');
    this.el.querySelector<HTMLButtonElement>('.marquee-back')?.addEventListener('click', () => {
      this.showTitle();
    });
    this.el.querySelectorAll<HTMLButtonElement>('.career-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.career;
        if (id) this.selectCareer(id, true);
      });
    });
    this.el.querySelector<HTMLButtonElement>('.start-btn')?.addEventListener('click', () => {
      this.start();
    });
  }

  private selectCareer(careerId: string, focusCard: boolean): void {
    const career = CAREERS.find((c) => c.id === careerId) ?? CAREERS[0];
    this.selectedCareerId = career.id;

    this.el.querySelectorAll<HTMLButtonElement>('.career-card').forEach((card) => {
      const active = card.dataset.career === career.id;
      card.classList.toggle('active', active);
      card.setAttribute('aria-pressed', String(active));
      card.tabIndex = active ? 0 : -1;
    });

    this.renderDetail(career);
    if (focusCard) {
      this.el
        .querySelector<HTMLButtonElement>(`.career-card[data-career="${career.id}"]`)
        ?.focus({ preventScroll: true });
    }
  }

  private renderDetail(career: CareerDef): void {
    if (!this.detailEl) return;
    const best = this.save.highScores[career.id] ?? 0;
    const difficulty = getDifficulty(this.selectedDifficultyId);
    const chips = career.contextCollectibles
      .slice(0, 8)
      .map((id) => {
        const name = COLLECTIBLE_BY_ID[id]?.name ?? id;
        const logo = techLogoUrl(id);
        return `<li>${logo ? `<img src="${logo}" alt="" loading="lazy">` : '<i class="chip-dot" aria-hidden="true"></i>'}${name}</li>`;
      })
      .join('');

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
          <span>RUNNER 01</span>
        </div>
        <div class="detail-head">
          <h2>${career.name}</h2>
          <p class="detail-tag">${career.tagline}</p>
          <p class="detail-market">${career.marketRead}</p>
        </div>
      </div>
      <div class="detail-chips">
        <span class="detail-section-label">FAVORED TECH</span>
        <ul>${chips}</ul>
      </div>
      <fieldset class="detail-config">
        <legend class="detail-section-label">MARKET CONDITIONS</legend>
        <div class="difficulty-stamps">
          ${DIFFICULTIES.map(
            (d) => `
            <label class="difficulty-stamp">
              <input type="radio" name="difficulty" value="${d.id}" ${d.id === this.selectedDifficultyId ? 'checked' : ''}>
              <span>${d.name}</span>
            </label>`,
          ).join('')}
        </div>
        <p class="difficulty-hint">${difficulty.description}</p>
      </fieldset>
      <div class="detail-foot">
        <span class="detail-barcode" aria-hidden="true"></span>
        <span class="detail-disclaimer">NO BUILD CHECKS · NO GUARANTEED OFFER</span>
      </div>`;

    this.detailEl.querySelectorAll<HTMLInputElement>('input[name="difficulty"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        this.selectedDifficultyId = getDifficulty(radio.value).id;
        const next = getDifficulty(this.selectedDifficultyId);
        const hint = this.detailEl?.querySelector<HTMLElement>('.difficulty-hint');
        if (hint) hint.textContent = next.description;
        const meta = this.el.querySelector<HTMLElement>('.marquee-meta b');
        if (meta) meta.textContent = next.name.toUpperCase();
      });
    });
  }

  private start(): void {
    const career = CAREERS.find((c) => c.id === this.selectedCareerId) ?? CAREERS[0];
    this.callbacks.onStart({
      careerId: career.id,
      difficultyId: this.selectedDifficultyId,
    });
  }

  // ── Keyboard ────────────────────────────────────────────────────────

  private handleKey(event: KeyboardEvent): void {
    if (!this.visible) return;

    if (event.key === 'Escape') {
      if (this.helpOpen) {
        this.toggleHelp(false);
        event.preventDefault();
        return;
      }
      if (this.view === 'apply') {
        this.showTitle();
        event.preventDefault();
      }
      return;
    }

    if (this.view !== 'apply') return;
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.career-card')) return;

    const columns = this.careerColumns();
    const delta =
      event.key === 'ArrowLeft'
        ? -1
        : event.key === 'ArrowRight'
          ? 1
          : event.key === 'ArrowUp'
            ? -columns
            : event.key === 'ArrowDown'
              ? columns
              : event.key === 'Home'
                ? -CAREERS.length
                : event.key === 'End'
                  ? CAREERS.length
                  : null;
    if (delta === null) return;

    event.preventDefault();
    const index = CAREERS.findIndex((c) => c.id === this.selectedCareerId);
    const next = (index + delta + CAREERS.length) % CAREERS.length;
    this.selectCareer(CAREERS[next].id, true);
  }

  /** Arrow-key steps follow the grid the browser actually rendered. */
  private careerColumns(): number {
    const grid = this.el.querySelector<HTMLElement>('.career-grid');
    if (!grid) return 1;
    const template = getComputedStyle(grid).gridTemplateColumns;
    const count = template.split(' ').filter(Boolean).length;
    return Math.max(1, count);
  }
}

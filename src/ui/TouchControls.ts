import type { Action, Input } from '../game/Input';
import { t } from '../i18n';

export type TouchMode = 'auto' | 'on' | 'off';

const STORAGE_KEY = 'candidate-rush.touch-controls';

interface PadButton {
  action: Action;
  className: string;
  label: string;
  glyph: string;
}

const BUTTONS: PadButton[] = [
  { action: 'left', className: 'touch-left', label: 'Move left', glyph: '◀' },
  { action: 'right', className: 'touch-right', label: 'Move right', glyph: '▶' },
  { action: 'duck', className: 'touch-duck', label: 'Slide', glyph: 'SLIDE' },
  { action: 'jump', className: 'touch-jump', label: 'Jump', glyph: 'JUMP' },
];

function readMode(): TouchMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'auto' || stored === 'on' || stored === 'off') return stored;
  } catch {
    // Storage can be unavailable in private browsing; auto-detect still works.
  }
  return 'auto';
}

/**
 * On-screen gamepad. Pointer events feed the same virtual actions as the
 * keyboard, so Game reads one input model regardless of the device.
 *
 * Answers use the challenge overlay's own (tappable) option buttons, and
 * pause/journal/results actions use their normal buttons — this pad only
 * covers the continuous actions that have no HTML control during play.
 */
export class TouchControls {
  private readonly el: HTMLDivElement;
  private readonly coarseQuery: MediaQueryList;
  /** Pointer id currently holding each button, so stray events cannot release it. */
  private readonly activePointers = new Map<Action, number>();
  private mode: TouchMode = readMode();
  private state = 'MENU';

  constructor(
    root: HTMLElement,
    private readonly input: Input,
  ) {
    this.el = document.createElement('div');
    this.el.className = 'touch-controls hidden';
    this.el.setAttribute('aria-label', t('touch.padLabel'));
    const label = (button: PadButton): string =>
      button.action === 'left'
        ? t('touch.moveLeft')
        : button.action === 'right'
          ? t('touch.moveRight')
          : button.action === 'duck'
            ? t('touch.slide')
            : t('touch.jump');
    const glyph = (button: PadButton): string =>
      button.action === 'duck'
        ? t('touch.slideGlyph')
        : button.action === 'jump'
          ? t('touch.jumpGlyph')
          : button.glyph;
    this.el.innerHTML = `
      <div class="touch-pad touch-pad-move">
        ${BUTTONS.filter((b) => b.action === 'left' || b.action === 'right')
          .map(
            (b) => `<button type="button" tabindex="-1" class="touch-btn ${b.className}" aria-label="${label(b)}">${glyph(b)}</button>`,
          )
          .join('')}
      </div>
      <div class="touch-pad touch-pad-action">
        ${BUTTONS.filter((b) => b.action === 'duck' || b.action === 'jump')
          .map(
            (b) => `<button type="button" tabindex="-1" class="touch-btn ${b.className}" aria-label="${label(b)}">${glyph(b)}</button>`,
          )
          .join('')}
      </div>`;
    root.appendChild(this.el);

    for (const button of BUTTONS) {
      const el = this.el.querySelector<HTMLButtonElement>(`.${button.className}`);
      if (!el) continue;
      const press = (event: PointerEvent): void => {
        event.preventDefault();
        if (this.activePointers.has(button.action)) return;
        try {
          el.setPointerCapture?.(event.pointerId);
        } catch {
          // Synthetic events (and some webviews) have no capturable pointer.
        }
        this.activePointers.set(button.action, event.pointerId);
        el.classList.add('pressed');
        this.input.pressAction(button.action);
      };
      const release = (event: PointerEvent): void => {
        // Ignore pointerup/cancel/lostpointercapture from a different pointer —
        // e.g. the mouse pointer used by automated clicks on other controls.
        const active = this.activePointers.get(button.action);
        if (active === undefined || event.pointerId !== active) return;
        this.activePointers.delete(button.action);
        el.classList.remove('pressed');
        this.input.releaseAction(button.action);
      };
      el.addEventListener('pointerdown', press);
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('lostpointercapture', release);
      el.addEventListener('contextmenu', (event) => event.preventDefault());
    }

    this.coarseQuery = window.matchMedia('(pointer: coarse)');
    this.coarseQuery.addEventListener?.('change', () => this.sync());
  }

  getMode(): TouchMode {
    return this.mode;
  }

  get isCoarsePointer(): boolean {
    return this.coarseQuery.matches;
  }

  setMode(mode: TouchMode): void {
    this.mode = mode;
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage failures; the in-memory mode still applies this session.
    }
    this.sync();
  }

  sync(state?: string): void {
    if (state !== undefined) this.state = state;
    const enabled = this.mode === 'on' || (this.mode === 'auto' && this.coarseQuery.matches);
    const visible = enabled && this.state === 'PLAYING';
    this.el.classList.toggle('hidden', !visible);
    if (!visible) this.releaseAll();
  }

  get visible(): boolean {
    return !this.el.classList.contains('hidden');
  }

  /** Drop every held virtual button (window blur, pause, screen lock). */
  releaseAll(): void {
    for (const button of BUTTONS) {
      this.activePointers.delete(button.action);
      this.input.releaseAction(button.action);
      this.el.querySelector(`.${button.className}`)?.classList.remove('pressed');
    }
  }
}

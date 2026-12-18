/**
 * Keyboard input with edge-triggered actions.
 *
 * Actions are consumed once per physical key press ("consumePress"), which
 * prevents a single Space keydown from both dismissing a dialog and making
 * the player jump.
 */
export type Action =
  | 'jump'
  | 'duck'
  | 'left'
  | 'right'
  | 'confirm'
  | 'answer1'
  | 'answer2'
  | 'answer3'
  | 'answer4';

const KEY_ACTIONS: Record<string, Action[]> = {
  Space: ['jump', 'confirm'],
  ArrowUp: ['jump'],
  KeyW: ['jump'],
  ArrowDown: ['duck'],
  KeyS: ['duck'],
  ArrowLeft: ['left'],
  KeyA: ['left'],
  ArrowRight: ['right'],
  KeyD: ['right'],
  Enter: ['confirm'],
  Digit1: ['answer1'],
  Numpad1: ['answer1'],
  Digit2: ['answer2'],
  Numpad2: ['answer2'],
  Digit3: ['answer3'],
  Numpad3: ['answer3'],
  Digit4: ['answer4'],
  Numpad4: ['answer4'],
};

const ACTION_CODES: Record<Action, string[]> = {
  jump: ['Space', 'ArrowUp', 'KeyW'],
  duck: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  confirm: ['Space', 'Enter'],
  answer1: ['Digit1', 'Numpad1'],
  answer2: ['Digit2', 'Numpad2'],
  answer3: ['Digit3', 'Numpad3'],
  answer4: ['Digit4', 'Numpad4'],
};

/**
 * Normalize a keyboard event to the internal key code used by KEY_ACTIONS.
 * Prefers `event.code` (layout-independent) but falls back to `event.key` for
 * older browsers, webviews and synthetic events where `code` is missing or
 * unmapped — notably for the Escape key.
 */
export function resolveKeyCode(e: Pick<KeyboardEvent, 'code' | 'key'>): string {
  if (e.code && (e.code in KEY_ACTIONS || e.code === 'Tab')) return e.code;
  switch (e.key) {
    case 'Escape':
    case 'Esc':
      return 'Escape';
    case 'Enter':
      return 'Enter';
    case ' ':
    case 'Spacebar':
      return 'Space';
    case 'ArrowUp':
    case 'Up':
      return 'ArrowUp';
    case 'ArrowDown':
    case 'Down':
      return 'ArrowDown';
    case 'ArrowLeft':
    case 'Left':
      return 'ArrowLeft';
    case 'ArrowRight':
    case 'Right':
      return 'ArrowRight';
    case 'Tab':
      return 'Tab';
    case '1':
      return 'Digit1';
    case '2':
      return 'Digit2';
    case '3':
      return 'Digit3';
    case '4':
      return 'Digit4';
    default:
      return e.code || e.key || '';
  }
}

/**
 * Escape key detection with browser compatibility fallbacks.
 * `keyCode` is deprecated, but remains useful for older embedded browsers
 * that expose neither a standard `key` nor `code` value.
 */
export function isEscapeKey(e: Pick<KeyboardEvent, 'code' | 'key' | 'keyCode'>): boolean {
  return e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape' || e.code === 'Esc' || e.keyCode === 27;
}

export class Input {
  private readonly down = new Set<string>();
  private readonly justPressed = new Set<string>();
  /** Actions driven by on-screen controls, kept separate from keyboard codes. */
  private readonly virtualDown = new Set<Action>();
  private readonly virtualJustPressed = new Set<Action>();
  /** When true, Tab is prevented from moving focus out of the page. */
  private trapTab = false;
  private onEscape: (() => void) | null = null;
  /** Prevents one Escape event from firing in both window and document listeners. */
  private readonly handledEscapeEvents = new WeakSet<Event>();
  /** Tracks whether Escape keydown already handled this physical key press. */
  private escapePressHandled = false;

  constructor(private readonly target: Window) {
    // Capture at both levels for browsers/embedders that dispatch keyboard
    // events differently. The WeakSet ensures one callback per physical event.
    this.target.addEventListener('keydown', this.onKeyDown, true);
    this.target.document.addEventListener('keydown', this.onDocumentKeyDown, true);
    this.target.addEventListener('keyup', this.onKeyUp);
    this.target.document.addEventListener('keyup', this.onDocumentKeyUp, true);
    this.target.addEventListener('blur', this.onWindowBlur);
  }

  destroy(): void {
    this.target.removeEventListener('keydown', this.onKeyDown, true);
    this.target.document.removeEventListener('keydown', this.onDocumentKeyDown, true);
    this.target.removeEventListener('keyup', this.onKeyUp);
    this.target.document.removeEventListener('keyup', this.onDocumentKeyUp, true);
    this.target.removeEventListener('blur', this.onWindowBlur);
    this.clear();
  }

  /** True while any key or virtual control mapped to the action is held down. */
  isDown(action: Action): boolean {
    if (this.virtualDown.has(action)) return true;
    for (const code of ACTION_CODES[action]) {
      if (this.down.has(code)) return true;
    }
    return false;
  }

  /**
   * Returns true once per press mapped to the action and consumes the press so
   * it cannot trigger again on the next simulation step. Keyboard and virtual
   * presses share this edge-triggered queue.
   */
  consumePress(action: Action): boolean {
    let found = false;
    if (this.virtualJustPressed.has(action)) {
      found = true;
      this.virtualJustPressed.delete(action);
    }
    for (const code of ACTION_CODES[action]) {
      if (this.justPressed.has(code)) {
        found = true;
        this.justPressed.delete(code);
      }
    }
    return found;
  }

  /**
   * Begin a virtual hold (on-screen button pressed). Re-presses while already
   * held do not queue another edge, matching keyboard `keydown` repeat rules.
   */
  pressAction(action: Action): void {
    if (this.virtualDown.has(action)) return;
    this.virtualDown.add(action);
    this.virtualJustPressed.add(action);
  }

  /** End a virtual hold (on-screen button released or cancelled). */
  releaseAction(action: Action): void {
    this.virtualDown.delete(action);
  }

  /** Queue a one-shot virtual press without holding the action down. */
  tapAction(action: Action): void {
    this.virtualJustPressed.add(action);
  }

  /** Clear edge-triggered presses. Called at the end of every simulation step. */
  endFrame(): void {
    this.justPressed.clear();
    this.virtualJustPressed.clear();
  }

  /** Clear all key state (window blur / restart). */
  clear(): void {
    this.down.clear();
    this.justPressed.clear();
    this.escapePressHandled = false;
    this.virtualDown.clear();
    this.virtualJustPressed.clear();
  }

  /**
   * Enable/disable trapping Tab. While a run is in progress there are no
   * visible focusable elements in the page, so an untrapped Tab would move
   * focus to the browser chrome, firing window blur and auto-pausing the game.
   */
  setTabTrap(enabled: boolean): void {
    this.trapTab = enabled;
  }

  /** Register the immediate Escape action (pause/resume/dismiss). */
  setEscapeHandler(handler: (() => void) | null): void {
    this.onEscape = handler;
  }

  private isUiControl(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return (
      tag === 'BUTTON' ||
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      tag === 'A' ||
      target.isContentEditable
    );
  }

  private handleEscapeEvent(e: KeyboardEvent): void {
    e.preventDefault();
    if (this.handledEscapeEvents.has(e)) return;
    this.handledEscapeEvents.add(e);
    if (!e.repeat) {
      this.escapePressHandled = true;
      this.onEscape?.();
    }
  }

  private handleEscapeRelease(e: KeyboardEvent): void {
    e.preventDefault();
    if (this.handledEscapeEvents.has(e)) return;
    this.handledEscapeEvents.add(e);
    // Some browser/host combinations may deliver keyup but swallow keydown.
    // Fall back to keyup so Escape still has an effect.
    if (!this.escapePressHandled) this.onEscape?.();
    this.escapePressHandled = false;
  }

  private readonly onKeyDown = (e: KeyboardEvent): void => {
    if (isEscapeKey(e)) {
      this.handleEscapeEvent(e);
      return;
    }

    const code = resolveKeyCode(e);
    // Keep focus in the page during play; menus and overlays keep native Tab.
    // Cycle through every actionable toast link, not just the first one.
    if (code === 'Tab' && this.trapTab) {
      e.preventDefault();
      const links = Array.from(
        this.target.document.querySelectorAll<HTMLAnchorElement>(
          '.toasts .toast:not(.toast-out) .toast-link',
        ),
      );
      const active = this.target.document.activeElement;
      const index = links.indexOf(active as HTMLAnchorElement);
      if (index >= 0 && index < links.length - 1) {
        links[index + 1].focus({ preventScroll: true });
      } else if (links.length > 0 && index < 0) {
        links[0].focus({ preventScroll: true });
      } else {
        this.target.document.getElementById('game')?.focus({ preventScroll: true });
      }
      return;
    }
    const actions = KEY_ACTIONS[code];
    if (actions?.some((action) => action.startsWith('answer'))) {
      e.preventDefault();
      if (!e.repeat) {
        this.down.add(code);
        this.justPressed.add(code);
      }
      return;
    }
    // Let focused buttons / inputs handle their own keyboard activation.
    if (this.isUiControl(e.target)) return;
    if (actions) e.preventDefault();
    if (e.repeat) return;
    this.down.add(code);
    if (actions) this.justPressed.add(code);
  };

  /** Fallback Escape listener in case the browser/host skips the window listener. */
  private readonly onDocumentKeyDown = (e: KeyboardEvent): void => {
    if (isEscapeKey(e)) this.handleEscapeEvent(e);
  };

  private readonly onKeyUp = (e: KeyboardEvent): void => {
    if (isEscapeKey(e)) {
      this.handleEscapeRelease(e);
      return;
    }
    this.down.delete(resolveKeyCode(e));
  };

  /** Document-level fallback for hosts that don't bubble keyup to window. */
  private readonly onDocumentKeyUp = (e: KeyboardEvent): void => {
    if (isEscapeKey(e)) this.handleEscapeRelease(e);
  };

  private readonly onWindowBlur = (): void => {
    this.clear();
  };
}

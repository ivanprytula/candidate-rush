import { describe, expect, it } from 'vitest';
import { Input, isEscapeKey, resolveKeyCode } from '../src/game/Input';

/** Minimal window stub: the virtual action API needs no real DOM events. */
function makeInput(): Input {
  const noop = () => {};
  const win = {
    addEventListener: noop,
    removeEventListener: noop,
    document: {
      addEventListener: noop,
      removeEventListener: noop,
      querySelector: () => null,
      getElementById: () => null,
      activeElement: null,
    },
  } as unknown as Window;
  return new Input(win);
}

describe('resolveKeyCode', () => {
  it('uses event.code when it is a mapped code', () => {
    expect(resolveKeyCode({ code: 'Escape', key: 'Escape' })).toBe('Escape');
    expect(resolveKeyCode({ code: 'Space', key: ' ' })).toBe('Space');
    expect(resolveKeyCode({ code: 'KeyW', key: 'w' })).toBe('KeyW');
    expect(resolveKeyCode({ code: 'ArrowDown', key: 'ArrowDown' })).toBe('ArrowDown');
    expect(resolveKeyCode({ code: 'ArrowLeft', key: 'ArrowLeft' })).toBe('ArrowLeft');
    expect(resolveKeyCode({ code: 'ArrowRight', key: 'ArrowRight' })).toBe('ArrowRight');
    expect(resolveKeyCode({ code: 'KeyA', key: 'a' })).toBe('KeyA');
    expect(resolveKeyCode({ code: 'KeyD', key: 'd' })).toBe('KeyD');
    expect(resolveKeyCode({ code: 'Digit1', key: '1' })).toBe('Digit1');
    expect(resolveKeyCode({ code: 'Numpad4', key: '4' })).toBe('Numpad4');
    expect(resolveKeyCode({ code: 'Tab', key: 'Tab' })).toBe('Tab');
  });

  it('falls back to event.key for Escape when code is missing or unmapped', () => {
    expect(resolveKeyCode({ code: '', key: 'Escape' })).toBe('Escape');
    expect(resolveKeyCode({ code: 'Unidentified', key: 'Escape' })).toBe('Escape');
    // Older browsers report the key as "Esc".
    expect(resolveKeyCode({ code: '', key: 'Esc' })).toBe('Escape');
    expect(resolveKeyCode({ code: 'Esc', key: 'Esc' })).toBe('Escape');
  });

  it('falls back to event.key for other game keys too', () => {
    expect(resolveKeyCode({ code: '', key: 'Enter' })).toBe('Enter');
    expect(resolveKeyCode({ code: '', key: ' ' })).toBe('Space');
    expect(resolveKeyCode({ code: '', key: 'Spacebar' })).toBe('Space');
    expect(resolveKeyCode({ code: '', key: 'ArrowUp' })).toBe('ArrowUp');
    expect(resolveKeyCode({ code: '', key: 'ArrowDown' })).toBe('ArrowDown');
    expect(resolveKeyCode({ code: '', key: 'ArrowLeft' })).toBe('ArrowLeft');
    expect(resolveKeyCode({ code: '', key: 'Left' })).toBe('ArrowLeft');
    expect(resolveKeyCode({ code: '', key: 'ArrowRight' })).toBe('ArrowRight');
    expect(resolveKeyCode({ code: '', key: 'Right' })).toBe('ArrowRight');
    expect(resolveKeyCode({ code: '', key: '1' })).toBe('Digit1');
    expect(resolveKeyCode({ code: '', key: '4' })).toBe('Digit4');
    expect(resolveKeyCode({ code: '', key: 'Tab' })).toBe('Tab');
  });

  it('returns the raw value when nothing is recognized', () => {
    expect(resolveKeyCode({ code: '', key: 'a' })).toBe('a');
    expect(resolveKeyCode({ code: 'KeyQ', key: 'q' })).toBe('KeyQ');
    expect(resolveKeyCode({ code: '', key: '' })).toBe('');
  });
});

describe('isEscapeKey', () => {
  it('recognizes standard key and code values', () => {
    expect(isEscapeKey({ code: 'Escape', key: 'Escape', keyCode: 0 })).toBe(true);
    expect(isEscapeKey({ code: 'Esc', key: 'Esc', keyCode: 0 })).toBe(true);
    expect(isEscapeKey({ code: '', key: 'Escape', keyCode: 0 })).toBe(true);
    expect(isEscapeKey({ code: 'Escape', key: '', keyCode: 0 })).toBe(true);
  });

  it('supports the legacy keyCode fallback', () => {
    expect(isEscapeKey({ code: '', key: '', keyCode: 27 })).toBe(true);
    expect(isEscapeKey({ code: '', key: '', keyCode: 13 })).toBe(false);
  });

  it('does not classify other keys as Escape', () => {
    expect(isEscapeKey({ code: 'Enter', key: 'Enter', keyCode: 13 })).toBe(false);
    expect(isEscapeKey({ code: 'Space', key: ' ', keyCode: 32 })).toBe(false);
  });
});

describe('virtual actions', () => {
  it('queues one edge per press and holds until released', () => {
    const input = makeInput();
    input.pressAction('jump');
    expect(input.isDown('jump')).toBe(true);
    expect(input.consumePress('jump')).toBe(true);
    expect(input.consumePress('jump')).toBe(false);
    input.releaseAction('jump');
    expect(input.isDown('jump')).toBe(false);
  });

  it('does not queue a second edge while already held', () => {
    const input = makeInput();
    input.pressAction('jump');
    input.pressAction('jump');
    expect(input.consumePress('jump')).toBe(true);
    expect(input.consumePress('jump')).toBe(false);
  });

  it('taps queue an edge without holding the action', () => {
    const input = makeInput();
    input.tapAction('answer2');
    expect(input.isDown('answer2')).toBe(false);
    expect(input.consumePress('answer2')).toBe(true);
  });

  it('clears queued edges at the end of a frame', () => {
    const input = makeInput();
    input.pressAction('duck');
    input.endFrame();
    expect(input.consumePress('duck')).toBe(false);
    expect(input.isDown('duck')).toBe(true);
  });

  it('releases virtual holds and edges on clear', () => {
    const input = makeInput();
    input.pressAction('left');
    input.tapAction('answer1');
    input.clear();
    expect(input.isDown('left')).toBe(false);
    expect(input.consumePress('answer1')).toBe(false);
  });
});

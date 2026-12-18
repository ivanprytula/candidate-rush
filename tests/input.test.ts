import { describe, expect, it } from 'vitest';
import { isEscapeKey, resolveKeyCode } from '../src/game/Input';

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

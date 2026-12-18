/** Axis-aligned bounding box helpers. Pure functions — easy to unit test. */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * True when two rectangles overlap with positive area.
 * Touching edges do not count as a collision.
 */
export function aabbOverlap(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Shrink a rect by the given insets on each side. */
export function insetRect(
  r: Rect,
  left: number,
  top: number,
  right: number = left,
  bottom: number = top,
): Rect {
  return {
    x: r.x + left,
    y: r.y + top,
    w: Math.max(0, r.w - left - right),
    h: Math.max(0, r.h - top - bottom),
  };
}

/** True when world x lies strictly inside [left, right). */
export function withinX(x: number, left: number, right: number): boolean {
  return x >= left && x < right;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

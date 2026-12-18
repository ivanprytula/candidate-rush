/**
 * Rendering abstraction. Gameplay only talks about sprite ids; how a sprite
 * is drawn (placeholder shapes today, pixel-art images later) is an
 * implementation detail of this module.
 */
export interface Sprite {
  draw(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number,
  ): void;
}

export type ShapeKind = 'rect' | 'roundRect' | 'circle' | 'diamond';
export type ShapeDetail = 'windows' | 'stripes' | 'none';

export const SANS_FONT = "'IBM Plex Sans', system-ui, sans-serif";
export const MONO_FONT = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace";

/** Draw a rounded-rectangle path (r = 0 gives a plain rectangle). */
export function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (radius <= 0) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

interface PillSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

/** Supersample factor for cached text, matching the old 2x backing store. */
const PILL_RASTER_SCALE = 2;
const PILL_CACHE_LIMIT = 400;
const pillCache = new Map<string, PillSprite>();
let measureContext: CanvasRenderingContext2D | null = null;

function getMeasureContext(): CanvasRenderingContext2D {
  if (!measureContext) {
    measureContext = document.createElement('canvas').getContext('2d');
    if (!measureContext) throw new Error('2D canvas context is not available');
  }
  return measureContext;
}

function renderPill(
  text: string,
  size: number,
  padX: number,
  font: string,
  color: string,
  bg: string,
): PillSprite {
  const measure = getMeasureContext();
  measure.font = `700 ${size}px ${font}`;
  const lines = text.split('\n');
  const lineHeight = Math.round(size * 1.15);
  const maxWidth = Math.max(...lines.map((line) => measure.measureText(line).width));
  const boxW = Math.ceil(maxWidth + padX * 2);
  const boxH = Math.ceil(size + (lines.length - 1) * lineHeight + 8);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(boxW * PILL_RASTER_SCALE));
  canvas.height = Math.max(1, Math.ceil(boxH * PILL_RASTER_SCALE));
  const ctx = canvas.getContext('2d');
  if (!ctx) return { canvas, width: boxW, height: boxH };
  ctx.scale(PILL_RASTER_SCALE, PILL_RASTER_SCALE);

  if (bg !== 'transparent') {
    ctx.fillStyle = bg;
    roundedRectPath(ctx, 0, 0, boxW, boxH, 5);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.font = `700 ${size}px ${font}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const firstLineY = boxH / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) => {
    ctx.fillText(line, boxW / 2, firstLineY + index * lineHeight + 0.5);
  });
  return { canvas, width: boxW, height: boxH };
}

/**
 * Draw text with a small translucent pill behind it for legibility.
 * A "\n" in `text` splits it into centered lines.
 * Pills are static strings, so each unique text/style pair is rasterized once
 * and blitted afterwards instead of re-running measureText/fillText per frame.
 */
export function drawPillText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  opts: {
    color?: string;
    size?: number;
    bg?: string;
    padX?: number;
    font?: 'sans' | 'mono';
  } = {},
): void {
  const size = opts.size ?? 11;
  const padX = opts.padX ?? 6;
  const font = opts.font === 'mono' ? MONO_FONT : SANS_FONT;
  const color = opts.color ?? '#f4f7ff';
  const bg = opts.bg ?? 'rgba(8,10,20,0.68)';
  const key = `${font}|${size}|${padX}|${color}|${bg}|${text}`;

  let sprite = pillCache.get(key);
  if (!sprite) {
    sprite = renderPill(text, size, padX, font, color, bg);
    if (pillCache.size >= PILL_CACHE_LIMIT) pillCache.clear();
    pillCache.set(key, sprite);
  }
  ctx.drawImage(
    sprite.canvas,
    Math.round(cx - sprite.width / 2),
    Math.round(cy - sprite.height / 2),
    sprite.width,
    sprite.height,
  );
}

export interface ShapeSpriteDef {
  shape: ShapeKind;
  fill: string;
  stroke?: string;
  lineWidth?: number;
  /** Corner radius for roundRect shapes. */
  radius?: number;
  label?: string;
  labelColor?: string;
  labelSize?: number;
  /** Horizontal padding inside the label pill (default 6 per side). */
  labelPadX?: number;
  detail?: ShapeDetail;
  detailColor?: string;
  /** Shadow glow color. */
  glow?: string;
}

/**
 * Placeholder vector sprite. Swap this for an image-based Sprite later
 * without touching any gameplay code.
 */
export class ShapeSprite implements Sprite {
  constructor(private readonly def: ShapeSpriteDef) {}

  draw(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number,
  ): void {
    const d = this.def;
    ctx.save();
    if (d.glow) {
      ctx.shadowColor = d.glow;
      ctx.shadowBlur = 14;
    }

    if (d.shape === 'diamond') {
      const cx = x + w / 2;
      const cy = y + h / 2;
      const r = Math.min(w, h) / 2;
      const wobble = Math.sin(time * 2.2 + cx * 0.015) * 0.14;
      ctx.translate(cx, cy);
      ctx.rotate(wobble);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fillStyle = d.fill;
      ctx.fill();
      if (d.stroke) {
        ctx.strokeStyle = d.stroke;
        ctx.lineWidth = d.lineWidth ?? 2;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const radius = d.shape === 'roundRect' ? (d.radius ?? 8) : d.shape === 'circle' ? Math.min(w, h) / 2 : 0;
    if (d.shape === 'circle') {
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    } else {
      roundedRectPath(ctx, x, y, w, h, radius);
    }
    ctx.fillStyle = d.fill;
    ctx.fill();

    // Shadow costs performance; only glow the main fill, not details/stroke.
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';

    if (d.detail && d.detail !== 'none') {
      ctx.save();
      if (d.shape === 'circle') {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      } else {
        roundedRectPath(ctx, x, y, w, h, radius);
      }
      ctx.clip();
      if (d.detail === 'windows') {
        this.drawWindows(ctx, x, y, w, h, d.detailColor ?? 'rgba(255,255,255,0.6)');
      } else if (d.detail === 'stripes') {
        this.drawStripes(ctx, x, y, w, h, d.detailColor ?? 'rgba(255,255,255,0.4)');
      }
      ctx.restore();
    }

    if (d.stroke) {
      if (d.shape === 'circle') {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      } else {
        roundedRectPath(ctx, x, y, w, h, radius);
      }
      ctx.strokeStyle = d.stroke;
      ctx.lineWidth = d.lineWidth ?? 2;
      ctx.stroke();
    }

    if (d.label) {
      drawPillText(ctx, d.label, x + w / 2, y + h / 2, {
        color: d.labelColor ?? '#ffffff',
        size: d.labelSize ?? 12,
        padX: d.labelPadX,
      });
    }
    ctx.restore();
  }

  private drawWindows(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
  ): void {
    const cell = 10;
    const cols = Math.max(1, Math.floor((w - 10) / cell));
    const rows = Math.max(1, Math.floor((h - 12) / (cell + 2)));
    const startX = x + (w - cols * cell + (cell - 5)) / 2;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.7;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillRect(Math.round(startX + c * cell), Math.round(y + 8 + r * (cell + 2)), 5, 6);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawStripes(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
  ): void {
    const band = 7;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.75;
    for (let i = -band * 2; i < w + band * 2; i += 16) {
      // Top band: parallelogram slanted right.
      ctx.beginPath();
      ctx.moveTo(x + i, y + band);
      ctx.lineTo(x + i + 6, y + band);
      ctx.lineTo(x + i + 6 + band, y);
      ctx.lineTo(x + i + band, y);
      ctx.closePath();
      ctx.fill();
      // Bottom band: mirrored slant.
      ctx.beginPath();
      ctx.moveTo(x + i, y + h);
      ctx.lineTo(x + i + 6, y + h);
      ctx.lineTo(x + i + 6 + band, y + h - band);
      ctx.lineTo(x + i + band, y + h - band);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

/** Maps sprite ids to sprite implementations. */
export class SpriteRegistry {
  private readonly sprites = new Map<string, Sprite>();

  register(id: string, sprite: Sprite): void {
    this.sprites.set(id, sprite);
  }

  has(id: string): boolean {
    return this.sprites.has(id);
  }

  get(id: string): Sprite | undefined {
    return this.sprites.get(id);
  }

  /** Draw a sprite by id. Returns false if the id is not registered. */
  draw(
    id: string,
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    time: number,
  ): boolean {
    const sprite = this.sprites.get(id);
    if (!sprite) return false;
    sprite.draw(ctx, x, y, w, h, time);
    return true;
  }
}

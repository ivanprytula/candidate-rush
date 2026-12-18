import { CONFIG } from '../config';
import type { CollectibleDef } from '../content/collectibles';
import type { FragmentDef } from '../content/knowledge';
import type { ObstacleDef } from '../content/obstacles';
import type { PowerUpType } from '../content/powerUps';
import { LogoRegistry } from './LogoRegistry';
import { TECH_LOGO_IDS } from './logos';
import { CONCEPT_ICON_IDS } from './conceptIcons';
import { getPalette, TECH_COLORS, type Palette } from './Palette';
import { drawPillText, type SpriteRegistry } from './Sprite';

/** What the player looks like this frame. */
export interface PlayerVisual {
  x: number;
  y: number;
  w: number;
  h: number;
  grounded: boolean;
  ducking: boolean;
  /** Skip drawing for a blink frame during invulnerability. */
  flash: boolean;
}

const DARK = '#1d2822';
const SKIN = '#e2ae78';
const HAIR = '#49372b';
const SHIRT = '#526b5b';
const SHIRT_LIGHT = '#e7ddc1';
const TIE = '#bd5b49';
const PANTS = '#344b43';
const SHOE = '#e8dfc7';

/** Optional background props for an era. Eras without an entry get none. */
type PropDrawer = (
  ctx: CanvasRenderingContext2D,
  x: number,
  alpha: number,
  time: number,
) => void;

const ENVIRONMENT_PROPS: Record<string, PropDrawer> = {
  '1998': (ctx, x, alpha) => {
    // A squat beige CRT and dot-matrix printer give this era its silhouette.
    ctx.globalAlpha = 0.54 * (1 - alpha);
    ctx.fillStyle = '#4d3b31';
    ctx.fillRect(x + 50, 280, 76, 61);
    ctx.fillStyle = '#d5bd8d';
    ctx.fillRect(x + 54, 276, 68, 51);
    ctx.fillStyle = '#263a32';
    ctx.fillRect(x + 61, 283, 54, 34);
    ctx.fillStyle = '#a8c170';
    ctx.fillRect(x + 66, 289, 22, 2);
    ctx.fillRect(x + 66, 296, 35, 2);
    ctx.fillRect(x + 66, 303, 28, 2);
    ctx.fillStyle = '#d5bd8d';
    ctx.fillRect(x + 81, 327, 16, 8);
    ctx.fillRect(x + 68, 335, 42, 4);
    // Printer paper rises out of the tray as the portals begin to appear.
    ctx.globalAlpha = 0.2 + alpha * 0.36;
    ctx.fillStyle = '#d9c99f';
    ctx.fillRect(x + 135, 312, 43, 52);
    ctx.fillStyle = '#9b5b3e';
    for (let row = 0; row < 4; row++) ctx.fillRect(x + 141, 320 + row * 8, 28, 2);
    ctx.fillRect(x + 129, 357, 55, 7);
  },
  '2010': (ctx, x, alpha) => {
    // Glass office partitions and portal windows replace the desktop tower.
    ctx.globalAlpha = 0.4 * (1 - alpha);
    ctx.fillStyle = '#304448';
    ctx.fillRect(x + 25, 255, 112, 108);
    ctx.fillStyle = '#b5c9b8';
    ctx.fillRect(x + 31, 263, 44, 75);
    ctx.fillStyle = '#799b9c';
    ctx.fillRect(x + 81, 263, 48, 75);
    ctx.fillStyle = '#e6e0c8';
    ctx.fillRect(x + 37, 272, 32, 4);
    ctx.fillRect(x + 37, 283, 23, 3);
    ctx.fillRect(x + 37, 294, 28, 3);
    ctx.fillStyle = '#a8c170';
    ctx.fillRect(x + 85, 273, 35, 7);
    ctx.fillStyle = '#bd5b49';
    ctx.fillRect(x + 85, 287, 29, 7);
    ctx.fillStyle = '#e6e0c8';
    ctx.fillRect(x + 85, 302, 38, 3);
    // Little inbox windows multiply late in the level.
    ctx.globalAlpha = 0.18 + alpha * 0.34;
    ctx.fillStyle = '#d8dfc7';
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < 4; column++) {
        ctx.fillRect(x + 154 + column * 25, 291 + row * 15, 17, 7);
      }
    }
  },
  '2026': (ctx, x, alpha, time) => {
    // The office furniture recedes; server racks and scoreless status lights take over.
    ctx.globalAlpha = 0.36 * (1 - alpha);
    ctx.fillStyle = '#24283a';
    ctx.fillRect(x + 20, 326, 126, 9);
    ctx.fillRect(x + 39, 335, 7, 29);
    ctx.fillRect(x + 120, 335, 7, 29);
    ctx.fillRect(x + 61, 282, 50, 39);
    ctx.fillStyle = '#8b8b79';
    ctx.fillRect(x + 67, 288, 38, 25);

    ctx.globalAlpha = 0.2 + alpha * 0.5;
    ctx.fillStyle = '#171d2d';
    ctx.fillRect(x + 165, 230, 54, 134);
    ctx.fillRect(x + 226, 251, 49, 113);
    ctx.strokeStyle = '#d0cc91';
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      const y = 239 + row * 23;
      ctx.strokeRect(x + 171, y, 41, 16);
      ctx.fillStyle = Math.sin(time * 3.5 + row + x) > -0.25 ? '#b9cf6c' : '#c36a52';
      ctx.fillRect(x + 200, y + 6, 5, 5);
      ctx.fillStyle = '#252b39';
      ctx.fillRect(x + 233, y + 4, 33, 2);
      ctx.fillRect(x + 233, y + 10, 24, 2);
    }
    ctx.globalAlpha = 0.24 * alpha;
    ctx.fillStyle = '#c35b49';
    ctx.fillRect(x + 181, 220, 22, 7);
    ctx.fillStyle = '#b9cf6c';
    ctx.fillRect(x + 245, 242, 14, 6);
  },
  '2030': (ctx, x, alpha, time) => {
    // Holographic interviewer booths: a silhouette that never resolves into a face.
    ctx.globalAlpha = 0.2 + alpha * 0.3;
    ctx.strokeStyle = '#b9d6c0';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 26, 268, 88, 112);
    ctx.strokeRect(x + 32, 274, 76, 100);
    ctx.fillStyle = '#7d9587';
    ctx.fillRect(x + 56, 298, 28, 42);
    ctx.beginPath();
    ctx.arc(x + 70, 290, 12, 0, Math.PI * 2);
    ctx.fill();
    // Lime status lines blink slowly; no warmth and no glow in the play lane.
    ctx.globalAlpha = 0.22 + alpha * 0.3;
    ctx.fillStyle = Math.sin(time * 2.2 + x) > 0 ? '#c8d66a' : '#dbe2c8';
    for (let row = 0; row < 4; row++) ctx.fillRect(x + 36, 340 + row * 7, 60 - row * 10, 3);

    // HUMAN VERIFIED turnstiles multiply as the automated era wears on.
    ctx.globalAlpha = 0.2 + alpha * 0.5;
    for (let gate = 0; gate < 2; gate++) {
      const gx = x + 150 + gate * 58;
      ctx.strokeStyle = '#dbe2c8';
      ctx.strokeRect(gx, 300, 30, 80);
      ctx.fillStyle = '#c8d66a';
      ctx.fillRect(gx + 4, 306, 22, 5);
      ctx.fillRect(gx + 4, 316, 16, 3);
    }
  },
};

/** Full-screen tint layered over the era transition, if the era defines one. */
const ENVIRONMENT_TINT: Record<string, string> = { '2026': '#cf7656', '2030': '#c8d66a' };

/** Monogram shown when a collectible's brand mark has not loaded (or has none). */
const COLLECTIBLE_MARKS: Record<string, string> = {
  python: 'PY',
  javascript: 'JS',
  typescript: 'TS',
  postgresql: 'PG',
  docker: 'DK',
  kubernetes: 'K8',
  reliability: 'RL',
  scaling: 'SC',
  hexagonal: 'HX',
  cqrs: 'CQ',
  gitops: 'GO',
  'secret-management': 'SM',
  'tenant-isolation': 'TI',
  'ai-gateway': 'AG',
  'model-gateway': 'MG',
  'synthetic-data': 'SD',
  'policy-as-code': 'PA',
  canary: 'CN',
  'ai-sdlc': 'AF',
  'forward-deployed': 'FD',
  evals: 'EV',
  a2a: 'A2',
  graphrag: 'GR',
  'agent-orchestration': 'AO',
  inference: 'IS',
  observability: 'OB',
  'prompt-security': 'PS',
  'kill-switch': 'KS',
  'agentic-rag': 'AR',
  'trust-layer': 'TL',
  'async-backbone': 'AB',
};

/**
 * Low-level canvas drawing for the world: parallax backdrop, ground, entities
 * and the placeholder player. Camera translation is applied by withWorld().
 */
export class Renderer {
  private readonly logos = new LogoRegistry();
  /** Offscreen rasters for things that do not change between frames. */
  private readonly layers = new Map<string, HTMLCanvasElement>();
  private readonly gradients = new Map<string, CanvasGradient>();

  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly width: number,
    readonly height: number,
    readonly sprites: SpriteRegistry,
    readonly renderScale = 1,
  ) {
    this.logos.preload([...TECH_LOGO_IDS, ...CONCEPT_ICON_IDS]);
  }

  /** Reset to logical 960×540 coordinates on the supersampled backing store. */
  resetTransform(): void {
    this.ctx.setTransform(this.renderScale, 0, 0, this.renderScale, 0, 0);
  }

  /**
   * Rasterize a static drawing once into an offscreen canvas at backing-store
   * resolution and reuse it every frame. Keys must capture everything the
   * drawing depends on.
   */
  private layer(
    key: string,
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ): HTMLCanvasElement {
    let canvas = this.layers.get(key);
    if (canvas) return canvas;
    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(width * this.renderScale));
    canvas.height = Math.max(1, Math.ceil(height * this.renderScale));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(this.renderScale, this.renderScale);
      draw(ctx);
    }
    this.layers.set(key, canvas);
    return canvas;
  }

  private skyGradient(paletteId: string, palette: Palette): CanvasGradient {
    let gradient = this.gradients.get(paletteId);
    if (!gradient) {
      gradient = this.ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
      gradient.addColorStop(0, palette.skyTop);
      gradient.addColorStop(1, palette.skyBottom);
      this.gradients.set(paletteId, gradient);
    }
    return gradient;
  }

  clear(fill: string): void {
    const ctx = this.ctx;
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  /** Translate into world coordinates for camera-following world drawing. */
  withWorld(cameraX: number, draw: () => void): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(-Math.round(cameraX), 0);
    draw();
    ctx.restore();
  }

  // ── Backdrop ─────────────────────────────────────────────────────────

  drawBackdrop(paletteId: string, cameraX: number, time: number, progress = 0): void {
    const palette = getPalette(paletteId);
    const ctx = this.ctx;
    const horizon = CONFIG.groundY + 12;

    // Sky gradient (cached per palette; never recreated per frame).
    ctx.fillStyle = this.skyGradient(paletteId, palette);
    ctx.fillRect(0, 0, this.width, CONFIG.groundY + 20);

    // Sun / neon orb, including its glow, is rasterized once per palette.
    this.drawSun(paletteId, palette);

    // Far skyline (slow parallax)
    this.drawSkyline(
      cameraX * 0.14,
      104,
      70,
      palette.far,
      palette.farWindow,
      palette.farMinHeight,
      palette.farMaxHeight,
      horizon,
      1,
      time,
    );
    // Nearer skyline
    this.drawSkyline(
      cameraX * 0.38,
      176,
      108,
      palette.mid,
      null,
      palette.midMinHeight,
      palette.midMaxHeight,
      horizon,
      2,
      time,
    );
    this.drawEnvironmentTransition(paletteId, cameraX, progress, time);
  }

  /** Sun disc plus its soft glow, rasterized once and blitted thereafter. */
  private drawSun(paletteId: string, palette: Palette): void {
    const ctx = this.ctx;
    const margin = 70;
    const size = Math.ceil((palette.sunRadius + margin) * 2);
    const sun = this.layer(`sun|${paletteId}`, size, size, (c) => {
      c.save();
      if (palette.sunGlow) {
        c.shadowColor = palette.sunGlow;
        c.shadowBlur = 46;
      }
      c.fillStyle = palette.sun;
      c.beginPath();
      c.arc(size / 2, size / 2, palette.sunRadius, 0, Math.PI * 2);
      c.fill();
      c.restore();
    });
    ctx.drawImage(sun, Math.round(this.width - 150 - size / 2), Math.round(108 - size / 2), size, size);
  }

  private drawEnvironmentTransition(
    paletteId: string,
    cameraX: number,
    progress: number,
    time: number,
  ): void {
    const ctx = this.ctx;
    const spacing = 300;
    const offset = ((cameraX * 0.62) % spacing + spacing) % spacing;
    const startX = -offset - spacing;
    const alpha = Math.max(0, Math.min(1, progress));
    const drawProps = ENVIRONMENT_PROPS[paletteId];

    if (drawProps) {
      for (let x = startX; x < this.width + spacing; x += spacing) {
        ctx.save();
        drawProps(ctx, x, alpha, time);
        ctx.restore();
      }
    }

    const tint = ENVIRONMENT_TINT[paletteId];
    if (tint && alpha > 0) {
      ctx.save();
      ctx.globalAlpha = alpha * 0.045;
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, this.width, CONFIG.groundY);
      ctx.restore();
    }
  }

  drawGround(paletteId: string, cameraX: number): void {
    const palette = getPalette(paletteId);
    const ctx = this.ctx;
    const gy = CONFIG.groundY;

    ctx.fillStyle = palette.ground;
    ctx.fillRect(0, gy, this.width, this.height - gy);

    ctx.fillStyle = palette.groundTop;
    ctx.fillRect(0, gy, this.width, 5);

    if (palette.groundGlow) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = palette.groundGlow;
      ctx.fillRect(0, gy + 5, this.width, 2);
      ctx.restore();
    }

    // Scrolling road markings
    ctx.fillStyle = palette.groundMark;
    const spacing1 = 48;
    const offset1 = ((cameraX % spacing1) + spacing1) % spacing1;
    for (let x = -offset1; x < this.width + spacing1; x += spacing1) {
      ctx.fillRect(Math.round(x), gy + 18, 22, 4);
    }
    ctx.save();
    ctx.globalAlpha = 0.6;
    const spacing2 = 96;
    const offset2 = (((cameraX * 1.08) % spacing2) + spacing2) % spacing2;
    for (let x = -offset2; x < this.width + spacing2; x += spacing2) {
      ctx.fillRect(Math.round(x) + 30, gy + 46, 12, 4);
    }
    ctx.restore();
  }

  private hash(n: number): number {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  private drawSkyline(
    offset: number,
    spacing: number,
    maxWidth: number,
    color: string,
    windowColor: string | null,
    minHeight: number,
    maxHeight: number,
    horizon: number,
    seed: number,
    time: number,
  ): void {
    // A whole number of buildings makes the strip tile seamlessly, so it is
    // rasterized once and then blitted twice per frame. The hash index wraps
    // modulo the tile length, which keeps every tile identical.
    const count = Math.max(8, Math.ceil(1400 / spacing));
    const tileWidth = spacing * count;
    const key = `skyline|${seed}|${spacing}|${color}|${windowColor ?? '-'}|${minHeight}|${maxHeight}|${horizon}`;
    const tile = this.layer(key, tileWidth, horizon, (c) => {
      for (let i = 0; i < count; i++) {
        this.paintSkylineBuilding(
          c,
          i,
          0,
          spacing,
          maxWidth,
          color,
          windowColor,
          minHeight,
          maxHeight,
          horizon,
          seed,
        );
      }
    });

    const shift = ((offset % tileWidth) + tileWidth) % tileWidth;
    this.ctx.drawImage(tile, -shift, 0, tileWidth, horizon);
    this.ctx.drawImage(tile, tileWidth - shift, 0, tileWidth, horizon);

    // Blinking aviation lights stay animated on top of the cached silhouettes.
    const start = Math.floor((shift - spacing) / spacing);
    const end = Math.ceil((shift + this.width) / spacing) + 1;
    for (let i = start; i <= end; i++) {
      const wrapped = ((i % count) + count) % count;
      const h2 = this.hash(wrapped * 7.71 + seed * 5.9);
      if (h2 <= 0.72 || Math.sin(time * 2 + i) <= 0.6) continue;
      const h1 = this.hash(wrapped * 3.17 + seed * 11.3);
      const h = Math.round(minHeight + (maxHeight - minHeight) * h1);
      const w = Math.round(spacing * (0.5 + 0.32 * h2));
      const x = Math.round(i * spacing - shift + (spacing - w) * 0.45);
      this.ctx.fillStyle = '#ff6b6b';
      this.ctx.fillRect(x + Math.round(w * 0.5) - 3, horizon - h - 16, 6, 4);
    }
  }

  /** One building of the skyline strip, drawn at world index `i` minus `offset`. */
  private paintSkylineBuilding(
    ctx: CanvasRenderingContext2D,
    i: number,
    offset: number,
    spacing: number,
    maxWidth: number,
    color: string,
    windowColor: string | null,
    minHeight: number,
    maxHeight: number,
    horizon: number,
    seed: number,
  ): void {
    const h1 = this.hash(i * 3.17 + seed * 11.3);
    const h2 = this.hash(i * 7.71 + seed * 5.9);
    const h = Math.round(minHeight + (maxHeight - minHeight) * h1);
    const w = Math.round(spacing * (0.5 + 0.32 * h2));
    const x = Math.round(i * spacing - offset + (spacing - w) * 0.45);
    const y = horizon - h;

    ctx.fillStyle = color;
    ctx.fillRect(x, y, Math.min(w, maxWidth + 30), h);

    // Rooftop details for silhouette variety
    if (h2 > 0.72) {
      ctx.fillRect(x + Math.round(w * 0.5) - 2, y - 12, 4, 12);
    } else if (h2 < 0.25) {
      ctx.fillRect(x + 6, y - 7, Math.max(8, w - 12), 7);
    }

    if (windowColor) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = windowColor;
      const cols = Math.max(2, Math.floor((w - 10) / 12));
      const rows = Math.max(1, Math.floor((h - 16) / 14));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = this.hash(i * 31 + r * 7 + c * 13 + seed) > 0.42;
          if (lit) ctx.fillRect(x + 7 + c * 12, y + 10 + r * 14, 5, 7);
        }
      }
      ctx.restore();
    }
  }

  // ── World entities ───────────────────────────────────────────────────

  drawCollectible(def: CollectibleDef, x: number, y: number, w: number, h: number, time: number): void {
    const ctx = this.ctx;
    const bob = Math.sin(time * 3 + x * 0.015) * 3.5;
    const color = TECH_COLORS[def.category];
    const mark = this.collectibleMark(def.id, def.name);
    const drawn = this.sprites.draw(`tech-${def.category}`, ctx, x, y + bob, w, h, time);
    if (!drawn) {
      ctx.fillStyle = color;
      ctx.fillRect(x + 6, y + bob + 6, w - 12, h - 12);
    }
    const logoSize = Math.round(Math.min(w, h) * 0.66);
    const logoX = x + (w - logoSize) / 2;
    const logoY = y + bob + (h - logoSize) / 2;
    if (this.logos.has(def.id)) {
      ctx.fillStyle = '#f2e8cc';
      ctx.strokeStyle = 'rgba(23, 33, 29, 0.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(Math.round(logoX) - 3, Math.round(logoY) - 3, logoSize + 6, logoSize + 6);
      ctx.fill();
      ctx.stroke();
      this.logos.draw(ctx, def.id, logoX, logoY, logoSize);
    } else {
      ctx.save();
      ctx.fillStyle = '#17221e';
      ctx.font = `900 ${Math.max(7, Math.floor(Math.min(w, h) * 0.25))}px 'IBM Plex Sans', system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(mark, Math.round(x + w / 2), Math.round(y + bob + h / 2));
      ctx.restore();
    }

    const label = def.rarity === 'special' ? `SPECIAL · ${def.name}` : def.name;
    drawPillText(ctx, label, x + w / 2, y + bob - 14, {
      color: '#f3e5bf',
      size: 11,
      bg: 'rgba(23,28,25,0.9)',
    });
  }

  private collectibleMark(id: string, name: string): string {
    return COLLECTIBLE_MARKS[id] ?? name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  }

  drawFragment(def: FragmentDef, x: number, y: number, size: number, time: number): void {
    const bob = Math.sin(time * 5 + x * 0.05) * 2.5;
    const pulse = 0.86 + Math.sin(time * 6 + x * 0.03) * 0.14;
    const s = size * pulse;
    const ctx = this.ctx;
    const ix = Math.round(x + (size - s) / 2);
    const iy = Math.round(y + (size - s) / 2 + bob);
    const cut = Math.max(3, Math.round(s * 0.24));
    // A clipped filing tab: a shard of useful detail from the technology item.
    ctx.fillStyle = '#282a20';
    ctx.fillRect(ix - 1, iy - 1, s + 2, s + 2);
    ctx.fillStyle = '#e9c66c';
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix + s - cut, iy);
    ctx.lineTo(ix + s, iy + cut);
    ctx.lineTo(ix + s, iy + s);
    ctx.lineTo(ix, iy + s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8d693e';
    ctx.fillRect(ix + 3, iy + Math.round(s * 0.38), Math.max(4, s - 8), 2);
    ctx.fillRect(ix + 3, iy + Math.round(s * 0.62), Math.max(3, s - 11), 2);

    const title = def.shortName ?? def.name;
    const maxChars = 17;
    const lines: string[] = [];
    let line = '';
    for (const word of title.split(/\s+/)) {
      if (line && `${line} ${word}`.length > maxChars) {
        lines.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    if (line) lines.push(line);
    const visibleLines = lines.slice(0, 2);
    if (lines.length > 2) {
      const last = visibleLines[1];
      visibleLines[1] = `${last.slice(0, maxChars - 1)}…`;
    }
    const label = visibleLines.join('\n');
    const labelCenterY = y + bob - (visibleLines.length > 1 ? 20 : 14);
    drawPillText(this.ctx, label, x + size / 2, labelCenterY, {
      color: '#fff2b3',
      size: 11,
      padX: 5,
      bg: 'rgba(23,28,25,0.92)',
    });
  }

  drawChallengePickup(x: number, y: number, size: number, time: number): void {
    const ctx = this.ctx;
    const bob = Math.sin(time * 5 + x * 0.03) * 3;
    ctx.save();
    ctx.translate(x + size / 2, y + size / 2 + bob);
    ctx.rotate(Math.sin(time * 2 + x * 0.01) * 0.045);
    ctx.fillStyle = '#342a20';
    ctx.fillRect(-size / 2 - 2, -size / 2 - 2, size + 4, size + 4);
    ctx.fillStyle = '#e5c46e';
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.fillStyle = '#bd5b49';
    ctx.fillRect(-size / 2 + 5, -size / 2 + 5, size - 10, 4);
    ctx.fillStyle = '#f8edcc';
    ctx.fillRect(-size / 2 + 5, -size / 2 + 12, size - 10, size - 17);
    ctx.strokeStyle = '#342a20';
    ctx.lineWidth = 2;
    ctx.strokeRect(-size / 2 + 5, -size / 2 + 12, size - 10, size - 17);
    ctx.fillStyle = '#bd5b49';
    ctx.font = "900 15px 'IBM Plex Sans', system-ui, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, 4);
    ctx.restore();
  }

  drawPowerUp(type: PowerUpType, x: number, y: number, size: number, time: number): void {
    const ctx = this.ctx;
    const bob = Math.sin(time * 4 + x * 0.02) * 3;
    const px = Math.round(x);
    const py = Math.round(y + bob);
    ctx.save();
    ctx.fillStyle = '#202923';
    ctx.fillRect(px - 2, py - 2, size + 4, size + 4);
    ctx.fillStyle = type === 'coffee' ? '#d29a55' : type === 'seniority' ? '#b5c276' : '#829b91';
    ctx.fillRect(px, py, size, size);

    if (type === 'coffee') {
      // Coffee cup and a brief puff of steam.
      ctx.fillStyle = '#f1e4c2';
      ctx.fillRect(px + 5, py + 8, size - 11, size - 12);
      ctx.fillRect(px + 4, py + 7, size - 9, 3);
      ctx.strokeStyle = '#f1e4c2';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + size - 8, py + 11, 5, 6);
      ctx.fillStyle = '#80533a';
      ctx.fillRect(px + 8, py + 12, size - 17, 3);
      ctx.fillStyle = '#f1e4c2';
      ctx.fillRect(px + 8, py + 3, 2, 3);
      ctx.fillRect(px + 15, py + 1, 2, 5);
    } else if (type === 'seniority') {
      // A tiny title badge: status granted, practical value disputed.
      ctx.fillStyle = '#334432';
      ctx.fillRect(px + 5, py + 5, size - 10, size - 10);
      ctx.fillStyle = '#e6d49b';
      ctx.fillRect(px + 9, py + 8, size - 18, 3);
      ctx.fillRect(px + 7, py + 14, size - 14, 3);
      ctx.fillStyle = '#bd5b49';
      ctx.fillRect(px + size / 2 - 2, py + size - 7, 4, 6);
    } else {
      // A referral slip with a clipped corner and a stamped arrow.
      ctx.fillStyle = '#f0e5c7';
      ctx.fillRect(px + 5, py + 4, size - 10, size - 8);
      ctx.fillStyle = '#718375';
      ctx.fillRect(px + 8, py + 8, size - 16, 2);
      ctx.fillRect(px + 8, py + 13, size - 19, 2);
      ctx.fillStyle = '#bd5b49';
      ctx.fillRect(px + size - 11, py + size - 10, 4, 4);
    }
    ctx.restore();
  }

  drawObstacle(def: ObstacleDef, x: number, y: number, w: number, h: number, time: number): void {
    const ctx = this.ctx;
    const px = Math.round(x);
    const py = Math.round(y);
    ctx.save();

    switch (def.id) {
      case 'paperwork':
        // A wobbling pile of paper CVs.
        ctx.fillStyle = '#4d3b31';
        ctx.fillRect(px + 4, py + h - 9, w - 4, 9);
        ctx.fillStyle = '#e5d7b4';
        ctx.fillRect(px + 7, py + 18, w - 11, h - 25);
        ctx.fillStyle = '#c9b88e';
        ctx.fillRect(px + 2, py + 11, w - 10, h - 22);
        ctx.fillStyle = '#f2e6c8';
        ctx.fillRect(px + 6, py + 4, w - 12, h - 13);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 11, py + 12, 12, 2);
        ctx.fillStyle = '#7d7966';
        for (let row = 0; row < 3; row++) ctx.fillRect(px + 11, py + 18 + row * 5, w - 24, 2);
        break;

      case 'ats-wall':
        // A physical résumé scanner with an unforgiving red status screen.
        ctx.fillStyle = '#352b29';
        ctx.fillRect(px, py, w, h);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 3, py + 3, w - 6, h - 6);
        ctx.fillStyle = '#18221e';
        ctx.fillRect(px + 7, py + 8, w - 14, h - 24);
        ctx.fillStyle = '#e4dfc9';
        ctx.fillRect(px + 11, py + 13, w - 22, 3);
        ctx.fillStyle = '#c76a53';
        ctx.fillRect(px + 11, py + 21, w - 22, 5);
        ctx.fillStyle = '#a8c170';
        ctx.fillRect(px + 9, py + h - 11, 5, 3);
        ctx.fillStyle = '#f0d7a4';
        ctx.font = "bold 7px 'IBM Plex Sans', system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ATS', px + w / 2, py + h - 5);
        break;

      case 'unpaid-assignment':
        // Clipboard and a red "FREE WORK" stamp.
        ctx.fillStyle = '#4d3b31';
        ctx.fillRect(px + 4, py + 2, w - 8, h - 2);
        ctx.fillStyle = '#e6d9b8';
        ctx.fillRect(px + 8, py + 8, w - 16, h - 14);
        ctx.fillStyle = '#738478';
        ctx.fillRect(px + w / 2 - 8, py, 16, 8);
        ctx.fillStyle = '#90846b';
        for (let row = 0; row < 3; row++) ctx.fillRect(px + 13, py + 15 + row * 6, w - 26, 2);
        ctx.save();
        ctx.translate(px + w / 2, py + h / 2 + 5);
        ctx.rotate(-0.12);
        ctx.strokeStyle = '#bd5b49';
        ctx.lineWidth = 2;
        ctx.strokeRect(-20, -7, 40, 14);
        ctx.fillStyle = '#bd5b49';
        ctx.font = "bold 7px 'IBM Plex Sans', system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FREE WORK', 0, 0);
        ctx.restore();
        break;

      case 'unrealistic-requirements':
        // A stack of tiny checkboxes climbs higher than the job title.
        ctx.fillStyle = '#302b25';
        ctx.fillRect(px + 3, py, w - 5, h);
        ctx.fillStyle = '#d19349';
        ctx.fillRect(px + 6, py + 3, w - 11, h - 6);
        ctx.fillStyle = '#f0ddb4';
        ctx.fillRect(px + 9, py + 8, w - 17, h - 16);
        ctx.fillStyle = '#bd5b49';
        ctx.font = "bold 8px 'IBM Plex Sans', system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('15+ YRS', px + w / 2, py + 16);
        ctx.fillStyle = '#4b5c4d';
        for (let row = 0; row < 6; row++) {
          ctx.fillRect(px + 12, py + 25 + row * 7, 4, 4);
          ctx.fillRect(px + 19, py + 26 + row * 7, Math.max(5, w - 28), 2);
        }
        break;

      case 'ai-replacement':
        // A little machine in an office chair; its status light stays cheerful.
        ctx.fillStyle = '#202a29';
        ctx.fillRect(px + 4, py + h - 11, w - 8, 8);
        ctx.fillRect(px + w / 2 - 2, py + h - 18, 4, 9);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 10, py + h - 7, 7, 4);
        ctx.fillRect(px + w - 17, py + h - 7, 7, 4);
        ctx.fillStyle = '#354b43';
        ctx.fillRect(px + 5, py + 17, w - 10, h - 29);
        ctx.fillStyle = '#b7bd8a';
        ctx.fillRect(px + 8, py + 3, w - 16, 23);
        ctx.fillStyle = '#222a25';
        ctx.fillRect(px + 12, py + 10, 5, 5);
        ctx.fillRect(px + w - 17, py + 10, 5, 5);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + w / 2 - 4, py + 21, 8, 2);
        ctx.fillStyle = '#b9cf6c';
        ctx.fillRect(px + w / 2 - 3, py + 5, 6, 3);
        break;

      case 'portfolio-stack':
        // A precarious pile of project folders, topped with an overbuilt laptop.
        ctx.fillStyle = '#493c30';
        ctx.fillRect(px + 3, py + h - 15, w - 6, 12);
        ctx.fillStyle = '#c4aa78';
        ctx.fillRect(px + 7, py + h - 23, w - 14, 9);
        ctx.fillStyle = '#8b7660';
        ctx.fillRect(px + 12, py + 8, w - 15, h - 31);
        ctx.fillStyle = '#d9c99f';
        ctx.fillRect(px + 8, py + 3, w - 16, h - 28);
        ctx.fillStyle = '#354943';
        ctx.fillRect(px + 12, py + 7, w - 24, Math.max(10, h * 0.3));
        ctx.fillStyle = '#b9cf6c';
        ctx.fillRect(px + 16, py + 12, w - 32, 2);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 11, py + h - 14, 15, 3);
        break;

      case 'calendar-wall':
        // An overhead beam of meeting invites; the player must slide below it.
        ctx.fillStyle = '#332b27';
        ctx.fillRect(px, py, w, h);
        ctx.fillStyle = '#9b5141';
        ctx.fillRect(px + 3, py + 3, w - 6, h - 6);
        ctx.fillStyle = '#ead9b5';
        ctx.fillRect(px + 7, py + 6, w - 14, h - 12);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 7, py + 6, w - 14, 6);
        for (let column = 0; column < 5; column++) {
          ctx.fillStyle = column % 2 === 0 ? '#bd5b49' : '#697a68';
          ctx.fillRect(px + 11 + column * 10, py + 15, 5, 4);
        }
        break;

      case 'hiring-freeze':
        // A blocked office doorway with a frozen vacancy notice.
        ctx.fillStyle = '#3a302a';
        ctx.fillRect(px + 3, py, w - 6, h);
        ctx.fillStyle = '#557277';
        ctx.fillRect(px + 7, py + 4, w - 14, h - 4);
        ctx.fillStyle = '#d8e0cb';
        ctx.fillRect(px + 11, py + 10, w - 22, 27);
        ctx.fillStyle = '#bd5b49';
        ctx.font = "bold 6px 'IBM Plex Sans', system-ui, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FROZEN', px + w / 2, py + 20);
        ctx.strokeStyle = '#94b8b2';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 10, py + 40);
        ctx.lineTo(px + w - 10, py + h - 9);
        ctx.moveTo(px + w - 10, py + 40);
        ctx.lineTo(px + 10, py + h - 9);
        ctx.stroke();
        break;

      case 'layoffs':
        // Moving boxes and the last personal effects from a suddenly empty desk.
        ctx.fillStyle = '#d19349';
        ctx.fillRect(px + 3, py + h - 23, 35, 20);
        ctx.fillRect(px + 42, py + h - 31, 39, 28);
        ctx.fillStyle = '#6e5a3f';
        ctx.fillRect(px + 3, py + h - 23, 35, 3);
        ctx.fillRect(px + 42, py + h - 31, 39, 3);
        ctx.fillStyle = '#f0ddb4';
        ctx.fillRect(px + 12, py + 7, 24, 19);
        ctx.fillRect(px + 52, py + 3, 25, 22);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 16, py + 13, 16, 3);
        ctx.fillStyle = '#68776b';
        ctx.fillRect(px + 56, py + 10, 17, 3);
        ctx.fillRect(px + 56, py + 16, 12, 3);
        break;

      case 'ghosting': {
        // A phone call dissolves into a speech bubble and then nothing.
        const opacity = 0.45 + (Math.sin(time * 4) + 1) * 0.22;
        ctx.globalAlpha = opacity;
        ctx.fillStyle = '#342a28';
        ctx.fillRect(px + 30, py + 2, 28, h - 4);
        ctx.fillStyle = '#d6c69d';
        ctx.fillRect(px + 34, py + 6, 20, h - 12);
        ctx.fillStyle = '#526862';
        ctx.fillRect(px + 37, py + 11, 14, 14);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 39, py + 15, 3, 3);
        ctx.fillRect(px + 46, py + 15, 3, 3);
        ctx.fillRect(px + 42, py + 20, 4, 2);
        ctx.fillStyle = '#f0ddb4';
        ctx.fillRect(px + 4, py + 9, 24, 17);
        ctx.fillStyle = '#736b57';
        ctx.fillRect(px + 8, py + 15, 3, 3);
        ctx.fillRect(px + 14, py + 15, 3, 3);
        ctx.fillRect(px + 20, py + 15, 3, 3);
        ctx.restore();
        return;
      }

      case 'recruiter-screen':
        // A video-call window with a recruiter and an abruptly shrinking salary.
        ctx.fillStyle = '#303d3b';
        ctx.fillRect(px + 3, py + 2, w - 6, h - 4);
        ctx.fillStyle = '#d6c69d';
        ctx.fillRect(px + 7, py + 7, w - 14, h - 15);
        ctx.fillStyle = '#63786c';
        ctx.fillRect(px + 11, py + 12, 21, h - 23);
        ctx.fillStyle = '#e0b07c';
        ctx.fillRect(px + 17, py + 15, 10, 10);
        ctx.fillStyle = '#49382c';
        ctx.fillRect(px + 16, py + 13, 12, 4);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 37, py + 13, w - 49, 4);
        ctx.fillStyle = '#48574d';
        ctx.fillRect(px + 37, py + 22, w - 50, 3);
        ctx.fillStyle = '#bd5b49';
        ctx.fillRect(px + 37, py + 31, 17, 3);
        ctx.fillStyle = '#7d7966';
        ctx.fillRect(px + 58, py + 31, w - 70, 3);
        break;

      default: {
        const drawn = this.sprites.draw(def.id, ctx, x, y, w, h, time);
        if (!drawn) {
          ctx.fillStyle = '#475569';
          ctx.fillRect(px, py, w, h);
          drawPillText(ctx, def.label, px + w / 2, py + h / 2, { size: 11 });
        }
        ctx.restore();
        return;
      }
    }

    ctx.restore();
  }

  /** Milestone flag planted on the ground at world x. */
  drawMilestone(x: number, time: number, triggered: boolean): void {
    const ctx = this.ctx;
    const gy = CONFIG.groundY;
    const top = gy - 86;
    ctx.save();
    // Pole
    ctx.fillStyle = triggered ? '#6d7163' : '#e5d7b5';
    ctx.fillRect(Math.round(x) - 2, top, 4, gy - top);
    // Waving flag
    ctx.fillStyle = triggered ? '#555b4d' : '#bd5b49';
    const wave = triggered ? 0 : Math.sin(time * 6 + x * 0.01) * 3;
    ctx.beginPath();
    ctx.moveTo(x + 2, top + 2);
    ctx.lineTo(x + 34, top + 12 + wave);
    ctx.lineTo(x + 2, top + 24);
    ctx.closePath();
    ctx.fill();
    if (!triggered) {
      ctx.fillStyle = '#e5b55e';
      ctx.beginPath();
      ctx.arc(x, top, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Checkered finish banner at the end of a level. */
  drawFinishGate(x: number): void {
    const ctx = this.ctx;
    const gy = CONFIG.groundY;
    const top = gy - 160;
    const width = 68;
    ctx.save();
    // Posts
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x - 4, top, 8, 160);
    ctx.fillRect(x + width - 4, top, 8, 160);
    // Checkered banner
    const cell = 8;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 4, top, width, 26);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < width / cell; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(x - 4 + c * cell, top + r * 8 + 1, cell, 8);
        }
      }
    }
    drawPillText(ctx, 'FINISH', x - 4 + width / 2, top - 16, {
      color: '#f8fafc',
      size: 11,
      bg: 'rgba(15,23,42,0.85)',
    });
    ctx.restore();
  }

  /** The candidate runner keeps the same silhouette through all four eras. */
  drawPlayer(p: PlayerVisual, time: number): void {
    if (p.flash) return;
    const frame = Math.floor(time * 12) % 4;
    const pose = p.ducking ? 'duck' : p.grounded ? 'run' : 'air';
    // The runner is vector art redrawn every frame; rasterize each pose/frame
    // once at native 36×52 and blit it instead.
    const sprite = this.layer(`player|${pose}|${frame}`, 36, 52, (ctx) => {
      this.paintPlayer(ctx, pose, frame);
    });
    this.ctx.drawImage(sprite, Math.round(p.x), Math.round(p.y), p.w, p.h);
  }

  private paintPlayer(
    ctx: CanvasRenderingContext2D,
    pose: 'duck' | 'run' | 'air',
    frame: number,
  ): void {
    const step = [0, 1, 0, -1][frame];

    if (pose === 'duck') {
      // The exact same jacket, hair and red tie read clearly in a slide.
      ctx.fillStyle = DARK;
      ctx.fillRect(2, 20, 32, 24);
      ctx.fillStyle = SHIRT;
      ctx.fillRect(4, 22, 27, 18);
      ctx.fillStyle = SHIRT_LIGHT;
      ctx.fillRect(15, 23, 8, 8);
      ctx.fillStyle = TIE;
      ctx.fillRect(18, 28, 4, 12);
      ctx.fillStyle = DARK;
      ctx.fillRect(28, 31, 7, 9);
      // Head leans into the run.
      ctx.fillStyle = DARK;
      ctx.fillRect(19, 8, 18, 17);
      ctx.fillStyle = SKIN;
      ctx.fillRect(21, 10, 14, 12);
      ctx.fillStyle = HAIR;
      ctx.fillRect(20, 8, 16, 5);
      ctx.fillRect(20, 12, 4, 7);
      ctx.fillStyle = DARK;
      ctx.fillRect(31, 16, 2, 3);
      // Two visible shoes establish the slide motion.
      ctx.fillStyle = SHOE;
      ctx.fillRect(2, 43, 13, 5);
      ctx.fillRect(21, 43, 13, 5);
      ctx.fillStyle = TIE;
      ctx.fillRect(10, 44, 5, 2);
      ctx.fillRect(29, 44, 5, 2);
      return;
    }

    // A compact six-part run cycle with a tucked airborne pose.
    if (pose === 'run') {
      this.drawLeg(ctx, 7 + step * 3, 36, 9, 12);
      this.drawLeg(ctx, 20 - step * 3, 36, 9, 12);
    } else {
      this.drawLeg(ctx, 7, 36, 10, 10);
      this.drawLeg(ctx, 20, 33, 10, 10);
    }

    // A small CV folder sits behind the shoulder.
    ctx.fillStyle = '#d7bd85';
    ctx.fillRect(0, 23, 9, 14);
    ctx.fillStyle = '#bd5b49';
    ctx.fillRect(2, 26, 5, 2);
    ctx.fillStyle = DARK;
    ctx.fillRect(1, 22, 9, 15);

    // Jacket, white collar and tie.
    ctx.fillStyle = DARK;
    ctx.fillRect(5, 18, 27, 22);
    ctx.fillStyle = SHIRT;
    ctx.fillRect(7, 20, 23, 17);
    ctx.fillStyle = SHIRT_LIGHT;
    ctx.fillRect(14, 20, 10, 7);
    ctx.fillStyle = DARK;
    ctx.fillRect(13, 20, 4, 8);
    ctx.fillRect(21, 20, 4, 8);
    ctx.fillStyle = TIE;
    ctx.fillRect(17, 26, 5, 12);
    ctx.fillRect(16, 26, 7, 3);

    // Swinging arm and hand; lifted during a jump.
    const armSwing = pose === 'run' ? step * 3 : 0;
    const armY = pose === 'run' ? 23 + Math.abs(step) : 18;
    ctx.fillStyle = DARK;
    ctx.fillRect(25 - armSwing, armY, 8, 13);
    ctx.fillStyle = SHIRT;
    ctx.fillRect(26 - armSwing, armY + 1, 6, 10);
    ctx.fillStyle = SKIN;
    ctx.fillRect(26 - armSwing, armY + 10, 6, 4);

    // Face and swept hair.
    ctx.fillStyle = DARK;
    ctx.fillRect(7, 1, 23, 20);
    ctx.fillStyle = SKIN;
    ctx.fillRect(9, 3, 18, 15);
    ctx.fillStyle = HAIR;
    ctx.fillRect(8, 2, 20, 5);
    ctx.fillRect(8, 5, 4, 9);
    ctx.fillRect(21, 1, 7, 3);
    ctx.fillStyle = DARK;
    ctx.fillRect(21, 10, 3, 3);
    ctx.fillStyle = HAIR;
    ctx.fillRect(19, 16, 6, 2);
  }

  private drawLeg(
    ctx: CanvasRenderingContext2D,
    x: number,
    yTop: number,
    w: number,
    h: number,
  ): void {
    ctx.fillStyle = DARK;
    ctx.fillRect(x, yTop, w, h);
    ctx.fillStyle = PANTS;
    ctx.fillRect(x + 1, yTop + 1, w - 2, Math.max(0, h - 5));
    ctx.fillStyle = SHOE;
    ctx.fillRect(x - 1, yTop + h - 4, w + 3, 4);
    ctx.fillStyle = TIE;
    ctx.fillRect(x + w - 2, yTop + h - 3, 4, 2);
  }
}

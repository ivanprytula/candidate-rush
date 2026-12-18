import { CONFIG } from '../config';
import type { CollectibleDef } from '../content/collectibles';
import type { ObstacleDef } from '../content/obstacles';
import { POWER_UPS, type PowerUpType } from '../content/powerUps';
import { getPalette, TECH_COLORS } from './Palette';
import { drawPillText, roundedRectPath, type SpriteRegistry } from './Sprite';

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

const DARK = '#101421';
const SKIN = '#ffd9b3';
const HAIR = '#3f2a1d';
const SHIRT = '#38bdf8';
const TIE = '#ef4444';
const PANTS = '#1e40af';
const SHOE = '#e2e8f0';

/**
 * Low-level canvas drawing for the world: parallax backdrop, ground, entities
 * and the placeholder player. Camera translation is applied by withWorld().
 */
export class Renderer {
  constructor(
    readonly ctx: CanvasRenderingContext2D,
    readonly width: number,
    readonly height: number,
    readonly sprites: SpriteRegistry,
  ) {}

  resetTransform(): void {
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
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

  drawBackdrop(paletteId: string, cameraX: number, time: number): void {
    const palette = getPalette(paletteId);
    const ctx = this.ctx;
    const horizon = CONFIG.groundY + 12;

    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
    sky.addColorStop(0, palette.skyTop);
    sky.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, this.width, CONFIG.groundY + 20);

    // Sun / neon orb
    ctx.save();
    if (palette.sunGlow) {
      ctx.shadowColor = palette.sunGlow;
      ctx.shadowBlur = 46;
    }
    ctx.fillStyle = palette.sun;
    ctx.beginPath();
    ctx.arc(this.width - 150, 108, palette.sunRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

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
    const ctx = this.ctx;
    const start = Math.floor(offset / spacing) - 1;
    const end = start + Math.ceil(this.width / spacing) + 3;

    for (let i = start; i <= end; i++) {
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
        // Blinking aviation light
        if (Math.sin(time * 2 + i) > 0.6) {
          ctx.fillStyle = '#ff6b6b';
          ctx.fillRect(x + Math.round(w * 0.5) - 3, y - 16, 6, 4);
        }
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
  }

  // ── World entities ───────────────────────────────────────────────────

  drawCollectible(def: CollectibleDef, x: number, y: number, w: number, h: number, time: number): void {
    const ctx = this.ctx;
    const bob = Math.sin(time * 3 + x * 0.015) * 3.5;
    const color = TECH_COLORS[def.category];
    const drawn = this.sprites.draw(`tech-${def.category}`, ctx, x, y + bob, w, h, time);
    if (!drawn) {
      ctx.fillStyle = color;
      ctx.fillRect(x + 6, y + bob + 6, w - 12, h - 12);
    }
    const label = def.rarity === 'special' ? `★ ${def.name}` : def.name;
    drawPillText(ctx, label, x + w / 2, y + bob - 13, {
      color,
      size: 11,
      bg: 'rgba(8,10,20,0.72)',
    });
  }

  drawFragment(x: number, y: number, size: number, time: number): void {
    const bob = Math.sin(time * 5 + x * 0.05) * 2.5;
    const pulse = 0.86 + Math.sin(time * 6 + x * 0.03) * 0.14;
    const s = size * pulse;
    const drawn = this.sprites.draw(
      'fragment',
      this.ctx,
      x + (size - s) / 2,
      y + (size - s) / 2 + bob,
      s,
      s,
      time,
    );
    if (!drawn) {
      this.ctx.fillStyle = '#ffe066';
      this.ctx.fillRect(x, y + bob, size, size);
    }
  }

  drawPowerUp(type: PowerUpType, x: number, y: number, size: number, time: number): void {
    const ctx = this.ctx;
    const def = POWER_UPS[type];
    const bob = Math.sin(time * 4 + x * 0.02) * 3;
    ctx.save();
    ctx.shadowColor = def.color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#0b1020';
    ctx.beginPath();
    ctx.arc(x + size / 2, y + size / 2 + bob, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = def.color;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(type === 'coffee' ? 'C' : type === 'seniority' ? 'S' : 'R', x + size / 2, y + size / 2 + bob);
    ctx.restore();
  }

  drawObstacle(def: ObstacleDef, x: number, y: number, w: number, h: number, time: number): void {
    const ctx = this.ctx;
    const drawn = this.sprites.draw(def.id, ctx, x, y, w, h, time);
    if (!drawn) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, y, w, h);
      drawPillText(ctx, def.label, x + w / 2, y + h / 2, { size: 11 });
    }
  }

  /** Milestone flag planted on the ground at world x. */
  drawMilestone(x: number, time: number, triggered: boolean): void {
    const ctx = this.ctx;
    const gy = CONFIG.groundY;
    const top = gy - 86;
    ctx.save();
    // Pole
    ctx.fillStyle = triggered ? '#64748b' : '#f8fafc';
    ctx.fillRect(Math.round(x) - 2, top, 4, gy - top);
    // Waving flag
    ctx.fillStyle = triggered ? '#475569' : '#ffd166';
    const wave = triggered ? 0 : Math.sin(time * 6 + x * 0.01) * 3;
    ctx.beginPath();
    ctx.moveTo(x + 2, top + 2);
    ctx.lineTo(x + 34, top + 12 + wave);
    ctx.lineTo(x + 2, top + 24);
    ctx.closePath();
    ctx.fill();
    if (!triggered) {
      ctx.fillStyle = '#ffe8a3';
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

  /** Placeholder blocky runner, drawn from rectangles. */
  drawPlayer(p: PlayerVisual, time: number): void {
    if (p.flash) return;
    const ctx = this.ctx;
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const frame = Math.floor(time * 11) % 4;
    const step = [0, 1, 0, -1][frame];
    ctx.save();

    if (p.ducking) {
      // Crouched pose
      ctx.fillStyle = DARK;
      roundedRectPath(ctx, x + 1, y + 8, 34, Math.max(12, p.h - 10), 6);
      ctx.fill();
      ctx.fillStyle = SHIRT;
      roundedRectPath(ctx, x + 3, y + 10, 30, Math.max(10, p.h - 14), 4);
      ctx.fill();
      ctx.fillStyle = TIE;
      ctx.fillRect(x + 15, y + 15, 4, 11);
      // Head tucked forward
      ctx.fillStyle = DARK;
      roundedRectPath(ctx, x + 18, y, 18, 16, 5);
      ctx.fill();
      ctx.fillStyle = SKIN;
      roundedRectPath(ctx, x + 20, y + 2, 14, 12, 3);
      ctx.fill();
      ctx.fillStyle = HAIR;
      ctx.fillRect(x + 20, y + 2, 14, 4);
      ctx.fillStyle = DARK;
      ctx.fillRect(x + 30, y + 7, 2, 3);
      // Shoes
      ctx.fillStyle = SHOE;
      ctx.fillRect(x + 2, y + p.h - 3, 12, 3);
      ctx.fillRect(x + 22, y + p.h - 3, 12, 3);
      ctx.restore();
      return;
    }

    // Legs: running cycle on the ground, tucked while airborne
    if (p.grounded) {
      this.drawLeg(x + 6 + step * 3, y + 37, 11, 15);
      this.drawLeg(x + 19 - step * 3, y + 37, 11, 15);
    } else {
      this.drawLeg(x + 8, y + 37, 11, 10);
      this.drawLeg(x + 20, y + 35, 11, 11);
    }

    // Torso
    ctx.fillStyle = DARK;
    roundedRectPath(ctx, x + 4, y + 18, 28, 22, 5);
    ctx.fill();
    ctx.fillStyle = SHIRT;
    roundedRectPath(ctx, x + 6, y + 20, 24, 18, 3);
    ctx.fill();
    ctx.fillStyle = TIE;
    ctx.fillRect(x + 16, y + 20, 4, 13);

    // Swinging arm
    const armSwing = p.grounded ? step * 3 : 0;
    ctx.fillStyle = DARK;
    ctx.fillRect(x + 25 - armSwing, y + 21, 8, 15);
    ctx.fillStyle = SHIRT;
    ctx.fillRect(x + 26 - armSwing, y + 22, 6, 12);
    ctx.fillStyle = SKIN;
    ctx.fillRect(x + 26 - armSwing, y + 32, 6, 4);

    // Head
    ctx.fillStyle = DARK;
    roundedRectPath(ctx, x + 6, y, 23, 20, 6);
    ctx.fill();
    ctx.fillStyle = SKIN;
    roundedRectPath(ctx, x + 8, y + 2, 19, 16, 4);
    ctx.fill();
    ctx.fillStyle = HAIR;
    ctx.fillRect(x + 8, y + 2, 19, 5);
    ctx.fillRect(x + 8, y + 6, 4, 8);
    ctx.fillStyle = DARK;
    ctx.fillRect(x + 21, y + 10, 3, 3);
    ctx.fillStyle = HAIR;
    ctx.fillRect(x + 20, y + 15, 5, 1);

    ctx.restore();
  }

  private drawLeg(x: number, yTop: number, w: number, h: number): void {
    const ctx = this.ctx;
    ctx.fillStyle = DARK;
    roundedRectPath(ctx, x, yTop, w, h, 3);
    ctx.fill();
    ctx.fillStyle = PANTS;
    ctx.fillRect(x + 1, yTop + 1, w - 2, Math.max(0, h - 6));
    ctx.fillStyle = SHOE;
    roundedRectPath(ctx, x, yTop + h - 4, w, 4, 2);
    ctx.fill();
  }
}

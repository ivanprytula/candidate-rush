import { collectibleIconUrl } from './logos';

/**
 * Loads brand marks and concept glyphs once and draws them on the canvas.
 * Missing or not-yet-loaded marks simply return false so callers can fall
 * back to their monogram.
 */
export class LogoRegistry {
  private readonly images = new Map<string, HTMLImageElement>();

  preload(ids: readonly string[]): void {
    if (typeof Image === 'undefined') return;
    for (const id of ids) {
      const url = collectibleIconUrl(id);
      if (!url || this.images.has(id)) continue;
      const image = new Image();
      image.decoding = 'async';
      image.src = url;
      this.images.set(id, image);
    }
  }

  private ready(id: string): HTMLImageElement | null {
    const image = this.images.get(id);
    return image && image.complete && image.naturalWidth > 0 ? image : null;
  }

  has(id: string): boolean {
    return this.ready(id) !== null;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    id: string,
    x: number,
    y: number,
    size: number,
  ): boolean {
    const image = this.ready(id);
    if (!image) return false;
    ctx.drawImage(image, Math.round(x), Math.round(y), Math.round(size), Math.round(size));
    return true;
  }
}

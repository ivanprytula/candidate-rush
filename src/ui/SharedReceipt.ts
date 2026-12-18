import {
  clearReceiptFromLocation,
  receiptCopyText,
  type SharedReceipt,
} from '../content/share';
import { hideElement, isShown, showElement } from './dom';

/** Read-only view for a result shared by another player via URL hash. */
export class SharedReceiptOverlay {
  private readonly el: HTMLDivElement;
  private receipt: SharedReceipt | null = null;

  constructor(root: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'overlay shared-receipt-overlay hidden';
    this.el.innerHTML = `
      <section class="overlay-card shared-receipt-card" role="dialog" aria-modal="true" aria-labelledby="shared-receipt-title">
        <span class="shared-receipt-kicker">FORWARDED BY THE JOB MARKET</span>
        <h2 id="shared-receipt-title"></h2>
        <p class="shared-receipt-reason"></p>
        <div class="shared-receipt-stats"></div>
        <p class="shared-receipt-text"></p>
        <div class="overlay-actions">
          <button type="button" class="btn btn-primary shared-receipt-play">Run your own</button>
          <button type="button" class="btn shared-receipt-copy">Copy text</button>
        </div>
      </section>`;
    root.appendChild(this.el);

    this.el.querySelector<HTMLButtonElement>('.shared-receipt-play')?.addEventListener('click', () => {
      this.hide();
      clearReceiptFromLocation();
    });
    this.el.querySelector<HTMLButtonElement>('.shared-receipt-copy')?.addEventListener('click', async (event) => {
      if (!this.receipt) return;
      const button = event.currentTarget as HTMLButtonElement;
      try {
        await navigator.clipboard.writeText(receiptCopyText(this.receipt));
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
    });
  }

  show(receipt: SharedReceipt): void {
    this.receipt = receipt;
    const find = <T extends HTMLElement>(selector: string): T => this.el.querySelector<T>(selector)!;
    find<HTMLElement>('#shared-receipt-title').textContent = receipt.ending;
    find<HTMLElement>('.shared-receipt-reason').textContent = receipt.reason;
    const stats = find<HTMLElement>('.shared-receipt-stats');
    stats.innerHTML = '';
    const rows: [string, string][] = [
      ['Score / bar', `${receipt.score.toLocaleString('en-US')} / ${receipt.threshold.toLocaleString('en-US')}`],
      ['Market moved', `${receipt.variance >= 0 ? '+' : ''}${receipt.variance}%`],
      ['Absurdity index', `${Math.round(receipt.absurdity)}%`],
      ['Dossier', receipt.rank],
      ['Collected', `${receipt.technologies} technologies · ${receipt.fragments} fragments`],
      ['Streak', `${receipt.streak} rejection${receipt.streak === 1 ? '' : 's'}`],
    ];
    for (const [label, value] of rows) {
      const row = document.createElement('div');
      row.className = 'shared-receipt-stat';
      const b = document.createElement('b');
      b.textContent = value;
      const span = document.createElement('span');
      span.textContent = label;
      row.append(b, span);
      stats.appendChild(row);
    }
    find<HTMLElement>('.shared-receipt-text').textContent = receiptCopyText(receipt);
    showElement(this.el);
    find<HTMLButtonElement>('.shared-receipt-play').focus({ preventScroll: true });
  }

  hide(): void {
    hideElement(this.el);
  }

  get visible(): boolean {
    return isShown(this.el);
  }
}

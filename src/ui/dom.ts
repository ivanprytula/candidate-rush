/** Small DOM helpers shared by the UI modules. */

export function showElement(el: HTMLElement): void {
  el.classList.remove('hidden');
}

export function hideElement(el: HTMLElement): void {
  el.classList.add('hidden');
}

export function isShown(el: HTMLElement): boolean {
  return !el.classList.contains('hidden');
}

/** Remove focus from any button so gameplay keys reach the input handler again. */
export function blurActive(): void {
  const active = document.activeElement;
  if (active instanceof HTMLElement) active.blur();
}

export function formatScore(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

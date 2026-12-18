/**
 * Horizontal camera. The player stays pinned at a fixed screen x; the camera
 * simply follows so that the player remains at that anchor.
 */
export class Camera {
  x = 0;

  follow(playerWorldX: number, anchorScreenX: number): void {
    this.x = Math.max(0, playerWorldX - anchorScreenX);
  }

  reset(): void {
    this.x = 0;
  }

  toScreen(worldX: number): number {
    return worldX - this.x;
  }
}

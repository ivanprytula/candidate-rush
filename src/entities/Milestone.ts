/** A historical job-hunting milestone triggered when the player reaches its x. */
export class Milestone {
  readonly x: number;
  readonly label: string;
  triggered = false;

  constructor(x: number, label: string) {
    this.x = x;
    this.label = label;
  }
}

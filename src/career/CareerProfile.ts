/** The player's chosen career and the collectibles they prefer to chase. */
export interface CareerProfile {
  careerId: string;
  /** Collectible ids the player wants to see more often (required + toggled optional). */
  preferredIds: string[];
}

export interface CareerDef {
  id: string;
  name: string;
  /** Satirical one-liner shown in the career picker. */
  tagline: string;
  /** Collectible ids worth +10 points each. */
  required: string[];
  /** Collectible ids worth +5 points each. Toggleable as preferred collectibles. */
  optional: string[];
}

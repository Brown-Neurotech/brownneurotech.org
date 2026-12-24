/**
 * Colours for an illustration drawn on one of the pastel accent surfaces
 * (`bg-periwinkle`, `bg-seafoam`, `bg-sand` in globals.css): a darker ink in the
 * same hue for lines, and fills from lightest to darkest for drawn surfaces.
 */
export type Tone = {
  ink: string;
  fills: readonly [string, string, string];
};

export const TONES = {
  periwinkle: { ink: "#3A5A9B", fills: ["#F4F7FE", "#C6D5F3", "#AEC2EC"] },
  seafoam: { ink: "#2C6F5D", fills: ["#F3F9F7", "#BDDBD0", "#A1CBBC"] },
  sand: { ink: "#86622F", fills: ["#FCF7F0", "#E3CFAF", "#D5BB93"] },
} satisfies Record<string, Tone>;

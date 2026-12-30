// Po čem se možnosti istega izdelka razlikujejo.
export const OPTION_LABELS = ["Barva", "Les", "Oblika", "Velikost"] as const;
export type OptionLabel = (typeof OPTION_LABELS)[number];

export const MAX_VARIANTS = 12;
// Pomožne funkcije za prikaz, uporabljajo jih kartice in stran izdelka.

interface Dimensions {
  heightCm: number | null;
  widthCm: number | null;
  depthCm: number | null;
  diameterCm: number | null;
}

// 0.7 -> "0,7" (slovenska decimalna vejica)
function num(value: number): string {
  return String(Math.round(value * 10) / 10).replace(".", ",");
}

// "10 × 10 × 0,7 cm (v × š × g)", "⌀ 12 × 8 cm (premer × višina)" ...
// Če mer ni, vrne null.
export function formatDimensions(d: Dimensions): string | null {
  const { heightCm: h, widthCm: w, depthCm: dp, diameterCm: dia } = d;

  if (dia !== null && h !== null && w === null && dp === null) {
    return `⌀ ${num(dia)} × ${num(h)} cm (premer × višina)`;
  }
  if (h !== null && w !== null && dp !== null && dia === null) {
    return `${num(h)} × ${num(w)} × ${num(dp)} cm (v × š × g)`;
  }
  if (h !== null && w !== null && dp === null && dia === null) {
    return `${num(h)} × ${num(w)} cm (v × š)`;
  }

  const parts: string[] = [];
  if (h !== null) parts.push(`višina ${num(h)} cm`);
  if (w !== null) parts.push(`širina ${num(w)} cm`);
  if (dp !== null) parts.push(`globina ${num(dp)} cm`);
  if (dia !== null) parts.push(`premer ${num(dia)} cm`);
  return parts.length > 0 ? parts.join(", ") : null;
}

export function formatPrice(value: number): string {
  return `€${value.toFixed(2)}`;
}
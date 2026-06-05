/**
 * Convert pixels to rem units
 * @param px - Value in pixels
 * @param fontSize - Base font-size in pixels
 * @returns Value in rem units
 */
export function pxToRem(px: number, fontSize: number): number {
  if (fontSize <= 0 || !isFinite(fontSize)) {
    fontSize = 16; // Default fallback
  }

  const rem = px / fontSize;
  // Round to 2 decimal places
  return Math.round(rem * 100) / 100;
}

/**
 * Convert rem to pixels
 * @param rem - Value in rem units
 * @param fontSize - Base font-size in pixels
 * @returns Value in pixels
 */
export function remToPx(rem: number, fontSize: number): number {
  if (fontSize <= 0 || !isFinite(fontSize)) {
    fontSize = 16; // Default fallback
  }

  return rem * fontSize;
}

/** Reads the first price in a piece of text, e.g. "PKR 1,299.00" gives 1299. */
export function parsePrice(text: string): number {
  const match = text.match(/\bPKR\s*(\d[\d,]*(?:\.\d+)?)/);
  if (!match) throw new Error(`No price found in: ${text}`);
  return Number(match[1].replace(/,/g, ''));
}

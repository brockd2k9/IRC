/** Price formatting, safe to import from browser scripts (no astro:content). */
export const fmtPrice = (cents?: number) =>
  cents ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100) : 'Price to be set';
/** "$22.00", or "From $22.00" when the price depends on the chosen option. */
export const fmtFromPrice = (p: { priceCents?: number; optionPrices?: { priceCents: number }[] }) => {
  const all = (p.optionPrices ?? []).map((o) => o.priceCents);
  if (!all.length) return fmtPrice(p.priceCents);
  const min = Math.min(...all);
  return Math.max(...all) > min ? `From ${fmtPrice(min)}` : fmtPrice(min);
};

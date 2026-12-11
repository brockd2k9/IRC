/**
 * Shopping cart held in the browser (localStorage). It is an interface only:
 * there is no payment or inventory behind it yet. When a commerce provider is
 * connected, `checkout()` is the single place that hands the cart over.
 */
export interface CartLine { slug: string; title: string; option: string; qty: number; priceCents?: number }
const KEY = 'irc-cart-v1';

export function read(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((l) => l && typeof l.slug === 'string' && l.qty > 0) : [];
  } catch { return []; }
}
function write(lines: CartLine[]) {
  try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* storage unavailable */ }
  document.dispatchEvent(new CustomEvent('cart:change'));
}
export function add(line: CartLine) {
  const lines = read();
  const found = lines.find((l) => l.slug === line.slug && l.option === line.option);
  if (found) { found.qty = Math.min(99, found.qty + line.qty); found.priceCents = line.priceCents; } else lines.push(line);
  write(lines);
}
export function setQty(index: number, qty: number) {
  const lines = read();
  if (!lines[index]) return;
  if (qty <= 0) lines.splice(index, 1); else lines[index].qty = Math.min(99, qty);
  write(lines);
}
export function clear() { write([]); }
export const count = () => read().reduce((n, l) => n + l.qty, 0);
/** Subtotal in cents, or undefined while any line has no price. */
export const subtotal = () => { const lines = read(); return lines.every((l) => l.priceCents) ? lines.reduce((n, l) => n + l.priceCents! * l.qty, 0) : undefined; };

function paintCount() {
  const n = count();
  document.querySelectorAll<HTMLElement>('[data-cart-count]').forEach((el) => { el.textContent = String(n); });
}
document.addEventListener('cart:change', paintCount);
window.addEventListener('storage', paintCount);
paintCount();

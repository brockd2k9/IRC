import { getEntry } from 'astro:content';

export interface SocialLink { platform: string; url: string }
export interface SiteSettings {
  name: string;
  description: string;
  phone: string;
  email: string;
  address: { street: string; city: string; region: string; postal: string };
  hours: string;
  social: SocialLink[];
  showPreviewNotice: boolean;
}

export async function getSite(): Promise<SiteSettings> {
  const entry = await getEntry('settings', 'site');
  if (!entry) throw new Error('Missing src/content/settings/site.json');
  return entry.data as unknown as SiteSettings;
}

export async function getPage<T = Record<string, any>>(id: string): Promise<T> {
  const entry = await getEntry('pages', id);
  if (!entry) throw new Error(`Missing src/content/pages/${id}.json`);
  return entry.data as unknown as T;
}

/** Primary navigation. Order here is the order on the site. */
export const nav = [
  { href: '/', label: 'Home' },
  { href: '/about/', label: 'About' },
  { href: '/services/', label: 'Services' },
  { href: '/projects/', label: 'Projects' },
  { href: '/media/', label: 'Media' },
  { href: '/academy/', label: 'Innovator Academy', short: 'Academy' },
  { href: '/events/', label: 'Events' },
  { href: '/shop/', label: 'Shop' },
  { href: '/consultation/', label: 'Consultation' },
  { href: '/sponsor-us/', label: 'Sponsor Us' },
  { href: '/contact/', label: 'Contact' },
] as const;

/** Integrations. Empty string = not configured; the UI says so instead of faking it. */
export const formsEndpoint: string = import.meta.env.PUBLIC_FORMS_ENDPOINT ?? '';
export const newsletterEndpoint: string = import.meta.env.PUBLIC_NEWSLETTER_ENDPOINT ?? '';

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, '')}`;

// Event times are stored as wall-clock time at the venue (written with a trailing Z) and shown as entered.
const TZ = 'UTC';
export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }) =>
  new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...opts }).format(d);
export const fmtPrice = (cents?: number) =>
  cents ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100) : 'Price to be set';
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/**
 * Content model for the whole site.
 *
 * Every collection below maps 1:1 to a folder in src/content and to a
 * collection in the admin (public/admin/config.yml). The same shapes are what
 * a database table / headless CMS type would look like later, so moving to a
 * hosted CMS means swapping the loader, not rewriting pages.
 *
 * `sample: true` marks demonstration content. It renders a visible "Sample"
 * label on the site. Remove the flag (or the entry) when real content goes in.
 */
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const md = (dir: string) => glob({ pattern: '**/*.md', base: `./src/content/${dir}` });
const json = (dir: string) => glob({ pattern: '**/*.json', base: `./src/content/${dir}` });

/** A photo slot. `src` is a path inside src/assets/uploads; when empty the site shows a labelled placeholder. */
const photo = z
  .object({
    src: z.string().optional(),
    alt: z.string().default(''),
    /** What should be photographed for this slot. Shown on the placeholder. */
    brief: z.string().optional(),
  })
  .default({ alt: '' });

/** Optional link. An empty string from the CMS counts as "not set". */
const url = z.preprocess((v) => (v === '' ? undefined : v), z.url().optional());

const access = z.enum(['public', 'members']).default('public');

const services = defineCollection({
  loader: md('services'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number().default(0),
    featured: z.boolean().default(false),
    covers: z.array(z.string()).default([]),
    photo,
    sample: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: md('projects'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.string(),
    date: z.coerce.date().optional(),
    featured: z.boolean().default(false),
    cover: photo,
    before: photo,
    after: photo,
    gallery: z.array(photo).default([]),
    specs: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    sample: z.boolean().default(false),
  }),
});

export const videoCategories = [
  { slug: 'tech-tips', label: 'Tech Tips' },
  { slug: 'shock-technology', label: 'Shock Technology' },
  { slug: 'chassis-and-setup', label: 'Chassis and Setup' },
  { slug: 'race-night', label: 'Race Night' },
  { slug: 'shop-videos', label: 'Shop Videos' },
  { slug: 'interviews', label: 'Interviews' },
  { slug: 'product-demonstrations', label: 'Product Demonstrations' },
] as const;
const videoCategorySlugs = videoCategories.map((c) => c.slug) as [string, ...string[]];

const videos = defineCollection({
  loader: json('videos'),
  schema: z.object({
    title: z.string(),
    summary: z.string().default(''),
    category: z.enum(videoCategorySlugs),
    access,
    /** Public watch URL (YouTube, Facebook, TikTok…). Empty = "link not added yet". */
    url: url,
    /** Future: id of the asset at the video host used for members-only playback. */
    hostedVideoId: z.string().optional(),
    duration: z.string().optional(),
    date: z.coerce.date().optional(),
    featured: z.boolean().default(false),
    thumbnail: photo,
    sample: z.boolean().default(false),
  }),
});

const courses = defineCollection({
  loader: md('courses'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    status: z.enum(['in-development', 'planned', 'open']).default('planned'),
    access: z.enum(['public', 'members', 'paid']).default('members'),
    level: z.string().optional(),
    order: z.number().default(0),
    modules: z
      .array(
        z.object({
          title: z.string(),
          lessons: z.array(z.object({ title: z.string(), preview: z.boolean().default(false) })),
        }),
      )
      .default([]),
    photo,
    sample: z.boolean().default(false),
  }),
});

const events = defineCollection({
  loader: md('events'),
  schema: z.object({
    title: z.string(),
    summary: z.string().default(''),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),
    venue: z.string().default(''),
    city: z.string().default(''),
    region: z.string().default(''),
    type: z.string().default('Race'),
    url: url,
    photo,
    sample: z.boolean().default(false),
  }),
});

const products = defineCollection({
  loader: md('products'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    category: z.string(),
    /** Price in cents. Leave empty until pricing is set; the site then shows "Price to be set". */
    priceCents: z.number().int().positive().optional(),
    /** Future: id of this product at the payment/commerce provider. */
    externalProductId: z.string().optional(),
    options: z.array(z.object({ name: z.string(), values: z.array(z.string()) })).default([]),
    /** Price per option choice (e.g. per size) when it differs from `priceCents`. */
    optionPrices: z.array(z.object({ value: z.string(), priceCents: z.number().int().positive() })).default([]),
    featured: z.boolean().default(false),
    available: z.boolean().default(false),
    photo,
    gallery: z.array(photo).default([]),
    sample: z.boolean().default(false),
  }),
});

const sponsors = defineCollection({
  loader: json('sponsors'),
  schema: z.object({
    name: z.string(),
    url: url,
    tier: z.string().optional(),
    logo: photo,
    order: z.number().default(0),
    sample: z.boolean().default(false),
  }),
});

const articles = defineCollection({
  loader: md('articles'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    access,
    photo,
    sample: z.boolean().default(false),
  }),
});

const team = defineCollection({
  loader: json('team'),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    bio: z.string().default(''),
    order: z.number().default(0),
    photo,
    /** True when the entry still needs to be confirmed or filled in by Innovator. */
    placeholder: z.boolean().default(false),
  }),
});

/** Singleton documents: site settings and per-page editable copy. */
const settings = defineCollection({
  loader: json('settings'),
  schema: z.object({}).passthrough(),
});

const pages = defineCollection({
  loader: json('pages'),
  schema: z.object({}).passthrough(),
});

export const collections = {
  services,
  projects,
  videos,
  courses,
  events,
  products,
  sponsors,
  articles,
  team,
  settings,
  pages,
};

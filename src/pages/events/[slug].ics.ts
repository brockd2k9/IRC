import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection('events')).map((event) => ({ params: { slug: event.id }, props: { event } }));

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').slice(0, 15);
const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');

/** One-event calendar file. Times are floating (local to the venue), as entered. */
export const GET: APIRoute = ({ props, site }) => {
  const { id, data: e } = props.event;
  const end = e.end ?? new Date(+e.start + 3 * 3600 * 1000);
  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Innovator Race Cars//Events//EN', 'BEGIN:VEVENT',
    `UID:${id}@innovatorracecars`, `DTSTAMP:${stamp(new Date())}Z`, `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(e.title)}`, `LOCATION:${esc([e.venue, e.city, e.region].filter(Boolean).join(', '))}`,
    `URL:${new URL(`/events/${id}/`, site)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};

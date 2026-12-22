import type { APIRoute } from 'astro';
import { tripYears, tripYearPath } from '../data/japan-trip-links';
import tracks from '../data/synth-tracks.json';

// Stories share the year film's canonical URL. They remain directly addressable.
export const GET: APIRoute = ({ site }) => {
  const paths = [
    '/', '/japan-cycling-trips/', ...tripYears.map(tripYearPath), '/synth-and-chill/',
    '/bear-and-breakfast/',
    ...tracks.map(track => `/synth-and-chill/${encodeURIComponent(track.slug)}/`),
  ];
  const entries = paths.map(path => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n'), { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

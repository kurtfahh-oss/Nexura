import type { ColorPalette } from './types';

const PALETTES: ColorPalette[] = [
  { name: 'Nexura Dusk', colors: ['#7c3aed', '#a87cff', '#fbbf24', '#18181d', '#f6f4ff'] },
  { name: 'Ocean Calm', colors: ['#0ea5e9', '#06b6d4', '#0f172a', '#e2e8f0', '#ffffff'] },
  { name: 'Sunset Pop', colors: ['#f97316', '#ec4899', '#fbbf24', '#1e293b', '#fff7ed'] },
  { name: 'Forest', colors: ['#16a34a', '#0d9488', '#facc15', '#1c1917', '#f0fdf4'] },
  { name: 'Mono Bold', colors: ['#18181d', '#52525a', '#a1a1aa', '#e4e4e7', '#ffffff'] },
  { name: 'Berry Bright', colors: ['#db2777', '#9333ea', '#f43f5e', '#fcd34d', '#1f2937'] },
  { name: 'Arctic', colors: ['#3b82f6', '#60a5fa', '#bfdbfe', '#1e3a8a', '#f8fafc'] },
  { name: 'Ember', colors: ['#dc2626', '#f59e0b', '#fde68a', '#1c1917', '#fff7ed'] },
];

const IDEAS = [
  'A bold gaming thumbnail with neon gradients and a dramatic character cutout.',
  'A minimalist logo using overlapping circles in purple and amber.',
  'A social post announcing a flash sale with diagonal split background.',
  'A clean presentation slide with a single statistic in huge type.',
  'A wedding invitation with elegant serif typography and botanical motifs.',
  'A YouTube tech review thumbnail with the product isolated on a dark gradient.',
  'A business card with a colored top bar and generous whitespace.',
  'An abstract desktop wallpaper with floating gradient orbs.',
  'A quote post with a vertical accent bar and dark background.',
  'An event poster with stacked oversized type and a date badge.',
];

const POSTER_CONCEPTS = [
  {
    title: 'Music Festival',
    layout: 'Oversized stacked headline, date strip at bottom, photo block right.',
    palette: ['#7c3aed', '#ec4899', '#fbbf24'],
  },
  {
    title: 'Product Launch',
    layout: 'Hero product on gradient backdrop, three feature bullets, CTA button.',
    palette: ['#0ea5e9', '#0f172a', '#f8fafc'],
  },
  {
    title: 'Charity Gala',
    layout: 'Elegant centered title, thin gold divider, venue and date below.',
    palette: ['#0d9488', '#fefce8', '#1c1917'],
  },
  {
    title: 'Cyber Tournament',
    layout: 'Neon diagonal slash, team names, prize pot badge, sponsor row.',
    palette: ['#a855f7', '#22d3ee', '#170b2e'],
  },
];

const TEXT_SAMPLES = [
  'UNLEASH YOUR CREATIVITY',
  'DESIGN WITHOUT LIMITS',
  'BOLD IDEAS, BEAUTIFUL RESULTS',
  'MAKE IT UNFORGETTABLE',
  'WHERE VISION MEETS CANVAS',
  'CRAFTED FOR CREATORS',
];

export function generateIdea(seed?: number): string {
  const i = seed != null ? seed : Math.floor(Math.random() * IDEAS.length);
  return IDEAS[i % IDEAS.length];
}

export function generatePalette(): ColorPalette {
  return PALETTES[Math.floor(Math.random() * PALETTES.length)];
}

export function getAllPalettes(): ColorPalette[] {
  return PALETTES;
}

export function generatePosterConcept() {
  return POSTER_CONCEPTS[Math.floor(Math.random() * POSTER_CONCEPTS.length)];
}

export function generateText(): string {
  return TEXT_SAMPLES[Math.floor(Math.random() * TEXT_SAMPLES.length)];
}

export const STICKER_EMOJIS = ['✨', '🔥', '⭐', '💡', '🎯', '🚀', '💫', '⚡', '🎉', '🏆', '❤️', '👍'];

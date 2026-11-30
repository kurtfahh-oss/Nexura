import type { CategoryDef } from './types';

export const CATEGORIES: CategoryDef[] = [
  { key: 'youtube', label: 'YouTube Thumbnail', icon: 'Youtube', width: 1280, height: 720, gradient: 'from-rose-500 to-red-600' },
  { key: 'gaming', label: 'Gaming Poster', icon: 'Gamepad2', width: 1080, height: 1350, gradient: 'from-violet-500 to-fuchsia-600' },
  { key: 'logo', label: 'Logo', icon: 'Hexagon', width: 800, height: 800, gradient: 'from-nexura-500 to-nexura-700' },
  { key: 'presentation', label: 'Presentation', icon: 'Monitor', width: 1920, height: 1080, gradient: 'from-sky-500 to-blue-600' },
  { key: 'social', label: 'Social Post', icon: 'Instagram', width: 1080, height: 1080, gradient: 'from-pink-500 to-rose-500' },
  { key: 'businesscard', label: 'Business Card', icon: 'CreditCard', width: 1050, height: 600, gradient: 'from-amber-500 to-orange-600' },
  { key: 'invitation', label: 'Invitation', icon: 'Mail', width: 1080, height: 1350, gradient: 'from-emerald-500 to-teal-600' },
  { key: 'wallpaper', label: 'Wallpaper', icon: 'Image', width: 1920, height: 1080, gradient: 'from-cyan-500 to-blue-500' },
];

export function getCategory(key: string): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.key === key);
}

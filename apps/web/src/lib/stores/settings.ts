import { writable } from 'svelte/store';

export const accentColor = writable('#3b82f6');

// Sync accent color with CSS variable
accentColor.subscribe(value => {
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--accent', value);
  }
});

export type AppMode = 'design' | 'buy';
export const appMode = writable<AppMode>('design');

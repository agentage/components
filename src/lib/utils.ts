import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Custom font-size steps from tokens.css; unknown `text-*` would merge as a colour and be dropped.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ['3xs', '2xs', 'ui', 'row'], radius: ['row', 'card'] } },
});

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

/**
 * The `on-accent` class (src/styles/tokens.css): muted and destructive text on an accent surface
 * keeps AA contrast in both themes.
 */
export const MUTED_ON_ACCENT = 'on-accent';

/** `MUTED_ON_ACCENT` for surfaces that turn accent on hover. */
export const MUTED_ON_HOVER = 'hover:on-accent';

/** Default number format: a fixed locale, so the server and the browser render the same text. */
export const formatNumber = (n: number): string => n.toLocaleString('en-US');

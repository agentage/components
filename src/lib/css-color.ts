const paint = (color: string): string | null => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const rgb = [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3);
  return `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

/** Any CSS colour, `var(...)` and `oklch(...)` included, as `#rrggbb` read in the scope of `host`. */
export const cssToHex = (color: string, host: HTMLElement, fallback = '#888888'): string => {
  const probe = document.createElement('i');
  probe.style.color = color;
  if (!probe.style.color) return fallback;
  host.append(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  return paint(computed) ?? fallback;
};

/** `#rrggbb` with an opacity from 0 to 1, as `#rrggbbaa`. */
export const withAlpha = (hex: string, alpha: number): string =>
  `${hex}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, '0')}`;

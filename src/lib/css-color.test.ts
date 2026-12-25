import { afterEach, describe, expect, it, vi } from 'vitest';
import { cssToHex, withAlpha } from './css-color';

const canvas = (rgba: number[]) => {
  const ctx = { fillRect: vi.fn(), getImageData: () => ({ data: rgba }), fillStyle: '' };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
  return ctx;
};

afterEach(() => vi.restoreAllMocks());

describe('css colour', () => {
  it('reads the painted pixel of the computed colour and leaves no probe', () => {
    const ctx = canvas([9, 128, 255, 255]);
    expect(cssToHex('rgb(1, 2, 3)', document.body)).toBe('#0980ff');
    expect(ctx.fillStyle).toBe('rgb(1, 2, 3)');
    expect(document.body.childElementCount).toBe(0);
  });

  it('falls back for a value that is no colour and without a canvas', () => {
    canvas([0, 0, 0, 255]);
    expect(cssToHex('no colour', document.body, '#111111')).toBe('#111111');
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(cssToHex('red', document.body)).toBe('#888888');
  });

  it('adds the opacity as two hex digits', () => {
    expect([withAlpha('#102030', 1), withAlpha('#102030', 0.05)]).toEqual([
      '#102030ff',
      '#1020300d',
    ]);
  });
});

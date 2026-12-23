import { createRef } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CopyButton } from './copy-button';

const writeText = vi.fn(() => Promise.resolve());

beforeEach(() => {
  writeText.mockClear();
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  });
});

describe('CopyButton', () => {
  it('announces the copied state through a polite live region', async () => {
    render(<CopyButton text="npm i" />);
    const live = screen.getByText('Copy').closest('[aria-live]');
    expect(live?.getAttribute('aria-live')).toBe('polite');

    await userEvent.click(screen.getByRole('button'));
    await waitFor(() =>
      expect(screen.getByText('Copied').closest('[aria-live]')?.getAttribute('aria-live')).toBe(
        'polite'
      )
    );
    expect(writeText).toHaveBeenCalledWith('npm i');
  });

  it('flips the accessible name when icon-only', async () => {
    render(<CopyButton text="npm i" iconOnly />);
    const button = screen.getByRole('button', { name: 'Copy' });
    await userEvent.click(button);
    await waitFor(() => expect(button.getAttribute('aria-label')).toBe('Copied'));
  });

  it('copies from the keyboard', async () => {
    render(<CopyButton text="npm i" />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('npm i'));
  });

  it('forwards a ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<CopyButton ref={ref} text="npm i" />);
    expect(ref.current?.tagName).toBe('BUTTON');
  });
});

describe('CopyButton fallbacks', () => {
  it('falls back to execCommand when the async clipboard rejects', async () => {
    writeText.mockRejectedValueOnce(new Error('denied'));
    const execCommand = vi.fn(() => true);
    Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true });

    render(<CopyButton text="npm i" />);
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Copied')).toBeTruthy();
    });
    expect(execCommand).toHaveBeenCalledWith('copy');
  });

  it('shows an error state when both paths fail', async () => {
    writeText.mockRejectedValueOnce(new Error('denied'));
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn(() => false),
      configurable: true,
    });

    render(<CopyButton text="npm i" />);
    const button = screen.getByRole('button');
    await userEvent.click(button);
    await waitFor(() => {
      expect(screen.getByText('Failed')).toBeTruthy();
    });
    expect(button.dataset.error).toBe('true');
  });

  it('does not leave the fallback textarea in the document', async () => {
    writeText.mockRejectedValueOnce(new Error('denied'));
    Object.defineProperty(document, 'execCommand', {
      value: vi.fn(() => true),
      configurable: true,
    });

    render(<CopyButton text="npm i" />);
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Copied')).toBeTruthy();
    });
    expect(document.querySelectorAll('textarea').length).toBe(0);
  });

  it('always renders all labels in one grid cell so width stays stable', async () => {
    writeText.mockResolvedValueOnce(undefined);
    render(<CopyButton text="npm i" />);
    const spans = screen.getByRole('button').querySelectorAll('.col-start-1.row-start-1');
    expect(spans.length).toBe(3);
    expect([...spans].map((s) => s.textContent)).toEqual(['Copy', 'Copied', 'Failed']);
    expect(spans[0].className).not.toContain('invisible');
    await userEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(spans[0].className).toContain('invisible');
      expect(spans[1].className).not.toContain('invisible');
    });
    expect(spans[1].getAttribute('aria-hidden')).toBeNull();
    expect(spans[2].className).toContain('invisible');
  });
});

describe('CopyButton unmount', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('clears the reset timer when it unmounts after a copy', async () => {
    vi.useFakeTimers();
    const error = vi.spyOn(console, 'error');
    const { unmount } = render(<CopyButton text="npm i" />);
    fireEvent.click(screen.getByRole('button'));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByRole('button').dataset.copied).toBe('true');
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(2000);
    expect(error).not.toHaveBeenCalled();
  });

  it('starts no timer when it unmounts before the copy resolves', async () => {
    vi.useFakeTimers();
    let resolve = (): void => undefined;
    writeText.mockReturnValueOnce(
      new Promise<void>((done) => {
        resolve = done;
      })
    );
    const { unmount } = render(<CopyButton text="npm i" />);
    fireEvent.click(screen.getByRole('button'));
    unmount();

    await act(async () => {
      resolve();
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(vi.getTimerCount()).toBe(0);
  });

  it('restarts the reset timer on a second copy', async () => {
    vi.useFakeTimers();
    render(<CopyButton text="npm i" />);
    const button = screen.getByRole('button');
    for (const wait of [1000, 1000]) {
      fireEvent.click(button);
      await act(async () => {
        await vi.advanceTimersByTimeAsync(wait);
      });
    }
    expect(button.dataset.copied).toBe('true');
    expect(vi.getTimerCount()).toBe(1);
  });
});

import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeToggle } from '../../../../src/app/rename/settings/ThemeToggle';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe('ThemeToggle', () => {
  it('外観を即時に反映し、再マウント後も選択を復元する', () => {
    const view = render(<ThemeToggle />);
    const toggle = screen.getByRole('switch', { name: 'ダークモード' });

    expect(toggle.closest('dialog')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(toggle.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(2);
    expect(document.documentElement.dataset.theme).toBe('light');
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('rename.theme')).toBe('dark');

    view.unmount();
    render(<ThemeToggle />);
    const restored = screen.getByRole('switch', { name: 'ダークモード' });
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(restored.getAttribute('aria-checked')).toBe('true');

    fireEvent.click(restored);
    expect(restored.getAttribute('aria-checked')).toBe('false');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('rename.theme')).toBe('light');
  });

  it.each(['system', 'invalid'])('旧設定や無効な保存値 %s はライトで表示する', (saved) => {
    localStorage.setItem('rename.theme', saved);
    render(<ThemeToggle />);

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('switch', { name: 'ダークモード' }).getAttribute('aria-checked')).toBe(
      'false',
    );
  });

  it('外観を保存できなくても今回の起動中は適用する', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('full');
    });
    render(<ThemeToggle />);

    fireEvent.click(screen.getByRole('switch', { name: 'ダークモード' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByRole('status').textContent).toContain('今回の起動中のみ');

    fireEvent.click(screen.getByRole('switch', { name: 'ダークモード' }));
    expect(localStorage.getItem('rename.theme')).toBe('light');
    expect(screen.queryByRole('status')).toBeNull();
  });
});

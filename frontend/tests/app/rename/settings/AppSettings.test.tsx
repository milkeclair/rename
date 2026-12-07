import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { AppSettings } from '../../../../src/app/rename/settings/AppSettings';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

const props = {
  resetSettings: { start: true, outputDir: true },
  onResetChange: vi.fn(),
  resetMessage: '',
  disabled: false,
};

describe('AppSettings', () => {
  it('モーダルを開き各項目を独立して変更して閉じる', () => {
    const onChange = vi.fn();
    render(
      <AppSettings
        resetSettings={{ start: true, outputDir: false }}
        onResetChange={onChange}
        resetMessage=""
        disabled={false}
      />,
    );
    const dialog = document.querySelector('dialog');
    if (!dialog) throw new Error('設定モーダルがありません');
    const show = vi.fn(() => dialog.setAttribute('open', ''));
    const close = vi.fn(() => dialog.removeAttribute('open'));
    dialog.showModal = show;
    dialog.close = close;
    fireEvent.click(screen.getByRole('button', { name: '設定' }));
    expect(show).toHaveBeenCalledOnce();
    expect(within(dialog).queryByRole('switch')).toBeNull();
    fireEvent.click(screen.getByLabelText('開始番号を1に戻す'));
    expect(onChange).toHaveBeenLastCalledWith({ start: false, outputDir: false });
    fireEvent.click(screen.getByLabelText('出力先フォルダを空にする'));
    expect(onChange).toHaveBeenLastCalledWith({ start: true, outputDir: true });
    fireEvent.click(screen.getByRole('button', { name: '閉じる' }));
    expect(close).toHaveBeenCalledOnce();
    expect(dialog.open).toBe(false);
  });

  it('実行中や読込中も外観を切り替えられる', () => {
    render(
      <AppSettings
        resetSettings={{ start: true, outputDir: true }}
        onResetChange={vi.fn()}
        resetMessage=""
        disabled
      />,
    );
    expect(screen.getByRole('button', { name: '設定' }).hasAttribute('disabled')).toBe(true);
    const toggle = screen.getByRole('switch', { name: 'ダークモード' });
    fireEvent.click(toggle);
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('外観を即時に反映し、再マウント後も選択を復元する', () => {
    const view = render(<AppSettings {...props} />);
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
    render(<AppSettings {...props} />);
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
    render(<AppSettings {...props} />);

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByRole('switch', { name: 'ダークモード' }).getAttribute('aria-checked')).toBe(
      'false',
    );
  });

  it('外観を保存できなくても今回の起動中は適用する', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
      throw new Error('full');
    });
    render(<AppSettings {...props} />);

    fireEvent.click(screen.getByRole('switch', { name: 'ダークモード' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByRole('status').textContent).toContain('今回の起動中のみ');

    fireEvent.click(screen.getByRole('switch', { name: 'ダークモード' }));
    expect(localStorage.getItem('rename.theme')).toBe('light');
    expect(screen.queryByRole('status')).toBeNull();
  });
});

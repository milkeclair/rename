import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ClearOptions } from '../../../../src/app/rename/settings/ClearOptions';

describe('ClearOptions', () => {
  it('矢印を設定パネルに結びつけ、2項目を個別に変更する', () => {
    const onChange = vi.fn();
    render(
      <ClearOptions
        settings={{ start: true, outputDir: false }}
        onChange={onChange}
        message=""
        disabled={false}
      />,
    );
    const trigger = screen.getByRole('button', { name: 'クリアのオプション' });
    const panelId = trigger.getAttribute('popovertarget') ?? '';
    expect(document.getElementById(panelId)?.getAttribute('popover')).toBe('auto');

    fireEvent.click(screen.getByLabelText('開始番号を1に戻す'));
    expect(onChange).toHaveBeenLastCalledWith({ start: false, outputDir: false });
    fireEvent.click(screen.getByLabelText('出力先の指定を解除する'));
    expect(onChange).toHaveBeenLastCalledWith({ start: true, outputDir: true });
  });

  it('クリアが使えない間は矢印と設定項目を無効にする', () => {
    render(
      <ClearOptions
        settings={{ start: true, outputDir: true }}
        onChange={vi.fn()}
        message=""
        disabled
      />,
    );
    expect(
      screen.getByRole('button', { name: 'クリアのオプション' }).hasAttribute('disabled'),
    ).toBe(true);
    expect(screen.getByLabelText('開始番号を1に戻す').hasAttribute('disabled')).toBe(true);
    expect(screen.getByLabelText('出力先の指定を解除する').hasAttribute('disabled')).toBe(true);
  });
});

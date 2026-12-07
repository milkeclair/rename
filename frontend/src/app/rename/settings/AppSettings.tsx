import { useLayoutEffect, useRef, useState } from 'react';
import type { ResetSettings } from './useResetSettings';
import controls from '../controls.module.css';
import styles from './AppSettings.module.css';

type Props = {
  resetSettings: ResetSettings;
  onResetChange: (settings: ResetSettings) => void;
  resetMessage: string;
  disabled: boolean;
};

const themeStorageKey = 'rename.theme';

function loadDarkMode(): boolean {
  try {
    return localStorage.getItem(themeStorageKey) === 'dark';
  } catch {
    return false;
  }
}

export function AppSettings({ resetSettings, onResetChange, resetMessage, disabled }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [darkMode, setDarkMode] = useState(loadDarkMode);
  const [themeMessage, setThemeMessage] = useState('');

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = darkMode ? 'dark' : 'light';
    return () => {
      delete root.dataset.theme;
    };
  }, [darkMode]);

  function handleThemeToggle() {
    const nextDarkMode = !darkMode;
    setDarkMode(nextDarkMode);
    try {
      localStorage.setItem(themeStorageKey, nextDarkMode ? 'dark' : 'light');
      setThemeMessage('');
    } catch {
      setThemeMessage('外観を保存できませんでした。今回の起動中のみ適用されます。');
    }
  }

  return (
    <div className={styles.trigger}>
      {themeMessage && (
        <p className={styles.themeMessage} role="status">
          {themeMessage}
        </p>
      )}
      <button
        className={styles.themeToggle}
        type="button"
        role="switch"
        aria-label="ダークモード"
        aria-checked={darkMode}
        onClick={handleThemeToggle}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.sun}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
        </svg>
        <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.moon}>
          <path d="M20.9 13.4A9 9 0 0 1 10.6 3.1 9 9 0 1 0 20.9 13.4Z" />
        </svg>
      </button>
      <button
        className={controls.secondary}
        disabled={disabled}
        onClick={() => dialog.current?.showModal()}
      >
        設定
      </button>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="app-settings-title">
        <h2 id="app-settings-title">クリア時の設定</h2>
        <p>「クリア」でリセットする項目を選んでください。</p>
        <label className={styles.option}>
          <input
            type="checkbox"
            checked={resetSettings.start}
            onChange={(event) => onResetChange({ ...resetSettings, start: event.target.checked })}
          />
          <span>開始番号を1に戻す</span>
        </label>
        <label className={styles.option}>
          <input
            type="checkbox"
            checked={resetSettings.outputDir}
            onChange={(event) =>
              onResetChange({ ...resetSettings, outputDir: event.target.checked })
            }
          />
          <span>出力先フォルダを空にする</span>
        </label>
        <p className={styles.hint}>
          チェックを外した項目は現在の値を保持します。一覧は常に空になります。
        </p>
        <p className={styles.hint}>設定は変更すると自動保存されます。</p>
        {resetMessage && <p role="status">{resetMessage}</p>}
        <div className={styles.actions}>
          <button className={controls.secondary} onClick={() => dialog.current?.close()}>
            閉じる
          </button>
        </div>
      </dialog>
    </div>
  );
}

import { useLayoutEffect, useState } from 'react';
import { Button } from '../Button';
import styles from './ThemeToggle.module.css';

const themeStorageKey = 'rename.theme';

function loadDarkMode(): boolean {
  try {
    return localStorage.getItem(themeStorageKey) === 'dark';
  } catch {
    return false;
  }
}

export function ThemeToggle() {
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
      <Button
        className={styles.themeToggle}
        variant="plain"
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
      </Button>
    </div>
  );
}

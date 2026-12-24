import { useState, useEffect } from 'react';
import { ThemeContext } from './theme';

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('dark'); // 'light' or 'dark'

  // ローカルストレージからテーマ設定を読み込む
  useEffect(() => {
    let savedTheme;
    try { savedTheme = localStorage.getItem('theme'); } catch { /* storage unavailable */ }
    if (savedTheme === 'dark' || savedTheme === 'light') {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    } else {
      // デフォルトはダークテーマ
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  // テーマを切り替える関数
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    try { localStorage.setItem('theme', newTheme); } catch { /* storage unavailable */ }
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

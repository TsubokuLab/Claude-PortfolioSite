import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/theme';
import './Header.css';

const Header = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 1024px)').matches);

  // スクロール検出
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // ページ変更時にメニューを閉じる
  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 1024px)');
    const change = () => { setIsMobile(query.matches); if (!query.matches) setMenuOpen(false); };
    query.addEventListener('change', change);
    const escape = event => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', escape);
    return () => { query.removeEventListener('change', change); window.removeEventListener('keydown', escape); };
  }, []);

  // ナビゲーションアイテム
  const navItems = [
    { path: '/', label: 'HOME' },
    { path: '/profile', label: 'PROFILE' },
    { path: '/works', label: 'WORKS' },
    { path: '/activity', label: 'ACTIVITY' },
    { path: '/contact', label: 'CONTACT' }
  ];

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
      <div className="container header-container">
        <Link to="/" 
          className="logo" 
        >
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            TERUAKI TSUBOKURA
          </motion.span>
        </Link>

        {/* ハンバーガーメニュー（モバイル用） */}
        <button type="button" aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"} aria-controls="site-navigation" aria-expanded={menuOpen}
          className={`hamburger ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* ナビゲーション */}
        <nav id="site-navigation" aria-label="メインメニュー" className={`nav ${menuOpen ? 'active' : ''}`} inert={isMobile && !menuOpen ? '' : undefined} aria-hidden={isMobile && !menuOpen ? true : undefined}>
          <ul className="nav-list">
            {navItems.map((item, index) => (
              <motion.li
                key={item.path}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.1 * index }}
                className="nav-item"
              >
                <NavLink 
                  to={item.path} 
                  className={({ isActive }) => isActive ? 'active' : ''}
                >
                  {item.label}
                </NavLink>
              </motion.li>
            ))}
            
            {/* テーマ切り替えボタン */}
            <li className="nav-item theme-toggle">
              <button 
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'ライトテーマに切り替え' : 'ダークテーマに切り替え'}
              >
                <span className="theme-toggle-icon">{theme === 'dark' ? '☀️' : '🌙'}</span>
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
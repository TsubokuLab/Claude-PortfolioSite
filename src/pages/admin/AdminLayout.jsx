import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './AdminLayout.css';

const AdminLayout = ({ children }) => {
  const location = useLocation();

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <div className="admin-header-content">
          <div className="admin-header-left">
            <h1 className="admin-title">
              <Link to="/admin">管理者パネル</Link>
            </h1>
            <nav className="admin-nav">
              <Link 
                to="/admin" 
                className={`nav-item ${location.pathname === '/admin' ? 'active' : ''}`}
              >
                🏠 ダッシュボード
              </Link>
              <Link 
                to="/admin/works" 
                className={`nav-item ${location.pathname === '/admin/works' ? 'active' : ''}`}
              >
                🎨 Works管理
              </Link>
              <Link 
                to="/admin/activities" 
                className={`nav-item ${location.pathname === '/admin/activities' ? 'active' : ''}`}
              >
                📅 Activity管理
              </Link>
              <Link 
                to="/admin/tags" 
                className={`nav-item ${location.pathname === '/admin/tags' ? 'active' : ''}`}
              >
                🏷️ タグ管理
              </Link>
            </nav>
          </div>
          <div className="admin-header-right">
            <Link to="/" className="view-site-link">
              サイトを見る
            </Link>
            <span className="logout-button">ローカル編集モード</span>
          </div>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
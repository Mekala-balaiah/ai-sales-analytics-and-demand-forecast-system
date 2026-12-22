import React, { useContext, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BusinessContext } from '../context/BusinessContext';
import { useLanguage } from '../context/LanguageContext';
import { Menu, Bot, LayoutDashboard, Activity, TrendingUp, Database, Sun, Moon, LogOut, Sparkles, Globe } from 'lucide-react';

const TopNav = ({ toggleSidebar }) => {
  const { user, logout } = useContext(AuthContext);
  const { activeBusiness } = useContext(BusinessContext);
  const { language, setLanguage, t, languages } = useLanguage();
  const [theme, setTheme] = useState(() => localStorage.getItem('bi-theme') || 'light');

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('bi-theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const quickTabs = [
    { label: t('navCopilot'), path: '/insights', icon: <Sparkles size={14} /> },
    { label: t('navDashboard'), path: '/', icon: <LayoutDashboard size={14} /> },
    { label: t('navAnalytics'), path: '/analytics', icon: <Activity size={14} /> },
    { label: t('navForecast'), path: '/forecast', icon: <TrendingUp size={14} /> },
    { label: t('navDataset'), path: '/upload', icon: <Database size={14} /> }
  ];

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      height: '64px',
      background: 'var(--header-bg)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border-color)',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      flexShrink: 0
    }}>
      {/* Left: Brand & Active Workspace Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
        <button
          className="btn-secondary menu-btn"
          onClick={toggleSidebar}
          style={{ padding: '7px', borderRadius: '10px' }}
          aria-label="Toggle Menu"
        >
          <Menu size={18} />
        </button>

        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          flexShrink: 0,
          boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25)'
        }}>
          <Bot size={18} />
        </div>

        <div style={{ width: '1px', height: '20px', background: 'var(--border-color)' }} className="hide-on-mobile" />

        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
            {t('brandTitle')}
          </div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} className="hide-on-mobile">
            {t('brandSubtitle')}
          </div>
        </div>

        {activeBusiness && (
          <div className="bi-pill hide-on-mobile" style={{ marginLeft: '6px' }}>
            <span className="bi-ping-dot" />
            <span>{activeBusiness.businessName}</span>
          </div>
        )}
      </div>

      {/* Right: Segmented View Switcher & Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <nav className="bi-segmented hide-on-mobile" aria-label="Quick view switcher">
          {quickTabs.map(tab => (
            <NavLink
              key={tab.path}
              to={tab.path}
              end={tab.path === '/'}
              className={({ isActive }) => `bi-segmented-item ${isActive ? 'active' : ''}`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Global Website & Copilot Language Selector */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '6px 10px',
          borderRadius: '10px',
          background: 'var(--surface-subtle)',
          border: '1px solid var(--border-color)'
        }}>
          <Globe size={14} color="var(--accent-color)" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select Website Language"
            title="Select Website & Copilot Language"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-primary)',
              fontSize: '0.76rem',
              fontWeight: 600,
              fontFamily: 'var(--font-family)',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            {languages.map(lang => (
              <option key={lang.value} value={lang.value} style={{ background: 'var(--panel-bg)', color: 'var(--text-primary)' }}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', padding: '0 4px' }} className="hide-on-mobile">
          <strong style={{ color: 'var(--text-primary)' }}>{user?.name || 'User'}</strong>
        </div>

        <button
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          style={{
            padding: '8px',
            borderRadius: '10px',
            background: 'var(--surface-subtle)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        <button
          onClick={logout}
          title={t('logout')}
          style={{
            padding: '7px 12px',
            borderRadius: '10px',
            background: 'var(--surface-subtle)',
            border: '1px solid var(--border-color)',
            color: 'var(--danger-text)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.78rem',
            fontWeight: 600,
            fontFamily: 'var(--font-family)'
          }}
        >
          <LogOut size={15} />
          <span className="hide-on-mobile">{t('logout')}</span>
        </button>
      </div>
    </header>
  );
};

export default TopNav;

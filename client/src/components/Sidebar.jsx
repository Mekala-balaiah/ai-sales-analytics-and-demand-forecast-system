import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Database, Sparkles, TrendingUp, Settings, Activity, User as UserIcon, Building2, X } from 'lucide-react';
import { BusinessContext } from '../context/BusinessContext';
import { useLanguage } from '../context/LanguageContext';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { activeBusiness } = useContext(BusinessContext);
  const { t } = useLanguage();

  const navItems = [
    { name: t('sideDashboard'), path: '/', icon: <LayoutDashboard size={18} /> },
    { name: t('sideCopilot'), path: '/insights', icon: <Sparkles size={18} /> },
    { name: t('sideAnalytics'), path: '/analytics', icon: <Activity size={18} /> },
    { name: t('sideForecast'), path: '/forecast', icon: <TrendingUp size={18} /> },
    { name: t('sideDataset'), path: '/upload', icon: <Database size={18} /> }
  ];

  const bottomItems = [
    { name: t('sideProfile'), path: '/profile', icon: <UserIcon size={17} /> },
    { name: t('sideSwitchBusiness'), path: '/select-business', icon: <Settings size={17} /> }
  ];

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)} />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {activeBusiness && (
          <div style={{ padding: '0 16px 16px 16px', marginBottom: '12px', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{
              padding: '10px 12px',
              borderRadius: '12px',
              background: 'var(--bg-color)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: 'var(--accent-soft)',
                color: 'var(--accent-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <Building2 size={16} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeBusiness.businessName}
                </div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeBusiness.industryType || 'Active Workspace'}
                </div>
              </div>
            </div>
          </div>
        )}

        <div style={{ padding: '0 20px 8px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
            {t('intelligenceViews')}
          </span>
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Close Menu"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '2px',
              display: 'inline-flex',
              alignItems: 'center'
            }}
          >
            <X size={16} />
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '0 12px' }}>
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => setIsOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: '10px',
                textDecoration: 'none',
                fontSize: '0.84rem',
                color: isActive ? '#ffffff' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-color)' : 'transparent',
                boxShadow: isActive ? '0 2px 6px rgba(37, 99, 235, 0.25)' : 'none',
                transition: 'all 0.15s ease',
                fontWeight: isActive ? 600 : 500
              })}
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', padding: '12px', borderTop: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {bottomItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                borderRadius: '10px',
                textDecoration: 'none',
                fontSize: '0.82rem',
                fontWeight: 500,
                color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-soft)' : 'transparent',
                transition: 'all 0.15s ease'
              })}
            >
              {item.icon}
              <span>{item.name}</span>
            </NavLink>
          ))}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

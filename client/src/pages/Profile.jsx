import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { BusinessContext } from '../context/BusinessContext';
import { useLanguage } from '../context/LanguageContext';
import { User, Building2, LogOut } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const { activeBusiness } = useContext(BusinessContext);
  const { t } = useLanguage();

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="bi-card">
        <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '4px' }}>{t('userProfileTitle')}</h1>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{t('userProfileSub')}</p>
      </div>

      <div className="bi-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color: 'var(--accent-color)' }}>
          <User size={18} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{t('accountDetails')}</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
          <p><strong style={{ color: 'var(--text-primary)' }}>{t('nameLabel')}:</strong> {user?.name}</p>
          <p><strong style={{ color: 'var(--text-primary)' }}>{t('emailLabel')}:</strong> {user?.email}</p>
        </div>
      </div>

      <div className="bi-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', color: 'var(--accent-indigo)' }}>
          <Building2 size={18} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{t('currentWorkspace')}</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.88rem' }}>
          <p><strong style={{ color: 'var(--text-primary)' }}>{t('businessNameLabel')}:</strong> {activeBusiness?.businessName}</p>
          <p><strong style={{ color: 'var(--text-primary)' }}>{t('industryLabel')}:</strong> {activeBusiness?.industryType}</p>
        </div>
      </div>

      <button className="btn-danger" onClick={logout} style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>
        <LogOut size={16} />
        <span>{t('signOutBtn')}</span>
      </button>
    </div>
  );
};

export default Profile;

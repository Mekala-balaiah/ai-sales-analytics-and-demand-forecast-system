import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BusinessContext } from '../context/BusinessContext';
import { useLanguage } from '../context/LanguageContext';
import ConfirmModal from '../components/ConfirmModal';
import { Trash2, Building2, Plus, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../utils/apiConfig';

const BusinessSelect = () => {
  const [businesses, setBusinesses] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newBiz, setNewBiz] = useState({ businessName: '', industryType: '' });
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { token } = useContext(AuthContext);
  const { selectBusiness } = useContext(BusinessContext);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const fetchBusinesses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/business`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setBusinesses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/business`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newBiz)
      });
      const data = await res.json();
      setBusinesses([data, ...businesses]);
      setShowCreate(false);
      setNewBiz({ businessName: '', industryType: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelect = (biz) => {
    selectBusiness(biz);
    navigate('/');
  };

  const handleDelete = (e, biz) => {
    e.stopPropagation();
    setDeleteTarget(biz);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget._id;
    setDeleteTarget(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/business/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setBusinesses(businesses.filter(b => b._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="auth-container">
      <div className="bi-card" style={{ width: '100%', maxWidth: '580px', padding: '32px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'var(--accent-soft)',
            color: 'var(--accent-color)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '12px'
          }}>
            <Building2 size={22} />
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '4px' }}>{t('selectWorkspace')}</h2>
          <p style={{ fontSize: '0.84rem' }}>{t('selectWorkspaceSub')}</p>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '24px' }}>Loading workspaces...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
            {businesses.length === 0 && (
              <p style={{ textAlign: 'center', padding: '16px', fontSize: '0.85rem' }}>
                No businesses found. Create your first workspace below.
              </p>
            )}
            {businesses.map(biz => (
              <div
                key={biz._id}
                className="bi-card bi-card-hover"
                style={{
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 18px',
                  background: 'var(--bg-color)'
                }}
                onClick={() => handleSelect(biz)}
              >
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '2px' }}>{biz.businessName}</h3>
                  <p style={{ fontSize: '0.78rem' }}>{biz.industryType}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button className="btn-primary" style={{ padding: '7px 14px', fontSize: '0.78rem' }}>
                    <span>{t('openBtn')}</span>
                    <ArrowRight size={14} />
                  </button>
                  <button
                    style={{ background: 'transparent', border: 'none', color: 'var(--danger-text)', cursor: 'pointer', padding: '8px' }}
                    onClick={(e) => handleDelete(e, biz)}
                    title="Delete Business"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
          {!showCreate ? (
            <button className="btn-secondary" style={{ width: '100%' }} onClick={() => setShowCreate(true)}>
              <Plus size={16} />
              <span>{t('createNewBiz')}</span>
            </button>
          ) : (
            <form onSubmit={handleCreate}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>{t('createNewBiz')}</h3>
              <input
                className="input-control"
                placeholder="Business Name"
                value={newBiz.businessName}
                onChange={(e) => setNewBiz({ ...newBiz, businessName: e.target.value })}
                required
              />
              <input
                className="input-control"
                placeholder="Industry (e.g., Retail, SaaS)"
                value={newBiz.industryType}
                onChange={(e) => setNewBiz({ ...newBiz, industryType: e.target.value })}
                required
              />
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>{t('createBtn')}</button>
                <button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>{t('cancelBtn')}</button>
              </div>
            </form>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Business Workspace?"
        message={`Are you sure you want to delete "${deleteTarget?.businessName || 'this business'}"? All associated datasets and analytics will be permanently removed.`}
        variant="danger"
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default BusinessSelect;

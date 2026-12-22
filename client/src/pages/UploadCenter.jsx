import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, CheckCircle, AlertCircle, Trash2, Database, FileSpreadsheet, Sparkles } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { BusinessContext } from '../context/BusinessContext';
import { AnalyticsContext } from '../context/AnalyticsContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from '../components/ConfirmModal';
import { API_BASE_URL } from '../utils/apiConfig';

const UploadCenter = () => {
  const { token } = useContext(AuthContext);
  const { activeBusiness } = useContext(BusinessContext);
  const { refreshAnalytics } = useContext(AnalyticsContext);
  const { t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isError, setIsError] = useState(false);
  const [modalState, setModalState] = useState({ open: false, type: null, payload: null, title: '', message: '' });

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchHistory = async () => {
    if (!activeBusiness || !token) return;
    setLoadingHistory(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/upload/${activeBusiness._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Failed to fetch upload history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    setMessage(null);
  }, [activeBusiness, token]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setMessage(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setMessage('Parsing data and generating AI insights...');
    setIsError(false);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE_URL}/api/upload/${activeBusiness._id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ? `${data.message}: ${data.error}` : data.message);
      }

      setMessage('Data processed successfully! Redirecting to dashboard...');
      setIsError(false);
      setFile(null);
      await refreshAnalytics();
      showToast('Dataset uploaded and analyzed successfully!', 'success');
      navigate('/');
    } catch (err) {
      const errorDetail = err.message || 'Could not process the uploaded file.';
      setMessage(errorDetail);
      setIsError(true);
      setModalState({
        open: true,
        type: 'upload-error',
        payload: null,
        title: 'Upload Failed — Try Again',
        message: `${errorDetail} Please check your file format and try again.`
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (fileId, fileName) => {
    setModalState({
      open: true,
      type: 'delete-file',
      payload: fileId,
      title: 'Delete Dataset?',
      message: `Are you sure you want to delete "${fileName || 'this dataset'}"? All dashboard metrics and forecasts will be recalculated.`
    });
  };

  const confirmDelete = async (fileId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/upload/${activeBusiness._id}/file/${fileId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setMessage('File deleted and dashboard recalculated successfully!');
      setIsError(false);
      showToast('Dataset deleted successfully.', 'success');
      await refreshAnalytics();
      await fetchHistory();
    } catch (err) {
      setMessage(err.message);
      setIsError(true);
      showToast(err.message || 'Failed to delete dataset.', 'error');
    }
  };

  const handleReset = () => {
    setModalState({
      open: true,
      type: 'reset-all',
      payload: null,
      title: 'Reset All Workspace Data?',
      message: 'This will permanently delete all uploaded datasets and clear your dashboard metrics for this business.'
    });
  };

  const confirmReset = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/upload/${activeBusiness._id}/reset`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setMessage('All business data has been reset successfully!');
      setIsError(false);
      showToast('All business data has been reset.', 'success');
      await refreshAnalytics();
      await fetchHistory();
    } catch (err) {
      setMessage(err.message);
      setIsError(true);
      showToast(err.message || 'Failed to reset data.', 'error');
    }
  };

  const closeModal = () => setModalState({ open: false, type: null, payload: null, title: '', message: '' });

  const handleModalConfirm = async () => {
    const { type, payload } = modalState;
    closeModal();
    if (type === 'delete-file' && payload) {
      await confirmDelete(payload);
    } else if (type === 'reset-all') {
      await confirmReset();
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Card */}
      <div className="bi-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Database size={20} color="var(--accent-color)" />
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{t('businessDatasetTitle')}</h1>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {t('businessDatasetSub')}
          </p>
        </div>
        <div className="bi-pill">
          <span>{history.length} Dataset{history.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      {/* Dark Schema Detection Banner (Infinyty style) */}
      <div style={{
        padding: '20px',
        borderRadius: '16px',
        background: '#0f172a',
        color: '#ffffff',
        boxShadow: 'var(--card-shadow)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#60a5fa', fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>
          <Sparkles size={14} />
          <span>{t('automatedIngestion')}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', fontSize: '0.78rem' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(30, 41, 59, 0.85)', border: '1px solid #334155' }}>
            <div style={{ fontWeight: 600, color: '#e2e8f0' }}>CSV &amp; Excel (.csv, .xlsx)</div>
            <div style={{ color: '#94a3b8', fontSize: '0.72rem', marginTop: '2px' }}>Orders, SKUs, Dates, Revenue</div>
          </div>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(30, 41, 59, 0.85)', border: '1px solid #334155' }}>
            <div style={{ fontWeight: 600, color: '#e2e8f0' }}>Structured JSON (.json)</div>
            <div style={{ color: '#94a3b8', fontSize: '0.72rem', marginTop: '2px' }}>POS &amp; E-Commerce Exports</div>
          </div>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(30, 41, 59, 0.85)', border: '1px solid #334155' }}>
            <div style={{ fontWeight: 600, color: '#e2e8f0' }}>WhatsApp Logs (.txt)</div>
            <div style={{ color: '#94a3b8', fontSize: '0.72rem', marginTop: '2px' }}>AI Order Extraction</div>
          </div>
        </div>
      </div>

      {/* Dropzone */}
      <div
        className="bi-card"
        style={{
          border: '2px dashed var(--border-color)',
          textAlign: 'center',
          padding: '48px 24px',
          transition: 'border-color 0.2s ease'
        }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '16px',
          background: 'var(--accent-soft)',
          color: 'var(--accent-color)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '14px'
        }}>
          <UploadCloud size={28} />
        </div>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>{t('dragDropTitle')}</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
          {t('dragDropSub')}
        </p>

        <input
          type="file"
          id="file-upload"
          style={{ display: 'none' }}
          onChange={handleFileChange}
          accept=".csv, .xlsx, .json, .txt"
        />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <label htmlFor="file-upload" className="btn-secondary" style={{ cursor: 'pointer' }}>
            {t('browseFiles')}
          </label>
          <button
            className="btn-primary"
            disabled={!file || uploading}
            onClick={handleUpload}
          >
            {uploading ? t('processingData') : t('startAnalysis')}
          </button>
        </div>

        {file && (
          <div style={{
            marginTop: '18px',
            background: 'var(--surface-subtle)',
            border: '1px solid var(--border-color)',
            padding: '10px 16px',
            borderRadius: '10px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.82rem'
          }}>
            <FileSpreadsheet size={16} color="var(--accent-color)" />
            <span><strong>Selected:</strong> {file.name}</span>
          </div>
        )}
      </div>

      {message && (
        <div
          className="bi-card"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '14px 18px',
            background: isError ? 'var(--danger-soft)' : 'var(--success-soft)',
            borderColor: isError ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)',
            color: isError ? 'var(--danger-text)' : 'var(--success-text)',
            fontSize: '0.85rem',
            fontWeight: 600
          }}
        >
          {isError ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
          <span>{message}</span>
        </div>
      )}

      {/* Upload History Table */}
      <div className="bi-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('uploadHistoryTitle')}</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('uploadHistorySub')}</p>
          </div>
          {history.length > 0 && (
            <button className="btn-danger" onClick={handleReset}>
              {t('resetAllData')}
            </button>
          )}
        </div>

        {loadingHistory ? (
          <p style={{ fontSize: '0.85rem' }}>Loading history...</p>
        ) : history.length === 0 ? (
          <p style={{ fontSize: '0.85rem', fontStyle: 'italic' }}>No files uploaded yet.</p>
        ) : (
          <div className="bi-table-wrap">
            <table className="bi-table">
              <thead>
                <tr>
                  <th>{t('fileName')}</th>
                  <th>{t('type')}</th>
                  <th>{t('records')}</th>
                  <th>{t('uploadedAt')}</th>
                  <th style={{ textAlign: 'right' }}>{t('action')}</th>
                </tr>
              </thead>
              <tbody style={{ fontFamily: 'var(--font-mono)' }}>
                {history.map(item => (
                  <tr key={item._id}>
                    <td style={{ fontWeight: 600, fontFamily: 'var(--font-family)' }}>{item.fileName}</td>
                    <td>
                      <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent-color)' }}>
                        {item.fileType.toUpperCase()}
                      </span>
                    </td>
                    <td>{item.recordCount.toLocaleString()}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {new Date(item.uploadedAt).toLocaleString()}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--danger-text)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '6px',
                          borderRadius: '8px'
                        }}
                        onClick={() => handleDelete(item._id, item.fileName)}
                        title="Delete Upload"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={modalState.open}
        title={modalState.title}
        message={modalState.message}
        variant={modalState.type === 'upload-error' ? 'error' : 'danger'}
        confirmText={modalState.type === 'upload-error' ? 'Try Again' : modalState.type === 'reset-all' ? 'Reset All' : 'Delete'}
        showCancel={modalState.type !== 'upload-error'}
        onConfirm={handleModalConfirm}
        onCancel={closeModal}
      />
    </div>
  );
};

export default UploadCenter;

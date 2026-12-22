import React, { useContext } from 'react';
import { AnalyticsContext } from '../context/AnalyticsContext';
import { useLanguage } from '../context/LanguageContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Sparkles } from 'lucide-react';
import { formatCurrency } from '../utils/currencyFormatter';

const tooltipStyle = {
  backgroundColor: 'var(--panel-bg)',
  borderColor: 'var(--border-color)',
  borderRadius: '12px',
  color: 'var(--text-primary)',
  fontSize: '0.8rem',
  boxShadow: 'var(--card-shadow-hover)'
};

const Forecast = () => {
  const { appState } = useContext(AnalyticsContext);
  const { t } = useLanguage();
  const { forecastResults: predictions, loading } = appState;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Card */}
      <div className="bi-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <TrendingUp size={20} color="var(--success-text)" />
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{t('forecastingTitle')}</h1>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {t('forecastingSub')}
          </p>
        </div>
        <div className="bi-pill" style={{ background: 'var(--success-soft)', color: 'var(--success-text)', borderColor: 'rgba(16, 185, 129, 0.25)' }}>
          <Sparkles size={13} />
          <span>{t('predictiveActive')}</span>
        </div>
      </div>

      {loading ? (
        <div className="bi-card" style={{ textAlign: 'center', padding: '48px' }}>
          <p>Running prediction models...</p>
        </div>
      ) : predictions.length === 0 ? (
        <div className="bi-card" style={{ padding: '48px', textAlign: 'center' }}>
          <p>Not enough historical data to generate an accurate forecast. Please upload more datasets.</p>
        </div>
      ) : (
        <>
          <div className="bi-card bi-card-hover">
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('expectedRevTitle')}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('expectedRevSub')}</p>
            </div>
            <div style={{ width: '100%', height: '360px' }}>
              <ResponsiveContainer>
                <LineChart data={predictions}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                  <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--success-text)' }} />
                  <Line
                    type="monotone"
                    dataKey="predictedRevenue"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ fill: '#10b981', r: 5, strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 7 }}
                    name="Predicted Revenue"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '12px' }}>{t('predictionMatrix')}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              {predictions.map((p, idx) => (
                <div key={idx} className="bi-card bi-card-hover" style={{ padding: '16px 20px' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>{p.date}</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--success-text)', letterSpacing: '-0.02em' }}>
                    {formatCurrency(p.predictedRevenue)}
                  </div>
                  <div style={{
                    display: 'inline-block',
                    marginTop: '8px',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: '9999px',
                    background: 'var(--success-soft)',
                    color: 'var(--success-text)'
                  }}>
                    {t('confidence')}: {p.confidenceScore}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Forecast;

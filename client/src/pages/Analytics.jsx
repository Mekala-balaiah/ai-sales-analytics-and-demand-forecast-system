import React, { useContext } from 'react';
import { AnalyticsContext } from '../context/AnalyticsContext';
import { useLanguage } from '../context/LanguageContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Activity } from 'lucide-react';
import { formatCurrency } from '../utils/currencyFormatter';

const COLORS = ['#2563eb', '#0891b2', '#10b981', '#6366f1', '#f59e0b', '#9333ea', '#ec4899'];

const tooltipStyle = {
  background: 'var(--panel-bg)',
  borderColor: 'var(--border-color)',
  borderRadius: '12px',
  color: 'var(--text-primary)',
  border: '1px solid var(--border-color)',
  fontSize: '0.8rem',
  boxShadow: 'var(--card-shadow-hover)'
};

const AnalyticsPage = () => {
  const { appState } = useContext(AnalyticsContext);
  const { t } = useLanguage();
  const { analytics: data, loading, error } = appState;

  if (loading) return <div className="bi-card" style={{ textAlign: 'center', padding: '48px' }}>Loading Analytics...</div>;
  if (error) return <div className="bi-card" style={{ color: 'var(--danger-text)', padding: '32px', textAlign: 'center' }}>Error: {error}</div>;
  if (!data || data.totalRevenue === 0) return <div className="bi-card" style={{ padding: '48px', textAlign: 'center' }}><p>No historical data available. Please upload a dataset first.</p></div>;

  const getUsefulCategories = () => {
    if (!data.categoryDistribution || data.categoryDistribution.length === 0) return [];
    if (data.categoryDistribution.length > 1 && data.categoryDistribution[0].category !== 'Other') {
      return data.categoryDistribution;
    }

    const group = {};
    data.productPerformance.forEach(p => {
      let cat = 'Other';
      const prodLower = p.product.toLowerCase();

      if (prodLower.includes('annual') || prodLower.includes('yearly') || prodLower.includes('12 month') || prodLower.includes('12month')) {
        cat = 'Annual Membership';
      } else if (prodLower.includes('quarterly') || prodLower.includes('3 month') || prodLower.includes('3month')) {
        cat = 'Quarterly Membership';
      } else if (prodLower.includes('6 month') || prodLower.includes('6month') || prodLower.includes('half year')) {
        cat = 'Semi-Annual Membership';
      } else if (prodLower.includes('monthly') || prodLower.includes('1 month') || prodLower.includes('1month') || prodLower.includes('2 month') || prodLower.includes('2month')) {
        cat = 'Monthly Membership';
      } else if (prodLower.includes('membership') || prodLower.includes('workout') || prodLower.includes('gym')) {
        cat = 'Gym Membership';
      } else if (prodLower.includes('personal training') || /\bpt\b/i.test(prodLower) || prodLower.includes('trainer')) {
        cat = 'Personal Training';
      } else {
        const words = p.product.trim().split(' ');
        let lastWord = words.length > 1 ? words[words.length - 1] : words[0];
        lastWord = lastWord.replace(/[^a-zA-Z]/g, '');
        if (lastWord) {
          cat = lastWord.charAt(0).toUpperCase() + lastWord.slice(1).toLowerCase();
          if (cat === 'Months') cat = 'Month';
          if (cat === 'Memberships') cat = 'Membership';
        }
      }

      group[cat] = (group[cat] || 0) + p.revenue;
    });
    return Object.keys(group).map(k => ({ category: k, value: group[k] })).sort((a, b) => b.value - a.value).slice(0, 7);
  };

  const dynamicCategories = getUsefulCategories();
  const maxOrders = data.peakDays && data.peakDays.length > 0 ? Math.max(...data.peakDays.map(d => d.orders)) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Card */}
      <div className="bi-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Activity size={20} color="var(--accent-color)" />
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800 }}>{t('deepAnalyticsTitle')}</h1>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {t('deepAnalyticsSub')}
          </p>
        </div>
        <div className="bi-pill">
          <span>{t('liveLedgerSeg')}</span>
        </div>
      </div>

      <div className="responsive-grid cols-2" style={{ marginBottom: 0 }}>
        <div className="bi-card bi-card-hover" style={{ display: 'flex', flexDirection: 'column', minHeight: '390px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('categoryDistTitle')}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('categoryDistSub')}</p>
            </div>
            <span className="badge" style={{ background: 'var(--accent-soft)', color: 'var(--accent-color)' }}>{t('byRevenue')}</span>
          </div>

          <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <div style={{ flex: '1 1 180px', height: '240px', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dynamicCategories}
                    dataKey="value"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    innerRadius={56}
                    paddingAngle={3}
                    cornerRadius={4}
                    stroke="var(--panel-bg)"
                    strokeWidth={2}
                  >
                    {dynamicCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div style={{ flex: '1 2 220px', display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
              {dynamicCategories.map((entry, index) => {
                const percent = ((entry.value / data.totalRevenue) * 100).toFixed(0);
                return (
                  <div
                    key={entry.category}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'var(--surface-subtle)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, marginRight: '8px' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '3px', backgroundColor: COLORS[index % COLORS.length], flexShrink: 0 }} />
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }} title={entry.category}>
                        {entry.category}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{percent}%</span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-color)' }}>
                        {formatCurrency(entry.value)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bi-card bi-card-hover" style={{ display: 'flex', flexDirection: 'column', minHeight: '390px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('peakDaysTitle')}</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('peakDaysSub')}</p>
          </div>
          <div style={{ width: '100%', flex: 1, minHeight: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.peakDays} margin={{ bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="dayOfWeek" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} interval={0} angle={-30} textAnchor="end" height={45} />
                <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                <Tooltip cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }} contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                <Bar dataKey="orders" radius={[6, 6, 0, 0]}>
                  {data.peakDays.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.orders === maxOrders ? '#10b981' : '#6366f1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bi-card bi-card-hover">
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('peakActHoursTitle')}</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('peakActHoursSub')}</p>
        </div>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer>
            <AreaChart data={data.peakHours}>
              <defs>
                <linearGradient id="colorHoursAnalytics" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
              <XAxis dataKey="hour" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
              <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
              <Area type="monotone" dataKey="orders" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHoursAnalytics)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;

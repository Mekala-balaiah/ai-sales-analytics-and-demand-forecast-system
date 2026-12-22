import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { BusinessContext } from '../context/BusinessContext';
import { AnalyticsContext } from '../context/AnalyticsContext';
import { useLanguage } from '../context/LanguageContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Sparkles, Target, ArrowUpRight, Upload } from 'lucide-react';
import { formatCurrency } from '../utils/currencyFormatter';

const COLORS = ['#2563eb', '#0891b2', '#10b981', '#6366f1', '#f59e0b', '#9333ea'];

const truncateLabel = (value) => {
  if (typeof value !== 'string') return value;
  return value.length > 15 ? value.substring(0, 15) + '...' : value;
};

const tooltipStyle = {
  backgroundColor: 'var(--panel-bg)',
  borderColor: 'var(--border-color)',
  borderRadius: '12px',
  color: 'var(--text-primary)',
  fontSize: '0.8rem',
  boxShadow: 'var(--card-shadow-hover)'
};

const Dashboard = () => {
  const { activeBusiness } = useContext(BusinessContext);
  const { appState } = useContext(AnalyticsContext);
  const { t } = useLanguage();
  const { analytics: data, loading } = appState;

  const [currencyFormat, setCurrencyFormat] = useState(() => {
    return localStorage.getItem('currencyFormat') || 'INR';
  });

  useEffect(() => {
    localStorage.setItem('currencyFormat', currencyFormat);
  }, [currencyFormat]);

  if (loading) {
    return (
      <div className="bi-card" style={{ textAlign: 'center', padding: '64px 24px' }}>
        <p style={{ fontSize: '0.95rem', fontWeight: 500 }}>Loading Enterprise Intelligence Dashboard...</p>
      </div>
    );
  }

  const isDataEmpty = !data || data.totalRevenue === 0;
  const growthDelta = data ? data.growthPercent - 100 : 0;
  const isPositiveGrowth = growthDelta >= 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Executive Hero Banner */}
      <div className="bi-hero">
        <div style={{ maxWidth: '640px' }}>
          <div className="bi-hero-badge">
            <Sparkles size={13} />
            <span>{t('heroBadge')}</span>
          </div>
          <h1 style={{ color: '#ffffff', fontSize: '1.5rem', fontWeight: 800, marginBottom: '6px' }}>
            {t('heroTitle')}
          </h1>
          <p style={{ color: '#dbeafe', fontSize: '0.85rem' }}>
            {t('heroSubtitle')} <strong style={{ color: '#ffffff' }}>{activeBusiness?.businessName || 'your workspace'}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <select
            className="input-control"
            style={{
              width: 'auto',
              marginBottom: 0,
              background: 'rgba(255,255,255,0.16)',
              borderColor: 'rgba(255,255,255,0.3)',
              color: '#ffffff',
              fontSize: '0.78rem',
              fontWeight: 600,
              padding: '9px 12px',
              borderRadius: '12px'
            }}
            value={currencyFormat}
            onChange={(e) => setCurrencyFormat(e.target.value)}
          >
            <option value="INR" style={{ color: '#0f172a' }}>Currency: INR</option>
            <option value="USD_TO_INR" style={{ color: '#0f172a' }}>USD → INR</option>
          </select>

          <Link to="/insights" className="bi-hero-btn">
            <Sparkles size={15} />
            <span>{t('askAiBriefing')}</span>
          </Link>
        </div>
      </div>

      {isDataEmpty ? (
        <div className="bi-card" style={{ textAlign: 'center', padding: '64px 24px' }}>
          <h2 style={{ marginBottom: '8px' }}>{t('noDatasetTitle')}</h2>
          <p className="mb-3" style={{ maxWidth: '460px', margin: '0 auto 24px auto', fontSize: '0.9rem' }}>
            {t('noDatasetDesc')}
          </p>
          <Link to="/upload" className="btn-primary" style={{ textDecoration: 'none' }}>
            <Upload size={16} />
            <span>{t('uploadDatasetBtn')}</span>
          </Link>
        </div>
      ) : (
        <>
          {/* 1. KPI Cards */}
          <div className="kpi-grid">
            <div className="bi-card bi-card-hover" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{t('totalRevenue')}</span>
                <DollarSign size={16} color="var(--accent-color)" />
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                {formatCurrency(data.totalRevenue, currencyFormat)}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--success-text)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <TrendingUp size={12} />
                <span>{t('cumulativeSales')}</span>
              </div>
            </div>

            <div className="bi-card bi-card-hover" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{t('totalOrders')}</span>
                <ShoppingBag size={16} color="var(--accent-cyan)" />
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                {data.totalOrders.toLocaleString()}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--text-secondary)', marginTop: '6px' }}>
                {t('processedTx')}
              </div>
            </div>

            <div className="bi-card bi-card-hover" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{t('growthRate')}</span>
                {isPositiveGrowth ? <TrendingUp size={16} color="var(--success-color)" /> : <TrendingDown size={16} color="var(--danger-color)" />}
              </div>
              <div style={{
                fontSize: '1.35rem',
                fontWeight: 800,
                color: data.growthPercent === 100 ? 'var(--text-primary)' : (isPositiveGrowth ? 'var(--success-text)' : 'var(--danger-text)'),
                letterSpacing: '-0.02em'
              }}>
                {data.growthPercent === 100 ? '0.0%' : `${isPositiveGrowth ? '+' : '-'}${Math.abs(growthDelta).toFixed(1)}%`}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--text-secondary)', marginTop: '6px' }}>
                {t('periodVelocity')}
              </div>
            </div>

            <div className="bi-card bi-card-hover" style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{t('forecastAccuracy')}</span>
                <Target size={16} color="var(--accent-indigo)" />
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-indigo)', letterSpacing: '-0.02em' }}>
                {data.forecastAccuracy}%
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 500, color: 'var(--text-secondary)', marginTop: '6px' }}>
                {t('regressionConfidence')}
              </div>
            </div>
          </div>

          {/* 2. Sales Trend Chart */}
          <div className="bi-card bi-card-hover">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('salesTrendTitle')}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('salesTrendSub')}</p>
              </div>
              <Link
                to="/insights"
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent-color)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span>{t('aiDeepDive')}</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
            <div style={{ width: '100%', height: '320px' }}>
              <ResponsiveContainer>
                <LineChart data={data.salesOverTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} minTickGap={30} />
                  <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                  <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3. Product Performance | 4. Revenue Distribution */}
          <div className="responsive-grid cols-2">
            <div className="bi-card bi-card-hover" style={{ display: 'flex', flexDirection: 'column', minHeight: '390px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('productPerfTitle')}</h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('productPerfSub')}</p>
                </div>
                <Link
                  to="/analytics"
                  style={{
                    fontSize: '0.75rem', fontWeight: 600, padding: '6px 10px', borderRadius: '8px',
                    background: 'var(--accent-soft)', color: 'var(--accent-color)', textDecoration: 'none',
                    display: 'inline-flex', alignItems: 'center', gap: '4px'
                  }}
                >
                  <span>{t('explore')}</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>
              <div style={{ width: '100%', flex: 1, minHeight: '280px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.productPerformance.slice(0, 7)} margin={{ bottom: 45, left: 5, right: 5, top: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis
                      dataKey="product"
                      stroke="var(--text-secondary)"
                      tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                      tickFormatter={truncateLabel}
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      height={75}
                    />
                    <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                    <Tooltip cursor={{ fill: 'rgba(37, 99, 235, 0.06)' }} contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                    <Bar dataKey="quantity" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bi-card bi-card-hover" style={{ display: 'flex', flexDirection: 'column', minHeight: '390px' }}>
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('revDistTitle')}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('revDistSub')}</p>
              </div>
              <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <div style={{ flex: '1 1 190px', height: '230px', position: 'relative' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.productPerformance.slice(0, 5)}
                        dataKey="revenue"
                        nameKey="product"
                        cx="50%"
                        cy="50%"
                        outerRadius={82}
                        innerRadius={56}
                        paddingAngle={3}
                        cornerRadius={4}
                        stroke="var(--panel-bg)"
                        strokeWidth={2}
                      >
                        {data.productPerformance.slice(0, 5).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div style={{ flex: '1 2 220px', display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                  {data.productPerformance.slice(0, 5).map((entry, index) => {
                    const percent = ((entry.revenue / data.totalRevenue) * 100).toFixed(0);
                    return (
                      <div
                        key={entry.product}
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
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }} title={entry.product}>
                            {entry.product}
                          </span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{percent}%</span>
                          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-color)' }}>
                            {formatCurrency(entry.revenue, currencyFormat)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 5. Daily Comparison | 6. Peak Hours */}
          <div className="responsive-grid cols-2-reverse">
            <div className="bi-card bi-card-hover">
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('dailyCompTitle')}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('dailyCompSub')}</p>
              </div>
              <div style={{ width: '100%', height: '280px' }}>
                <ResponsiveContainer>
                  <BarChart data={data.peakDays} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
                    <XAxis type="number" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="dayOfWeek" type="category" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} width={95} />
                    <Tooltip cursor={{ fill: 'rgba(16, 185, 129, 0.06)' }} contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                    <Bar dataKey="orders" fill="#10b981" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bi-card bi-card-hover">
              <div style={{ marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('peakHoursTitle')}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('peakHoursSub')}</p>
              </div>
              <div style={{ width: '100%', height: '280px' }}>
                <ResponsiveContainer>
                  <AreaChart data={data.peakHours}>
                    <defs>
                      <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0891b2" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0891b2" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis dataKey="hour" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                    <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                    <Area type="monotone" dataKey="orders" stroke="#0891b2" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHours)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* 7. Forecast Chart */}
          <div className="bi-card bi-card-hover">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>{t('demandForecastTitle')}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{t('demandForecastSub')}</p>
              </div>
              <Link
                to="/forecast"
                style={{
                  fontSize: '0.75rem', fontWeight: 600, padding: '6px 12px', borderRadius: '8px',
                  background: 'var(--success-soft)', color: 'var(--success-text)', textDecoration: 'none',
                  display: 'inline-flex', alignItems: 'center', gap: '4px'
                }}
              >
                <span>{t('viewForecastMatrix')}</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
            {data.predictions && data.predictions.length > 0 ? (
              <div style={{ width: '100%', height: '320px' }}>
                {(() => {
                  const lastActuals = data.salesOverTime.slice(-14).map(item => ({
                    name: item.date,
                    actual: item.revenue,
                    predicted: null
                  }));

                  if (lastActuals.length > 0) {
                    lastActuals[lastActuals.length - 1].predicted = lastActuals[lastActuals.length - 1].actual;
                  }

                  const preds = data.predictions.map(item => ({
                    name: item.date,
                    actual: null,
                    predicted: item.predictedRevenue
                  }));

                  const combinedData = [...lastActuals, ...preds];

                  return (
                    <ResponsiveContainer>
                      <AreaChart data={combinedData}>
                        <defs>
                          <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                        <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} minTickGap={30} />
                        <YAxis stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: 'var(--text-primary)' }} />
                        <Legend verticalAlign="top" height={36} formatter={(value) => <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.8rem' }}>{value}</span>} />
                        <Area type="monotone" dataKey="actual" name="Historical Sales" stroke="#2563eb" strokeWidth={2.5} fillOpacity={1} fill="url(#colorActual)" dot={false} activeDot={{ r: 5 }} />
                        <Area type="monotone" dataKey="predicted" name="AI Forecast" stroke="#10b981" strokeWidth={2.5} strokeDasharray="5 5" fillOpacity={1} fill="url(#colorPredicted)" dot={false} activeDot={{ r: 6 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
            ) : (
              <p style={{ fontSize: '0.85rem' }}>Upload more historical data to unlock AI Forecasting.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;

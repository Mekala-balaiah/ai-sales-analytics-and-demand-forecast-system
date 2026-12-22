import React, { useState } from 'react';
import AIChatAssistant from '../components/AIChatAssistant';
import { useLanguage } from '../context/LanguageContext';
import { Sparkles, Search, MessageSquare } from 'lucide-react';

const QUESTION_LIBRARY = [
  { id: 'q1', category: 'Revenue', text: 'Summarize overall business performance and revenue trends.' },
  { id: 'q2', category: 'Products', text: 'What are my top 5 best-selling products by revenue?' },
  { id: 'q3', category: 'Demand', text: 'Which days and hours have the highest order volume?' },
  { id: 'q4', category: 'Forecast', text: 'What is the predicted revenue for the upcoming periods?' },
  { id: 'q5', category: 'Strategy', text: 'Give me 3 actionable recommendations to grow sales.' }
];

const Insights = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const { t } = useLanguage();

  const filteredQuestions = QUESTION_LIBRARY.filter(q =>
    q.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: 'calc(100vh - 116px)' }}>
      {/* Split Copilot Layout matching Infinyty BI Assistant */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(260px, 340px) 1fr',
        gap: '20px',
        flex: 1,
        minHeight: 0
      }} className="copilot-grid">
        {/* Left: Question Library */}
        <div className="bi-card hide-on-mobile" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border-color)', background: 'var(--surface-subtle)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              <Sparkles size={16} color="var(--accent-color)" />
              <span>{t('questionLibrary')}</span>
            </div>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {t('questionLibrarySub')}
            </p>
          </div>

          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-color)' }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="input-control"
                placeholder={t('searchQueries')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ marginBottom: 0, paddingLeft: '32px', paddingTop: '7px', paddingBottom: '7px', fontSize: '0.78rem' }}
              />
            </div>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filteredQuestions.map(q => (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelectedPrompt({ id: q.id, text: q.text, time: Date.now() })}
                style={{
                  textAlign: 'left',
                  padding: '12px',
                  borderRadius: '12px',
                  border: selectedPrompt?.id === q.id ? '1px solid var(--accent-color)' : '1px solid var(--border-color)',
                  background: selectedPrompt?.id === q.id ? 'var(--accent-soft)' : 'var(--bg-color)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  fontFamily: 'var(--font-family)'
                }}
              >
                <div style={{
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: 'var(--accent-color)',
                  marginBottom: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <MessageSquare size={11} />
                  <span>{q.category}</span>
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                  {q.text}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Embedded AI Chat */}
        <div style={{ minHeight: 0, height: '100%' }}>
          <AIChatAssistant embedded={true} externalPrompt={selectedPrompt} />
        </div>
      </div>
    </div>
  );
};

export default Insights;

import React, { useState, useContext, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, Globe } from 'lucide-react';
import { AnalyticsContext } from '../context/AnalyticsContext';
import { AuthContext } from '../context/AuthContext';
import { BusinessContext } from '../context/BusinessContext';
import { useLanguage } from '../context/LanguageContext';
import { API_BASE_URL } from '../utils/apiConfig';

const AIChatAssistant = ({ embedded = false, externalPrompt = null }) => {
  const [isOpen, setIsOpen] = useState(embedded ? true : false);
  const { language, setLanguage, t, languages } = useLanguage();
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: t('aiGreeting')
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const { appState } = useContext(AnalyticsContext);
  const { token } = useContext(AuthContext);
  const { activeBusiness } = useContext(BusinessContext);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (textToSend) => {
    if (!textToSend.trim() || isTyping) return;

    const newMsgs = [...messages, { role: 'user', text: textToSend }];
    setMessages(newMsgs);
    setInputVal('');
    setIsTyping(true);

    if (!activeBusiness?._id) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Please select a business first.' }]);
      setIsTyping(false);
      return;
    }

    try {
      const baseUrl = `${API_BASE_URL}/api`;
      const response = await fetch(`${baseUrl}/analytics/${activeBusiness._id}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(1),
          currency: localStorage.getItem('currencyFormat') || 'INR',
          language
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessages(prev => [...prev, { role: 'ai', text: data.response }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', text: data.message || "Sorry, I couldn't process your request right now." }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'ai', text: 'An error occurred while communicating with the AI server.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.text) {
      sendMessage(externalPrompt.text);
    }
  }, [externalPrompt]);

  const handleSend = (e) => {
    e.preventDefault();
    sendMessage(inputVal);
  };

  return (
    <>
      {!embedded && (
        <button
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 1000,
            background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
            border: 'none',
            boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.45)',
            color: '#ffffff',
            transition: 'transform 0.15s ease'
          }}
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle AI Assistant"
        >
          {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        </button>
      )}

      {isOpen && (
        <div
          className="bi-card"
          style={embedded ? {
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            padding: 0,
            overflow: 'hidden'
          } : {
            position: 'fixed',
            bottom: '96px',
            right: '28px',
            width: '380px',
            maxWidth: 'calc(100vw - 32px)',
            height: '520px',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 1000,
            padding: 0,
            overflow: 'hidden',
            boxShadow: '0 20px 40px -10px rgba(15, 23, 42, 0.25)'
          }}
        >
          {/* Header */}
          <div style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--border-color)',
            background: 'var(--panel-bg)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #2563eb, #4f46e5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Bot size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{t('brandTitle')}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Sparkles size={11} color="var(--accent-color)" />
                  <span>{t('conversationalAnalytics')}</span>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 8px',
                borderRadius: '8px',
                background: 'var(--surface-subtle)',
                border: '1px solid var(--border-color)'
              }}>
                <Globe size={13} color="var(--accent-color)" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  aria-label="Select Copilot Response Language"
                  title="Copilot Response Language"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-primary)',
                    fontSize: '0.74rem',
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
              {!embedded && (
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            padding: '18px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            background: 'var(--bg-color)'
          }}>
            {messages.map((msg, i) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    flexDirection: isUser ? 'row-reverse' : 'row'
                  }}
                >
                  <div style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: '#ffffff',
                    background: isUser ? '#1e293b' : 'linear-gradient(135deg, #2563eb, #4f46e5)'
                  }}>
                    {isUser ? <User size={15} /> : <Bot size={15} />}
                  </div>

                  <div style={{
                    maxWidth: '82%',
                    padding: '12px 15px',
                    borderRadius: '16px',
                    borderTopRightRadius: isUser ? '4px' : '16px',
                    borderTopLeftRadius: isUser ? '16px' : '4px',
                    background: isUser ? '#2563eb' : 'var(--panel-bg)',
                    color: isUser ? '#ffffff' : 'var(--text-primary)',
                    border: isUser ? 'none' : '1px solid var(--border-color)',
                    fontSize: '0.84rem',
                    lineHeight: 1.55,
                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)'
                  }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 600, opacity: 0.75, marginBottom: '4px' }}>
                      {isUser ? 'You' : 'BI Assistant'}
                    </div>
                    <div style={{ whiteSpace: 'pre-wrap' }}>
                      {msg.text.split('**').map((chunk, index) =>
                        index % 2 === 1 ? <strong key={index}>{chunk}</strong> : chunk
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <div style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: '#ffffff',
                  background: 'linear-gradient(135deg, #2563eb, #4f46e5)'
                }}>
                  <Bot size={15} />
                </div>
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '16px',
                  borderTopLeftRadius: '4px',
                  background: 'var(--panel-bg)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.84rem'
                }}>
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form
            onSubmit={handleSend}
            style={{
              display: 'flex',
              gap: '8px',
              padding: '12px 14px',
              borderTop: '1px solid var(--border-color)',
              background: 'var(--panel-bg)'
            }}
          >
            <input
              type="text"
              className="input-control"
              style={{ flex: 1, marginBottom: 0, borderRadius: '10px' }}
              placeholder={t('aiPlaceholder')}
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
            />
            <button
              type="submit"
              className="btn-primary"
              style={{ padding: '0 16px', borderRadius: '10px' }}
              disabled={!inputVal.trim() || appState.loading || isTyping}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AIChatAssistant;

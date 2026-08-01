import React from 'react';
import { PlusCircle, MessageSquare, Trash2, Calendar } from 'lucide-react';

export default function SessionHistory({ sessions, currentSessionId, onLoadSession, onDeleteSession, onNewSession }) {
  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}월 ${date.getDate()}일 ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <aside className="sidebar">
      <button 
        className="btn btn-primary" 
        onClick={onNewSession} 
        style={{ width: '100%', justifyContent: 'center' }}
      >
        <PlusCircle size={18} />
        새 브레인스토밍 시작
      </button>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
        <h4 style={{ 
          fontSize: '0.75rem', 
          fontWeight: '700', 
          textTransform: 'uppercase', 
          letterSpacing: '0.1em',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <MessageSquare size={14} />
          진행된 세션 목록 ({sessions.length})
        </h4>

        {sessions.length === 0 ? (
          <div style={{ 
            fontSize: '0.8125rem', 
            color: 'var(--text-secondary)', 
            textAlign: 'center', 
            padding: '2rem 1rem',
            border: '1px dashed rgba(255, 255, 255, 0.06)',
            borderRadius: '0.75rem',
            background: 'rgba(255, 255, 255, 0.01)'
          }}>
            이전 세션 기록이 없습니다.
          </div>
        ) : (
          <div className="session-list">
            {sessions.map((session) => (
              <div 
                key={session.id} 
                className={`session-item ${currentSessionId === session.id ? 'active' : ''}`}
                onClick={() => onLoadSession(session.id)}
                style={{ position: 'relative' }}
              >
                <div style={{ paddingRight: '1.75rem' }}>
                  <div className="session-title" title={session.topic}>
                    {session.topic}
                  </div>
                  <div className="session-date" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Calendar size={10} />
                    {formatDate(session.updatedAt || session.createdAt)}
                  </div>
                </div>
                <button
                  className="btn-delete-session"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm(`"${session.topic}" 세션을 삭제하시겠습니까?`)) {
                      onDeleteSession(session.id);
                    }
                  }}
                  style={{
                    position: 'absolute',
                    top: '50%',
                    right: '0.5rem',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-secondary)',
                    padding: '0.25rem',
                    borderRadius: '0.25rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'color 0.2s, background 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = '#ef4444';
                    e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text-secondary)';
                    e.currentTarget.style.background = 'none';
                  }}
                  title="세션 삭제"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

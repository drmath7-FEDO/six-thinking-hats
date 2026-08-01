import React from 'react';
import { Key, RotateCcw, HelpCircle, Check, AlertTriangle } from 'lucide-react';

export default function Header({ activeTopic, onOpenSettings, isApiKeyConfigured, onReset }) {
  return (
    <header className="app-header">
      <div className="logo-section">
        <svg
          viewBox="0 0 24 24"
          className="logo-icon"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          {/* A simple hat SVG path */}
          <path d="M12 2C9 2 4 4.5 4 8c0 1.5 2 2.5 4 3v5c0 2 2 3 4 3s4-1 4-3v-5c2-.5 4-1.5 4-3 0-3.5-5-6-8-6z" />
          <path d="M2 17c0-2.5 4-4.5 10-4.5s10 2 10 4.5-4 4.5-10 4.5S2 19.5 2 17z" opacity="0.3" />
        </svg>
        <span className="logo-text" onClick={onReset} style={{ cursor: 'pointer' }}>
          Six Thinking Hats
        </span>
      </div>

      {activeTopic && (
        <div style={{
          fontSize: '0.9375rem',
          fontWeight: '500',
          color: '#ffffff',
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.06)',
          padding: '0.5rem 1rem',
          borderRadius: '2rem',
          maxWidth: '400px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          주제: {activeTopic}
        </div>
      )}

      <div className="header-actions">
        {activeTopic && (
          <button className="btn btn-secondary btn-icon-only" onClick={onReset} title="처음으로 돌아가기">
            <RotateCcw size={16} />
          </button>
        )}
        <button
          className={`btn ${isApiKeyConfigured ? 'btn-secondary' : 'btn-primary'}`}
          onClick={onOpenSettings}
        >
          {isApiKeyConfigured ? (
            <>
              <Check size={16} style={{ color: '#10b981' }} />
              API 연결됨
            </>
          ) : (
            <>
              <AlertTriangle size={16} className="hat-animated" style={{ color: '#f59e0b' }} />
              API 설정 필요
            </>
          )}
        </button>
      </div>
    </header>
  );
}

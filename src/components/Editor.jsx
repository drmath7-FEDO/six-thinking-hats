import React from 'react';
import { PenTool } from 'lucide-react';

export default function Editor({ value, onChange, placeholder, hatKey }) {
  const charCount = value ? value.length : 0;

  return (
    <div className="editor-wrapper">
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        marginBottom: '0.75rem'
      }}>
        <PenTool size={16} style={{ color: 'var(--theme-color)' }} />
        <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)' }}>
          여기에 생각을 기록해 주세요
        </span>
      </div>

      <textarea
        className="editor-textarea"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || '이 사안에 대해 자유롭게 아이디어를 입력하세요...'}
      />

      <div className="editor-footer">
        <span>내용은 브라우저에 실시간으로 임시 저장됩니다.</span>
        <span style={{ 
          fontWeight: '600', 
          color: charCount > 0 ? 'var(--text-primary)' : 'var(--text-secondary)'
        }}>
          {charCount.toLocaleString()} 자
        </span>
      </div>
    </div>
  );
}

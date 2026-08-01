import React, { useState } from 'react';
import { validateApiKey } from '../services/geminiService';
import { X, Key, CheckCircle, AlertCircle, Loader } from 'lucide-react';

export default function ApiKeyModal({ isOpen, onClose, apiKey, onSave }) {
  const [keyInput, setKeyInput] = useState(apiKey || '');
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null); // 'success' | 'error' | null

  if (!isOpen) return null;

  const handleValidateAndSave = async (e) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      onSave('');
      setValidationResult('success');
      setTimeout(onClose, 800);
      return;
    }

    setIsValidating(true);
    setValidationResult(null);

    const isValid = await validateApiKey(keyInput.trim());
    setIsValidating(false);

    if (isValid) {
      setValidationResult('success');
      onSave(keyInput.trim());
      setTimeout(onClose, 800);
    } else {
      setValidationResult('error');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Key size={20} style={{ color: 'var(--theme-color)' }} />
            <h3 className="modal-title">Gemini API 설정</h3>
          </div>
          <button className="btn btn-secondary btn-icon-only" onClick={onClose} aria-label="닫기">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleValidateAndSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            여섯 색깔 생각하는 모자 서비스는 AI 추천 질문 생성 및 최종 종합 보고서 작성을 위해 <strong>Gemini API Key</strong>가 필요합니다. 입력된 키는 사용자의 브라우저(localStorage)에만 안전하게 저장됩니다.
          </p>

          <div className="form-group">
            <label className="form-label">API Key</label>
            <input
              type="password"
              className="form-input"
              placeholder="AIzaSy..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              disabled={isValidating}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: '24px' }}>
            {isValidating && (
              <>
                <Loader size={16} className="hat-animated" style={{ color: 'var(--theme-light)' }} />
                <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>키 검증 중...</span>
              </>
            )}
            {!isValidating && validationResult === 'success' && (
              <>
                <CheckCircle size={16} style={{ color: '#10b981' }} />
                <span style={{ fontSize: '0.8125rem', color: '#10b981' }}>API Key 검증 성공 및 저장 완료!</span>
              </>
            )}
            {!isValidating && validationResult === 'error' && (
              <>
                <AlertCircle size={16} style={{ color: '#ef4444' }} />
                <span style={{ fontSize: '0.8125rem', color: '#ef4444' }}>유효하지 않은 API Key입니다. 다시 확인해 주세요.</span>
              </>
            )}
          </div>

          <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            API 키가 없으신가요?{' '}
            <a
              href="https://aistudio.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--theme-light)', textDecoration: 'underline' }}
            >
              Google AI Studio
            </a>
            에서 무료로 발급받으실 수 있습니다.
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isValidating}>
              취소
            </button>
            <button type="submit" className="btn btn-primary" disabled={isValidating}>
              저장 및 완료
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

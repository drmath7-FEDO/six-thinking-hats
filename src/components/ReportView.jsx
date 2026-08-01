import React, { useState } from 'react';
import { getBlueHatSynthesis } from '../services/geminiService';
import { HATS_DATA } from './HatCard';
import { ClipboardList, Sparkles, Loader, AlertTriangle, AlertCircle, FileText } from 'lucide-react';
import ExportControls from './ExportControls';

const HAT_COLORS = {
  white: { border: '#cbd5e1', text: '#cbd5e1', bg: 'rgba(255, 255, 255, 0.02)' },
  red: { border: '#ef4444', text: '#fca5a5', bg: 'rgba(239, 68, 68, 0.04)' },
  black: { border: '#6b7280', text: '#9ca3af', bg: 'rgba(107, 114, 128, 0.03)' },
  yellow: { border: '#eab308', text: '#fde047', bg: 'rgba(234, 179, 8, 0.04)' },
  green: { border: '#10b981', text: '#6ee7b7', bg: 'rgba(16, 185, 129, 0.04)' }
};

export default function ReportView({ apiKey, topic, notes, onUpdateBlueHatNotes, session, onSaveSession }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  const blueHatNotes = notes.blue || '';

  const handleGenerateSynthesis = async () => {
    if (!apiKey) {
      setError('상단의 [API 설정 필요] 버튼을 눌러 Gemini API Key를 등록해 주세요.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const synthesis = await getBlueHatSynthesis(apiKey, topic, notes);
      onUpdateBlueHatNotes(synthesis);
    } catch (err) {
      console.error(err);
      setError('Gemini API 종합 보고서 생성 중 오류가 발생했습니다. API Key와 네트워크 상태를 검토해 주세요.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Prepares the export format
  const exportData = {
    topic,
    notes,
    blueHatSynthesis: blueHatNotes,
    date: new Date().toLocaleDateString('ko-KR')
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '1.25rem'
      }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '800' }}>의사결정 종합 보고서</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            다섯 가지 모자에서 수집된 정보와 파란색 모자의 종합 분석을 보여줍니다.
          </p>
        </div>
        <ExportControls reportId="six-hats-report" exportData={exportData} />
      </div>

      {/* The Printable Report Container */}
      <div id="six-hats-report" style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        
        {/* Report Cover Page/Header for Print */}
        <div className="report-print-header" style={{
          padding: '2rem',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-color)',
          borderRadius: '1.25rem',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
        }}>
          <span className="report-header-subtitle" style={{
            fontSize: '0.75rem',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            color: 'var(--theme-light)'
          }}>Edward de Bono - Six Thinking Hats Session</span>
          <h1 className="report-header-title">{topic}</h1>
          <div className="report-header-meta" style={{ 
            fontSize: '0.875rem', 
            color: 'var(--text-secondary)',
            display: 'flex',
            justifyContent: 'center',
            gap: '1.5rem',
            marginTop: '0.5rem'
          }}>
            <span>작성일: {exportData.date}</span>
            <span>방식: 생각하는 여섯 색깔 모자 기법</span>
          </div>
        </div>

        {/* 1. Five Hats Input Grid */}
        <div className="report-grid">
          {Object.keys(HATS_DATA)
            .filter(key => key !== 'blue')
            .map((key) => {
              const hat = HATS_DATA[key];
              const IconComponent = hat.icon;
              const rawContent = notes[key] || '';
              const content = rawContent.replace(/\[AI 제안 자료\]\n?/g, '');
              const colors = HAT_COLORS[key] || { border: 'var(--border-color)', text: '#ffffff', bg: 'rgba(255, 255, 255, 0.01)' };
              return (
                <div 
                  key={key} 
                  className={`report-card report-card-${key}`}
                  style={{
                    borderTop: `3px solid ${colors.border}`,
                    background: `linear-gradient(to bottom, ${colors.bg}, rgba(17, 24, 39, 0.4))`,
                    borderLeft: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRight: '1px solid rgba(255, 255, 255, 0.06)',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
                  }}
                >
                  <div className="report-card-header">
                    <div className={`hat-badge-icon hat-icon-${hat.id}`} style={{ width: '2.25rem', height: '2.25rem', padding: '0.35rem', borderRadius: '0.5rem' }}>
                      <IconComponent size={18} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span className="report-card-title" style={{ color: colors.text }}>{hat.name}</span>
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-secondary)' }}>{hat.sub}</span>
                    </div>
                  </div>
                  <div className="report-card-content">
                    {content.trim() ? renderMarkdown(content) : (
                      <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.8125rem' }}>
                        기록된 내용이 없습니다.
                      </span>
                    )}
                  </div>
                  {content.trim() && (
                    <div style={{ fontSize: '0.6875rem', color: 'var(--text-secondary)', textAlign: 'right', marginTop: '0.5rem' }}>
                      {content.length.toLocaleString()} 자
                    </div>
                  )}
                </div>
              );
            })}
        </div>

        {/* 2. Blue Hat Final Synthesis (Full Width) */}
        <div className="synthesis-section">
          <div className="synthesis-header">
            <div className="synthesis-title-area">
              <div className="hat-badge-icon hat-icon-blue" style={{ width: '3rem', height: '3rem', padding: '0.5rem', borderRadius: '0.75rem' }}>
                <ClipboardList size={24} className="hat-animated" />
              </div>
              <div>
                <span className="hat-sub">최종 분석 및 조율 (Blue Hat)</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#ffffff' }}>파란색 모자 종합 보고서</h3>
              </div>
            </div>
            {blueHatNotes && (
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                보고서 분량: {blueHatNotes.length.toLocaleString()} 자
              </span>
            )}
          </div>

          <div style={{ minHeight: '150px' }}>
            {isGenerating && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 0', gap: '1rem' }}>
                <Loader size={36} className="hat-animated" style={{ color: 'var(--theme-color)' }} />
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontWeight: '600', color: '#ffffff' }}>파란색 모자 종합 분석 보고서 생성 중...</p>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem', maxWidth: '450px' }}>
                    각 모자에서 수집된 핵심 아이디어를 정리하고, 2000~3000자 분량의 현실 벤치마킹 사례 및 단계별 실행 계획(Action Plan)을 작성 중입니다.
                  </p>
                </div>
              </div>
            )}

            {!isGenerating && !blueHatNotes && (
              <div style={{ 
                textAlign: 'center', 
                padding: '3rem 1.5rem',
                border: '1px dashed rgba(59, 130, 246, 0.2)',
                borderRadius: '1rem',
                background: 'rgba(59, 130, 246, 0.02)'
              }}>
                <Sparkles size={36} style={{ color: 'var(--theme-color)', margin: '0 auto 1rem auto' }} className="hat-animated" />
                <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.5rem' }}>종합 분석 결과가 아직 생성되지 않았습니다.</h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', maxWidth: '500px', marginInline: 'auto' }}>
                  Gemini API를 활용해 이 사안에 관한 하얀색, 빨간색, 검은색, 노란색, 초록색 모자의 모든 기록들을 종합 분석하여, 맥킨지의 MECE 원칙, BCG식 고품격 전략 분석 및 SWOT/대응 전략이 적용된 2,500자 이상의 최고급 종합 보고서를 생성합니다.
                </p>
                <button className="btn btn-primary" onClick={handleGenerateSynthesis}>
                  <Sparkles size={16} />
                  BCG 전략 컨설팅 수준 종합 보고서 생성
                </button>
              </div>
            )}

            {!isGenerating && blueHatNotes && (
              <div className="synthesis-body">
                {renderMarkdown(blueHatNotes)}
                
                {/* Regeneration Action */}
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'flex-end', 
                  marginTop: '2rem', 
                  paddingTop: '1rem', 
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  className: 'no-print'
                }}>
                  <button className="btn btn-secondary" onClick={handleGenerateSynthesis}>
                    <Sparkles size={14} />
                    보고서 다시 생성하기
                  </button>
                </div>
              </div>
            )}

            {!isGenerating && error && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.75rem', 
                color: '#ef4444', 
                background: 'rgba(239, 68, 68, 0.08)',
                border: '1px solid rgba(239, 68, 68, 0.15)',
                padding: '1rem',
                borderRadius: '0.75rem',
                marginTop: '1rem',
                fontSize: '0.875rem'
              }}>
                <AlertCircle size={20} style={{ flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontWeight: '600' }}>오류 발생</span>
                  <span>{error}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Simple client-side markdown formatter helper
function renderMarkdown(text) {
  if (!text) return null;
  
  // Format headings, lists, bold text, and paragraphs
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    
    if (trimmed.startsWith('### ')) {
      return <h4 key={idx} className="md-heading md-h4">{trimmed.replace('### ', '').trim()}</h4>;
    }
    if (trimmed.startsWith('## ')) {
      return <h3 key={idx} className="md-heading md-h3">{trimmed.replace('## ', '').trim()}</h3>;
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      return <li key={idx} className="md-list-item disc">{formatBoldText(trimmed.substring(2).trim())}</li>;
    }
    if (/^\d+\.\s/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)\.\s(.*)/);
      return <li key={idx} className="md-list-item decimal">{formatBoldText(match[2].trim())}</li>;
    }
    if (trimmed === '') {
      return <div key={idx} style={{ height: '0.75rem' }} />;
    }
    
    return <p key={idx} className="md-paragraph">{formatBoldText(trimmed)}</p>;
  });
}

// Inline Bold parser
function formatBoldText(str) {
  const parts = str.split('**');
  if (parts.length <= 1) return str;
  
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return <strong key={index} className="md-bold">{part}</strong>;
    }
    return part;
  });
}

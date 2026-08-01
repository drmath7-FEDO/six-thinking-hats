import React, { useState, useEffect } from 'react';
import { X, Copy, Mail, AlertCircle, Check } from 'lucide-react';

export default function EmailShareModal({ isOpen, onClose, exportData }) {
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && exportData) {
      // 20자 이내로 주제 요약
      const shortTopic = exportData.topic.length > 20 
        ? exportData.topic.slice(0, 20) + '...' 
        : exportData.topic;
      
      setSubject(`[Six Thinking Hats] ${shortTopic}`);
      
      setBody(`안녕하세요.\n\n"${exportData.topic}" 주제에 대한 '생각하는 여섯 색깔 모자' 의사결정 분석 결과물입니다.\n\n[종합 보고서 요약]\n${exportData.blueHatSynthesis.slice(0, 500)}...\n\n상세 내용은 제가 함께 첨부한 PDF 보고서를 확인해 주시기 바랍니다.\n\n감사합니다.`);
    }
  }, [isOpen, exportData]);

  if (!isOpen) return null;

  const handleCopy = () => {
    const textToCopy = `받는 사람: ${to}\n참조: ${cc}\n숨은 참조: ${bcc}\n제목: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenMailApp = () => {
    const queryParams = new URLSearchParams();
    if (to) queryParams.append('to', to);
    if (cc) queryParams.append('cc', cc);
    if (bcc) queryParams.append('bcc', bcc);
    if (subject) queryParams.append('su', subject);
    if (body) queryParams.append('body', body);

    queryParams.append('view', 'cm');
    queryParams.append('fs', '1');

    const gmailUrl = `https://mail.google.com/mail/?${queryParams.toString()}`;
    window.open(gmailUrl, '_blank');
  };

  return (
    <div className="modal-overlay">
      <div className="modal-container" style={{ maxWidth: '600px', width: '90%' }}>
        <div className="modal-header">
          <h2 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mail style={{ color: 'var(--theme-color)' }} />
            이메일 전송 및 복사
          </h2>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div style={{
            background: 'rgba(234, 179, 8, 0.1)',
            border: '1px solid rgba(234, 179, 8, 0.2)',
            padding: '1rem',
            borderRadius: '0.5rem',
            display: 'flex',
            gap: '0.75rem',
            color: 'var(--theme-light)'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>
              <strong>안내:</strong> 웹 브라우저의 보안 정책상 <strong>PDF 파일은 자동으로 첨부될 수 없습니다.</strong> 
              미리 'PDF 저장' 버튼을 눌러 파일을 다운로드하신 뒤, 열린 Gmail 창에 직접 드래그 앤 드롭으로 첨부해 주시기 바랍니다.<br/><br/>
              또한, '보내는 사람(From)'은 연결되는 Gmail 계정에서 직접 선택하셔야 하며, 수백 명의 이메일(BCC) 입력 시 오류가 발생하면 <strong>'내용 복사하기'</strong>를 활용해 직접 붙여넣어 주세요.
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">받는 사람 (To)</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="user@example.com, another@example.com" 
              value={to} 
              onChange={e => setTo(e.target.value)} 
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">숨은 참조 (BCC) - 수십/수백 명 권장</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="쉼표(,)나 세미콜론(;)으로 이메일 구분" 
              value={bcc} 
              onChange={e => setBcc(e.target.value)} 
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">메일 제목 (자동 요약됨)</label>
            <input 
              type="text" 
              className="form-input" 
              value={subject} 
              onChange={e => setSubject(e.target.value)} 
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">메일 본문</label>
            <textarea 
              className="form-input" 
              style={{ minHeight: '150px', resize: 'vertical' }}
              value={body} 
              onChange={e => setBody(e.target.value)} 
            />
          </div>
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'space-between' }}>
          <button className="btn btn-secondary" onClick={handleCopy} style={{ flex: 1, marginRight: '0.5rem' }}>
            {copied ? <Check size={16} color="#10b981" /> : <Copy size={16} />}
            {copied ? '복사 완료!' : '양식 내용 복사하기'}
          </button>
          <button className="btn btn-primary" onClick={handleOpenMailApp} style={{ flex: 1, marginLeft: '0.5rem' }}>
            <Mail size={16} />
            Gmail (웹메일) 열기
          </button>
        </div>
      </div>
    </div>
  );
}

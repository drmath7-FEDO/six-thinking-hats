import React, { useState, useRef } from 'react';
import { FileText, Download, Mail, Copy, Check, AlertCircle } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import EmailShareModal from './EmailShareModal';

export default function ExportControls({ reportId, exportData }) {
  const [copied, setCopied] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  // Clean topic name for Windows file systems
  const cleanTopicName = exportData.topic 
    ? exportData.topic.replace(/[\r\n\t]/g, ' ').replace(/[\\/:*?"<>|]/g, '').trim().replace(/\s+/g, '_').substring(0, 50)
    : 'session';

  // Build the markdown string
  const buildMarkdown = () => {
    return `# 생각하는 여섯 색깔 모자 (Six Thinking Hats) 의사결정 보고서

## 📌 주제: ${exportData.topic}
* **작성일:** ${exportData.date}
* **의사결정 기법:** Edward de Bono의 여섯 색깔 생각하는 모자 (Six Thinking Hats)

---

### ⚪ 하얀색 모자 (White Hat) - 객관적 사실 & 데이터
${exportData.notes.white || '기록 없음'}

---

### 🔴 빨간색 모자 (Red Hat) - 직관 & 감정적 반응
${exportData.notes.red || '기록 없음'}

---

### ⚫ 검은색 모자 (Black Hat) - 리스크 & 치명적 위험성
${exportData.notes.black || '기록 없음'}

---

### 🟡 노란색 모자 (Yellow Hat) - 긍정적 가치 & 기대 혜택
${exportData.notes.yellow || '기록 없음'}

---

### 🟢 초록색 모자 (Green Hat) - 창의적인 대안 & 피벗 아이디어
${exportData.notes.green || '기록 없음'}

---

### 🔵 파란색 모자 (Blue Hat) - 종합 분석 및 실행 계획
${exportData.blueHatSynthesis || '종합 분석 보고서가 생성되지 않았습니다.'}

---
*본 보고서는 Six Thinking Hats AI 어시스턴트를 활용해 작성되었습니다.*
`;
  };

  // 1. Export as Markdown — uses File System Access API for guaranteed .md extension
  const handleExportMarkdown = async () => {
    const md = buildMarkdown();
    const fileName = `SixHats_${cleanTopicName}.md`;

    // Modern browsers (Chrome 86+, Edge 86+): use showSaveFilePicker for native Save As dialog
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: fileName,
          types: [{
            description: 'Markdown 파일',
            accept: { 'text/markdown': ['.md'] }
          }]
        });
        const writable = await handle.createWritable();
        await writable.write('\ufeff' + md);
        await writable.close();
        return;
      } catch (err) {
        // User cancelled the save dialog — that's OK, do nothing
        if (err.name === 'AbortError') return;
        console.warn('showSaveFilePicker failed, falling back:', err);
      }
    }

    // Fallback: data URL approach (for older browsers or if showSaveFilePicker fails)
    const dataUrl = 'data:application/octet-stream;charset=utf-8,' + encodeURIComponent('\ufeff' + md);
    const link = document.createElement('a');
    link.setAttribute('href', dataUrl);
    link.setAttribute('download', fileName);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 2. Export as PDF — applies print-friendly light theme before capture
  const handleExportPdf = () => {
    setIsExportingPdf(true);
    const element = document.getElementById(reportId);

    if (!element) {
      console.error('PDF export: report element not found (id=' + reportId + ')');
      setIsExportingPdf(false);
      alert('보고서 요소를 찾을 수 없습니다. 종합 보고서 탭에서 다시 시도해 주세요.');
      return;
    }

    // Apply print-friendly class for light theme rendering
    element.classList.add('pdf-export-mode');

    // Small delay to let the browser repaint with the new class
    setTimeout(() => {
      const opt = {
        margin:       [15, 12, 15, 12],
        filename:     `SixHats_${cleanTopicName}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { 
          scale: 2, 
          useCORS: true, 
          backgroundColor: '#ffffff',
          logging: false
        },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: ['css', 'legacy'] }
      };

      html2pdf()
        .from(element)
        .set(opt)
        .output('blob')
        .then(async (blob) => {
          element.classList.remove('pdf-export-mode');
          
          if (window.showSaveFilePicker) {
            try {
              const handle = await window.showSaveFilePicker({
                suggestedName: opt.filename,
                types: [{
                  description: 'PDF 파일',
                  accept: { 'application/pdf': ['.pdf'] }
                }]
              });
              const writable = await handle.createWritable();
              await writable.write(blob);
              await writable.close();
            } catch (err) {
              if (err.name !== 'AbortError') {
                console.warn('showSaveFilePicker failed, falling back:', err);
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = opt.filename;
                link.click();
                URL.revokeObjectURL(url);
              }
            }
          } else {
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = opt.filename;
            link.click();
            URL.revokeObjectURL(url);
          }
          setIsExportingPdf(false);
        })
        .catch((err) => {
          console.error('PDF export error:', err);
          element.classList.remove('pdf-export-mode');
          setIsExportingPdf(false);
          alert('PDF 저장 중 오류가 발생했습니다. 브라우저 인쇄(Ctrl+P) 기능을 대신 시도할 수 있습니다.');
        });
    }, 100);
  };

  // 3. Share via Email Modal
  const handleSendEmail = () => {
    setIsEmailModalOpen(true);
  };

  // 4. Copy Rich Content to Clipboard
  const handleCopyReport = () => {
    const fullText = `[Six Thinking Hats 의사결정 보고서]
주제: ${exportData.topic}
작성일: ${exportData.date}

■ 하얀색 모자 (사실/데이터)
${exportData.notes.white || '기록 없음'}

■ 빨간색 모자 (직관/감정)
${exportData.notes.red || '기록 없음'}

■ 검은색 모자 (위험/비판)
${exportData.notes.black || '기록 없음'}

■ 노란색 모자 (가치/긍정)
${exportData.notes.yellow || '기록 없음'}

■ 초록색 모자 (창의/대안)
${exportData.notes.green || '기록 없음'}

■ 파란색 모자 (종합 분석 및 실행 계획)
${exportData.blueHatSynthesis || '종합 분석 보고서가 생성되지 않았습니다.'}`;

    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }} className="no-print">
        <button className="btn btn-secondary" onClick={handleCopyReport} title="클립보드에 보고서 전체 복사">
          {copied ? <Check size={16} style={{ color: '#10b981' }} /> : <Copy size={16} />}
          {copied ? '복사 완료' : '전체 복사'}
        </button>

        <button className="btn btn-secondary" onClick={handleExportMarkdown} title="마크다운(.md) 파일 다운로드">
          <FileText size={16} />
          Markdown 저장
        </button>

        <button 
          className="btn btn-secondary" 
          onClick={handleExportPdf} 
          disabled={isExportingPdf}
          title="PDF 파일 다운로드"
        >
          <Download size={16} />
          {isExportingPdf ? 'PDF 생성 중...' : 'PDF 저장'}
        </button>

        <button className="btn btn-primary" onClick={handleSendEmail} title="메일 클라이언트 열기">
          <Mail size={16} />
          이메일 보내기
        </button>
      </div>

      <EmailShareModal 
        isOpen={isEmailModalOpen} 
        onClose={() => setIsEmailModalOpen(false)} 
        exportData={exportData} 
      />
    </>
  );
}

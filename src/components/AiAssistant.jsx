import React, { useState, useEffect } from 'react';
import { getHatSuggestions, getWhiteHatQuestions, getWhiteHatAnalysis } from '../services/geminiService';
import { Sparkles, Loader, Check, AlertCircle, PlusCircle, HelpCircle, FileText } from 'lucide-react';

export default function AiAssistant({ apiKey, topic, hatKey, aiSuggestions = {}, onSaveAiSuggestion, onAppendToNotes, onOverwriteNotes }) {
  const [suggestion, setSuggestion] = useState(() => aiSuggestions[hatKey] || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  // States specific to White Hat interactive flow, initialized from cache props
  const [whiteQuestions, setWhiteQuestions] = useState(() => aiSuggestions['whiteQuestions'] || '');
  const [userAnswers, setUserAnswers] = useState(() => aiSuggestions['whiteAnswersInput'] || '');
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // Standard suggestions (Red, Black, Yellow, Green)
  const handleGetSuggestions = async () => {
    if (!apiKey) {
      setError('상단의 [API 설정 필요] 버튼을 눌러 Gemini API Key를 등록해 주세요.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setSuggestion('');

    try {
      const data = await getHatSuggestions(apiKey, topic, hatKey);
      setSuggestion(data);
      if (onSaveAiSuggestion) {
        onSaveAiSuggestion(hatKey, data);
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.message || err.toString() || '';
      if (errMsg.includes('429') || errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('rate limit')) {
        setError('Gemini API 호출 한도(Quota)를 초과했습니다. 프리티어의 경우 분당 호출 제한이 있으니 약 1분 후 다시 시도해 주세요.');
      } else {
        setError('Gemini API 호출 중 문제가 발생했습니다. API Key 상태 또는 인터넷 연결을 확인해 주세요.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // White Hat Step 1: Generate fact checklist questions
  const handleGetWhiteQuestions = async () => {
    if (!apiKey) {
      setError('상단의 [API 설정 필요] 버튼을 눌러 Gemini API Key를 등록해 주세요.');
      return;
    }

    setQuestionsLoading(true);
    setError(null);
    setWhiteQuestions('');

    try {
      const questions = await getWhiteHatQuestions(apiKey, topic);
      setWhiteQuestions(questions);
      if (onSaveAiSuggestion) {
        onSaveAiSuggestion('whiteQuestions', questions);
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.message || err.toString() || '';
      if (errMsg.includes('429') || errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('rate limit')) {
        setError('Gemini API 호출 한도(Quota)를 초과했습니다. 프리티어의 경우 분당 호출 제한이 있으니 약 1분 후 다시 시도해 주세요.');
      } else {
        setError('질문지 생성에 실패했습니다. API 설정을 확인하거나 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      setQuestionsLoading(false);
    }
  };

  // White Hat Step 2: Generate analysis report using user answers
  const handleGetWhiteAnalysis = async () => {
    if (!apiKey) {
      setError('상단의 [API 설정 필요] 버튼을 눌러 Gemini API Key를 등록해 주세요.');
      return;
    }

    setAnalysisLoading(true);
    setError(null);
    setSuggestion('');

    try {
      const report = await getWhiteHatAnalysis(apiKey, topic, whiteQuestions, userAnswers);
      setSuggestion(report);
      if (onSaveAiSuggestion) {
        onSaveAiSuggestion(hatKey, report);
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.message || err.toString() || '';
      if (errMsg.includes('429') || errMsg.toLowerCase().includes('quota') || errMsg.toLowerCase().includes('rate limit')) {
        setError('Gemini API 호출 한도(Quota)를 초과했습니다. 프리티어의 경우 분당 호출 제한이 있으니 약 1분 후 다시 시도해 주세요.');
      } else {
        setError('사실 보고서 생성에 실패했습니다. API 설정을 확인하거나 잠시 후 다시 시도해 주세요.');
      }
    } finally {
      setAnalysisLoading(false);
    }
  };

  // Automatically trigger API queries upon mounting/navigating into tabs (if empty)
  useEffect(() => {
    if (!apiKey || !topic) return;

    if (hatKey === 'white') {
      if (!whiteQuestions && !questionsLoading) {
        handleGetWhiteQuestions();
      }
    } else {
      if (!suggestion && !isLoading) {
        handleGetSuggestions();
      }
    }
  }, [hatKey, topic]);

  const handleCopy = () => {
    navigator.clipboard.writeText(suggestion);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isWhiteHat = hatKey === 'white';

  return (
    <div className="ai-assistant-container">
      <div className="ai-header">
        <div className="ai-title">
          <Sparkles size={16} className="hat-animated" />
          <span>Gemini AI {getHatKoreanName(hatKey)} 브레인스토밍 도우미</span>
        </div>
        {!isLoading && !analysisLoading && suggestion && (
          <button className="btn btn-secondary btn-icon-only" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }} onClick={handleCopy}>
            {copied ? '복사됨!' : '클립보드 복사'}
          </button>
        )}
      </div>

      <div className="ai-content" style={{ maxHeight: 'none', overflowY: 'visible' }}>
        {/* Error notification banner */}
        {error && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            color: '#ef4444', 
            background: 'rgba(239, 68, 68, 0.08)',
            border: '1px solid rgba(239, 68, 68, 0.15)',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            marginBottom: '1rem'
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* --- Interactive White Hat Flow --- */}
        {isWhiteHat ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Step 1: Fact checklist generation */}
            {!whiteQuestions && !questionsLoading && (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <button className="btn btn-primary" onClick={handleGetWhiteQuestions} style={{ padding: '0.75rem 1.5rem' }}>
                  <HelpCircle size={16} />
                  1단계: 사실 수집용 AI 질문지 제안받기
                </button>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  이 주제에 대답하면 더 좋은 판단을 유도하는 4~5가지 핵심 사실 질문 리스트를 생성합니다.
                </p>
              </div>
            )}

            {questionsLoading && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 0', gap: '0.5rem' }}>
                <Loader className="hat-animated" style={{ color: 'var(--theme-color)' }} />
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>주제 맞춤형 사실 체크 질문지를 기획하는 중...</span>
              </div>
            )}

            {whiteQuestions && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', animation: 'fadeIn 0.5s ease-out' }}>
                <div style={{ 
                  background: 'rgba(255, 255, 255, 0.02)', 
                  border: '1px solid rgba(255, 255, 255, 0.06)', 
                  borderRadius: '0.75rem', 
                  padding: '1rem',
                  fontSize: '0.875rem',
                  lineHeight: '1.6',
                  whiteSpace: 'pre-wrap'
                }}>
                  <strong style={{ color: 'var(--theme-light)', display: 'block', marginBottom: '0.5rem' }}>📋 추가하면 좋을 객관적 사실들 (체크 질문)</strong>
                  {whiteQuestions}
                </div>

                {/* Step 2: Answer Entry text box */}
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.8125rem' }}>나의 답변 및 추가 사실 정보 입력</label>
                  <textarea
                    className="form-input"
                    rows={4}
                    style={{ fontFamily: 'inherit', fontSize: '0.875rem', resize: 'none', background: 'rgba(0,0,0,0.2)' }}
                    placeholder="예: 1번 질문에 대해서는 현재 가용 예산이 100만 원 선입니다. / 2번 질문에 대한 정보는 거리가 도보 10분입니다. 등 알고 계신 팩트를 입력하세요."
                    value={userAnswers}
                    onChange={(e) => {
                      setUserAnswers(e.target.value);
                      if (onSaveAiSuggestion) {
                        onSaveAiSuggestion('whiteAnswersInput', e.target.value);
                      }
                    }}
                  />
                </div>

                {/* Step 3: Analysis generator button */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-secondary" 
                    onClick={handleGetWhiteQuestions} 
                    style={{ flex: 1 }}
                    disabled={analysisLoading || questionsLoading}
                  >
                    질문 다시 생성
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleGetWhiteAnalysis} 
                    style={{ flex: 1.5 }} 
                    disabled={analysisLoading || questionsLoading || !userAnswers.trim()}
                  >
                    {analysisLoading ? (
                      <Loader size={14} className="hat-animated" />
                    ) : (
                      <Sparkles size={14} />
                    )}
                    {analysisLoading ? '분석 보고서 생성 중...' : '2단계: 사실 분석 보고서 생성'}
                  </button>
                </div>
              </div>
            )}

            {/* Analysis result display with action buttons */}
            {!analysisLoading && suggestion && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem', animation: 'fadeIn 0.5s ease-out' }}>
                <div className="ai-suggestion-box">
                  {suggestion}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => {
                      if (window.confirm('오른쪽의 기존 노트 필기 내용을 지우고 이 AI 분석 결과로 완전히 덮어쓰시겠습니까?')) {
                        onOverwriteNotes(suggestion);
                      }
                    }}
                    style={{ flex: 1, padding: '0.5rem', fontSize: '0.8125rem' }}
                  >
                    오른쪽 노트 덮어쓰기
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => onAppendToNotes(suggestion)}
                    style={{ flex: 1.5, padding: '0.5rem', fontSize: '0.8125rem' }}
                  >
                    오른쪽 노트 아래에 추가
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* --- Standard Flow for other Hats (Red, Black, Yellow, Green) --- */
          <>
            {isLoading && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 0', gap: '0.75rem' }}>
                <Loader className="hat-animated" style={{ color: 'var(--theme-color)' }} />
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Gemini가 해당 주제에 대해 {getHatKoreanName(hatKey)} 관점의 사례와 실질적인 관점을 수집하여 1,000자 내외의 의견을 생성 중입니다...
                </span>
              </div>
            )}

            {!isLoading && !suggestion && (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <button 
                  className="btn btn-primary" 
                  onClick={handleGetSuggestions}
                  disabled={!topic}
                  style={{ padding: '0.75rem 1.5rem' }}
                >
                  <Sparkles size={16} />
                  AI 아이디어 제안받기 (예시/사례 포함)
                </button>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  주제에 특화된 가이드라인과 1000~1500자 분량의 분석(사례 포함)을 생성합니다.
                </p>
              </div>
            )}

            {!isLoading && suggestion && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', animation: 'fadeIn 0.5s ease-out' }}>
                <div className="ai-suggestion-box" style={{ whiteSpace: 'pre-wrap' }}>
                  {suggestion}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => {
                      if (window.confirm('오른쪽의 기존 노트 필기 내용을 지우고 이 AI 조언 결과로 완전히 덮어쓰시겠습니까?')) {
                        onOverwriteNotes(suggestion);
                      }
                    }}
                    style={{ flex: 1, padding: '0.5rem', fontSize: '0.8125rem' }}
                  >
                    오른쪽 노트 덮어쓰기
                  </button>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => onAppendToNotes(suggestion)}
                    style={{ flex: 1.5, padding: '0.5rem', fontSize: '0.8125rem' }}
                  >
                    오른쪽 노트 아래에 추가
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function getHatKoreanName(hatKey) {
  const names = {
    white: '하얀색 모자(객관적 사실)',
    red: '빨간색 모자(직관/감정)',
    black: '검은색 모자(부작용/위험)',
    yellow: '노란색 모자(가치/긍정)',
    green: '초록색 모자(창의/대안)',
    blue: '파란색 모자(종합/조율)'
  };
  return names[hatKey] || '';
}

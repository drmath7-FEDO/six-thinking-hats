import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import SessionHistory from './components/SessionHistory';
import ApiKeyModal from './components/ApiKeyModal';
import HatCard, { HATS_DATA } from './components/HatCard';
import Editor from './components/Editor';
import AiAssistant from './components/AiAssistant';
import ReportView from './components/ReportView';
import { ArrowLeft, ArrowRight, Sparkles, Check, Play, ClipboardList } from 'lucide-react';
import './App.css';

const STEPS = ['white', 'red', 'black', 'yellow', 'green', 'blue'];

export default function App() {
  // 1. Core States
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gemini_api_key') || '');
  const [sessions, setSessions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('six_hats_sessions')) || [];
    } catch {
      return [];
    }
  });
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [topicInput, setTopicInput] = useState('');
  const [activeStep, setActiveStep] = useState(-1); // -1 is Welcome/Home screen
  const [notes, setNotes] = useState({
    white: '',
    red: '',
    black: '',
    yellow: '',
    green: '',
    blue: ''
  });

  // 2. Modals & UI States
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  // Get active session object
  const activeSession = sessions.find((s) => s.id === currentSessionId);

  // Sync sessions list to local storage
  useEffect(() => {
    localStorage.setItem('six_hats_sessions', JSON.stringify(sessions));
  }, [sessions]);

  // Load session notes when selection changes
  useEffect(() => {
    if (activeSession) {
      setNotes(activeSession.notes);
      setActiveStep(activeSession.lastActiveStep ?? 0);
    } else {
      setNotes({ white: '', red: '', black: '', yellow: '', green: '', blue: '' });
      setActiveStep(-1);
    }
  }, [currentSessionId]);

  // Auto-save active notes to active session
  const saveNotesToSession = (updatedNotes) => {
    setNotes(updatedNotes);
    if (currentSessionId) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? { ...s, notes: updatedNotes, updatedAt: Date.now(), lastActiveStep: activeStep }
            : s
        )
      );
    }
  };

  // 3. Handlers
  const handleSaveApiKey = (newKey) => {
    setApiKey(newKey);
    localStorage.setItem('gemini_api_key', newKey);
  };

  const handleStartSession = (e) => {
    e.preventDefault();
    if (!topicInput.trim()) return;

    const newSession = {
      id: `session_${Date.now()}`,
      topic: topicInput.trim(),
      notes: { white: '', red: '', black: '', yellow: '', green: '', blue: '' },
      aiSuggestions: {
        whiteQuestions: '',
        whiteAnswersInput: '',
        white: '',
        red: '',
        black: '',
        yellow: '',
        green: '',
        blue: ''
      },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastActiveStep: 0
    };

    setSessions((prev) => [newSession, ...prev]);
    setCurrentSessionId(newSession.id);
    setTopicInput('');
  };

  const handleSaveAiSuggestion = (key, text) => {
    if (currentSessionId) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? {
                ...s,
                aiSuggestions: {
                  ...s.aiSuggestions,
                  [key]: text
                },
                updatedAt: Date.now()
              }
            : s
        )
      );
    }
  };

  const handleUpdateNotes = (hatKey, text) => {
    const updated = { ...notes, [hatKey]: text };
    saveNotesToSession(updated);
  };

  const handleAppendToNotes = (suggestion) => {
    const hatKey = STEPS[activeStep];
    const currentText = notes[hatKey] || '';
    const divider = currentText.trim() ? '\n\n---\n\n' : '';
    handleUpdateNotes(hatKey, currentText + divider + suggestion);
  };

  const handleLoadSession = (id) => {
    setCurrentSessionId(id);
  };

  const handleDeleteSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (currentSessionId === id) {
      setCurrentSessionId(null);
    }
  };

  const handleNewSession = () => {
    setCurrentSessionId(null);
  };

  const handleStepChange = (newStep) => {
    setActiveStep(newStep);
    // Persist step choice in session metadata
    if (currentSessionId) {
      setSessions((prev) =>
        prev.map((s) =>
          s.id === currentSessionId
            ? { ...s, lastActiveStep: newStep, updatedAt: Date.now() }
            : s
        )
      );
    }
  };

  // Determine active theme color based on active hat step
  const activeHatKey = activeStep >= 0 && activeStep < STEPS.length ? STEPS[activeStep] : 'blue';

  return (
    <div className={`app-container hat-theme-${activeHatKey}`}>
      <Header
        activeTopic={activeSession?.topic}
        onOpenSettings={() => setIsApiKeyModalOpen(true)}
        isApiKeyConfigured={!!apiKey}
        onReset={() => handleStepChange(-1)}
      />

      <div className="app-workspace">
        <SessionHistory
          sessions={sessions}
          currentSessionId={currentSessionId}
          onLoadSession={handleLoadSession}
          onDeleteSession={handleDeleteSession}
          onNewSession={handleNewSession}
        />

        <main className="main-content">
          {/* Welcome Screen (activeStep === -1) */}
          {activeStep === -1 && (
            <div className="welcome-card">
              <span style={{
                fontSize: '0.8125rem',
                fontWeight: '700',
                textTransform: 'uppercase',
                letterSpacing: '0.15em',
                color: 'var(--theme-color)',
                display: 'inline-block',
                marginBottom: '0.5rem'
              }}>
                Edward de Bono's Thinking System
              </span>
              <h1 className="welcome-title">생각하는 여섯 색깔 모자</h1>
              <p className="welcome-subtitle">
                감정에 휩쓸리지 않고 객관적 데이터, 리스크, 가치, 그리고 창의적인 아이디어를 조율해 <br />
                가장 지혜로운 결정을 도출하는 입체적 브레인스토밍 워크숍입니다.
              </p>

              <form onSubmit={handleStartSession} className="welcome-form">
                <div className="form-group">
                  <label className="form-label">고민 중인 사안이나 주제</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="예: 우리 팀의 새로운 수익 모델 다각화 방안, 지방 이사 결정 등..."
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ padding: '1rem', fontSize: '1rem' }}>
                  <Play size={16} fill="currentColor" />
                  생각 정리 시작하기
                </button>
              </form>
            </div>
          )}

          {/* Active Workspace Screen */}
          {activeStep >= 0 && activeSession && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              
              {/* Stepper Timeline Nav */}
              <div className="timeline-container no-print">
                <div className="timeline-line"></div>
                <div
                  className="timeline-progress"
                  style={{ width: `${(activeStep / (STEPS.length - 1)) * 88 + 6}%` }}
                ></div>
                {STEPS.map((stepKey, idx) => {
                  const hat = HATS_DATA[stepKey];
                  const Icon = hat.icon;
                  const isCompleted = notes[stepKey]?.trim().length > 0;
                  const isActive = activeStep === idx;

                  return (
                    <button
                      key={stepKey}
                      onClick={() => handleStepChange(idx)}
                      className={`timeline-step ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
                      title={hat.name}
                    >
                      <div className={`step-indicator hat-icon-${stepKey}`}>
                        {isCompleted && !isActive ? (
                          <Check size={16} strokeWidth={3} />
                        ) : (
                          <Icon size={16} />
                        )}
                      </div>
                      <span className="step-label">
                        {stepKey === 'white' && '하얀색'}
                        {stepKey === 'red' && '빨간색'}
                        {stepKey === 'black' && '검은색'}
                        {stepKey === 'yellow' && '노란색'}
                        {stepKey === 'green' && '초록색'}
                        {stepKey === 'blue' && '종합(파란)'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Step Contents */}
              {activeStep < 5 ? (
                // Individual Hats Step (0 to 4)
                <div className="workspace-grid">
                  <div className="glass-panel">
                    <HatCard hatKey={STEPS[activeStep]} />
                    <AiAssistant
                      key={`${activeStep}_${currentSessionId}`}
                      apiKey={apiKey}
                      topic={activeSession.topic}
                      hatKey={STEPS[activeStep]}
                      aiSuggestions={activeSession.aiSuggestions || {}}
                      onSaveAiSuggestion={handleSaveAiSuggestion}
                      onAppendToNotes={handleAppendToNotes}
                      onOverwriteNotes={(text) => handleUpdateNotes(STEPS[activeStep], text)}
                    />
                  </div>
                  <div className="glass-panel">
                    <Editor
                      value={notes[STEPS[activeStep]]}
                      onChange={(text) => handleUpdateNotes(STEPS[activeStep], text)}
                      placeholder={`${HATS_DATA[STEPS[activeStep]].name}의 관점에서 기록해 보세요. 브레인스토밍 도우미를 호출해 힌트를 얻을 수 있습니다.`}
                      hatKey={STEPS[activeStep]}
                    />
                  </div>
                </div>
              ) : (
                // Final Blue Hat step (Dashboard, Synthesis, Summary & Action Plan)
                <ReportView
                  apiKey={apiKey}
                  topic={activeSession.topic}
                  notes={notes}
                  onUpdateBlueHatNotes={(synthesis) => handleUpdateNotes('blue', synthesis)}
                  session={activeSession}
                  onSaveSession={saveNotesToSession}
                />
              )}

              {/* Step Navigation Actions */}
              <div className="workspace-actions no-print">
                <button
                  className="btn btn-secondary"
                  onClick={() => handleStepChange(activeStep - 1)}
                  disabled={activeStep === 0}
                >
                  <ArrowLeft size={16} />
                  이전 단계
                </button>

                {activeStep < 5 ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => handleStepChange(activeStep + 1)}
                  >
                    다음 단계
                    <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleStepChange(-1)}
                  >
                    처음으로
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <ApiKeyModal
        isOpen={isApiKeyModalOpen}
        onClose={() => setIsApiKeyModalOpen(false)}
        apiKey={apiKey}
        onSave={handleSaveApiKey}
      />
    </div>
  );
}

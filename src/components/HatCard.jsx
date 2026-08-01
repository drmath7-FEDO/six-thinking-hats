import React from 'react';
import { Info, Heart, AlertTriangle, ShieldAlert, Award, Lightbulb, ClipboardList } from 'lucide-react';

export const HATS_DATA = {
  white: {
    id: 'white',
    name: '하얀색 모자 (White Hat)',
    sub: '객관적 사실과 데이터',
    description: '감정이나 주관적 의견을 철저히 배제하고, 오직 확보된 사실(Facts), 객관적인 데이터, 검증 가능한 수치, 그리고 추가로 알아내야 할 정보에만 집중하는 단계입니다.',
    icon: Info,
    prompts: [
      '이 주제에 대해 우리가 이미 알고 있는 확실한 사실과 정보는 무엇인가요?',
      '판단을 내리기 위해 추가로 확보해야 하는 자료나 통계는 어떤 것이 있나요?',
      '필요한 객관적 정보와 데이터를 어떻게, 어디서 얻을 수 있을까요?'
    ]
  },
  red: {
    id: 'red',
    name: '빨간색 모자 (Red Hat)',
    sub: '직관과 감정',
    description: '어떠한 논리적인 설명이나 근거를 댈 필요 없이, 이 사안을 접했을 때 마음속에서 자연스럽게 솟아나는 직관, 감정, 느낌, 두려움, 설렘 등을 솔직하게 털어놓는 단계입니다.',
    icon: Heart,
    prompts: [
      '이 주제나 계획을 처음 접했을 때 느껴지는 즉각적인 감정은 무엇인가요?',
      '나의 직관이나 육감은 이것이 성공할 것이라 말하나요, 혹은 실패할 것이라 말하나요?',
      '남들에게 이성적으로 설명하기는 힘들지만, 솔직히 이끌리거나 거부감이 드는 부분이 있나요?'
    ]
  },
  black: {
    id: 'black',
    name: '검은색 모자 (Black Hat)',
    sub: '논리적 비판과 위험 요인',
    description: '이 결정이 가져올 수 있는 잠재적 위험, 치명적인 실패 원인, 부작용, 예산적·법적 제약 사항들을 아주 철저하고 깐깐하게 점검하여 경고하는 리스크 파악 단계입니다.',
    icon: ShieldAlert,
    prompts: [
      '이 계획을 실행했을 때 마주할 수 있는 가장 심각한 위험(Risks)이나 실패 요인은 무엇인가요?',
      '비용, 인력, 시간 등 우리가 쓸 수 있는 자원의 측면에서 예상되는 제약이나 낭비는 무엇인가요?',
      '외부 상황 변화나 다른 사람들의 반대 등 우리가 통제하기 어려운 장애물은 무엇인가요?'
    ]
  },
  yellow: {
    id: 'yellow',
    name: '노란색 모자 (Yellow Hat)',
    sub: '낙관적인 가치와 혜택',
    description: '이 사안이 지닌 긍정적인 가치, 기대할 수 있는 혜택, 실현 가능성, 성공 시나리오를 구체적이고 논리적인 근거를 바탕으로 찾아내는 희망적 분석 단계입니다.',
    icon: Award,
    prompts: [
      '이 결정을 내리거나 성공시켰을 때 우리에게 주어지는 확실한 이득과 가치는 무엇인가요?',
      '이 계획이 잘 실행되었을 때 추가로 얻을 수 있는 기회나 긍정적인 효과는 무엇인가요?',
      '이 결정을 신뢰하고 전진할 수 있게 해주는 낙관적인 근거는 무엇인가요?'
    ]
  },
  green: {
    id: 'green',
    name: '초록색 모자 (Green Hat)',
    sub: '창의적인 대안과 아이디어',
    description: '기존의 한계를 뛰어넘어 완전히 새로운 우회 경로, 혁신적인 기획, 검은색 모자(위험)에서 지적된 문제점을 우아하게 극복할 수 있는 창의적인 대안을 제안하는 브레인스토밍 단계입니다.',
    icon: Lightbulb,
    prompts: [
      '현재 구상 중인 방향 외에 시도해볼 수 있는 신선한 대안(Alternatives)은 무엇인가요?',
      '검은색 모자가 경고한 치명적인 리스크들을 뒤집어 극복할 수 있는 창의적 해법이 있을까요?',
      '발상의 전환이나 극단적인 가정을 통해 생각할 수 있는 독창적인 방향이 있나요?'
    ]
  },
  blue: {
    id: 'blue',
    name: '파란색 모자 (Blue Hat)',
    sub: '종합 요약 및 실행 계획',
    description: '앞선 다섯 가지 모자를 차례로 쓰며 쏟아낸 정보, 직관, 위험, 가치, 창의적 해법을 총망라하여 냉철하게 조율하고, 최선의 의사결정 결론과 액션 플랜을 도출하는 최종 단계입니다.',
    icon: ClipboardList,
    prompts: [
      '각각의 모자 단계를 거치며 수집된 생각 중 가장 중요하고 결정적인 포인트는 무엇인가요?',
      '검은색 모자(위험)와 노란색 모자(이득)를 대비해 봤을 때, 우리가 취해야 할 현실적인 타협안은 무엇인가요?',
      '결정을 내리고 행동에 옮기기 위해 즉시 시작해야 할 3가지 실행 조치는 무엇인가요?'
    ]
  }
};

export default function HatCard({ hatKey }) {
  const hat = HATS_DATA[hatKey];
  if (!hat) return null;

  const IconComponent = hat.icon;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="hat-header">
        <div className={`hat-badge-icon hat-icon-${hat.id}`}>
          <IconComponent size={32} className="hat-animated" />
        </div>
        <div className="hat-title-wrapper">
          <span className="hat-sub">{hat.sub}</span>
          <h2 className="hat-title">{hat.name}</h2>
        </div>
      </div>

      <p className="hat-description">
        {hat.description}
      </p>

      <div className="prompt-list-card">
        <h4 className="prompt-title">
          <HelpCircleIcon />
          생각 전환을 돕는 가이드 질문
        </h4>
        <ul className="prompt-items">
          {hat.prompts.map((prompt, index) => (
            <li key={index} className="prompt-item">
              <span className="prompt-bullet">•</span>
              <span>{prompt}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Simple internal icon to avoid cluttering main imports
function HelpCircleIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  );
}

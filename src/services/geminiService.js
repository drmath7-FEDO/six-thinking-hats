import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Validates if the provided API key is functional by running a minimal prompt.
 * @param {string} apiKey 
 * @returns {Promise<boolean>}
 */
export async function validateApiKey(apiKey) {
  if (!apiKey || apiKey.trim() === '') return false;
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: 'Ping' }] }],
      generationConfig: { maxOutputTokens: 5 }
    });
    return !!result.response.text();
  } catch (error) {
    console.error('API Key validation failed:', error);
    return false;
  }
}

/**
 * Generates specific questions to collect facts/data for the White Hat step.
 * @param {string} apiKey
 * @param {string} topic
 * @returns {Promise<string>}
 */
export async function getWhiteHatQuestions(apiKey, topic) {
  if (!apiKey) throw new Error('API key is required.');
  
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

  const prompt = `
주제: "${topic}"

이 주제에 대해 에드워드 드 보노의 '하얀색 모자(White Hat - 객관적 사실/데이터)' 단계에서 더 깊이 있는 의사결정을 내리기 위해, 사용자가 추가적으로 수집하고 확인하면 좋을 핵심적인 객관적 사실이나 데이터가 무엇인지 묻는 질문 4~5개를 작성해 주십시오.

[요구사항]
1. 주제에 특화되어 구체적인 사실(예: 비용, 시간, 자원 상태, 관련 규정 등)을 물어보아야 합니다.
2. 각 질문은 한 줄씩 깔끔한 번호 매김 형식으로 한국어로 작성하십시오.
`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 }
    });
    return result.response.text().trim();
  } catch (error) {
    console.error('getWhiteHatQuestions failed:', error);
    throw error;
  }
}

/**
 * Generates the White Hat analysis report incorporating the user's answers.
 * @param {string} apiKey
 * @param {string} topic
 * @param {string} questions
 * @param {string} answers
 * @returns {Promise<string>}
 */
export async function getWhiteHatAnalysis(apiKey, topic, questions, answers) {
  if (!apiKey) throw new Error('API key is required.');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

  const prompt = `
주제: "${topic}"
[질문 리스트]
${questions}

[사용자의 객관적 답변/사실]
${answers}

위의 사실 정보들을 바탕으로 에드워드 드 보노의 '하얀색 모자(White Hat)' 관점에서 이 주제에 대한 팩트 기반 보고서를 작성하십시오.

[요구사항]
1. 사용자가 제공한 답변/사실들을 보고서에 적극적으로 수집 및 녹여내고, 아직 기입하지 않았더라도 의사결정에 필요한 기타 핵심 기상/비용/시간 데이터 체크리스트를 제안하십시오.
2. 이 사안에 관련된 현실적인 벤치마킹 사례나 구체적인 수치 활용의 예(예시 및 사례)를 반드시 상세히 포함시키십시오.
3. 분량은 반드시 공백 포함 **1,000자 이상 1,500자 이하**의 한국어로 명확히 작성하십시오. (분량 제한을 엄격히 준수해 주십시오.)
`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7 }
    });
    return result.response.text().trim();
  } catch (error) {
    console.error('getWhiteHatAnalysis failed:', error);
    throw error;
  }
}

/**
 * Generates AI guidelines/suggestions for a specific hat.
 * @param {string} apiKey
 * @param {string} topic
 * @param {string} hatColor - 'white', 'red', 'black', 'yellow', 'green'
 * @returns {Promise<string>}
 */
export async function getHatSuggestions(apiKey, topic, hatColor) {
  if (!apiKey) throw new Error('API key is required.');
  
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

  const prompts = {
    white: `
주제: "${topic}"

에드워드 드 보노의 여섯 색깔 생각하는 모자 중 '하얀색 모자(White Hat)' 관점에서 이 주제를 분석하십시오.
하얀색 모자는 객관적인 사실, 정보, 데이터만을 다룹니다. 감정이나 주관적인 의견을 배제하고 아래 요구사항을 준수하여 작성해 주세요.

[요구사항]
1. 작성 형식: 가독성을 높이기 위해 깔끔한 마크다운(Markdown) 문법(### 소제목, -, 1. 글머리 기호, **굵은 글씨** 등)을 적극 활용하여 구조화하십시오.
2. 이 주제에 대해 반드시 확인해야 할 객관적 데이터 유형, 필요한 통계, 그리고 우리가 확보해야 하거나 검토해야 하는 사실(Facts)들의 목록과 가이드를 제시하십시오.
3. 이 주제와 관련이 깊은 현실적인 사례나 구체적인 예(예시 및 사례)를 상세히 포함하여, 데이터를 활용해 결정을 내리는 법을 설명하십시오.
4. 분량은 반드시 공백 포함 **1,000자 이상 1,500자 이하**의 한국어로 명확히 작성하십시오. (분량 제한을 엄격히 지켜주십시오.)
`,
    red: `
주제: "${topic}"

에드워드 드 보노의 여섯 색깔 생각하는 모자 중 '빨간색 모자(Red Hat)' 관점에서 이 주제를 분석하십시오.
빨간색 모자는 직관, 육감, 감정, 주관적인 느낌을 다룹니다. 논리적 증명이나 이유를 댈 필요 없이 아래 요구사항을 준수하여 작성해 주세요.

[요구사항]
1. 작성 형식: 가독성을 높이기 위해 깔끔한 마크다운(Markdown) 문법(### 소제목, -, 1. 글머리 기호, **굵은 글씨** 등)을 적극 활용하여 구조화하십시오.
2. 이 주제를 마주했을 때 사람들이 느낄 수 있는 두려움, 기대, 불안, 열정 등의 감정적 요인들과 직관적인 판단 기준을 설명해 주십시오.
3. 직관이나 감정적 반응이 의사결정에서 결정적인 역할을 했던 구체적인 사례나 상황적 예시를 들어 직관의 중요성을 분석해 주십시오.
4. 분량은 반드시 공백 포함 **1,000자 이상 1,500자 이하**의 한국어로 명확히 작성하십시오. (분량 제한을 엄격히 지켜주십시오.)
`,
    black: `
주제: "${topic}"

에드워드 드 보노의 여섯 색깔 생각하는 모자 중 '검은색 모자(Black Hat)' 관점에서 이 주제를 분석하십시오.
검은색 모자는 비판, 위험 요인, 발생 가능한 문제점, 논리적 부정주의를 다룹니다. 어두운 면과 잠재적 실패 위험을 극대화하여 아래 요구사항을 준수하여 작성해 주세요.

[요구사항]
1. 작성 형식: 가독성을 높이기 위해 깔끔한 마크다운(Markdown) 문법(### 소제목, -, 1. 글머리 기호, **굵은 글씨** 등)을 적극 활용하여 구조화하십시오.
2. 이 주제를 실행했을 때 마주하게 될 구체적 위험(Risks), 비용 낭비 요인, 극복하기 어려운 장애물, 법적/제도적 제약 등을 날카롭게 지적해 주십시오.
3. 리스크 관리에 실패했거나 경고를 무시하여 위기를 겪었던 구체적인 비즈니스 또는 일상 생활의 실패 사례나 예시를 포함해 경각심을 주십시오.
4. 분량은 반드시 공백 포함 **1,000자 이상 1,500자 이하**의 한국어로 명확히 작성하십시오. (분량 제한을 엄격히 지켜주십시오.)
`,
    yellow: `
주제: "${topic}"

에드워드 드 보노의 여섯 색깔 생각하는 모자 중 '노란색 모자(Yellow Hat)' 관점에서 이 주제를 분석하십시오.
노란색 모자는 긍정적 측면, 혜택, 가치, 기회, 실현 가능성을 다룹니다. 낙관적이되 논리적인 이점을 제시하며 아래 요구사항을 준수하여 작성해 주세요.

[요구사항]
1. 작성 형식: 가독성을 높이기 위해 깔끔한 마크다운(Markdown) 문법(### 소제목, -, 1. 글머리 기호, **굵은 글씨** 등)을 적극 활용하여 구조화하십시오.
2. 이 주제가 성공적으로 실행되었을 때 얻을 수 있는 장기적인 가치, 잠재적 보상, 이득, 긍정적인 파급 효과를 설명해 주십시오.
3. 긍정적 사고와 이점을 극대화하여 큰 성공이나 혁신을 이끌어냈던 실제 사례나 구체적인 성공 예시를 포함하여 동기를 부여하십시오.
4. 분량은 반드시 공백 포함 **1,000자 이상 1,500자 이하**의 한국어로 명확히 작성하십시오. (분량 제한을 엄격히 지켜주십시오.)
`,
    green: `
주제: "${topic}"

에드워드 드 보노의 여섯 색깔 생각하는 모자 중 '초록색 모자(Green Hat)' 관점에서 이 주제를 분석하십시오.
초록색 모자는 창의성, 대안책, 새로운 아이디어, 수평적 사고를 다룹니다. 고정관념을 깨는 관점에서 아래 요구사항을 준수하여 작성해 주세요.

[요구사항]
1. 작성 형식: 가독성을 높이기 위해 깔끔한 마크다운(Markdown) 문법(### 소제목, -, 1. 글머리 기호, **굵은 글씨** 등)을 적극 활용하여 구조화하십시오.
2. 이 주제와 관련된 문제를 해결하기 위한 독창적이고 파격적인 대안 아이디어, 새로운 접근법, 기존의 방식을 탈피한 브레인스토밍 방향을 제안하십시오.
3. 창의적인 피벗(Pivot)이나 기발한 대안으로 문제를 멋지게 해결해 낸 기업이나 개인의 창의적 혁신 사례 및 예시를 포함하십시오.
4. 분량은 반드시 공백 포함 **1,000자 이상 1,500자 이하**의 한국어로 명확히 작성하십시오. (분량 제한을 엄격히 지켜주십시오.)
`
  };

  const prompt = prompts[hatColor];
  if (!prompt) throw new Error(`Invalid hat color: ${hatColor}`);

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
      }
    });

    const responseText = result.response.text();
    return responseText.trim();
  } catch (error) {
    console.error(`Gemini suggestion failed for ${hatColor}:`, error);
    throw error;
  }
}

/**
 * Synthesizes all notes into the final Blue Hat report.
 * @param {string} apiKey
 * @param {string} topic
 * @param {Object} notes - Object containing notes for 'white', 'red', 'black', 'yellow', 'green'
 * @returns {Promise<string>}
 */
export async function getBlueHatSynthesis(apiKey, topic, notes) {
  if (!apiKey) throw new Error('API key is required.');

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-3.5-flash' });

  const notesSummaryText = `
[사용자가 작성한 각 모자의 분석 내용]
- 하얀색 모자 (사실/정보): ${notes.white || '(기록 없음)'}
- 빨간색 모자 (감정/직관): ${notes.red || '(기록 없음)'}
- 검은색 모자 (위험/비판): ${notes.black || '(기록 없음)'}
- 노란색 모자 (긍정/혜택): ${notes.yellow || '(기록 없음)'}
- 초록색 모자 (창의/대안): ${notes.green || '(기록 없음)'}
  `;

  const prompt = `
주제: "${topic}"
${notesSummaryText}

위의 5가지 모자 분석 내용을 토대로, 의사결정의 통제 및 조율 역할을 수행하는 마지막 단계인 '파란색 모자(Blue Hat)' 관점에서 전체적인 생각들을 종합하고 최종 보고서를 작성하십시오.

이 보고서는 맥킨지(McKinsey)의 MECE(Mutually Exclusive, Collectively Exhaustive) 원칙을 적용하여 중복과 누락 없이 논리적으로 구조화되어야 하며, 보스턴 컨설팅 그룹(BCG)의 전략 컨설팅 보고서에 버금가는 고도의 깊이와 통찰력을 담아야 합니다. 최종적으로 사용자가 결정을 내리는 데 있어 단순한 요약을 넘어 가슴 깊이 와닿는 감동과 뚜렷한 이정표를 제시할 수 있어야 합니다.

[작성 및 구조화 요구사항]
1. 작성 형식: 보고서는 깔끔한 마크다운(Markdown) 문법을 사용해 아래의 5가지 섹션을 명확히 구분하여 작성해야 합니다.
   - **### 1. 종합 요약 및 메카니즘적 접근 (MECE Executive Summary)**: 전체 모자에서 나온 통찰을 맥킨지의 MECE 방식으로 중복과 누락 없이 구조화하여 5가지 모자의 관점을 유기적으로 통합 요약합니다.
   - **### 2. 전략적 대조 분석 (BCG-Style Cross-Analysis & Strategy Matrix)**: '검은색 모자'의 치명적 위험과 '노란색 모자'의 기회 요인, '빨간색 모자'의 감정적 요인 간의 트레이드오프(Trade-offs)를 BCG식 전략 매트릭스 관점에서 입체적이고 정교하게 대조 분석하여 구조적 해결의 실마리를 제시합니다.
   - **### 3. SWOT 분석 및 구체적 대응 대책 (SWOT Analysis & Strategic Countermeasures)**: 
     - 주제에 대한 내부 강점(Strengths) 및 약점(Weaknesses), 외부 기회(Opportunities) 및 위협(Threats)을 정밀하게 추출하고 MECE하게 표나 목록 형태로 정리하십시오.
     - 이 네 가지 차원을 전략적으로 교차 연계하여, 강점을 극대화하고 약점을 보완/회피하기 위한 실질적이고 구체적인 대응 대책(SO, ST, WO, WT 전략 가이드)을 강력하게 제시해 주십시오.
   - **### 4. 글로벌 벤치마킹 성공 사례 (Global Best Practice & Benchmarking Case)**: 이 주제와 유사한 딜레마를 성공적으로 타개해 낸 글로벌 선도 기업이나 역사적인 의사결정 모범 사례를 디테일하게 기술하여 실질적인 교훈을 전달하십시오.
   - **### 5. 단계별 실행 로드맵 및 감동을 주는 통찰 (Action Roadmap & Visionary Conclusion)**: 
     - 결정을 실현하기 위해 즉시 취해야 할 행동 단계를 상세히 명시한 단기/중기 로드맵을 작성하십시오.
     - 본 섹션의 마지막 부분에는 사용자가 이 복잡한 의사결정의 끝에서 불확실성을 극복하고 주도적으로 행동할 수 있도록 따뜻한 격려, 비전, 지혜를 담아 가슴 깊이 스며드는 '감동적인 전략적 마무리 언어'를 최소 한 문단 이상 포함시키십시오.
2. 글자 수 제한: 종합 보고서의 전체 길이는 반드시 공백을 포함해 **2,500자 이상 3,500자 이하**의 매우 깊이 있고 세련된 한국어로 작성하십시오. (SWOT 분석과 구체적 대응책 항목이 추가되었으므로 2,500자 요건을 엄격히 충족하여 상세하게 서술해 주십시오.)
`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
      }
    });

    const responseText = result.response.text();
    return responseText.trim();
  } catch (error) {
    console.error('Gemini Blue Hat synthesis failed:', error);
    throw error;
  }
}

// 전문가 평가 버튼 (2026-11-30 추가)
// 각 활동 페이지 하단에서 Tally 평가지(https://tally.so/r/7XxYka)를 새 탭으로 엽니다.
// category(예: 정서돌봄 05)와 content(활동 이름)를 숨은 값으로 넘겨 평가지 상단에 표시하고 응답과 함께 저장합니다.
const EVALUATION_FORM='https://tally.so/r/7XxYka';
function evaluationUrl(c){return EVALUATION_FORM+'?'+new URLSearchParams({category:`${c.category} ${c.number.padStart(2,'0')}`,content:c.title}).toString()}
function evaluationBlock(c){return `<section class="evaluation-block"><a class="evaluation-button" href="${evaluationUrl(c)}" target="_blank" rel="noopener">이 콘텐츠 평가하기 ↗</a><p class="evaluation-note"><b>※ 한 콘텐츠는 제출까지 마친 뒤 다음 콘텐츠로 넘어가 주세요.</b><br>작성 중인 답은 이 브라우저에 자동으로 저장되어, 창을 닫았다가 다시 열면 이어서 작성하실 수 있습니다.</p></section>`}

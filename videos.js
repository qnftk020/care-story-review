// 시연 영상 (2026-11-30 추가)
// - 활동 영상: 해당 활동 페이지 맨 위, 대화 흐름 앞에 표시
// - 참고 영상: 목록 화면 아래 '물리적 지원 로봇 기능 (참고)' 칸에 표시 (평가 대상 아님)
// 제목·라벨은 연구진이 지정한 문구만 사용합니다. 원본 엑셀에 없는 대사·설명은 넣지 않습니다.
const ACTIVITY_VIDEOS={
 'story-05':{src:'assets/videos/little-judge.mp4',poster:'assets/videos/little-judge.jpg'},
 'story-06':{src:'assets/videos/play-safety.mp4',poster:'assets/videos/play-safety.jpg'}
};
const REFERENCE_VIDEOS=[
 {title:'물건 파지',src:'assets/videos/grasp.mp4',poster:'assets/videos/grasp.jpg'},
 {title:'햅틱(패턴게임)',src:'assets/videos/haptic-pattern.mp4',poster:'assets/videos/haptic-pattern.jpg'}
];
function videoPlayer(v,label){return `<video class="demo-video" controls preload="none" playsinline poster="${v.poster}" aria-label="${label}"><source src="${v.src}" type="video/mp4"></video>`}
function activityVideo(c){const v=ACTIVITY_VIDEOS[c.id];if(!v)return '';return `<section class="video-block"><h2 class="video-title">상호작용 예시 영상</h2>${videoPlayer(v,`${c.title} 상호작용 예시 영상`)}</section>`}
function referenceVideos(){return `<section class="catalog-group reference-videos"><h2>물리적 지원 로봇 기능 (참고)</h2><div class="reference-grid">${REFERENCE_VIDEOS.map(v=>`<figure class="reference-video">${videoPlayer(v,v.title)}<figcaption>${v.title}</figcaption></figure>`).join('')}</div></section>`}
// 메인 화면 영상 안내 (2026-11-30)
function videoNotice(){return `<aside class="video-notice"><b>이용 안내</b><ul><li>아래 콘텐츠를 누르면 스토리보드를 보실 수 있습니다. 각 콘텐츠 페이지 맨 아래의 <strong>'이 콘텐츠 평가하기'</strong> 버튼을 누르면 전문가 평가지(설문 사이트)가 새 창으로 열립니다.</li><li><a href="#story-05">꼬마 판사</a>(정서돌봄 05)와 <a href="#story-06">놀이 안전</a>(안전돌봄 01)은 대표 샘플로 상호작용 예시 영상을 촬영했습니다. 각 활동 페이지 맨 위에서 영상을 보실 수 있습니다.</li></ul></aside>`}

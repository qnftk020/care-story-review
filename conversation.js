const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const names={robot:'소셜로봇',child:'유아',teacher:'교사'};
const supportData=c=>(globalThis.SUPPORT_ROBOT||{})[String(c.sheet)];
function supportBox(c,row){const d=supportData(c),x=d?.rows[String(row)];if(!x)return '';return `<div class="support-robot"><span class="face-avatar support-avatar"><img src="assets/support-robot.png" alt=""></span><div class="support-robot-body"><p class="support-robot-label">물리적 지원 로봇</p><div class="support-robot-text">${fragment(x.text,`${c.sheet}:${x.ref}`)}</div></div></div>`}
const restored=(c,ref,text)=>supportData(c)?.restore?.[ref]??text;
// 물리적 지원 로봇(설계안): 원문 복원 셀과 D열 행을 화면 데이터에 반영 (support-robot.js)
(function applySupportRobot(){const S=globalThis.SUPPORT_ROBOT;if(!S||typeof CONTENTS==='undefined')return;
 const roles={B:'teacher',C:'robot',E:'child'},order='BCDE';
 for(const c of CONTENTS){const d=S[String(c.sheet)];if(!d)continue;
  const stages=c.variants.flatMap(v=>v.stages);
  const stageFor=row=>stages.filter(s=>s.row<=row).sort((a,b)=>b.row-a.row)[0];
  const turnFor=row=>{const s=stageFor(row);if(!s)return null;let t=s.turns.find(t=>t.row===row);if(!t){t={row,cells:[],image:null};s.turns.push(t);s.turns.sort((a,b)=>a.row-b.row)}return t};
  for(const [ref,text] of Object.entries(d.restore||{})){
   const col=ref[0],row=Number(ref.slice(1));let hit=false;
   const set=x=>{if(x&&x.ref===ref){x.text=text;hit=true}};
   if(ref==='A2'){c.source=text;continue}
   c.meta.forEach(set);c.notes.forEach(set);
   for(const s of stages){if(s.ref===ref){s.title=text;hit=true}s.context.forEach(set);s.turns.forEach(t=>t.cells.forEach(set))}
   if(!hit&&roles[col]&&text){const t=turnFor(row);if(t){t.cells.push({ref,role:roles[col],text});t.cells.sort((a,b)=>order.indexOf(a.ref[0])-order.indexOf(b.ref[0]))}}
  }
  for(const row of Object.keys(d.rows))turnFor(Number(row));
 }})();
function avatar(role){return `<span class="${role==='teacher'?'teacher-avatar':'face-avatar '+role}"><img src="assets/${role}.png" alt="${names[role]} 얼굴"></span>`}
// 2026-11-27: 글머리 '•' 뒤에 글자가 붙어 있으면 한 칸 띄움 (전체)
const bulletSpace=t=>String(t??'').replace(/•(?=[^\s•])/g,'• ');
function fragment(text,ref){return `<span class="source-fragment" data-source="${esc(ref)}">${esc(bulletSpace(text))}</span>`}
function message(role,html,label=names[role]){return `<div class="message ${role}">${avatar(role)}<div class="content"><p class="name">${label}</p><div class="bubble">${html}</div></div></div>`}
const teacherActivation='소셜로봇과 연결된 어플리케이션에서 콘텐츠 활성화';
const teacherOperation='소셜로봇과 연결된 어플리케이션을 조작하여 로봇 발화가 제시되게 함';
const teacherIntroRefs=['1:B15','2:B15','3:B16','6:B15','7:B15','8:B15','9:B15','10:B15','12:B18','12:B35'];
// 2026-11-27: 교사 칸의 '교사의 발화 (예)' 이하를 박스 밖 바로 아래에 작은 회색 기울임 글씨로 (문장 단위 줄바꿈)
const exampleMark='교사의 발화 (예)';
function teacherBody(text,ref){const i=text.indexOf(exampleMark);return fragment(i<0?text:text.slice(0,i).replace(/\n$/,''),ref)}
function teacherExample(text,ref){const i=text.indexOf(exampleMark);if(i<0||!ref)return '';const gap=text.slice(0,i).endsWith('\n')?'\n':'';
 const lines=text.slice(i).split(/(?<=\n)/);lines[0]=gap+lines[0];
 const splitLong=l=>{if(l.trim().length<=45)return [l];const out=[];let start=0,inner=0;for(let k=0;k<l.length;k++){const ch=l[k];if(ch==='‘')inner++;else if(ch==='’')inner=Math.max(0,inner-1);
  if(!inner&&/[?!.]/.test(ch)&&l[k-1]!=='.'&&l[k+1]!=='.'&&/[ \t]/.test(l[k+1]||'')&&/\S/.test(l[k+2]||'')&&k-start>=20){out.push(l.slice(start,k+2));start=k+2}}out.push(l.slice(start));return out};
 const parts=lines.flatMap(splitLong);
 return '<div class="teacher-example">'+parts.map(x=>fragment(x,ref)).join('')+'</div>'}
function teacher(cell,ref,extra=''){const text=teacherIntroRefs.includes(ref)?cell.text+'\n'+teacherOperation:cell.text.replace(ref==='15:B18'||ref==='15:B22'?/^• /:/$^/,'');return `<div class="setup">${avatar('teacher')}<div class="teacher-copy"><b>교사</b><p style="white-space:pre-line">${ref?teacherBody(text,ref):esc(text)}${extra}</p></div></div>`+teacherExample(text,ref)}
// 동화 속 모험: 도입 첫 교사 박스(16행)와 바로 이어지는 교사 박스(17행)를 하나로 통합 (2026-11-27)
const mergedTeacherRows={'story-03':{16:17},'story-15':{17:18}};
function mergedTeacher(c,t){const next=mergedTeacherRows[c.id]?.[t.row];if(!next)return '';const n=c.variants.flatMap(v=>v.stages).flatMap(s=>s.turns).find(x=>x.row===next)?.cells.find(x=>x.role==='teacher');const r=`${c.sheet}:${n.ref}`;return n?'\n'+fragment(r==='15:B18'||r==='15:B22'?n.text.replace(/^• /,''):n.text,r):''}
const isMergedTeacher=(c,t)=>Object.values(mergedTeacherRows[c.id]||{}).includes(t.row);
// Lossless source segmentation. Incomplete and nested quotation marks stay intact.
// 분기 조건 줄(예: • 엉뚱한 응답 시, • [다칠 것 같다고 말할 때])을 [😢 슬픔을 골랐을 때]와 같은 굵은 제목으로 표시 (2026-11-27)
const branchCondition=/^•[ \t]*(\[[^\]\n]+\]|\([^)\n]*시\)|[^•\n:：\[\]"“”]{1,15}(?: 시| 후|못함))$/;
// 2026-11-27: 닫는 따옴표가 빠진 로봇 발화에 " 추가
const closeQuoteRefs=['10:C31'];
const closeQuote=(ref,t)=>closeQuoteRefs.includes(ref)&&/["“][^"“”]*$/.test(t.trimEnd())?t.replace(/\s*$/,m=>'"'+m):t;
// 2026-11-27: 책읽기 후 토의 활동의 'OO 촉진 질문' 제목을 [ ] 굵은 제목으로 (바 없음)
const questionRe=/^(\s*[^\n•\[]*촉진 질문)([^\n]*\n?)$/;
function questionLabel(text,ref){const m=questionRe.exec(text);if(!m)return '<div class="support">'+fragment(text,ref)+'</div>';return `<div class="condition question-label"><span class="question-title">${fragment(m[1],ref)}</span>${m[2].trim()?`<span class="question-note">${fragment(m[2],ref)}</span>`:fragment(m[2],ref)}</div>`}
// 2026-11-27: 보정본 이미지 (scripts/enhance-images.py, 원본은 assets/workbook에 그대로)
const enhancedImages={'assets/workbook/image5.png':'assets/enhanced/reading-book-cover.png','assets/workbook/image6.png':'assets/enhanced/reading-discussion.png','assets/workbook/image28.png':'assets/enhanced/brushing-prep.png','assets/workbook/image29.png':'assets/enhanced/brushing-practice.png','assets/workbook/image30.png':'assets/enhanced/cleanup-start.png','assets/workbook/image31.png':'assets/enhanced/meal-prep.png','assets/workbook/image35.png':'assets/enhanced/meal-start.png'};
// 2026-11-27: 단계 제목(예: 칫솔질 안내 및 격려, 인사 및 주의 집중)을 [ ] 굵은 제목으로, 바 없이 (전체 활동)
const lyricBubbleRefs=['15:C26'];  // 가사(푸르르르 …)를 로봇 말풍선으로
function isStepLabel(line){const t=line.trim();if(!t||/^[•→※(\[♪“"'‘\-]/.test(t))return false;const title=t.replace(/\s*\[.*\]\s*$/,'');return title.length>0&&title.length<=25&&!/[:：.?!~]/.test(title)}
// 끝 줄이 단계 제목(예: 양치 마무리 안내)이면 분리해서 제목으로, 앞부분은 보조 설명(가사는 로봇 말풍선)
function splitTrailingLabel(src,text){const lines=text.replace(/\n$/,'').split('\n'),last=lines[lines.length-1].trim();
 if(!(lines.length>1&&isStepLabel(last)&&/\s/.test(last)&&/(안내|인사|유도|질문|제시|발화|촉진)$/.test(last)))return null;
 const f=t=>t?`<span class="source-fragment" data-source="${src}">${t}</span>`:'';const body=lines.slice(0,-1).join('\n')+'\n',tail=text.slice(body.length+lines[lines.length-1].length);
 const bodyHtml=lyricBubbleRefs.includes(src)?message('robot',f(body)):`<div class="support">${f(body)}</div>`;
 return bodyHtml+`<div class="condition question-label"><span class="question-title">${f(lines[lines.length-1])}</span>${f(tail)}</div>`}
function labelize(html){return html.replace(/<div class="support"><span class="source-fragment" data-source="([^"]+)">([^<]*)<\/span><\/div>/g,(all,src,text)=>{
 const nl=text.search(/\S/);if(nl<0)return all;const lead=text.slice(0,nl),restAll=text.slice(nl),cut=restAll.indexOf('\n'),first=cut<0?restAll:restAll.slice(0,cut),after=cut<0?'':restAll.slice(cut);
 if(!isStepLabel(first))return splitTrailingLabel(src,text)??all;const frag=t=>t?`<span class="source-fragment" data-source="${src}">${t}</span>`:'';
 const m=/^(.*?)(\s*\[.*\])?(\s*)$/.exec(first),title=m[1],note=m[2]||'',tail=m[3]||'';
 const afterLines=after.replace(/^\n/,''),nlOnly=after.startsWith('\n')?'\n':'';
 return `<div class="condition question-label">${frag(lead)}<span class="question-title">${frag(title)}</span>${note?`<span class="question-note">${frag(note)}</span>`:''}${frag(tail+nlOnly)}</div>`+(afterLines.trim()?(splitTrailingLabel(src,afterLines)??`<div class="support">${frag(afterLines)}</div>`):frag(afterLines))})}
function robotParts(raw){
 const parts=[];let continuation=false,song=false;
 for(const line of raw.match(/[^\n]*\n|[^\n]+$/g)||[]){
  for(const text of line.split(/(→)/)){
   if(!text)continue;const trim=text.trim(),quoted=text.search(/["“]/);
   const instruction=/^[•\s]*(위치|소품|표정|동작|신호|행동|대기)\s*:|^\s*※|^\s*\[[^\]]+\]\s*$/.test(text);
   if(instruction){continuation=false;song=false;parts.push({kind:trim.startsWith('[')?'condition':'support',text});continue}
   if(continuation&&!/^\s*["“•\[]/.test(text)&&!/노래|안내|격려|발화|질문|대기|→/.test(trim)){
    parts.push({kind:'speech',text});if(/["”]\s*$/.test(text))continuation=false;
   }else if(quoted>=0){
    if(quoted>0)parts.push({kind:'support',text:text.slice(0,quoted)});
    const speech=text.slice(quoted),end=Math.max(speech.lastIndexOf('”'),speech.lastIndexOf('"'));
    if(end>0){parts.push({kind:'speech',text:speech.slice(0,end+1)});if(end+1<speech.length)parts.push({kind:'support',text:speech.slice(end+1)});continuation=false}
    else {parts.push({kind:'speech',text:speech});continuation=true}song=false;
   }else if(/^\s*♪/.test(text)){song=true;continuation=false;parts.push({kind:'support',text})}
   else if(/노래|안내|격려|발화|질문|대기|→/.test(trim)){song=false;continuation=false;parts.push({kind:'support',text})}
   else parts.push({kind:(continuation||song)&&trim?'speech':'support',text});
  }
 }
 const merged=[];for(const p of parts){const prev=merged.at(-1);if(prev?.kind===p.kind)prev.text+=p.text;else merged.push({...p})}return merged;
}
const dayAcknowledgments={
 "14:C29": "네 이야기를 들려줘서 고마워!",
 "14:C38": "그랬구나! 잘 들었어.",
 "14:C43": "누구랑 놀았는지 알려줘서 고마워!",
 "14:C48": "네가 누구랑 노는 걸 좋아하는지 알겠어.",
 "14:C53": "내일 하고 싶은 놀이를 알려줘서 고마워!",
 "14:C58": "누구랑 놀고 싶은지 잘 들었어.",
 "14:C63": "이야기를 더 들려줘서 고마워!"
};
function robot(cell,ref,child){
 if(ref==='16:C19')return child;
 if(ref==='16:C18')return '<div class="support">'+fragment(cell.text.split('\n')[0],ref)+'</div>'+child;
 if(ref==='14:C23'||ref==='14:C33'||ref==='14:C62')return child;
 const acknowledgment=dayAcknowledgments[ref];
 if(acknowledgment)return message('robot',fragment('"'+acknowledgment+'"\n"다 이야기했으면 파란색 버튼을 눌러줄래"',ref))+child;
 if(['13:C35','13:C38','13:C41'].includes(ref)){
  const [label,...questions]=cell.text.split('\n');
  return questionLabel(label+'\n',ref)
   +message('robot',fragment(questions.map(text=>text.replace(/^- /,'')).join('\n\n'),ref))+child;
 }
 if(ref==='12:C20'){
  const [label,...lines]=cell.text.split('\n');
  return '<div class="support">'+fragment(label+'\n',ref)+'</div>'
   +message('robot',fragment(lines.map(line=>line.replace(/^- /,'')).join('\n'),ref))+child;
 }
 if(ref==='10:C32')return message('robot',fragment("\"함께 정리해볼까\"\n• 불이 나면 어른들에게 바로 알려요!\n• 코와 입을 막고 몸을 낮춰서 계단으로 이동해요!\n• 엘리베이터는 절대 타지 않아요!\n• 선생님이랑 항상 함께 대피해요!",ref))
  +message('robot',fragment("\"여기 내가 이것들을 정리한 안내문을 가져왔어! 집에 갈 때 가져가서 부모님께도 보여드리자!\"\n\"부모님이랑 같이 한 번 더 읽어보면 우리 모두 더 안전해질 수 있어!\"",ref))
  +'<figure class="source-figure fire-handout"><a href="assets/fire-safety/handout.png" target="_blank" rel="noopener"><img src="assets/fire-safety/handout.png" alt="화재 안전 수칙 안내문" width="302" height="433" loading="lazy"></a></figure>'
  +child
  +message('robot',fragment("\"우리 모두 이것들을 잘 지켜서 안전하게 지내자! 안녕!\"",ref));
 if(ref==='9:C36')return message('robot',fragment("\"다음과 같은 것들을 이야기 나누었지?\"\n•밥 먹기 전, 화장실 다녀온 후에는 손을 깨끗이 씻어요!\n•추울 때, 아플 때는 마스크를 해요! 몸이 아프면 선생님이나 부모님께 바로 말씀드려요!\n•약은 꼭 어른이랑 같이 먹어요! 모르는 약은 절대 혼자 먹지 않아요!",ref))
  +message('robot',fragment("\"그럼 우리 건강한 생활을 위해 우리가 해야할 것을 그림으로 그려볼까? 이건 '리쿠' 꾸미기 도안이야! 여기에 손 씻는 모습, 마스크 쓴 모습도 그려도 좋아!\"",ref))
  +'<figure class="source-figure health-template"><a href="assets/health/liku-template.png" target="_blank" rel="noopener"><img src="assets/health/liku-template.png" alt="리쿠를 건강하게 만들어줘요 꾸미기 도안" width="268" height="340" loading="lazy"></a></figure>'
  +child
  +message('robot',esc('"너희들 너무 멋지게 그렸는걸! 그럼 이런 것들을 잘 지키자! 약속할 수 있니?"'))
  +message('child',esc('"약속!"/ 손들기'))
  +message('robot',esc('"좋아! 오늘 너무 즐거운 시간을 보냈어. 우리 다음에 또 봐! 안녕!"'))
  +message('child',esc('"안녕!" / 손 흔들기'));
 if(ref==='9:C23')return message('robot',fragment('"혹시 약을 먹어본 적 있니? 언제 먹어봤니?"',ref))
  +message('child',esc('"있어" / "감기 걸려서" / "먹어봤는데 너무 쓴맛이 나요"'))
  +child;
 if(ref==='9:C17')return message('robot',fragment('"우리 몸이 건강해야 신나게 놀 수 있잖아! 나랑 같이 건강 지킴 방법에 대해 알아보자!"',ref))
  +'<div class="support">'+fragment('• 즐거운 음악 재생',ref)+'</div>'+child;
 if(ref==='8:C16')return message('robot',fragment('"안녕~ 얘들아! 오늘 야외 활동 하러 나가는 날이구나!"',ref))
  +message('child',esc('"맞아" "응!" "우리 오늘 야외 활동 가는데"'))
  +message('robot',fragment('"그런데 밖에 나가기 전에 나랑 이야기 나눠볼래? 밖에서 안전하게 다니는 방법에 대해 같이 생각해보자!"',ref))
  +'<div class="support">'+fragment(' (즐거운 음악 재생)',ref)+'</div>'
  +child;
 const source=ref==='17:C30'?cell.text.replace('오늘 점심도 맛있게 먹자!','오늘 점심도 맛있게 먹자!"').replace('선생님, 감사합니다!','선생님, 감사합니다!"'):ref==='2:C17'?cell.text.replace('• 카드 제시: 감정 씨앗 카드 제시 (화남😠 / 속상함😢 / 잘 모르겠음😶)\n',''):cell.text;
 const classroomClosing=["\"오늘 친구들이 정말 중요한 것들을 잘 이야기해줬어! 우리 교실에서 다치지 않고 안전하게 생활하기 위한 올바른 행동들을 다시 정리해볼까\"", "\"교실에서 뛰어다니지 않아요! 책상이나 의자 위에 올라가지 않아요! 세면대에서는 세수, 양치만 해요!\"", "\"그럼 이 약속들을 그림으로 그려서 약속판을 만들어보자!\""];
 const outdoorClosing=["\"오늘 너희들이 정말 중요한 것들을 잘 이야기해줬어!\"", "\"인도로만 걸어요! 차도로 뛰어들지 않아요! 선생님, 친구들과 항상 함께 이동해요! 길을 잃으면, 주변 어른에게 우리 유치원 이름을 말하고 도움을 요청해요!\"", "\"여기 약속판을 봐볼래. 우리가 이야기한 것들이 있어\"", "\"우리 안전한 야외 활동을 위해 이 행동들을 잘 지킬 수 있겠니? 그럼 야외 활동 안전하고 재미있게 잘 하고 와! 안녕~\""];
 const mealCue=ref==='17:C24'?'“자리에 앉을 때는':ref==='17:C30'?'“꼭꼭 씹어서':'';
 const parts=mealCue?source.split(new RegExp('('+mealCue+'[^\\n]*\\n)')).flatMap(robotParts):ref==='17:C25'?robotParts(source.replace(/^※ 가사는 서울대 원본 파일 참조\n/gm,'')):ref==='16:C23'?source.match(/[^\n]+\n?/g).flatMap(robotParts):ref==='8:C31'?outdoorClosing.map(text=>({kind:'speech',text})):ref==='7:C32'?[...classroomClosing.map(text=>({kind:'speech',text})),...robotParts(source.slice(source.indexOf(' →')))]:ref==='6:C31'?["\"오늘 우리 정말 중요한 것들을 이야기했어! 자, 우리 이제 올바른 행동을 하기로 같이 약속해볼까?\"",
  "\"가위, 칼, 유리 같은 날카로운 물건은 휘두르거나 던지지 않아요! 꼭 써야 할 때는 어른과 함께 조심해서 사용해요. 이 카드들을 보면서 나랑 같이 약속하자! 약속!\"",
  "\"오늘 이야기 잘 들어줘서 고마워, 안전하게 놀자! 안녕~\""].map(text=>({kind:'speech',text})):robotParts(source);let output='',inserted=false;
 parts.forEach((p,n)=>{
 const text=p.kind==='speech'?closeQuote(ref,ref==='1:C39'?p.text.replace('고마워! 안녕','고마워!'):p.text):p.text.replace(/(^[• \t]*|[,\[][ \t]*)(동작|표정)(?=[ \t]*[:：])/gm,'$1로봇 $2').replace(/(^|→)[ \t]*(?:•[ \t]*)?대화[ \t]*[:：][ \t]*/gm,'$1');
 if(ref==='1:C29'&&text.trim()==='※ "그저그래"를 고른 경우, 이 씬에서 활동이 종료됩니다 (Scene 4·5 진행하지 않음)')return;
 if(ref==='1:C33'&&text.trim()==='※ 기쁨 경로는 이 씬으로 활동이 종료됩니다 (Scene 5로 이어지지 않음)')return;
 let displayText=ref==='3:C23'?text.replace('• 위치: 유아들 앞 이야기 진행 위치','• 로봇 위치: 유아들 앞 이야기 진행'):text;
 if(ref==='1:C25'&&p.kind==='support')displayText=displayText.replace(/[ \t]*→[ \t]*$/,'');
 if((ref==='15:C22'||ref==='15:C26')&&p.kind==='support')displayText=displayText.replaceAll('[노래 예시: 새로 제작 예정]','[노래 예시]').replaceAll(' (신규 가사 초안)','');
 if(ref==='4:C16'&&p.kind==='support')displayText=displayText.replace(/(• (?:수용 반응|무반응) 시) 대화:/g,'$1');
 if(ref==='4:C34'&&p.kind==='support')displayText=displayText.replace('• 아동 반응 후 대화:','• 아동 반응 후');
 if(ref==='6:C21'&&p.kind==='support')displayText=displayText.replace('[적절한 대답]','적절한 응답 시').replace('[침묵]','응답하지 못함').replace('[엉뚱한 대답]','엉뚱한 응답 시');
 if(ref==='7:C16'&&p.kind==='speech')displayText=displayText.replace('친구들이 있다는 얘기를','친구들이 있다는 이야기를');
 if((ref==='7:C22'||ref==='7:C28'||ref==='7:C33')&&p.kind==='support'&&text.trim()==='•')return;
 if(ref==='8:C20'&&p.kind==='speech')displayText=displayText.replace(' 한 명씩 말해줘!','');
 if(ref==='8:C21'&&p.kind==='speech')displayText=displayText.replace('선생님이랑 같이 건너야 해.','선생님이랑 같이 건너야 하지. 잘 알고 있네!');
 if(ref==='8:C25'&&p.kind==='speech')displayText=displayText.replace('야외 활동하다가','야외 활동을 하다가');
 if(ref==='8:C26'&&p.kind==='speech')displayText=displayText.replace('많이 걱정하겠지?','많이 걱정하시겠지?');
 if(ref==='8:C27'&&p.kind==='speech')displayText=displayText.replace('도와달라고 해야 해!','도와달라고 하자!');
 if(ref==='8:C27'&&p.kind==='support'&&text.trim()==='•')return;
 if(ref==='9:C24'&&p.kind==='support'&&text.trim()==='• [침묵/모름]'){
  output+=message('robot',esc('"그럼 약은 어떻게 먹어야 할까? 아무 약이나 막 먹어도 될까?"'));
  output+=message('child',esc('"아니요" / "약국에서 준 것만" / "엄마가 주시는데"'));
  return;
 }
 if(ref==='9:C24'&&p.kind==='speech'&&displayText.includes('약은 꼭 어른이랑 같이 먹어야 해! 혼자 먹으면 안 돼.')){
  output+='<div class="condition branch-condition">[내 것, 부모님 언급]</div>';
  displayText=displayText.replace('약은 꼭 어른이랑 같이 먹어야 해! 혼자 먹으면 안 돼.','맞아. 약은 내것으로 부모님이 주시는 것만 먹어야 해.');
 }
 if(ref==='10:C16'&&p.kind==='speech')displayText=displayText.replace('리쿠가 알려주는','내가 알려주는');
 if(ref==='10:C20'&&p.kind==='speech')displayText=displayText.replace('리쿠 친구가 그림을 가져왔어. 같이 봐봐!','여기 이걸 함께 볼래.');
 if(ref==='10:C21'&&p.kind==='support'&&text.trim()==='• [불이 났어요]')return;
 if(ref==='10:C26'&&p.kind==='speech')displayText=displayText.replace('꼭 계단으로 이동해야 해.','꼭 계단으로 이동해야 해. 왜냐하면 불이 나면 엘리베이터가 멈춰서 갇힐 수 있거든');
 if(ref.startsWith('11:')&&displayText==='대기')displayText='→ 아이들 자유발화 대기';
 if(/^1[3-7]:/.test(ref)&&/^(응답 )?대기$/.test(displayText))displayText='→ 아이들 자유발화 대기';
 if(ref==='12:C19'&&p.kind==='speech')displayText=displayText.replace('말해 보자. 내가 먼저 해볼게!”','말해 보자."');
 if(ref==='14:C21'&&p.kind==='speech')displayText=displayText.replace('파란색 화살표 버튼','빨간색 화살표 버튼');
 if(ref==='15:C22'&&p.kind==='speech'&&p.text.startsWith('“윗니를 닦아볼까?'))output+=message('child',esc('양치를 함 / 노래를 함께 흥얼거리기도 함'));
 // 2026-11-27: [로봇 표정: …, 로봇 동작: …] 줄은 제목이 아니라 바 있는 작은 회색 보조 설명(• 항목)으로
 const am=p.kind==='condition'&&/^(\s*)\[(로봇 (?:표정|동작)[^\]\n]*)\](\s*)$/.exec(displayText);
 if(am){const hide=t=>t?`<span class="hide">${fragment(t,ref)}</span>`:'';output+=`<div class="support action-note">${hide(am[1]+'[')}${am[2].split(/(, )(?=로봇 )/).map((x,i)=>i%2?hide(x):`<span class="action-item">${fragment(x,ref)}</span>`).join('')}${hide(']'+am[3])}</div>`;return}
 if(p.kind==='support'&&ref.startsWith('14:')&&/^\s*(인사|규칙 안내|버튼 사용 연습)\s*$/.test(displayText)){const lead=displayText.match(/^\s*/)[0],body=displayText.trim(),tail=displayText.slice(lead.length+body.length);output+=`<div class="condition question-label">${lead?fragment(lead,ref):''}<span class="question-title">${fragment(body,ref)}</span>${tail?fragment(tail,ref):''}</div>`;return}
 const qm=p.kind==='support'&&questionRe.test(displayText);
 if(qm){output+=questionLabel(displayText,ref);return}
 const branch=p.kind==='support'&&branchCondition.test(displayText.trim());if(branch)displayText=displayText.replace(/^(\s*)•[ \t]*/,'$1');
 const html=fragment(ref==='3:C26'?displayText.replace('• 로봇 동작: 1~2명의 발화를 기다림','• 로봇: 1~2명의 발화를 기다림'):displayText,ref);output+=!p.text.trim()?html:p.kind==='speech'?message('robot',html):`<div class="${branch?'condition branch-condition'+(/^[\s]*[\[(]/.test(displayText)?'':' add-brackets'):p.kind==='condition'?'condition':/^[•\s]*(대화:)?\s*$/.test(p.text)?'dialogue-label':'support'}">${html}</div>`;
 if(ref==='8:C31'&&n===2)output+='<figure class="source-figure outdoor-board"><a href="assets/outdoor-safety/promise-board.png" target="_blank" rel="noopener"><img src="assets/outdoor-safety/promise-board.png" alt="야외 안전 수칙 약속판" width="828" height="583" loading="lazy"></a></figure>';
 if(ref==='7:C32'&&n===2)output+=illustrationPair('classroom-safety',classroomBoards);
 if(ref==='6:C31'&&n===1)output+=illustrationPair('play-safety',safetyPromiseCards);
 if(ref==='10:C21'&&p.kind==='speech'&&p.text.includes('불이 나는 걸 보면 어떻게 해야 할까?'))output+=message('child',esc('"도망가야 해요" / "대피해요" / "선생님한테 말해요" / "119에 전화해요"'));
 if(ref==='10:C26'&&p.kind==='speech'&&p.text.includes('엘리베이터는 절대'))output+=message('child',esc('"그렇구나" / "알았어요"'));
 if(ref==='10:C20'&&p.kind==='speech')output+='<figure class="source-figure fire-scene"><a href="assets/fire-safety/fire-scene.png" target="_blank" rel="noopener"><img src="assets/fire-safety/fire-scene.png" alt="불과 연기가 보이는 방 안의 리쿠" width="338" height="419" loading="lazy"></a></figure>';
 if(ref==='16:C23'&&p.kind==='speech'){
  if(p.text.includes('바닥에 남겨진 장난감들의 집을 모두모두 찾아주자!'))output+=message('child',esc('열심히 장난감을 정리함'));
  if(p.text.includes('수리수리 반짝반짝한 교실아 나타나라 얍!'))output+=message('child',esc('로봇 말을 따라함 / "출동!" / "얍!"'));
 }
 if(mealCue&&p.kind==='speech'&&p.text.startsWith(mealCue)){
  output+=message('child',esc(ref==='17:C24'?'"알겠어요" / 엉덩이를 의자 안쪽으로 붙여 앉음':'"좋아요" / "맛있겠다"'));
 }
 if(ref==='17:C25'&&p.kind!=='speech'){
  const lyrics=text.includes('[노래 예시: 나는 콩]')?`앗 뜨꺼
나는 콩 나는 콩
동글동글 동글해서
떼구르르 굴러다니다
후라이팬에 들어갔었지
그런데 왠일일까 그런데 왠일일까
어? 어? 뜨거워`:text.includes('[노래 예시: 멋쟁이 토마토]')?`울퉁불퉁 멋진 몸매에
빠알간 옷을 입고
새콤달콤 향기 풍기는
멋쟁이 토마토 토마토
나는야 주스될거야 꿀꺽
나는야 케찹될거야 찍
나는야 춤을 출거야 헤이
뽐내는 토마토 토마토`:'';
  if(lyrics)output+='<div class="support meal-lyrics">'+esc(lyrics)+'</div>';
 }
 if(child&&!inserted&&/발화 대기|응답 대기/.test(p.text)&&parts.slice(n+1).some(x=>x.kind==='speech')){output+=child;inserted=true}});
 return output+(!inserted&&child?child:'');
}
const heartCards=[['happy','기쁘다',248,322],['angry','화가난다',252,317],['anxious','불안하다',244,322],['sad','슬프다',258,322],['calm','편안하다',248,320]];
const seedCards=[['angry','화가나요',234,319],['upset','속상해요',250,321],['unsure','잘 모르겠어요',263,326]];
function emotionCards(folder,cards){
 return `<div class="emotion-cards">${cards.map(([file,alt,width,height])=>`<img src="assets/${folder}/${file}.png" alt="${alt}" width="${width}" height="${height}" loading="lazy">`).join('')}</div>`;
}
const fairyTaleRaceScenes=[
  ['rabbit-asleep','토끼가 잠든 사이 앞서가는 거북이',364,271],
  ['rabbit-awake','잠에서 깬 토끼와 결승선에 가까워진 거북이',361,274]
 ];
const littleJudgeChoices=[
 ['candy-shop','사탕 가게를 바라보는 아이',384,292],
 ['choices','A와 B 선택 카드',398,288]
];
const littleJudgeHelp=[
 ['helping-grandfather','넘어진 할아버지에게 달려가는 아이',403,299],
 ['help-choices','A와 B 선택 카드',398,288]
];
const safetyPromiseCards=[
 ['knife-scissors','칼과 가위에 금지 표시가 있는 카드',514,254],
 ['glass-needle','깨진 유리와 바늘에 금지 표시가 있는 카드',514,255]
];
const classroomBoards=[
 ['promise-board','교실 안전 수칙 세 가지가 담긴 약속판',399,526],
 ['warning-card','위험한 행동을 알리는 삼각형 표지',366,480]
];
function illustrationPair(folder,scenes){
 return `<figure class="source-figure race-scenes${folder!=='fairy-tale'?' compact-illustrations':''}">${scenes.map(([file,alt,width,height])=>`<a href="assets/${folder}/${file}.png" target="_blank" rel="noopener"><img src="assets/${folder}/${file}.png" alt="${alt}" width="${width}" height="${height}" loading="lazy"></a>`).join('')}</figure>`;
}
function turn(t,c){const get=role=>t.cells.find(x=>x.role===role),b=get('teacher'),r=get('robot'),e=get('child'),ref=x=>`${c.sheet}:${x.ref}`;
 let childText=e?.text;
 if(c.id==='story-01'&&e?.ref==='E17')childText='인사함';
 if(c.id==='story-02'&&e?.ref==='E44')childText=childText.replace('조금 괜찮아요.','조금 괜찮아.');
 if(c.id==='story-03'&&e?.ref==='E19')childText=childText.replace('네—!!','네~!!');
 if(c.id==='story-08'&&e?.ref==='E16')childText='"그래" / 고개 끄덕임';
 if(c.id==='story-09'&&e?.ref==='E36')childText='도안에 리쿠 꾸미기(손 씻는 모습, 마스크 등)';
 if(c.id==='story-10'&&e?.ref==='E20')childText='"불이 나는 것 같아요"';
 if(c.id==='story-10'&&e?.ref==='E25')childText=childText.replace('엘리베이터 타요?','엘리베이터 타고 도망가요');
 if(c.id==='story-10'&&e?.ref==='E32')childText='"그래" / "좋아요" / "알았어요" / "약속!"';
 if(c.id==='story-11'&&e)childText=childText.replace(/^•\s*/,'').replace('"안녕!" 손 흔들기','"안녕!" / 손 흔들기');
 if(/^story-1[2-7]$/.test(c.id)&&e)childText=childText.replace(/^•[ \t]*/gm,'');
 if(c.id==='story-16'&&e?.ref==='E23')childText=childText.replace('정리 행동을 지속함','정리를 계속함');
 if(c.id==='story-16'&&e?.ref==='E27')childText=childText.replace('"다 했어요!" / 박수','"다 했어요!" / "깨끗해졌어요!" / 박수');
 const child=e?message('child',fragment(childText,ref(e))):'';
 let response=child;
 if(c.id==='story-14'&&e?.ref==='E67')response+=message('child',esc('"나도 즐거웠어" / "우리 또 만나!" / "안녕!"'));
 if(c.id==='story-09'&&r?.ref==='C31'){
  response=message('robot',esc('"그리고 만약 너희가 약통을 발견했어. 그런데 너무 궁금한거야 어떤 맛이 날까. 그래서 어른이 보지 않을 때, 혼자 약을 먹으면 어떻게 될까?"'))
   +'<div class="support">→ 아이들 자유발화 대기</div>'
   +message('child',esc('"갑자기 배가 아플 수 있어요" / "열이 날 수 있어요"'))
   +'<div class="condition branch-condition">[몸이 더 아파요]</div>'
   +message('robot',esc('"맞아! 모르는 약을 혼자 먹으면 몸이 더 아플 수 있어. 약은 어른들이 너희에게 주시는 것으로 먹어야 해!"'))+child;
 }
 if(c.id==='story-09'&&r?.ref==='C24')response=message('robot',esc('"너희들이 너무 잘 알고 있구나!"'))+child;
 if(c.id==='story-05'&&r?.ref==='C33')response=message('child',esc('• "할아버지를 도와드려야 해요."\n• "주변 어른에게 달려가서 알려요."'));
 if(c.id==='story-03'&&r?.ref==='C47')response=message('child','생각을 이야기함','아동');
 if(c.id==='story-01'&&r?.ref==='C21')response=emotionCards('emotion-cards',heartCards)+child;
 if(c.id==='story-02'&&r?.ref==='C16')response='<div class="support">• 카드 제시: 감정 씨앗 카드 제시</div>'+emotionCards('emotion-seeds',seedCards)+child;
 if(c.id==='story-03'&&r?.ref==='C32')response=illustrationPair('fairy-tale',fairyTaleRaceScenes)+child;
 if(c.id==='story-05'&&r?.ref==='C23')response=illustrationPair('little-judge',littleJudgeChoices)+child;
 if(c.id==='story-05'&&r?.ref==='C35')response=illustrationPair('little-judge',littleJudgeHelp)+child;
 const endingImage=c.id==='story-05'&&{
  C39:{file:'reward',alt:'할아버지가 아이에게 큰 사탕을 선물하는 장면'},
  C40:{file:'missing-candy',alt:'사탕이 줄어든 것을 알아차린 할아버지와 아이'}
 }[r?.ref];
 if(endingImage){
  const path=`assets/little-judge/${endingImage.file}.png`;
  response=`<figure class="source-figure judge-ending"><a href="${path}" target="_blank" rel="noopener"><img src="${path}" alt="${endingImage.alt}" loading="lazy"></a></figure>`+child;
 }
 const raceImage=c.id==='story-03'&&{
  C23:{file:'race-start',alt:'출발선에 선 토끼와 거북이'},
  C38:{file:'race-finish',alt:'토끼보다 먼저 결승선을 통과한 거북이'}
 }[r?.ref];
 const bookCover=c.id==='story-13'&&t.row===17;
 const closing=c.id==='story-13'&&t.row===46
  ?message('robot',esc('"오늘 나와 함께 한 시간 어땠니?"'))
   +message('child',esc('"좋았어요" / "재밌었어요"'))
   +message('robot',esc('"나도 오늘 너희와 토의 활동에 참여해서 좋았어. 그럼 다음에 또 만나자! 안녕!!"'))
  :'';
 const image=raceImage?`assets/fairy-tale/${raceImage.file}.png`:(enhancedImages[t.image]??t.image);
 return labelize(`<div class="turn" data-row="${t.row}">${closing}${b&&!isMergedTeacher(c,t)?teacher(b,ref(b),mergedTeacher(c,t)):''}${r?robot(r,ref(r),supportBox(c,t.row)+response):supportBox(c,t.row)+response}${image?`<figure class="source-figure${raceImage?' race-illustration':''}${bookCover?' book-cover':''}${c.id==='story-17'&&t.row===18?' meal-prep':''}${c.id==='story-17'&&t.row===29?' meal-start':''}${c.id==='story-16'&&t.row===18?' cleanup-start':''}${c.id==='story-15'&&t.row===18?' brushing-prep':''}${c.id==='story-15'&&t.row===22?' brushing-practice':''}"><a href="${image}" target="_blank" rel="noopener"><img src="${image}" alt="${raceImage?.alt??'그림'}" loading="lazy"></a></figure>`:''}</div>`)}
function moveChildResponse(turns,from,to,edit=text=>text){
 const response=turns.find(t=>t.row===from)?.cells.find(cell=>cell.role==='child');
 if(!response||!turns.some(t=>t.row===to))return turns;
 return turns.map(t=>{
  if(t.row===from)return {...t,cells:t.cells.filter(cell=>cell!==response)};
  if(t.row===to)return {...t,cells:[...t.cells,{...response,text:edit(response.text)}]};
  return t;
 });
}
function judgeEndingTurns(turns){
 const response=turns.find(t=>t.row===39)?.cells.find(cell=>cell.ref==='E39');
 const separator=' "할아버지가 슬퍼요."';
 if(!response?.text.includes(separator)||!turns.some(t=>t.row===40))return turns;
 const split=response.text.indexOf(separator);
 return turns.map(t=>{
  if(t.row===39)return {...t,cells:t.cells.map(cell=>cell===response?{...cell,text:cell.text.slice(0,split)}:cell)};
  if(t.row===40)return {...t,cells:[...t.cells,{...response,text:'•'+response.text.slice(split)}]};
  return t;
 });
}
function stage(s,c){
 let turns=s.turns;
 if(c.id==='story-10'&&s.ref==='A22')turns=turns.filter(t=>t.row!==27);
 if(c.id==='story-09'&&s.ref==='A18')turns=turns.filter(t=>t.row!==25&&t.row!==26);
 if(c.id==='story-06')turns=turns.filter(t=>t.row!==27);
 if(c.id==='story-05'&&s.ref==='A36')turns=judgeEndingTurns(turns);
 if(c.id==='story-02'&&s.ref==='A24')turns=moveChildResponse(turns,27,30,text=>text.replace('B가 내 장난감을','친구가 내 장난감을'));
 if(c.id==='story-03'&&s.ref==='A28')turns=moveChildResponse(turns,32,33);
 if(c.id==='story-05'&&s.ref==='A30')turns=moveChildResponse(turns,33,35);

 const context=s.context.map(x=>({...x,text:restored(c,x.ref,x.text)})).map(x=>{
  if(c.id==='story-09'&&x.ref==='B28')return {...x,text:'건강 지킴 행동을 하지 않았을 때, 특히 마스크를 하지 않았을 때, 모르는 약을 혼자 먹었을 때의 결과를 예측하게 한다'};
  if(c.id==='story-09'&&x.ref==='B29')return {...x,text:'소셜 로봇이 구체적인 상황을 제시하고 결과를 예측하도록 유도한다.'};
  if(c.id==='story-09'&&x.ref==='B19')return {...x,text:x.text.replace('자연스럽게 도입한다','자연스럽게 익힐 수 있도록 한다')};
  if(c.id==='story-05'&&x.ref==='B14')return {...x,text:x.text.replace('판사 놀이/모험 안내자처럼','판사 놀이/모험 안내자로')};
  if(c.id==='story-03'&&x.ref==='B15')return {...x,text:x.text.replace(' 교사가 소셜 로봇을','\n교사가 소셜 로봇을')};
  if(c.id==='story-04'&&x.ref==='B25')return {...x,text:x.text.replace(' (질문 → 선택 → 확인 → 시작 선언)','\n(질문 → 선택 → 확인 → 시작)')};
  if(c.id==='story-04'&&x.ref==='B26')return {...x,text:x.text.replace(/^Scene 2에서 /,'')};
  if(c.id==='story-04'&&x.ref==='B38')return {...x,text:x.text.replace(/^Scene 4에서 /,'')};
  if(c.id==='story-04'&&x.ref==='B19')return {...x,text:x.text.replace(/^Scene 1에서 /,'')};
  return x;
 });
 if(c.id==='story-13'&&s.ref==='A14')context.push(...c.meta.filter(x=>x.ref==='C9').map(x=>({...x,label:'장소·시점'})));
 const dayIntro=(c.id==='story-14'&&s.ref==='A15')||(/^story-1[5-7]$/.test(c.id)&&s.ref==='A14');
 if(dayIntro)context.push({...c.meta.find(x=>x.ref==='C9'),label:'장소·시점'});
 const dayDetails=dayIntro?`<div class="context day-details">${c.meta.filter(x=>['C10','C11'].includes(x.ref)).map(x=>c.id==='story-17'&&x.ref==='C10'?{...x,text:x.text.replace(/^소셜로봇: /,'')}:x).map(x=>`<b>${esc(x.label)}</b><p>${c.id==='story-14'&&x.ref==='C11'&&x.text.includes(' (')?fragment(x.text.slice(0,x.text.indexOf(' (')+1),`${c.sheet}:${x.ref}`)+'<br>'+fragment(x.text.slice(x.text.indexOf(' (')+1),`${c.sheet}:${x.ref}`):fragment(x.text,`${c.sheet}:${x.ref}`)}</p>`).join('')}</div>`:'';
 // 2026-11-27: 책읽기 후 토의 활동도 양치지도처럼 '로봇 역할'을 회색 박스로
 const readingRole=c.id==='story-13'&&s.ref==='A14'?`<div class="context day-details">${c.meta.filter(x=>x.ref==='C10').map(x=>`<b>${esc(x.label)}</b><p>${fragment(x.text,`${c.sheet}:${x.ref}`)}</p>`).join('')}</div>`:'';
 let title=s.title.replace(/^Scene \d+\.\s*/,'');
 if(c.id==='story-06')title=title.replace('이야기나누기(위험 행동 결과 예측)','위험 행동 결과 예측');
 if(c.id==='story-07'&&['A17','A23'].includes(s.ref))title=title.replace(/^이야기 나누기 - /,'');
 if(c.id==='story-06'&&s.ref==='A17')title='놀이 시 위험한 행동 탐색 (0:20-1:30)';
 if(c.id==='story-08'&&s.ref==='A17')title='이동 안전 탐색 (0:20-1:30)';
 if(c.id==='story-08'&&s.ref==='A22')title='위험 행동의 결과 예측 (1:30-3:30)';
 if(c.id==='story-09'&&s.ref==='A18')title='건강 지킴 행동 탐색 (0:20-0:50)';
 if(c.id==='story-09'&&s.ref==='A27')title='건강 지킴 행동을 안 했을 때 결과 예측 (1:30-3:30)';
 if(c.id==='story-10'&&s.ref==='A17')title='화재 시 안전 행동 탐색 (0:20~1:30)';
 if(c.id==='story-10'&&s.ref==='A22')title='위험 행동의 결과 예측 (1:30~3:30)';
 if(c.id==='story-11'&&['A39','A70'].includes(s.ref))title='정리/마무리 (9:00-10:00)';
 const displayTitle=c.id==='story-01'&&s.ref==='A35'?title.replace('감정 변화 확인 및 마무리','감정 변화 확인').replace('경로만 진행   (','경로 ('):title;
 const medicineStart=c.id==='story-09'&&s.ref==='A18'?turns.findIndex(t=>t.row===23):-1;
 const mainTurns=medicineStart<0?turns:turns.slice(0,medicineStart);
 const medicineStage=medicineStart<0?'':`<div class="stage"><div class="stage-heading"><h3>약 복용시 건강 지킴 행동 탐색 (0:50-1:30)</h3></div><div class="transcript">${turns.slice(medicineStart).map(t=>turn(t,c)).join('')}</div></div>`;
 return `<div class="stage"><div class="stage-heading"><h3>${fragment(displayTitle,`${c.sheet}:${s.ref}`)}</h3><div class="context${dayIntro||(c.id==='story-13'&&s.ref==='A14')?' day-intro-context':''}">${context.map(x=>`<b>${esc(x.label)}</b><p>${fragment(x.text,`${c.sheet}:${x.ref}`)}</p>`).join('')}</div>${dayDetails}${readingRole}</div><div class="transcript">${(c.id==='story-04'||c.id==='story-05')&&s.ref==='A12'?teacher({text:teacherActivation+'\n'+teacherOperation}):''}${mainTurns.map(t=>turn(t,c)).join('')}</div></div>${medicineStage}`}
function heartCardClosing(){
 return `<div class="stage"><div class="stage-heading"><h3>활동 소감 나누기 및 작별 인사</h3></div><div class="transcript">${message('robot','오늘 나와 함께 한 활동 어땠니?')}${message('child','활동 소감을 이야기함')}${message('robot','나는 오늘 너와 함께 오늘 기분에 대해 이야기를 나눠 너무 좋았어. 그럼 우리 다음에 또 만나자! 안녕!')}${message('child','인사함')}</div></div>`;
}
function variant(v,c,vi){return `${v.title?`<h2 class="variant-title">${fragment(v.title,`${c.sheet}:${v.ref}`)}</h2>`:''}${['도입','전개','마무리'].map((phase,pi)=>`<section class="story-scene" aria-labelledby="phase-${vi}-${pi}"><div class="scene-heading"><h2 id="phase-${vi}-${pi}">${phase}</h2></div>${v.stages.filter(s=>s.phase===phase).map(s=>stage(s,c)).join('')}${c.id==='story-01'&&phase==='마무리'?heartCardClosing():''}</section>`).join('')}`}
const categories=()=>[...new Set(CONTENTS.map(c=>c.category))];
function options(id){return categories().map(cat=>`<optgroup label="${esc(cat)}">${CONTENTS.filter(c=>c.category===cat).map(c=>`<option value="${c.id}" ${c.id===id?'selected':''}>${c.number}. ${esc(c.title)}</option>`).join('')}</optgroup>`).join('')}
function activityInfo(c,ref){
 if(c.id==='story-15')return ref==='C6'?'만 3~5세':'약 3~4분 (학급 전체/세면대 양치)';
 if(c.id==='story-16')return ref==='C6'?'만 3~5세':'약 5분 (학급 전체/자유놀이 후 정리)';
 if(c.id==='story-17')return ref==='C6'?'만 3~5세':'약 7~10분 (학급전체/배식 준비 시간)';
 if(c.id==='story-14')return ref==='C6'?'만 3~5세':'약 7~10분 (1:1 활동, 태블릿 활용)';
 if(c.id==='story-13')return ref==='C6'?'만 3~5세':'약 10~12분 (소집단 또는 대집단)';
 if(c.id==='story-12')return ref==='C6'?'만 3~5세':'약 5~7분 (대집단, 원형으로 앉기)';
 if(c.id==='story-11')return ref==='C6'?'만 3~5세':'약 10분 (대집단)';
 const text=c.meta.find(x=>x.ref===ref).text;
 if(c.id==='story-03')return ref==='C6'?'만 4~5세':'약 5분 (그룹 5~7명)';
 if(c.id==='story-04')return ref==='C6'?'만 3~5세':'약 5분 (소그룹 3~4명)';
 if(c.id==='story-05')return ref==='C6'?'만 5세':'약 5분 (소그룹 3~4명)';
 if((['story-07','story-08','story-09','story-10'].includes(c.id))&&ref==='C7')return '약 5~7분 (소그룹 3~5명)';
 if(c.id==='story-06'&&ref==='C7')return '약 5~7분 (소그룹 3~5명)';
 if(c.id==='story-02'&&ref==='C7')return text+' (1:1 활동)';
 return text;
}
function catalog(){return `<main class="catalog"><div class="catalog-heading"><p class="eyebrow">전문가 검토용</p><h1>돌봄 스토리</h1><span class="catalog-count">전체 ${CONTENTS.length}</span></div>${typeof videoNotice==='function'?videoNotice():''}${categories().map(cat=>`<section class="catalog-group"><h2>${esc(cat)} <span>${CONTENTS.filter(c=>c.category===cat).length}</span></h2><div class="catalog-grid">${CONTENTS.filter(c=>c.category===cat).map(c=>`<a class="content-card" href="#${c.id}"><span class="card-number">${c.number.padStart(2,'0')}</span><h3>${esc(c.title)}</h3><p>${esc(activityInfo(c,'C6'))}</p><p>${esc(activityInfo(c,'C7'))}</p><span class="card-arrow" aria-hidden="true">↗</span></a>`).join('')}</div></section>`).join('')}${typeof referenceVideos==='function'?referenceVideos():''}</main>`}
function goalText(c,text){
 if(c.id==='story-10')return '불이 났을 때 위험한 행동과 안전한 행동을 구분한다. 위험 행동의 결과를 예측하고 말로 표현한다. 화재 안전 수칙을 이해하고 가정통신문을 보며 부모님과 함께 복습한다.';
 if(c.id==='story-09')return '손 씻기, 마스크 착용, 아플 때 어른에게 알리기 등 건강을 지키는 행동을 알아본다. 모르는 약을 혼자 먹으면 위험하고, 약은 어른과 함께 먹어야 함을 이해한다. 건강을 지키는 행동과 올바른 복약 수칙을 지키기로 약속한다.';
 if(c.id==='story-03')return text.replace(' 3) 감정 어휘','\n3) 감정 어휘');
 if(c.id==='story-08')return '야외에서 이동할 때 나타날 수 있는 위험한 행동들을 인식한다. 위험 행동의 결과를 예측하고 말로 표현한다. 야외 이동 안전 수칙을 이해하고 약속한다.';
 if(c.id==='story-07')return '교실에서 나타날 수 있는 위험한 행동들을 인식한다. 위험 행동의 결과를 예측하고 말로 표현한다. 교실 안전 수칙을 이해하고 약속한다.';
 return text;
}
function detail(c){const meta=ref=>c.meta.find(x=>x.ref===ref),index=CONTENTS.indexOf(c),tags=['C6','C7'].map(ref=>`<span>${fragment(activityInfo(c,ref),`${c.sheet}:${ref}`)}</span>`).join('');
 return `<div class="layout"><aside><div class="content-picker"><label for="content-select">콘텐츠 선택</label><select id="content-select">${options(c.id)}</select></div><p class="eyebrow">${esc(c.category)} ${c.number.padStart(2,'0')}</p><h1 tabindex="-1">${esc(c.title)}</h1><div class="tags">${tags}</div><div class="goal"><span class="label">${esc(meta('C8').label)}</span><p>${fragment(goalText(c,meta('C8').text),`${c.sheet}:C8`)}</p><p class="component">${esc(meta('C5').label)}: ${fragment(meta('C5').text,`${c.sheet}:C5`)}</p></div>${c.meta.filter(x=>!['C5','C6','C7','C8'].includes(x.ref)&&(c.id!=='story-13'||!['C9','C10'].includes(x.ref))&&(!/^story-1[4-7]$/.test(c.id)||!['C9','C10','C11'].includes(x.ref))).map(x=>`<div class="extra-meta"><b>${esc(x.label)}</b><p>${fragment(x.text,`${c.sheet}:${x.ref}`)}</p></div>`).join('')}</aside><main class="reader"><section class="reading-guide"><div class="speakers">${['robot','child','teacher'].map(role=>`<div class="speaker">${avatar(role)}<strong>${names[role]}</strong></div>`).join('')}${supportData(c)?'<div class="speaker support-robot-key"><span class="face-avatar support-avatar" aria-hidden="true"><img src="assets/support-robot.png" alt=""></span><strong>물리적 지원 로봇</strong></div>':''}</div></section>${c.notes.filter(x=>Number(x.ref.slice(1))<12).map(x=>`<p class="original-note">${fragment(x.text,`${c.sheet}:${x.ref}`)}</p>`).join('')}${typeof activityVideo==='function'?activityVideo(c):''}<div id="stories">${c.variants.map((v,vi)=>variant(v,c,vi)).join('')}</div>${c.notes.filter(x=>Number(x.ref.slice(1))>=12&&!(c.id==='story-17'&&x.ref==='A32')).map(x=>`<p class="original-note">${fragment(x.text,`${c.sheet}:${x.ref}`)}</p>`).join('')}${typeof evaluationBlock==='function'?evaluationBlock(c):''}<nav class="content-pagination" aria-label="콘텐츠 이동">${index>0?`<a href="#${CONTENTS[index-1].id}">← ${esc(CONTENTS[index-1].title)}</a>`:'<span></span>'}${index<CONTENTS.length-1?`<a href="#${CONTENTS[index+1].id}">${esc(CONTENTS[index+1].title)} →</a>`:'<span></span>'}</nav><section class="finish"><a href="#contents">전체 콘텐츠</a><button type="button" id="back-top">처음으로 ↑</button></section><footer><p>${fragment(restored(c,'A2',c.source),`${c.sheet}:A2`)}</p></footer></main></div>`}
function render(){const c=CONTENTS.find(c=>c.id===location.hash.slice(1));document.getElementById('app').innerHTML=c?detail(c):catalog();document.title=c?`${c.title} | 돌봄 스토리`:'돌봄 스토리 | 전체 콘텐츠';document.getElementById('header-caption').textContent=c?c.category:`전체 ${CONTENTS.length}개`;const select=document.getElementById('content-select');if(select)select.addEventListener('change',()=>{location.hash=select.value});document.getElementById('back-top')?.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));window.scrollTo({top:0,behavior:'instant'})}
if(typeof document!=='undefined'){window.addEventListener('hashchange',render);render()}
if(typeof module!=='undefined')module.exports={robotParts,detail,catalog};

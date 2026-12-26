'use strict';
const $=id=>document.getElementById(id),audio=$('audio'),modal=$('modal');
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const range=rows=>rows.length===1?rows[0].title:`${rows[0].n}–${rows.at(-1).n+rows.at(-1).a.length-1}`;
const size=rows=>rows.reduce((n,r)=>n+r.a.length,0);
const titles=labCopy.titles;
const kindNames={choice:'Chọn một',multi:'Chọn nhiều',match:'Kéo thả',map:'Sơ đồ',exam:'Nghe liền mạch'};
const types=['choice','multi','match','map'];
const units=[],lessons=[],all=[];

function part3(t){
 const rows=[];
 for(const raw of t.rounds.filter(x=>x.part===3&&x.options)){
  const key=t.k+'-'+raw.n,r={...raw,key};
  const patch=labCopy.single[key],shared=labCopy.shared[t.k];
  if(patch){r.options='ABC';r.prompt=patch[0];r.labels=patch.slice(1)}
  if(shared&&shared[2][r.n-shared[0]]){
   r.prompt=shared[1]+' · '+shared[2][r.n-shared[0]];
   r.labels=shared[3];
  }
  if(!r.map){
   r.prompt=r.prompt.replace('studenis','students').replace('john Ruskin','John Ruskin');
   r.prompt=r.prompt.charAt(0).toUpperCase()+r.prompt.slice(1);
   r.labels=r.labels.map(l=>l.replace(/^[_=—–\s]+/,'').replace(/\bitis /gi,'it is '));
  }
  rows.push(r);
 }
 for(const r of rows){
  r.type=r.map?'map':r.multi?'multi':r.options.length>3||rows.some(q=>q!==r&&q.labels?.join('|')===r.labels.join('|'))?'match':'choice';
  if(r.type==='match'){
   const prompt=r.prompt.replace('presentations? ','presentations? · ').replace('this course? ','this course? · ');
   const split=prompt.indexOf(' · ');
   r.stem=split<0?'':prompt.slice(0,split);
   r.slot=split<0?prompt:prompt.slice(split+3);
  }
 }
 return rows;
}
for(const t of bank){
 const rows=part3(t);if(!rows.length)continue;
 const groups=[];
 for(const row of rows){
  if(row.type!==groups.at(-1)?.type)groups.push({t,type:row.type,rows:[],id:t.k+'-'+row.type});
  groups.at(-1).rows.push(row);all.push(row);
 }
 units.push(...groups);lessons.push({t,groups,rows});
}
const storeKey='mochi-part3-v1';
function read(key=storeKey){
 try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}
}
function write(data){
 try{localStorage.setItem(storeKey,JSON.stringify(data));return true}catch{return false}
}
let log=read(),legacy=read('mochi-v1').results||{};
function result(r){return log[r.key]}
function priority(r){
 const s=result(r);
 if(!s)return legacy[r.key]===-1?4:1;
 if(s.review)return s.due<=Date.now()?5:3;
 return 0;
}
const needs=r=>priority(r)>=3;
const accuracy=rs=>{
 const total=rs.reduce((a,r)=>a+(result(r)?.points||0),0);
 const possible=rs.reduce((a,r)=>a+(result(r)?.possible||0),0);
 return possible?Math.round(100*total/possible)+'%':'—';
};
function meter(rows){
 let n=0;for(const r of rows)if(result(r)?.trained)n+=r.a.length;
 return n;
}
let filter='all',vol=0,test=0;
const volLabel=t=>`Vol ${t.v} · Đề ${t.t}`;
const inScope=t=>(!vol||t.v===vol)&&(!test||t.k===test);
function refreshTests(){
 $('test').replaceChildren(new Option('Tất cả đề',0));
 for(const {t}of lessons)if(!vol||t.v===vol)$('test').add(new Option(vol?'Đề '+t.t:volLabel(t),t.k));
 $('test').value=String(test);
}
for(let v=1;v<=8;v++)$('volume').add(new Option('Vol '+v,v));
$('volume').onchange=e=>{vol=+e.target.value;test=0;refreshTests();home()};
$('test').onchange=e=>{test=+e.target.value;home()};
$('wave').innerHTML=Array.from({length:49},(_,i)=>`<i style="height:${12+Math.round(73*Math.pow(Math.sin(i*.37),2))}px;animation-delay:-${(i*.27).toFixed(2)}s"></i>`).join('');
function home(){
 stop();log=read();legacy=read('mochi-v1').results||{};
 $('work').hidden=true;$('home').hidden=false;document.body.classList.remove('training');
 const review=all.filter(needs);
 const scored=all.filter(r=>result(r)?.possible);
 const reasons={};
 for(const r of review){const reason=result(r)?.why;if(reason)reasons[reason]=(reasons[reason]||0)+1}
 const topReason=Object.keys(reasons).sort((a,b)=>reasons[b]-reasons[a])[0];
 const actions=review.filter(r=>[4,5].includes(priority(r)));
 $('stats').innerHTML=`<div><small>Đã luyện</small><strong>${meter(all)} <span>/ ${size(all)} câu</span></strong></div>
  <div><small>Đúng lượt đầu</small><strong>${accuracy(scored)}</strong></div>
  <div><small>Trắc nghiệm</small><strong>${accuracy(scored.filter(r=>r.type==='choice'||r.type==='multi'))}</strong></div>
  <div><small>Kéo thả</small><strong>${accuracy(scored.filter(r=>r.type==='match'||r.type==='map'))}</strong></div>
  <button id="review" ${review.length?'':'disabled'}>↻ Ôn lại · ${size(review)} câu</button>`+
  (review.length?`<p class="summary">${actions.length?`${size(actions)} câu đến lượt ôn.`:'Bạn có thể ôn sớm trước lịch.'} ${topReason?'Lỗi thường gặp nhất · '+esc(topReason)+'. ':''}Tính cả câu sai từ Listening trên trình duyệt này.</p>`:'');
 $('review').onclick=()=>{filter='review';test=vol=0;$('volume').value='0';refreshTests();home();$('list').scrollIntoView({block:'start'})};
 const scope=lessons.filter(l=>inScope(l.t));
 const tabs={all:'Tất cả',choice:'Chọn một',multi:'Chọn nhiều',match:'Kéo thả',map:'Sơ đồ',exam:'Thi thử',review:'Ôn lỗi'};
 $('tabs').innerHTML=Object.entries(tabs).map(([k,v])=>`<button aria-pressed="${filter===k}" data-filter="${k}">${v}</button>`).join('');
 $('tabs').onclick=e=>{if(e.target.dataset.filter){filter=e.target.dataset.filter;home()}};
 const visible=g=>filter==='all'||filter==='review'&&g.rows.some(needs)||g.type===filter;
 const list=scope.map(l=>({...l,show:filter==='exam'?(size(l.rows)===10?[{type:'exam',rows:l.rows,id:l.t.k+'-exam'}]:[]):l.groups.filter(visible)})).filter(l=>l.show.length);
 if(filter==='review')list.sort((a,b)=>Math.max(...b.rows.map(priority))-Math.max(...a.rows.map(priority)));
 const count=list.reduce((s,l)=>s+l.show.reduce((n,g)=>n+size(filter==='review'?g.rows.filter(needs):g.rows),0),0);
 $('total').textContent=`${list.length} đề · ${count} câu`;
 $('list').innerHTML=(filter==='exam'?'<div class="explainer">Chỉ những đề có đủ 10 câu thuộc các dạng trong Lab. Bạn được đọc trước, sau đó nghe liền một lượt ở tốc độ gốc.</div>':filter==='review'?'<div class="explainer">Câu sai và câu đánh dấu phân vân được ưu tiên. Kéo thả và sơ đồ giữ trọn nhóm để bạn có đủ ngữ cảnh.</div>':'')+list.map(({t,show,rows})=>`<article class="set">
  <div class="setTitle"><div class="num">${String(t.t).padStart(2,'0')}</div><div><small>${volLabel(t)}</small><h3>${esc(titles[t.k])}</h3></div><span class="small">${meter(rows)} / ${size(rows)}</span></div>
  ${show.map(g=>`<button data-unit="${g.id}" class="unit ${g.type}"><i>${{choice:'A',multi:'A⁺',match:'⇄',map:'◇',exam:'▶'}[g.type]}</i><b>${kindNames[g.type]}</b><span>Câu ${range(g.rows)}</span><strong>${g.rows.some(needs)?'↻':meter(g.rows)===size(g.rows)?'✓':'→'}</strong></button>`).join('')}
 </article>`).join('')+(!list.length?'<div class="empty"><h3>Chưa có bài phù hợp</h3><p>Thử đổi tập đề hoặc chọn một dạng khác.</p><button id="reset">Xem tất cả</button></div>':'');
 if($('reset'))$('reset').onclick=()=>{filter='all';test=vol=0;$('volume').value='0';refreshTests();home();$('tabs').scrollIntoView()};
 const available=units.filter(g=>inScope(g.t));
 $('quickMC').disabled=!available.some(g=>['choice','multi'].includes(g.type));
 $('quickMatch').disabled=!available.some(g=>['match','map'].includes(g.type));
}
function quick(kinds){
 let groups=units.filter(g=>kinds.includes(g.type)&&inScope(g.t));
 const rank=g=>Math.max(...g.rows.map(r=>priority(r)*10-(result(r)?.tries||0)*.01));
 groups.sort((a,b)=>rank(b)-rank(a));
 if(groups.length)start(groups[0]);
}
$('quickMC').onclick=()=>quick(['choice','multi']);
$('quickMatch').onclick=()=>quick(['match','map']);
$('list').onclick=e=>{
 const id=e.target.closest('[data-unit]')?.dataset.unit;if(!id)return;
 const g=units.find(u=>u.id===id);
 if(!g){
  const l=lessons.find(l=>l.t.k+'-exam'===id);start({t:l.t,type:'exam',rows:l.rows,id});return;
 }
 start(filter==='review'&&['choice','multi'].includes(g.type)?{...g,rows:g.rows.filter(needs)}:g);
};
let session=null,clip=null,intent=0,rate=1,loop=false;
function notice(s=''){$('notice').textContent=s}
function dialog(title,html,wide=false){
 $('modalTitle').textContent=title;$('content').innerHTML=html;modal.classList.toggle('wide',wide);modal.showModal();modal.scrollTop=0;
}
$('close').onclick=()=>modal.close();
function stop(){
 intent++;audio.pause();clip=null;audio.removeAttribute('src');audio.load();
}
function setClip(a,b,label){
 intent++;audio.pause();clip={a,b,label,pos:a,ended:false};
 $('clipName').textContent=label;
 $('seek').max=String(b-a);
 $('play').disabled=false;paintAudio();
}
function position(v){
 if(!clip)return;
 clip.pos=Math.min(clip.b,Math.max(clip.a,v));
 clip.ended=false;
 if(audio.readyState)audio.currentTime=clip.pos;
 paintAudio();
}
function paintAudio(){
 if(!clip)return;
 const {a,b,pos}=clip;
 $('seek').value=pos-a;
 $('seek').style.setProperty('--pct',100*(pos-a)/(b-a)+'%');
 $('clock').textContent=fmt(pos-a)+' / '+fmt(b-a);
 const active=!audio.paused;
 $('play').textContent=active?'Ⅱ':'▶';
 $('play').setAttribute('aria-label',active?'Tạm dừng':'Phát đoạn nghe');
 $('player').classList.toggle('playing',active);
 if(locked()&&clip.ended){$('play').textContent='✓';$('play').disabled=true}
}
function locked(){return session?.type==='exam'&&session.phase!=='done'}
function whole(){
 const rows=session.rows;
 setClip(Math.min(...rows.map(r=>r.s)),Math.max(...rows.map(r=>r.e)),'Câu '+range(rows));
}
function controls(){
 for(const id of ['seek','rate','loop','rewind'])$(id).disabled=locked();
 $('rate').textContent=rate+'×';$('loop').setAttribute('aria-pressed',String(loop));
}
function tick(){
 if(!clip||audio.paused||audio.seeking)return;
 clip.pos=audio.currentTime;
 if(clip.pos>=clip.b-.02){if(loop){position(clip.a)}else finishAudio()}
 paintAudio();
}
function finishAudio(){
 if(!clip)return;
 audio.pause();clip.pos=clip.b;clip.ended=true;paintAudio();
 if(locked())notice('Đã hết lượt nghe. Hãy kiểm tra lựa chọn và nộp bài.');
}
audio.onloadedmetadata=()=>{
 if(!clip)return;
 audio.playbackRate=rate;
 if(isFinite(audio.duration))clip.b=Math.min(clip.b,audio.duration);
 position(clip.pos);
};
audio.onpause=audio.onplay=paintAudio;
audio.ontimeupdate=tick;
audio.onended=()=>{if(loop&&clip){position(clip.a);play()}else finishAudio()};
setInterval(tick,55);
audio.onerror=()=>{if(clip&&audio.getAttribute('src'))notice('Chưa tải được bản thu. Kiểm tra kết nối rồi nhấn phát lại.')};
async function play(){
 if(!clip||locked()&&clip.ended)return;
 const request=++intent;
 if(clip.ended||clip.pos>=clip.b-.06)position(clip.a);
 if(audio.error)audio.load();
 if(audio.readyState&&Math.abs(audio.currentTime-clip.pos)>.12)audio.currentTime=clip.pos;
 audio.playbackRate=rate;
 notice();
 try{await audio.play();if(request===intent&&session)session.heard=true}
 catch(e){if(request===intent&&e.name!=='AbortError')notice('Không phát được bản thu. Bấm ▶ để thử lại.')}
}
$('play').onclick=()=>audio.paused?play():audio.pause();
$('seek').oninput=e=>{if(!locked())position(clip.a+Number(e.target.value))};
$('rewind').onclick=()=>{if(!locked()){position(clip.pos-5);play()}};
$('loop').onclick=()=>{if(!locked()){loop=!loop;controls()}};
$('rate').onclick=()=>{if(!locked()){rate=({1:.85,.85:.75,.75:1.15,1.15:1})[rate];audio.playbackRate=rate;controls()}};
function clipFor(r,auto=true){
 if(locked())return;
 setClip(r.s,r.e,'Câu '+r.title);if(auto)play();
}
function original(){
 const {t,rows}=session;
 const pages=[...new Set(rows.map(r=>r.page))];
 if(t.k===474&&rows.some(r=>r.n===26))pages.push(4);
 for(const r of rows)if((t.k===279||t.k===306)&&r.n===22||t.k===76&&r.n===21)pages.push(r.page+1);
 dialog('Đề gốc · '+volLabel(t),[...new Set(pages)].sort((a,b)=>a-b).map(i=>`<img alt="Trang ${i+1}" src="${esc(t.pages[i])}">`).join(''),true);
}
$('sheet').onclick=original;
function homeFromSession(){
 modal.close();stop();session=null;home();window.scrollTo(0,0);
}
$('back').onclick=()=>{
 if(session.phase==='done'||!session.heard&&!Object.keys(session.answers).length)return homeFromSession();
 if(!locked())audio.pause();
 dialog('Rời bài luyện?','<p>Mochi sẽ giữ kết quả những bài đã chấm. Các lựa chọn ở lượt này sẽ mất.</p><div class="actions"><button id="quit">Rời bài</button><button class="primary" id="stay">Tiếp tục luyện</button></div>');
 $('quit').onclick=homeFromSession;$('stay').onclick=()=>modal.close();
};
function start(g){
 if(modal.open)modal.close();
 stop();rate=1;loop=false;
 session={...g,answers:{},doubt:{},out:{},phase:'first',heard:false,first:null,marks:[]};
 $('work').hidden=false;$('home').hidden=true;document.body.classList.add('training');$('report').hidden=true;$('questions').hidden=false;
 $('submit').textContent=g.type==='exam'?'Nộp bài →':'Chốt lượt 1 →';
 whole();controls();audio.src=g.rows[0].file;notice();
 board();window.scrollTo(0,0);
}
function answer(r){return session.answers[r.key]||[]}
function completed(r){return answer(r).filter(Boolean).length===r.a.length}
function counter(){
 const n=session.rows.reduce((x,r)=>x+answer(r).filter(Boolean).length,0);
 for(const b of $('jump').querySelectorAll('[data-jump]')){
  const q=session.rows.find(r=>r.key===b.dataset.jump);
  b.classList.toggle('answered',completed(q));
  b.classList.toggle('flagged',!!session.doubt[q.key]);
 }
 $('filled').textContent=n+' / '+size(session.rows);
 $('bar').style.width=n*100/size(session.rows)+'%';
}
function cue(r){
 const q=r.prompt||'';
 if(r.map)return 'Theo dõi hướng và vị trí tương đối. Đối chiếu các chữ cái trên cả sơ đồ.';
 if(r.multi)return `Chọn ${r.a.length} ý thỏa điều kiện của câu hỏi. Gạch bỏ từng ý người nói nhắc tới rồi bác bỏ.`;
 if(r.type==='match')return 'Gạch chân trong đầu một từ phân biệt cho mỗi phương án. Khi nghe đến mục mới, chuyển sang ô tiếp theo.';
 if(/\bagree\b|both students|both speakers|both think/i.test(q))return 'Tìm điểm cả hai đồng ý. Hãy đợi phản hồi của người thứ hai.';
 if(/\bdecid|\bfinally\b|\bchoose\b/i.test(q))return 'Tách đề xuất ban đầu khỏi quyết định cuối. Chú ý sau “but”, “instead” và “so”.';
 if(/\bwhy\b|\breason\b|\bbecause\b/i.test(q))return 'Tách sự việc khỏi lý do. Nghe xem người nói giải thích nguyên nhân nào.';
 if(/\bproblem\b|\bconcern\b|\bdifficult/i.test(q))return 'Xác định điều gây khó cho đúng người được hỏi. Loại những vấn đề họ đã giải quyết.';
 return 'Xác định người được hỏi. So sánh ý của các lựa chọn thay vì chỉ chờ từ khóa lặp lại.';
}
function headerRow(r){
 const mode=r.multi?'Chọn '+r.a.length:r.map?'Ghép sơ đồ':'Chọn 1';
 return `<div class="line"><small>CÂU ${r.title} · ${mode.toUpperCase()}</small><div class="chips"><button data-flag="${r.key}" aria-pressed="false">⚑ Phân vân</button>${locked()?'':`<button data-hear="${r.key}">▶ Nghe câu</button>`}</div></div>`;
}
function card(r){
 return `<div data-card="${r.key}" class="question">${headerRow(r)}<h3>${esc(r.prompt)}</h3>
 ${r.key==='76-21'?'<div class="hint">Đề in trùng D và E. Chọn một trong hai cho cùng một ý.</div>':''}
 ${locked()?'':`<details class="tip"><summary>Gợi ý cách nghe</summary>${cue(r)}</details>`}
 <div class="options">${[...r.options].map((l,i)=>`<div class="opt"><button data-opt="${r.key}" data-letter="${l}" aria-pressed="false"><b>${l}</b><span>${esc(r.labels[i])}</span></button><button class="cross" data-cross="${r.key}" data-letter="${l}" aria-label="Loại hoặc khôi phục phương án ${l}" title="Loại hoặc khôi phục" aria-pressed="false">╱</button></div>`).join('')}</div></div>`;
}
function pairs(rs){
 const r=rs[0],multiUse=!r.map&&new Set(rs.map(r=>r.a[0])).size<rs.length;
 const prefix=r.stem&&rs.every(x=>x.stem===r.stem)?r.stem:'';
 const map=r.map?`<button id="diagram" aria-label="Xem toàn bộ sơ đồ"><img alt="Sơ đồ gốc" src="${esc(session.t.pages[r.page])}"><span>⤢ Phóng to</span></button>`:'';
 return `<section class="question matching" data-match="${r.key}"><div class="line"><small>${r.map?'SƠ ĐỒ':'MATCHING'} · CÂU ${range(rs)}</small><button data-clear="1">Xóa ghép</button></div>
 <h3>${esc(prefix|| (r.map?'Label the diagram.':'Match each item to the correct option.'))}</h3>
 <p class="hint">Kéo thẻ vào ô hoặc chạm thẻ rồi chạm ô. ${multiUse?'Một chữ có thể dùng nhiều lần.':'Mỗi chữ dùng một lần. Chọn lại để chuyển hoặc đổi chỗ.'}</p>
 ${map}
 <div class="pairGrid${r.map?' map':''}">
 <div class="bank">${[...r.options].map((l,i)=>`<button draggable="true" data-tile="${l}" aria-pressed="false"><b>${l}</b>${r.map?'':`<span>${esc(r.labels[i])}</span>`}<em></em></button>`).join('')}</div>
 <div class="slots">${rs.map(x=>x.a.map((a,i)=>`<div class="slotRow"><div class="line"><strong>${x.n+i} <span>${esc(x.map?x.places[i]:prefix?x.slot:x.prompt)}</span></strong>
 <div class="chips"><button data-flag="${x.key}" aria-label="Phân vân câu ${x.n+i}" aria-pressed="false">⚑</button>${locked()||x.map?'':`<button data-hear="${x.key}" aria-label="Nghe câu ${x.n}">▶</button>`}</div></div>
 <button data-slot="${x.key}" data-index="${i}" aria-label="Ghép câu ${x.n+i}"></button></div>`).join('')).join('')}</div></div></section>`;
}
function board(){
 const {t,type,rows,phase}=session;
 const retry=phase==='revise';
 const groups=[];for(const r of rows){if(groups.at(-1)?.[0].type!==r.type)groups.push([]);groups.at(-1).push(r)}
 $('jump').hidden=false;
 $('jump').innerHTML='<div class="jumpItems">'+rows.map(r=>'<button data-jump="'+r.key+'" title="Đến câu '+r.title+'">'+r.title+'</button>').join('')+'</div><button id="pin" title="Đánh dấu thời điểm để nghe lại sau khi chấm">＋ Mất dấu</button>';
 $('pin').onclick=()=>{
  if(!session.heard||!clip){notice('Nhấn phát trước để đánh dấu chỗ bạn không theo kịp.');return}
  const at=Math.floor(clip.pos);
  if(!session.marks.some(v=>Math.abs(v-at)<2))session.marks.push(at);
  $('pin').textContent='⚑ Mất dấu · '+session.marks.length;
  notice('Đã lưu mốc '+fmt(at)+' để nghe lại sau khi chấm.');
 };
 $('jump').onclick=e=>{
  const key=e.target.dataset.jump;if(!key)return;
  const el=document.querySelector('[data-card="'+key+'"],[data-slot="'+key+'"]');
  (el.closest('.slotRow')||el).scrollIntoView({block:'center'});
 };
 const guide=locked()?'Đọc trước các câu. Khi sẵn sàng, nhấn ▶ để nghe một lượt. Bạn có thể tạm dừng, không tua lại.':retry?'Kiểm tra các ý còn phân vân trước khi xem đáp án. Mochi đã lưu lựa chọn ban đầu cho lượt này.':'Đọc trước các lựa chọn. Nhấn ▶ để nghe cả cụm, hoặc nghe theo câu. Dùng ╱ để loại phương án.';
 $('lesson').innerHTML=`<div class="row"><div><small>${volLabel(t)} · ${kindNames[type]} · ${locked()?'Thi thử':retry?'Lượt 2':'Lượt 1'}</small><h1>${esc(titles[t.k])}</h1></div><strong id="filled"></strong></div>
 <div class="progress"><i id="bar"></i></div><div class="coach"><img src="mochi.svg" alt=""><span>${!locked()&&type==='match'&&!retry?'Nghe câu trả lời sau mỗi lời đề xuất. Lưu ý các ý bị bác bỏ hoặc được sửa lại.':guide}</span>${!locked()?'<button id="whole">▶ Cả cụm</button>':''}</div>`;
 if($('whole'))$('whole').onclick=()=>{whole();play()};
 $('questions').innerHTML=groups.map(rs=>['match','map'].includes(rs[0].type)?pairs(rs):`<div class="cardGrid">${rs.map(card).join('')}</div>`).join('');
 if($('diagram'))$('diagram').onclick=original;
 for(const el of document.querySelectorAll('[data-match]')){
  const rs=groups.find(a=>a[0].key===el.dataset.match);wirePairs(el,rs);
 }
 paintOptions();
}
function paintOptions(){
 for(const b of $('questions').querySelectorAll('[data-flag]'))b.setAttribute('aria-pressed',String(!!session.doubt[b.dataset.flag]));
 for(const b of $('questions').querySelectorAll('[data-opt]')){
  const {opt,letter}=b.dataset;
  b.setAttribute('aria-pressed',String(!!session.answers[opt]?.includes(letter)));
  const gone=!!session.out[opt+letter];
  b.nextElementSibling.setAttribute('aria-pressed',String(gone));b.parentElement.classList.toggle('cut',gone);
 }
 counter();
}
$('questions').onclick=e=>{
 const b=e.target.closest('button');if(!b||session.phase==='done')return;
 const {flag,hear,opt,cross,letter}=b.dataset;
 if(hear){clipFor(session.rows.find(r=>r.key===hear));return}
 if(flag)session.doubt[flag]=!session.doubt[flag];
 if(cross){
  const k=cross+letter;
  session.out[k]=!session.out[k];
  session.answers[cross]=(session.answers[cross]||[]).filter(l=>l!==letter);
 }
 if(opt){
  const r=session.rows.find(x=>x.key===opt),arr=answer(r);
  delete session.out[opt+letter];notice();
  if(arr.includes(letter))session.answers[opt]=arr.filter(l=>l!==letter);
  else if(!r.multi)session.answers[opt]=[letter];
  else if(r.key==='76-21'&&['D','E'].includes(letter)&&arr.some(x=>['D','E'].includes(x)))session.answers[opt]=arr.map(x=>['D','E'].includes(x)?letter:x);
  else if(arr.length===r.a.length)notice('Đã chọn đủ. Chạm lại một đáp án để bỏ trước khi đổi.');
  else session.answers[opt]=[...arr,letter];
 }
 paintOptions();
};
function wirePairs(el,rs){
 const first=rs[0],repeat=new Set(rs.map(r=>r.a[0])).size<rs.length;
 const tiles=[...el.querySelectorAll('[data-tile]')],slots=[...el.querySelectorAll('[data-slot]')];
 let selected='',target=null;
 const value=s=>session.answers[s.dataset.slot]?.[+s.dataset.index]||'';
 function put(slot,val){
  const {slot:key,index}=slot.dataset;
  if(!session.answers[key])session.answers[key]=new Array(session.rows.find(x=>x.key===key).a.length).fill('');
  session.answers[key][index]=val;
 }
 function clear(){selected='';target=null;notice()}
 function refresh(){
  for(const b of tiles){
   const l=b.dataset.tile,n=slots.filter(s=>value(s)===l).length;
   b.setAttribute('aria-pressed',String(l===selected));b.classList.toggle('used',n>0);
   b.querySelector('em').textContent=n?repeat?'×'+n:'✓':'';
  }
  for(const s of slots){
   const l=value(s);
   s.classList.toggle('active',s===target);s.classList.toggle('filled',!!l);
   s.innerHTML=l?`<b>${l}</b><span>${first.map?'Vị trí '+l:esc(first.labels[first.options.indexOf(l)])}</span><i>×</i>`:target===s?'Chọn một thẻ ở bảng đáp án':selected?'Ghép '+selected+' vào đây':'＋ Thả hoặc chạm để ghép';
   s.setAttribute('aria-label','Câu '+(Number(s.dataset.slot.split('-')[1])+Number(s.dataset.index))+' · '+s.textContent);
  }
  counter();
 }
 function apply(slot,l){
  if(!first.options.includes(l)||!l)return;
  const old=slots.find(s=>s!==slot&&value(s)===l);
  if(!repeat&&old)put(old,value(slot));
  put(slot,l);clear();refresh();
  if(!repeat&&old)notice('Đã chuyển thẻ '+l+' và cập nhật ô trước.');
 }
 for(const b of tiles){
  const l=b.dataset.tile;
  b.onclick=()=>{
   if(target){const slot=target;apply(slot,l);slot.focus({preventScroll:true});if(innerWidth<=730)slot.scrollIntoView({block:'center'});return}
   selected=selected===l?'':l;
   notice(selected?'Đã chọn '+l+' · Chạm vào ô cần ghép.':'');
   refresh();
   if(selected&&innerWidth<=730)slots.find(s=>!value(s))?.scrollIntoView({block:'center'});
  };
  b.ondragstart=e=>{e.dataTransfer.setData('text/plain',l);e.dataTransfer.effectAllowed='copy';target=null;selected=l;refresh()};
  b.ondragend=()=>{clear();refresh()};
 }
 for(const s of slots){
  s.onclick=()=>{
   if(selected){apply(s,selected);return}
   if(value(s)){put(s,'');clear();refresh();return}
   target=target===s?null:s;
   notice(target?'Chọn chữ cái cần ghép.':'');refresh();
   if(target&&innerWidth<=730)el.querySelector('.bank').scrollIntoView({block:'center'});
  };
  s.ondragover=e=>{if(selected){e.preventDefault();e.dataTransfer.dropEffect='copy';s.classList.add('drag')}};
  s.ondragleave=()=>s.classList.remove('drag');
  s.ondrop=e=>{e.preventDefault();s.classList.remove('drag');if(selected)apply(s,selected)};
 }
 el.querySelector('[data-clear]').onclick=()=>{for(const r of rs)delete session.answers[r.key];clear();refresh()};
 refresh();
}
function grade(r,answers){
 const given=answers[r.key]||[];
 const keys=[r.a,...(r.alternatives||[])];
 const count=key=>key.filter((a,i)=>r.multi?given.includes(a):given[i]===a).length;
 const best=keys.sort((a,b)=>count(b)-count(a))[0],points=count(best);
 return {points,best,given,ok:points===best.length};
}
const score=(rs,answers)=>rs.reduce((n,r)=>n+grade(r,answers).points,0);
const causes=['Nhầm người nói','Bỏ lỡ ý đổi chiều','Bẫy từ khóa','Không nhận ra cách diễn đạt khác','Mất dấu','Thiếu từ vựng'];
function record(){
 log=read();const {rows,first,doubt,answers}=session;
 const now=Date.now();
 for(const r of rows){
  const prev=result(r)||{},firstMark=grade(r,first),mark=grade(r,answers);
  const failed=!firstMark.ok||doubt[r.key]||!mark.ok||session.firstDoubt[r.key];
  const rec={...prev,tries:(prev.tries||0)+1,trained:true,points:(prev.points||0)+firstMark.points,possible:(prev.possible||0)+r.a.length,
   last:now,review:false,stage:0,due:0};
  if(failed){rec.review=true;rec.due=now+600000}
  else if(prev.review||!prev.trained&&legacy[r.key]===-1){
   const step=(prev.stage||0)+(now>=(prev.due||0)?1:0);
   rec.stage=step;rec.review=step<4;rec.due=now<(prev.due||0)?prev.due:now+[0,1,3,7,0][step]*86400000;
  }
  log[r.key]=rec;
 }
 return write(log);
}
function submit(){
 if(session.phase==='done'){advance();return}
 const {rows}=session;
 if(!session.heard){notice('Nhấn ▶ để nghe trước khi chốt đáp án.');return}
 const missing=rows.filter(r=>!completed(r));
 audio.pause();
 if(missing.length){
  dialog('Còn ô chưa điền',`<p>Kiểm tra câu ${missing.map(r=>r.title).join(', ')}. Ô để trống sẽ được tính sai.</p><div class="actions"><button id="skip">Vẫn chốt</button><button id="fill" class="primary">Làm tiếp</button></div>`);
  $('skip').onclick=()=>{modal.close();commit()};
  $('fill').onclick=()=>{modal.close();const key=missing[0].key;document.querySelector(`[data-card="${key}"],[data-slot="${key}"]`)?.scrollIntoView({block:'center'})};
 }else commit();
}
$('submit').onclick=submit;
function commit(){
 const s=session;audio.pause();
 if(s.phase==='first'){
  s.first=structuredClone(s.answers);s.firstDoubt={...s.doubt};
  if(!locked()){
   dialog('Đã chốt lượt đầu',`<p>Nghe lại để sửa khi chưa biết đáp án. Mochi sẽ giữ cả hai lượt cho bạn so sánh.</p><div class="actions"><button id="mark">Xem kết quả</button><button id="revise" class="primary">Nghe và sửa →</button></div>`);
   $('mark').onclick=()=>{modal.close();finish()};
   $('revise').onclick=()=>{modal.close();s.phase='revise';$('submit').textContent='Chấm bài →';board();window.scrollTo(0,0);whole();play()};
   // Dismissing this choice preserves the first submission too.
   modal.addEventListener('close',()=>{if(session===s&&s.phase==='first'){s.phase='revise';$('submit').textContent='Chấm bài →';board()}},{once:true});
   return;
  }
 }
 finish();
}
function advance(){
 const s=session;
 const set=s.type==='exam'?lessons.filter(l=>size(l.rows)===10).map(l=>({t:l.t,rows:l.rows,type:'exam',id:l.t.k+'-exam'})):units.filter(g=>g.type===s.type);
 const group=set.filter(g=>inScope(g.t));
 if(group.length<2){homeFromSession();return}
 const idx=group.findIndex(g=>g.id===s.id);
 start(group[(idx+1)%group.length]);
}
const guided={
 '51-21':['don’t have to spend so long','Đề hỏi suy nghĩ của nhiều sinh viên. Họ cho rằng giảng viên muốn tiết kiệm thời gian chấm bài. Ý học được nhiều điều là quan điểm riêng của Sally.'],
 '51-22':['reflect on their own performance','Điểm cả hai đồng ý là sinh viên biết tự nhìn nhận bài của mình. Việc xây dựng quan hệ chỉ đúng trong một số trường hợp.'],
 '51-23':['the tutor would have to','Đề xuất để sinh viên chấm lại bị bác bỏ. Giảng viên sẽ kiểm tra lại bài và giải thích tiêu chí, không viết lại tiêu chí.'],
 '51-24':['by all the participants','Mỗi bài được tất cả người tham dự đánh giá. Nhóm được chọn ngẫu nhiên chỉ tham gia xây dựng tiêu chí.'],
 '51-25':['harder on the female','Nhận định nam sinh chấm rộng tay chỉ là dự đoán. Cụm “quite the reverse” đảo ngược ý đó. Chấm khắt khe hơn nghĩa là cho điểm thấp hơn.'],
 '51-26':['any bias towards male','Nghe cả câu hỏi lẫn câu trả lời ngắn tiếp theo. Người nói phủ nhận việc nữ sinh thiên vị nam sinh.'],
 '51-27':['didn’t affect the grades','Giới tính của người thuyết trình không tác động đến điểm nữ sinh cho nữ sinh khác.'],
 '51-28':['more generous','Người nghe dễ đảo vai. Sinh viên trẻ là người chấm và họ cho những người lớn tuổi điểm cao hơn.'],
 '51-29':['one way or the other','Cùng trường hay khác trường không làm thay đổi cách chấm. Câu hỏi về việc ưu ái chỉ là giả thuyết.'],
 '51-30':['toughest markers','Nhóm xây dựng tiêu chí chấm khắt khe nhất. Chi tiết điểm thấp hơn giảng viên xác nhận chiều so sánh.'],
 '57-21':['types of sports','Cấu trúc và ba ý chính giống nhau. Điểm khác là môn thể thao dùng để minh họa chấn thương.'],
 '57-22':['limit this section','Hai người đều muốn nói phần giải phẫu. Điều họ thống nhất là trình bày ngắn để dành thời gian cho điều trị.'],
 '57-23':['show how some','Họ quyết định đóng vai để minh họa điều trị. Ảnh khó tìm và họ không đủ thời gian phỏng vấn.'],
 '57-24':['vary enormously','Từ căng cơ đến tổn thương xương cần mổ cho thấy mức độ nặng nhẹ khác nhau. Phải có chuyên gia mới phân biệt được trong một số trường hợp.'],
 '57-25':['pick one cause','Có nhiều nguyên nhân nhưng hai người thống nhất chỉ chọn một. Giáo sư giới thiệu bài nghiên cứu, không có thông tin ông là tác giả.'],
 '57-26':['more harm than good','Cath cảnh báo giãn cơ sai cách có thể gây hại. Cô nhắc đến bài tăng sức mạnh vì chúng có thể được kết hợp.'],
 '57-27':['freedom of movement','Nghỉ ngơi làm giảm sưng, mát-xa cải thiện khả năng vận động. Chườm đá, siêu âm và tập thăng bằng đều đã được thử nhưng hiệu quả không thuyết phục.'],
 '57-29':['train without pain','Tập tạ nhẹ không đau và đạp xe tránh tiếp đất. Bơi tưởng sẽ tốt nhưng động tác đạp chân làm tình trạng nặng thêm.']
};
const signal=/\b(quite the reverse|on the other hand|but|however|although|instead|whereas|actually|in fact|except|rather than|not really|that’s true|that's true|i agree|exactly|good idea|you’re right|you're right|we should|let’s|let's|decided to|unfortunately|didn’t|didn't|wasn’t|wasn't|not|no longer|don’t|don't)\b/gi;
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9]/g,'');
// Corrections keep the original word positions used in the aligned timestamps.
function spokenText(r){
 let s=r.script;
 if(r.key.startsWith('51-')){
  s=s.replace("students mocking each other's","students marking each other's").replace('The real game is','The real gain is')

   .replace('remark on all those','re-mark all of those')
   .replace('marked gender did','marked. Gender did');
 }
 return s;
}
function transcript(r){
 const words=spokenText(r).trim().split(/\s+/),cuts=labCopy.times[r.key]||[[0]];
 const hint=guided[r.key];
 const parts=cuts.map(([i,a,b],j)=>{
  const text=words.slice(i,cuts[j+1]?.[0]).join(' ').replace('marking besides disagreeing.', 'marking. But I disagree.').replace(/-{4,}/g,'').replace(/I expect you\. We have a debt\./g,'…').trim();
  const focus=hint&&norm(text).includes(norm(hint[0]));
  const highlighted=esc(text).replace(signal,'<mark>$1</mark>');
  if(!text)return '';
  return a==null?`<p>${highlighted}</p>`:`<button class="utterance ${focus?'evidence':''}" data-at="${a}" data-to="${b}"><b>▶ ${fmt(a)}</b><span>${highlighted}</span></button>`;
 }).join('');
 return `<details class="script"><summary>Lời thoại · Chạm một dòng để nghe</summary><p>Màu vàng là tín hiệu cần chú ý. ${hint?'Viền tím đánh dấu ý cần nghe. ':''}Lời thoại và mốc từng dòng có thể có sai sót. Dùng ± 10 giây để nghe rộng hơn.</p>${parts}</details>`;
}
function choiceText(r,l){
 return l?l+(r.labels?' · '+esc(r.labels[r.options.indexOf(l)]):''):'Bỏ trống';
}
const signals=[
 [/\b(quite the reverse|on the other hand|on the contrary|however|although|instead|whereas|rather than|but)\b/i,'Chuyển hướng','So sánh ý phía trước với phần sau tín hiệu. Người nói có thể đang sửa lại một nhận định.'],
 [/\b(I agree|you['’]re right|that['’]s true|I think so too|I agree with you|exactly|good idea)\b/i,'Đồng tình','Nghe lại ý ngay trước câu đáp. Đó là ý người thứ hai đang tán thành.'],
 [/\b(we could|we should|why don['’]t we|shall we|let['’]s|how about|what about)\b/i,'Đề xuất','Phân biệt lời đề xuất với quyết định cuối cùng. Tập trung vào cách người kia phản hồi.'],
 [/\b(because|the reason|as a result of|due to|owing to)\b/i,'Giải thích lý do','Tìm sự việc đang được giải thích, rồi đối chiếu lý do với câu hỏi.']
];
function signalTask(r){
 const words=spokenText(r).trim().split(/\s+/),cuts=labCopy.times[r.key]||[];
 const options=[];
 for(const [index,[i,from,to]]of cuts.entries()){
  if(from==null||to-from>14)continue;
  const text=words.slice(i,cuts[index+1]?.[0]).join(' ');
  const hits=signals.map(([rx,kind,help])=>({word:rx.exec(text)?.[0],kind,help})).filter(m=>m.word);
  if(hits.length!==1)continue;
  const hit=hits[0];
  if(/(not|n't|n’t|no) (exactly|because|a good idea)|don['’]t think (we should|you['’]re right)|what about/i.test(text))continue;
  const score=(hit.word.toLowerCase()==='but'?0:3)+(hit.word.includes(' ')?1:0)-Math.abs((from+to-r.s-r.e)/(r.e-r.s));
  options.push({...hit,from,to,text,score});
 }
 return options.sort((a,b)=>b.score-a.score)[0];
}
function mountSignal(r){
 const task=signalTask(r),root=$('signalTask');
 if(!task)return;
 root.innerHTML='<details class="signalTask"><summary>Thử thách nhỏ · Bắt tín hiệu trong lời thoại</summary><p>Nghe một câu rồi chọn cụm từ bạn nghe thấy.</p><button id="hearSignal">▶ Nghe đoạn ngắn</button><div id="signalChoices" class="tags"></div><p id="signalAnswer" aria-live="polite"></p></details>';
 const distractors=['I agree','However','We could','Because','Rather than','On the other hand','That’s true','Instead','Shall we','Although'];
 const chosen=distractors.filter(w=>!norm(task.text).includes(norm(w))).slice(0,2);
 chosen.splice((r.n+Math.floor(task.from))%3,0,task.word);
 $('hearSignal').onclick=()=>{
  setClip(task.from,task.to,'Tín hiệu · '+fmt(task.from));play();
  if($('signalChoices').children.length)return;
  for(const word of chosen){
   const b=document.createElement('button');b.textContent=word.toLowerCase();
   b.onclick=()=>{
    if(word!==task.word){$('signalAnswer').textContent='Thử nghe lại từ nối hoặc cụm phản hồi.';b.disabled=true;return}
    for(const el of $('signalChoices').children)el.disabled=true;
    b.setAttribute('aria-pressed','true');
    $('signalAnswer').innerHTML='<strong>'+esc(task.word)+' · '+task.kind+'</strong> '+task.help+'<br><i>'+esc(task.text)+'</i>';
   };
   $('signalChoices').append(b);
  }
 };
}

function feedback(r){
 const s=session,m=grade(r,s.answers),first=grade(r,s.first),state=result(r);
 const tag=m.ok?(first.ok?'Đúng':'Đã sửa đúng'):`Đúng ${m.points}/${r.a.length}`;
 const lines=r.map?r.places.map((name,i)=>`<div class="${m.given[i]===m.best[i]?'right':'wrong'}">${r.n+i} · ${esc(name)}　${esc(m.given[i]||'—')} ${m.given[i]===m.best[i]?'✓':'→ '+m.best[i]}</div>`).join(''):
 `<div class="answerKey">${m.best.map(l=>'<p class="right">✓ '+choiceText(r,l)+'</p>').join('')}${m.given.filter(l=>!m.best.includes(l)).map(l=>'<p class="wrong">× '+choiceText(r,l)+'</p>').join('')}</div>`;
 const brief=guided[r.key]?.[1]||r.reason;
 const due=state.review?new Date(state.due).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'numeric'}):'';
 return `<article class="detail">
 <div class="line"><small>CÂU ${r.title}</small><strong class="${m.ok?'right':'wrong'}">${tag}</strong></div>
 <h3>${esc(r.prompt||'Ghép vị trí trên sơ đồ')}</h3>
 <div class="hint">Lượt đầu <b>${first.given.map(x=>x||'–').join(' · ')||'—'}</b>${s.revised?'　Sau khi sửa <b>'+(m.given.map(x=>x||'–').join(' · ')||'—')+'</b>':''}${s.firstDoubt[r.key]||s.doubt[r.key]?'　⚑ Phân vân':''}</div>
 ${lines}
 <div class="insight"><b>${brief?'Mấu chốt':'Cách kiểm tra lại'}</b><p>${esc(brief||cue(r))}</p></div>
 <div class="actions"><button id="hearAgain">▶ Nghe câu ${r.title}</button><button id="wider">± 10 giây</button><button id="retry">${r.type==='match'?'Làm lại nhóm':'Làm lại câu'}</button>
 ${guided[r.key]?'<button id="focusLine">◎ Nghe ý chính</button>':''}</div>
 <div id="signalTask"></div>
 ${transcript(r)}
 ${state.review?`<div class="mistakes"><h3>Điều gì khiến bạn phân vân?</h3><p>Ôn lại lúc ${due}. Nếu trả lời đúng và chắc chắn khi đến hạn, bạn sẽ ôn sau 1, 3 rồi 7 ngày.</p><div class="tags">${causes.map(c=>`<button aria-pressed="${c===state.why}" data-why="${c}">${c}</button>`).join('')}</div></div>`:''}
 </article>`;
}
function showDetail(r){
 session.active=r;
 $('analysis').innerHTML=feedback(r);
 for(const b of document.querySelectorAll('[data-result]'))b.setAttribute('aria-pressed',String(b.dataset.result===r.key));
 clipFor(r,false);notice();
 $('hearAgain').onclick=()=>clipFor(r);
 $('wider').onclick=()=>{setClip(Math.max(0,r.s-10),Math.min(r.e+10,audio.duration||r.e),'Câu '+r.title+' · ±10s');play()};
 mountSignal(r);
 $('retry').onclick=()=>{
  const group=units.find(g=>g.rows.includes(r));
  start(r.type==='match'||r.map?group:{...group,rows:[r]});
 };
 const focus=$('analysis').querySelector('.evidence');
 if($('focusLine')){
  $('focusLine').hidden=!focus;
  $('focusLine').onclick=()=>{focus.closest('details').open=true;focus.click();focus.scrollIntoView({block:'center'})};
 }
}
function finish(){
 const s=session,rs=s.rows,full=size(rs);
 s.revised=s.phase==='revise';s.phase='done';
 loop=false;rate=1;controls();
 $('jump').hidden=true;
 const saved=record(),points=score(rs,s.answers),total=score(rs,s.first);
 $('questions').hidden=true;$('report').hidden=false;
 $('lesson').innerHTML=`<div class="line"><small>${volLabel(s.t)} · ${kindNames[s.type]}</small><button id="restart">↻ Làm lại</button></div><h1>${points===full?'Chính xác cả cụm!':'Chữa bài cùng Mochi'}</h1>`;
 $('report').innerHTML=`<div class="scoreboard"><img src="mochi.svg" alt=""><div><small>Lượt đầu</small><strong>${total}/${full}</strong></div>${s.revised?`<div><small>Sau khi sửa</small><strong>${points}/${full}</strong></div>`:''}<div><small>Đưa vào lịch ôn</small><strong>${size(rs.filter(needs))} câu</strong></div></div>
 <div class="results">${rs.map(r=>`<button data-result="${r.key}" class="${grade(r,s.answers).ok?'yes':'no'}">${grade(r,s.answers).ok?'✓':'×'} ${r.title}${s.firstDoubt[r.key]||s.doubt[r.key]?' ⚑':''}</button>`).join('')}</div>
 ${s.marks.length?'<div class="pinList">Nghe lại chỗ mất dấu '+s.marks.sort((a,b)=>a-b).map(t=>'<button data-mark="'+t+'">▶ '+fmt(t)+'</button>').join(' ')+'</div>':''}
 <div id="analysis"></div>`;
 const available=s.type==='exam'?lessons.filter(l=>inScope(l.t)&&size(l.rows)===10):units.filter(g=>g.type===s.type&&inScope(g.t));
 $('submit').textContent=available.length>1?'Bài tiếp →':'Về phòng luyện';
 $('restart').onclick=()=>start({id:s.id,t:s.t,type:s.type,rows:s.rows});
 showDetail(rs.find(r=>!grade(r,s.answers).ok)||rs.find(r=>needs(r))||rs[0]);
 if(!saved)notice('Trình duyệt chưa lưu được lịch ôn trên máy này.');
 window.scrollTo(0,0);
}
$('report').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const {result:key,at,to,why,mark}=b.dataset;
 if(mark){
  const min=Math.min(...session.rows.map(r=>r.s)),max=Math.max(...session.rows.map(r=>r.e));
  setClip(Math.max(min,+mark-6),Math.min(max,+mark+9),'Mất dấu · '+fmt(+mark));play();return;
 }
 if(key){showDetail(session.rows.find(r=>r.key===key));$('analysis').scrollIntoView({block:'nearest'});return}
 if(at){
  document.querySelectorAll('.utterance').forEach(el=>el.classList.toggle('selected',el===b));
  setClip(+at,+to,'Câu '+session.active.title+' · '+fmt(+at));play();
 }
 if(why){
  const k=session.active.key,data=read();
  const next=log[k].why===why?'':why;
  log[k]={...log[k],why:next};
  if(!write({...data,[k]:{...data[k]||log[k],why:next}}))notice('Không lưu được nguyên nhân.');
  document.querySelectorAll('[data-why]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.why===next)));
 }
};
window.addEventListener('storage',e=>{if(!session&&(e.key===storeKey||e.key==='mochi-v1'))home()});
window.addEventListener('pagehide',()=>audio.pause());
window.addEventListener('pageshow',e=>{if(e.persisted&&!session)home()});
refreshTests();home();
const query=new URLSearchParams(location.search);
if(query.has('type')&&[...types,'exam','review'].includes(query.get('type'))){filter=query.get('type');home()}
const linked=units.find(g=>g.id===query.get('lesson'));
if(linked)start(linked);

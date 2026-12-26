'use strict';
(() => {
 if($('reflex').hidden)return;
 document.title='Phản xạ nghe • Part 3 Lab';
 const key='mochi-echo-v1',music=$('rxAudio'),tap=$('rxTap'),pause=$('rxPause');
 const list=$('rxSession'),state=$('rxMachine');
 const source=new Map(all.map(r=>[r.key,r]));
 const clean=s=>s.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/gi,'');
 const speedText=x=>x+'×';
 const modeInfo={
  turn:['Bắt chuyển ý','Chạm khi nghe tín hiệu đổi hướng.','<path d="M4 18v-3a7 7 0 0 1 7-7h9m-5-5 5 5-5 5M4 6v1m10 10 3 3"/>'],
  track:['Bám từ khóa','Chạm lần lượt khi nghe 3 từ trong đoạn.','<circle cx="4" cy="16" r="2.4"/><circle cx="12" cy="7" r="2.4"/><circle cx="20" cy="16" r="2.4"/><path d="m6 14 4-5m4 0 4 5"/>'],
  flow:['Nghe liên tục','Tự phát từng cặp nhanh và chậm.','<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="3" y="12" width="5" height="8" rx="2"/><rect x="16" y="12" width="5" height="8" rx="2"/>']
 };
 const speeds={surprise:'Biến tốc',double:'2× → 1×',rise:'Tăng dần',fixed:'Cố định'};
 const coaching={
  '51-25':'“Quite the reverse” đảo ngược dự đoán vừa nêu. Người chấm khắt khe hơn, nên điểm thấp hơn.',
  '57-25':'Người nói liệt kê nhiều nguyên nhân rồi chuyển sang quyết định chỉ trình bày một nguyên nhân.',
  '70-30':'Sau “but”, người nói thừa nhận bức tranh khiến cây cối trông như có cảm xúc.',
  '51-21':'Phân biệt điều người khác nghĩ với nhận xét của chính người đang nói.'
 };
 // Explain the listening move, without assuming a cue always marks the answer.
 const cueTips={
  'but':'Giữ cả hai vế trong đầu. Vế sau bác bỏ ý trước hay chỉ giới hạn một phần?',
  'actually':'Nghe xem “actually” đính chính điều vừa nói hay chỉ nhấn mạnh thêm. Đợi hết câu rồi mới chốt ý.',
  'though':'Tìm ý đối lập với “though”. Cụm này đôi khi nằm tận cuối câu.',
  'although':'Tách phần nhượng bộ có “although” khỏi mệnh đề chính. Người nói muốn nhấn mạnh ý nào?',
  'even though':'Phần có “even though” nêu điều trái với mong đợi. Thử nhắc lại kết luận ở phần còn lại.',
  'in the end':'Nghe xem kết quả cuối cùng có giống dự định ban đầu không. Nhắc lại kết quả bằng một cụm ngắn.',
  'however':'Dừng một nhịp trong đầu ở “however”. So sánh hai ý rồi tìm phần thay đổi.',
  'rather than':'Nhắc lại hai phương án. Phương án nào được ưu tiên và phương án nào bị gạt đi?',
  'in fact':'So sánh điều vừa nghe với chi tiết sau “in fact”. Chi tiết này củng cố hay sửa lại ý trước?',
  'except':'Nghe kỹ ngoại lệ. Người hoặc vật nào bị loại khỏi nhóm vừa nêu?',
  'instead':'Tìm phương án thay thế. Thử nói lại cả lựa chọn ban đầu và lựa chọn sau cùng.',
  'whereas':'Xác định hai đối tượng được so sánh. Gắn đúng đặc điểm với từng bên để tránh ghép ngược.',
  'the problem is':'Gọi tên trở ngại ngay sau cụm này. Nó ảnh hưởng đến lựa chọn nào?',
  'not necessarily':'Người nói chưa khẳng định điều ngược lại. Nghe tiếp xem họ đặt điều kiện gì.',
  'not really':'Đây có thể là lời phủ nhận nhẹ. Nhớ xem người nói đang trả lời nhận xét nào.',
  'on the other hand':'Tách hai góc nhìn rồi nghe tiếp xem người nói nghiêng về bên nào.',
  'even if':'Phân biệt điều giả định sau “even if” với nhận định chính của người nói.',
  'quite the reverse':'Người nói đang đảo ngược ý trước. Thử nhắc lại ý vừa bị bác bỏ.'
 };
 const data=reflexClips.map(([ref,i,a,b,marks,turn,trail])=>{
  const r=source.get(ref),words=spokenText(r).replace('causes of heal injuries','causes of heel injuries').trim().split(/\s+/).slice(i,i+marks.length);
  const event=([off,length,to])=>({off,length,from:(a+marks[off])/100,to:(a+to)/100,
    label:words.slice(off,off+length).map(clean).join(' ')});
  return {id:ref+'_'+a+'_'+b,ref,file:r.file,kind:r.type,topic:titles[ref.split('-')[0]],words,a:a/100,b:b/100,
   starts:marks.map(start=>start<0?-1:(a+start)/100),turn:turn.length?[event(turn)]:[],track:trail.map(event)};
 });
 const profiles=read(key);
 const valid=(obj,n,fallback)=>Object.hasOwn(obj,n)?n:fallback;
 let mode=valid(modeInfo,query.get('drill'),valid(modeInfo,profiles.mode,'turn'));
 let program=valid(speeds,query.get('speed'),valid(speeds,profiles.speed,'surprise'));
 let fixed=[1,1.25,1.5,1.75,2].includes(profiles.fixed)?profiles.fixed:1.5;
 let level=[1,1.25,1.5,1.75,2].includes(profiles.level)?profiles.level:1;
 let length=[5,10,15].includes(profiles.length)?profiles.length:5;
 let queue=[],pos=0,phase='ready',plan=[],targets=[],errors=0,run=[];
 let cue=null,token=0,frame=0,pressedAt=-1,wordIndex=-1;
 let persisted=true,autoTimer=0,currentRate=0,activeExcerpt=null,seen=[];
 function loadStats(){const s=read(key);s.history??={};return s}
 function save(fields){
  try{localStorage.setItem(key,JSON.stringify({...loadStats(),...fields}));return true}
  catch{persisted=false;return false}
 }
 function settings(){save({mode,speed:program,length,fixed})}
 const btn=(action,txt,cls='')=>`<button type="button" data-do="${action}" class="${cls}">${txt}</button>`;
 const badge=d=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
 const normal=()=>mode==='flow'&&program==='rise'?Math.min(2,level+pos*.25):level;
 function eligible(type=mode){return data.filter(c=>type==='flow'||c[type].length)}
 function mistakes(type=mode){
  const s=loadStats();
  return type==='flow'?[]:eligible(type).filter(c=>s.history[type+c.id]?.miss);
 }
 function info(){
  const s=loadStats(),records=Object.values(s.history);
  const n=records.reduce((n,x)=>n+x.count,0);
  const possible=records.reduce((n,x)=>n+x.total,0),caught=records.reduce((n,x)=>n+x.hits,0);
  $('rxStats').innerHTML=`<span><b>${n}</b> lượt nghe</span><span><b>${possible?Math.round(100*caught/possible)+'%':'—'}</b> bắt đúng</span>`;
  const wrong=mistakes();
  $('rxBelow').innerHTML=`<div><strong>${mode==='flow'?'Nghe rảnh tay':'Luyện lại chỗ hụt'}</strong><p>${mode==='flow'?'Nghe trọn lượt đầu, sau đó nhắc lại cùng giọng đọc ở 1×. Không tính điểm.':wrong.length?wrong.length+' đoạn cần nghe lại ở chế độ này. Bắt đủ và không chạm thừa để gỡ khỏi danh sách.':'Mochi sẽ giữ lại các đoạn bạn bỏ lỡ hoặc chạm thừa.'}</p></div>${wrong.length?btn('mistakes','↻ Tập lại · '+Math.min(length,wrong.length)):'<span class="rx-count">Kho '+eligible().length+' đoạn</span>'}`;
 }
 function pick(n,review){
  const pool=review?mistakes():eligible(),s=loadStats();
  const history=s.history;
  const first=!review&&!pool.some(c=>history[mode+c.id]);
  const sort=pool.map(c=>{
   const h=history[mode+c.id];
   let rank=Math.random();
   if((mode==='track'&&['match','map'].includes(c.kind))||(mode==='turn'&&['choice','multi'].includes(c.kind)))rank+=.45;
   if(h?.miss)rank+=.6;
   if(h?.count)rank-=Math.min(4,h.count)*.9;
   if(!review&&needs(source.get(c.ref)))rank+=1.2;
   if(first&&c.ref===(mode==='track'?'51-21':'51-25')&&(mode==='track'||c.turn.length))rank+=4;
   if(seen.includes(c.id))rank-=8;
   return {c,rank};
  }).sort((a,b)=>b.rank-a.rank);
  const result=[];
  // Prefer distinct voices, topics and actual cue phrases before repeating.
  for(const pass of [0,1,2])for(const {c}of sort){
   if(result.length>=n)return result;
   if(result.includes(c))continue;
   if(pass===0&&mode==='turn'&&result.some(q=>q.turn[0].label===c.turn[0].label))continue;
   if(pass<2&&result.some(q=>q.file===c.file||q.topic===c.topic))continue;
   result.push(c);
  }
  return result;
 }
 function speedDescription(){
  if(program==='double')return 'Nghe nhanh ở 2×, rồi nghe lại ở 1× với lời thoại chạy theo giọng nói.';
  if(program==='surprise')return 'Tốc độ thay đổi bất ngờ giữa 1× và 2× ngay trong câu. Lượt đối chiếu luôn ở 1×.';
  if(program==='rise')return mode==='flow'?'Tăng 0,25× sau mỗi đoạn, tối đa 2×. Lượt đối chiếu luôn ở 1×.':
   `Bắt đầu ở ${speedText(level)}. Bắt đủ thì tăng 0,25×, hụt thì giảm 0,25×. Lượt đối chiếu ở 1×.`;
  return 'Giữ mức bạn chọn ở lượt đầu. Sau đó nghe lại ở 1× để so sánh.';
 }
 $('rxFox').append(document.querySelector('#classic .booth'));
 $('rxPulse').innerHTML=Array.from({length:42},(_,i)=>`<i style="--h:${3+Math.round(19*Math.sin(.63*i)**2)}px;--d:-${(i*.17).toFixed(2)}s"></i>`).join('');
 function feedback(text){$('rxFeedback').textContent=text}
 function speed(x){
  const label=typeof x==='number'?speedText(x):x;
  if($('rxRate').textContent!==label){
   $('rxRate').textContent=label;
   state.classList.toggle('fast',typeof x==='number'&&x>=1.7);
   state.style.setProperty('--beat',typeof x==='number'?(1.2/x)+'s':'1.6s');
  }
 }
 function markPhase(next){
  phase=next;state.dataset.phase=phase;state.classList.toggle('on',phase==='sprint'||phase==='echo');
  $('rxPause').disabled=!['sprint','echo','paused'].includes(phase);
  $('rxPause').textContent=phase==='paused'?'▶':'Ⅱ';
  $('rxPause').title=phase==='paused'?'Tiếp tục':'Tạm dừng';
  $('rxPause').setAttribute('aria-label',$('rxPause').title);
  $('rxExit').disabled=phase==='ready'||phase==='summary';
 }
 function clock(t){
  const delta=cue?Math.max(0,Math.min(cue.b-cue.a,t-cue.a)):0;
  const total=cue?Math.round(cue.b-cue.a):0;
  const shown=fmt(cue&&t>=cue.b?total:Math.floor(delta));
  if($('rxTime').textContent!==shown)$('rxTime').textContent=shown;
  if($('rxLength').textContent!==fmt(total))$('rxLength').textContent=fmt(total);
  $('rxProgress').style.width=(cue?delta/(cue.b-cue.a)*100:0)+'%';
 }
 function config(){
  $('rxModes').innerHTML=Object.entries(modeInfo).map(([k,[title,txt,icon]])=>`<button type="button" data-mode="${k}" aria-pressed="${k===mode}"><i>${badge(icon)}</i><span><strong>${title}</strong><sub>${txt}</sub></span></button>`).join('');
  $('rxSpeeds').innerHTML=Object.entries(speeds).map(([k,title])=>`<button data-speed="${k}" aria-pressed="${k===program}">${title}</button>`).join('');
  $('rxSpeedHelp').textContent=speedDescription();
  $('rxCustom').hidden=program!=='fixed';
  $('rxFixed').value=fixed;$('rxValue').textContent=speedText(fixed);$('rxCount').value=length;
  $('rxRound').textContent='◆　'+length+' đoạn ngắn';
  $('rxTask').innerHTML={
   turn:'<small>BẮT CHUYỂN Ý</small><strong>Nghe đúng cụm từ, chạm ngay</strong><p>Ví dụ　but　·　however　·　instead</p>',
   track:'<small>BÁM TỪ KHÓA</small><strong>Giữ nhịp qua ba từ</strong><p>Hụt một từ? Bỏ qua và bắt từ tiếp theo.</p>',
   flow:'<small>NGHE LIÊN TỤC</small><strong>Nghe nhanh, nhắc lại ở 1×</strong><p>Tự chuyển đoạn. Bạn chỉ cần lắng nghe.</p>'
  }[mode];
  speed(program==='surprise'?'1× ↔ 2×':program==='double'?'2× → 1×':program==='rise'?level:fixed);
  tap.textContent='▶　Bắt đầu';tap.disabled=false;
  feedback(mode==='flow'?'Tai nghe sẵn sàng?':'Dùng phím cách hoặc chạm nút khi nghe thấy.');
  info();
 }
 $('rxSetup').onclick=e=>{
  const d=e.target.closest('button')?.dataset;
  if(!d||phase!=='ready')return;
  if(d.mode)mode=d.mode;if(d.speed)program=d.speed;settings();config();
 };
 $('rxFixed').oninput=e=>{fixed=+e.target.value;speed(fixed);$('rxValue').textContent=speedText(fixed);settings()};
 $('rxCount').onchange=e=>{length=+e.target.value;settings();config()};
 function ready(){
  halt();markPhase('ready');cue=null;clock(0);list.hidden=true;$('rxSetup').hidden=false;$('rxBelow').hidden=false;
  config();
 }
 // All cuts and word marks use source seconds. Integrate each speed interval
 // separately so a listener still gets the same reaction time across a change.
 function schedule(){
  if(program!=='surprise')return [{at:cue.a,rate:program==='double'?2:program==='rise'?normal():fixed}];
  const duration=cue.b-cue.a;
  const count=Math.max(3,Math.round(duration/(3+Math.random())));
  const first=Math.random()<.5?1:2;
  const stages=[{at:cue.a,rate:first}];
  for(let i=1;i<count;i++){
   const rates=[1,1.25,1.5,1.75,2].filter(x=>Math.abs(x-stages[i-1].rate)>=.5);
   stages.push({at:cue.a+duration*(i+Math.random()*.54-.27)/count,rate:i===1?3-first:rates[Math.floor(Math.random()*rates.length)]});
  }
  return stages;
 }
 function elapsed(t){
  let time=0;
  for(let i=0;i<plan.length&&plan[i].at<t;i++){
   time+=(Math.min(t,plan[i+1]?.at??cue.b)-plan[i].at)/plan[i].rate;
  }
  return time;
 }
 function chips(){
  if(!targets.length)return;
  $('rxTargets').innerHTML=targets.map(t=>`<b class="${t.hit?'hit':t.missed?'miss':''}">${t.hit?'✓ ':t.missed?'× ':''}${esc(t.label)}</b>`).join('');
 }
 function expire(t){
  const now=elapsed(t);
  let dirty=false;
  for(const target of targets)if(!target.hit&&!target.missed&&now>target.until){
   target.missed=true;dirty=true;
  }
  if(dirty){
   chips();
   feedback(mode==='track'&&targets.some(x=>!x.missed&&!x.hit)?'Hụt một từ, nghe tiếp từ sau nhé.':'Mình sẽ nghe lại cùng bạn ở 1×.');
  }
 }
 function capture(){
  if(music.paused||music.seeking||music.readyState<2)return;
  const t=music.currentTime,now=elapsed(t);
  if(now-pressedAt<.24)return;
  pressedAt=now;expire(t);
  const hit=targets.find(x=>!x.hit&&!x.missed&&now>=x.open&&now<=x.until);
  if(hit){
   hit.hit=true;
   feedback(targets.some(x=>!x.hit&&!x.missed)?'Bắt được rồi! Tiếp tục nghe nhé.':'Đúng nhịp! Nghe tiếp đến cuối đoạn.');
   chips();
  }else{
   errors++;
   feedback(targets.some(x=>!x.hit&&!x.missed)?'Chưa tới. Đợi nghe rõ rồi chạm nhé.':'Bạn đã qua hết từ khóa của đoạn này.');
  }
  state.classList.toggle('caught',!!hit);
  state.classList.remove('flash');
  void tap.offsetWidth;
  state.classList.add('flash');
 }
 function record(){
  const hits=targets.filter(t=>t.hit).length,total=targets.length;
  const miss=hits<total||errors>0;
  const s=loadStats(),id=mode+cue.id,old=s.history[id];
  s.history[id]={count:(old?.count||0)+1,total:(old?.total||0)+total,hits:(old?.hits||0)+hits,miss};
  if(total&&program==='rise')level=Math.max(1,Math.min(2,level+(miss?-.25:.25)));
  save({history:s.history,level});
  run.push({pos,id,miss,hits,total,errors});
  seen.push(cue.id);info();
 }
 function progress(){
  const dots=queue.map((_,i)=>{const r=run.find(x=>x.pos===i);return r?(r.miss?'lost':'won'):i===pos?'here':''});
  return `<div class="rx-label"><h2>${modeInfo[mode][0]}</h2><b>${pos+1} / ${queue.length}</b></div>
   <div class="rx-dots" aria-hidden="true">${dots.map(color=>`<i class="${color}"></i>`).join('')}</div>
   <small>${esc(cue.topic)}</small>`;
 }
 function showPrompt(){
  $('rxTask').innerHTML=mode==='flow'?'<small>LƯỢT NGHE ĐẦU</small><strong>Nghe trọn ý</strong><p>Để lời thoại chạy qua, đừng dừng ở từ khó.</p>':
   `<small>${mode==='turn'?'CHẠM KHI NGHE THẤY':'CHẠM MỘT LẦN CHO MỖI TỪ'}</small><div id="rxTargets" lang="en"></div>`;
  chips();
  const [title,detail]={
   turn:['Sau tín hiệu, có gì thay đổi?','Nhớ ý đầu tiên. Khi nghe cụm được tô sáng, chạm một lần và chú ý ý kiến tiếp theo.'],
   track:['Đừng dừng lại khi lỡ một từ','Ba từ xuất hiện theo thứ tự trên màn hình. Mỗi khi nghe thấy một từ, chạm một lần.'],
   flow:['Tập nghe và nói đuổi','Lượt đầu hãy nghe toàn bộ cuộc trò chuyện. Ở lượt 1×, nhắc lại từng cụm ngay sau người nói.']
  }[mode];
  list.innerHTML=progress()+`<div class="rx-guide"><h3>${title}</h3><p>${detail}</p></div>
   <div class="rx-hint"><b>${speeds[program]}</b><p>${speedDescription()}</p></div>`;
 }
 function transcript(){
  const highlight=cue.words.map((w,i)=>{
   const mark=targets.find(t=>i>=t.off&&i<t.off+t.length);
   return `<span class="${mark?mark.hit?'right':'missed':''}">${esc(w)}</span>`;
  }).join(' ');
  const notes=(mode==='turn'&&cue.turn.length||mode==='track'&&cue.ref==='51-21'&&targets.every(t=>t.hit)?coaching[cue.ref]:null)||{
   turn:cueTips[targets[0]?.label]||'Nhắc lại ý trước và sau cụm nổi bật. Người nói thay đổi ý kiến, thêm ngoại lệ hay nêu quan điểm khác?',
   track:targets.some(t=>!t.hit)?'Nghe lại cụm có “'+esc(targets.find(t=>!t.hit).label)+'”. Nhắc lại cả từ trước và từ sau để nhận ra cách nối âm.':'Thử ghép mỗi từ vừa bắt được với một người, một ý hoặc một đặc điểm trong đoạn.',
   flow:'Thử nói đuổi một câu ở tốc độ thường, rồi tóm tắt ý chính bằng lời của bạn.'
  }[mode];
  list.innerHTML=progress()+`<p id="rxWords" lang="en">${highlight}</p>
   <div class="rx-hint"><b>Nghe kỹ hơn</b><p>${notes}</p></div><div class="rx-tools">
   ${btn('replay','↻ Cả đoạn 1×')}${targets.map((x,i)=>btn('focus'+i,'▶ '+esc(x.label),x.hit?'':'rx-missed')).join('')}</div>`;
  wordIndex=-1;
 }
 function karaoke(t){
  const at=cue.starts.findLastIndex(x=>x>=0&&x<=t);
  if(at===wordIndex)return;
  const words=$('rxWords').children;
  words[wordIndex]?.classList.remove('saying');
  words[at]?.classList.add('saying');
  wordIndex=at;
 }
 function resultMessage(){
  if(!targets.length)return 'Nhắc lại theo giọng đọc';
  const n=targets.filter(t=>t.hit).length;
  return `${n} / ${targets.length} ${mode==='turn'?'tín hiệu':'từ khóa'}${errors?' · '+errors+' chạm thừa':n===targets.length?' · Rất tốt!':''}`;
 }
 function echoPrompt(){
  $('rxTask').innerHTML=`<small>${activeExcerpt?'NGHE RIÊNG CỤM TỪ':'ĐỐI CHIẾU Ở 1×'}</small>
   <strong>${activeExcerpt?esc(activeExcerpt.label):resultMessage()}</strong>
   <p>${mode==='flow'?'Tự chuyển khi nghe xong.':'Bấm nút từ khóa để nghe riêng từng cụm.'}</p>`;
  transcript();
 }
 let pending='sprint',stopAt=0;
 function halt(){
  token++;cancelAnimationFrame(frame);clearTimeout(autoTimer);
  music.onloadedmetadata=music.onended=music.onerror=music.ontimeupdate=null;
  music.onwaiting=music.onplaying=null;
  music.pause();
 }
 function playRate(rate){
  if(currentRate!==rate||music.playbackRate!==rate){
   currentRate=rate;music.playbackRate=rate;speed(rate);
  }
 }
 function stopped(label){
  halt();markPhase('error');
  tap.disabled=false;tap.textContent='▶　Thử phát lại';
  feedback(label);
  list.querySelector('.rx-skip')?.remove();
  list.insertAdjacentHTML('beforeend',btn('skip','Bỏ qua đoạn này →','rx-skip'));
 }
 function update(){
  if(!['sprint','echo'].includes(phase)||music.seeking)return;
  const t=music.currentTime;
  if(t>=stopAt-.012||music.ended){
   finishPass();return;
  }
  if(phase==='sprint'){
   playRate(plan.findLast(x=>x.at<=t)?.rate||plan[0].rate);
   expire(t);
  }else karaoke(t);
  clock(t);
 }
 function startPlaying(id){
  if(id!==token)return;
  clearTimeout(autoTimer);markPhase('loading');tap.disabled=true;tap.textContent='Đang tải…';
  autoTimer=setTimeout(()=>{if(id===token)stopped('Tải hơi lâu. Kiểm tra kết nối rồi thử lại nhé.')},24000);
  function done(){
   if(id!==token)return;
   clearTimeout(autoTimer);markPhase(pending);tap.disabled=false;
   if(document.activeElement===pause)pause.blur();
   tap.textContent=pending==='sprint'?(mode==='flow'?'Ⅱ　Tạm dừng':'Chạm ngay'):nextTitle();
   feedback(pending==='echo'?'Nghe lại và nhìn theo phần tô sáng.':mode==='flow'?'Đang nghe lượt đầu…':'Chạm nút hoặc nhấn phím cách.');
   if(document.hidden){toggle();return}
   const tick=()=>{
    if(token!==id)return;
    update();
    if(token===id)frame=requestAnimationFrame(tick);
   };
   tick();
  }
  music.play().then(done).catch(e=>{
   if(token===id)stopped(e.name==='NotAllowedError'?'Trình duyệt cần bạn chạm để phát.':'Chưa phát được âm thanh. Thử lại nhé.');
  });
 }
 function play(pass,excerpt=null){
  halt();const id=token;
  pending=pass;activeExcerpt=excerpt;
  const previewUntil=performance.now()+(pass==='sprint'&&mode==='track'?1250:0);
  const from=excerpt?Math.max(cue.a,excerpt.from-1.7):cue.a;
  stopAt=excerpt?Math.min(cue.b,excerpt.to+1.9):cue.b;
  if(pass==='sprint'){
   errors=0;pressedAt=-1;
   targets=(cue[mode]||[]).map(t=>({...t,open:elapsed(t.from)-.16,until:elapsed(t.to)+1.05}));
   showPrompt();
  }else echoPrompt();
  $('rxRound').textContent=(pass==='sprint'?'Lượt đầu':'Nghe lại')+'　'+(pos+1)+' / '+queue.length;
  markPhase('loading');state.classList.remove('flash','caught');
  tap.disabled=true;tap.textContent='Đang tải…';feedback('Đang chuẩn bị âm thanh…');
  clock(from);
  const rate=pass==='sprint'?plan[0].rate:1;
  speed(rate);currentRate=rate;music.defaultPlaybackRate=rate;
  music.preservesPitch=true;
  music.onerror=()=>{if(token===id)stopped('Không tải được đoạn nghe. Thử lại hoặc chuyển đoạn.')};
  music.onended=()=>{if(id===token&&['echo','sprint'].includes(phase))finishPass()};
  music.ontimeupdate=()=>{if(id===token)update()};
  music.onwaiting=()=>{if(id===token)feedback('Đang tải âm thanh…')};
  music.onplaying=()=>{if(id===token&&phase===pass)feedback(pass==='echo'?'Nghe lại ở 1×.':mode==='flow'?'Đang nghe lượt đầu…':'Chạm nút hoặc nhấn phím cách.')};
  const seek=()=>{
   if(token!==id)return;
   music.onloadedmetadata=null;
   if(music.duration<stopAt-.1){stopped('Tệp ngắn hơn đoạn cần nghe.');return}
   music.currentTime=from;music.playbackRate=rate;
   const left=previewUntil-performance.now();
   if(left<=0){startPlaying(id);return}
   clearTimeout(autoTimer);tap.textContent='Sẵn sàng…';feedback('Nhìn trước ba từ theo thứ tự.');
   autoTimer=setTimeout(()=>startPlaying(id),left);
  };
  autoTimer=setTimeout(()=>{if(id===token)stopped('Chưa tải được âm thanh. Thử phát lại nhé.')},24000);
  if(music.getAttribute('src')!==cue.file||music.error||music.readyState<1){
   music.onloadedmetadata=seek;music.src=cue.file;music.load();
  }else seek();
 }
 function finishPass(){
  halt();
  if(phase==='sprint'){
   expire(cue.b);record();play('echo');return;
  }
  markPhase('done');clock(stopAt);karaoke(stopAt);
  tap.textContent=nextTitle();tap.disabled=false;
  feedback(mode==='flow'?'Sắp chuyển đoạn…':'Có thể nghe riêng từng từ hoặc chuyển đoạn.');
  if(mode==='flow')autoTimer=setTimeout(()=>{if(!document.hidden)next()},950);
 }
 function toggle(){
  if(phase==='paused'){
   startPlaying(token);
  }else if(phase==='sprint'||phase==='echo'){
   music.pause();cancelAnimationFrame(frame);markPhase('paused');
   tap.textContent='▶　Tiếp tục';feedback('Đã tạm dừng.');
  }
 }
 function nextTitle(){return pos+1<queue.length?'Đoạn kế tiếp　→':'Xem kết quả　→'}
 function firstPass(){
  cue=queue[pos];plan=schedule();play('sprint');
 }
 function next(){
  halt();pos++;
  if(pos>=queue.length)summary();
  else firstPass();
 }
 function begin(review=false){
  queue=pick(length,review);
  if(!queue.length){ready();return}
  pos=0;run=[];list.hidden=false;$('rxSetup').hidden=true;$('rxBelow').hidden=true;
  firstPass();
  if(state.getBoundingClientRect().top<0||state.getBoundingClientRect().bottom>innerHeight)state.scrollIntoView({block:'start'});
 }
 function summary(){
  halt();
  if(!run.length){ready();return}
  markPhase('summary');clock(cue.b);
  const n=run.filter(x=>x.miss).length,hits=run.reduce((a,x)=>a+x.hits,0);
  const total=run.reduce((a,x)=>a+x.total,0),extra=run.reduce((a,x)=>a+x.errors,0);
  $('rxRound').textContent=modeInfo[mode][0];speed('✓');
  $('rxTask').innerHTML=`<small>ĐÃ TẬP ${run.length} / ${queue.length} ĐOẠN</small>
   <strong>${total?'Bắt đúng '+hits+' / '+total:'Đã nghe '+run.length+' lượt'}</strong>
   <p>${total?`Bỏ lỡ ${total-hits}　·　Chạm thừa ${extra}`:'Thử kể lại điều bạn nhớ nhất.'}</p>`;
  tap.disabled=false;tap.textContent='↻　Tập lượt mới';
  feedback(persisted?'Đã lưu trên trình duyệt này.':'Trình duyệt không cho phép lưu tiến độ.');
  list.innerHTML=`<small>KẾT QUẢ BUỔI TẬP</small><h2>${n?'Nghe lại để bắt nhịp':total?'Chính xác từng nhịp!':'Hoàn thành lượt nghe'}</h2>
   <div class="rx-guide"><h3>${n?n+' đoạn cần luyện thêm':mode==='flow'?'Thử thách tiếp theo':'Thêm một chút tốc độ?'}</h3><p>${mode==='flow'?'Thử chuyển sang Bám từ khóa để kiểm tra khả năng theo kịp lời nói.':
    program==='rise'?'Ở lượt sau, Mochi sẽ bắt đầu ở '+speedText(level)+'.':n?'Luyện lại chỗ hụt, mỗi lần chỉ chạm khi thực sự nghe thấy từ.':'Thử Biến tốc để luyện thói quen nghe tiếp khi tốc độ thay đổi.'}</p></div>
    <div class="rx-tools">${n&&mistakes().length?btn('mistakes','↻ Luyện lại chỗ hụt','primary'):''}${btn('ready','Đổi cách tập')}</div>`;
 }
 function action(){
  if(phase==='ready'||phase==='summary')begin();
  else if(phase==='paused'||phase==='sprint'&&mode==='flow')toggle();
  else if(phase==='sprint')capture();
  else if(phase==='error')play(pending,activeExcerpt);
  else if(phase==='echo'||phase==='done')next();
 }
 tap.onclick=action;
 pause.onclick=()=>{toggle();if(phase==='loading')pause.blur()};
 $('rxExit').onclick=()=>run.length?summary():ready();
 $('reflex').addEventListener('click',e=>{
  const act=e.target.closest('[data-do]')?.dataset.do;
  if(act==='mistakes')begin(true);
  if(act==='ready')ready();
  if(act==='skip'&&phase==='error')next();
  if(act==='replay')play('echo');
  if(act?.startsWith('focus'))play('echo',targets[+act.slice(5)]);
 });
 window.addEventListener('keydown',e=>{
  if(e.code!=='Space'||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('select,input,a'))return;
  if(e.target.closest('button')&&e.target!==tap)return;
  e.preventDefault();
  if(e.repeat||phase==='loading')return;
  if(phase==='echo'&&mode!=='flow'){if(e.target===tap)next();return}
  if(mode==='flow'&&phase==='echo')toggle();else action();
 });
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&mode==='flow'&&phase==='done'){clearTimeout(autoTimer);next()}
  if(document.hidden&&['sprint','echo'].includes(phase))toggle();
 });
 window.addEventListener('pagehide',ready);
 window.addEventListener('storage',e=>{if(e.key===key&&phase==='ready')info()});
 ready();
})();

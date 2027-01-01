'use strict';
const $ = id => document.getElementById(id);
const svg = (id,cls='') => '<svg class="'+cls+'" aria-hidden="true"><use href="#'+id+'"/></svg>';
const keys=w=>w.toLowerCase().replace(/[^a-z]/g,'');
const meaning = x => x.meanings[0][0];
const sample = a => a[Math.floor(Math.random()*a.length)];
function shuffle(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
// Decorations share the same vector sprites as the playable scenes.
for(const box of document.querySelectorAll('.sky,.cosmos')){
 if(box.classList.contains('sky')){
  [[-18,48],[72,48],[14,80],[52,82],[-10,79]].forEach(([x,y],i)=>{
   box.insertAdjacentHTML('beforeend',svg('cloud','cloud'));
   box.lastElementChild.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+(i*2)+'s';
  });
 }
 for(let i=0;i<19;i++){
  box.insertAdjacentHTML('beforeend',svg('sparkle','star'));
  box.lastElementChild.style.cssText='left:'+(2+i*37%96)+'%;top:'+(3+i*29%90)+'%;width:'+(i%4===0?19:5+i%7)+'px;animation-delay:-'+(i*.43)+'s';
 }
}
const key='mochi-arcade-ielts89-v1';
let memory,blocked=false;
function state(){
 try{if(!blocked)memory=JSON.parse(localStorage.getItem(key)||'null')}catch{blocked=true}
 return memory ||= {miss:[],seen:[],best:{},sound:true,games:0};
}
function persist(change){
 const s=state();change(s);
 try{localStorage.setItem(key,JSON.stringify(s))}catch{blocked=true}
 $('noSave').hidden=!blocked;
}
function remember(x,correct){
 persist(s=>{
  if(!s.seen.includes(x.w))s.seen.push(x.w);
  s.miss=s.miss.filter(w=>w!==x.w);
  if(!correct)s.miss.unshift(x.w);
 });
}
let enabled=state().sound,ac;
function unlock(){
 if(!enabled||!window.AudioContext)return;
 try{ac ||= new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
// Short synthesized feedback effects. No background track or remote service.
function fx(good){
 if(!enabled||!ac||ac.state!=='running')return;
 const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
 o.type=good?'sine':'triangle';o.frequency.setValueAtTime(good?430:225,t);
 o.frequency.exponentialRampToValueAtTime(good?1230:72,t+.135);
 g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.22);
}
function soundLabel(){
 $('sfx').setAttribute('aria-pressed',enabled);
 $('sfx').innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 9H6L12 4V20L6 15H2Z"/><path d="'+(enabled?'M15 8Q19 12 15 16M18 4Q26 12 18 20':'M16 9L22 15M22 9L16 15')+'"/></svg> Âm thanh';
}
$('sfx').onclick=()=>{enabled=!enabled;persist(s=>s.sound=enabled);soundLabel();unlock();fx(true)};
soundLabel();
function show(id){
 for(const name of ['lobby','match','results'])$(name).hidden=name!==id;
 document.body.classList.toggle('playing',id==='match');
 window.scrollTo(0,0);
}
const collection=$('collection');
wordCatalog.select(collection,wordCatalog.initial);
function deck(pool){
 const items=wordCatalog.groups[collection.value];
 if(pool==='miss'){
  const missing=state().miss;
  return items.filter(x=>missing.includes(x.w));
 }
 return pool==='all'?items.slice():items.filter(x=>/[ -]/.test(x.w)===(pool==='phrases'));
}
function recordKey(mode){
 return [mode,$('pool').value,$('difficulty').value,+(mode==='air'?$('recall'):$('reverse')).checked].join('.')+(collection.value==='all'?'':'.'+collection.value);
}
function prefs(){
 const s=state(),n=deck($('pool').value).length;
 const small=n<12;

 document.querySelector('.lesson a').href='vocabulary.html?deck='+collection.value+'#upgrade';
 $('fly').firstChild.textContent=small?'Cất cánh · '+n+' từ ':'Cất cánh ';
 $('duel').firstChild.textContent=small?'Vào đấu trường · '+Math.min(8,n)+' từ ':'Vào đấu trường ';
 $('count').textContent=n+' từ trong bộ';
 $('stats').textContent='Đã gặp '+s.seen.length+'/'+lexicon.length+' từ · '+s.games+' ván';
 $('airBest').textContent='Kỷ lục  '+(s.best[recordKey('air')]||0)+' điểm';
 $('soloBest').textContent='Kỷ lục  '+(s.best[recordKey('solo')]||0)+' điểm';
 $('fly').disabled=$('duel').disabled=!n;
}
function wordList(host,items){
 host.replaceChildren();
 for(const {x,ok} of items){
  const row=document.createElement('div'),name=document.createElement('b'),desc=document.createElement('span'),example=document.createElement('i');
  row.className=ok?'correct':'missed';name.textContent=(ok?'✓ ':'↻ ')+x.w+' · '+x.level;
  const link=document.createElement('a');
  link.href='vocabulary.html?deck='+collection.value+'&word='+encodeURIComponent(x.w)+'#upgrade';
  link.textContent=name.textContent+' ↗';link.title='Mở thẻ từ '+x.w;name.replaceChildren(link);
  desc.textContent=meaning(x);example.textContent=x.meanings[0][1];row.append(name,desc,example);host.append(row);
 }
}
function lobby(){
 show('lobby');
 const last=$('pool').value,miss=deck('miss');
 $('pool').replaceChildren();
 for(const [k,name] of [['all','Tất cả'],['words','Từ đơn'],['phrases','Cụm từ'],['miss','Cần ôn']]){
  const n=deck(k).length,opt=new Option(name+' · '+n,k);
  opt.disabled=!n;$('pool').add(opt);
 }
 $('pool').value=last&&deck(last).length?last:'all';
 $('mistakes').hidden=!miss.length;
 $('mistakes').querySelector('summary').textContent='Cần ôn · '+miss.length+' từ đã sai hoặc dùng gợi ý';
 wordList($('mistakes').querySelector('.words'),miss.map(x=>({x,ok:false})));
 prefs();
}
for(const name of ['pool','difficulty','reverse','recall'])$(name).onchange=prefs;
collection.onchange=lobby;
lobby();


// A single clock governs both games. Time spent in the pause dialog never counts.
let game=null,frame=0;
function step(){
 if(!game||game.paused||game.finished)return;
 const now=performance.now(),dt=now-game.last;
 game.last=now;
 if(game.mode==='air')flightTick(dt);else quizTick(dt);
 if(game&&!game.finished&&!game.paused&&!game.waiting)frame=requestAnimationFrame(step);
}
function run(){
 cancelAnimationFrame(frame);
 game.last=performance.now();
 frame=requestAnimationFrame(step);
}
function start(mode,source){
 const cards=source||deck($('pool').value);
 if(!cards.length){lobby();return}
 const list=shuffle(cards).slice(0,mode==='air'?12:8);
 unlock();
 game={mode,list,source:cards,level:+$('difficulty').value,record:recordKey(mode),
       history:[],score:0,bot:0,combo:0,lives:3,paused:false,finished:false};
 show('match');
 $('air').hidden=mode!=='air';$('solo').hidden=mode!=='solo';
 if(mode==='air')launch();else question();
}
$('fly').onclick=()=>start('air');
$('duel').onclick=()=>start('solo');
function pause(){
 if(!game||game.finished||game.paused)return;
 game.paused=true;cancelAnimationFrame(frame);
 $('break').showModal();
 $('match').classList.add('paused');
}
function resume(){
 $('break').close();$('match').classList.remove('paused');
 game.paused=false;
 if(game.mode==='air')$('type').focus({preventScroll:true});
 else if(game.waiting)$('next').focus();
 if(!game.waiting)run();
}
$('pause').onclick=pause;
$('break').oncancel=e=>{e.preventDefault();resume()};
$('resume').onclick=resume;
function leave(){
 cancelAnimationFrame(frame);game=null;
 $('break').close();$('match').classList.remove('paused');
 lobby();
}
$('quit').onclick=$('home').onclick=leave;
$('again').onclick=()=>start(game.mode,game.source);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
function track(x,ok,assisted=false){
 game.history.push({x,ok,assisted});
 remember(x,ok&&!assisted);
 fx(ok);
}
function finish(){
 game.finished=true;cancelAnimationFrame(frame);$('type').blur();
 const {mode,history,score,bot,lives,record}=game,air=mode==='air';
 const good=history.filter(item=>item.ok).length;
 const best=state().best[record]||0;
 persist(s=>{s.best[record]=Math.max(score,s.best[record]||0);s.games++});
 show('results');
 $('resultMode').textContent=air?'PHI ĐỘI MOCHI':'ĐẤU TRÍ 1V1';
 $('headline').textContent=air?(lives?'Hạ cánh an toàn!':'Hết lượt bay'):(score===bot?'Hòa điểm!':score>bot?'Bạn đã thắng Bơ!':'Bơ thắng ván này');
 $('summary').textContent=(air?score+' điểm':'Bạn '+score+'  ·  Bơ '+bot)+'  ·  Đúng '+good+'/'+history.length+(score>best?'  ·  Kỷ lục mới!':'');
 wordList($('recap'),history.map(t=>({...t,ok:t.ok&&!t.assisted})));
 if(history.some(x=>!x.ok||x.assisted)){
  const note=document.createElement('p');
  note.textContent='↻ Từ sai và từ đã dùng gợi ý có trong bộ Cần ôn.';
  $('recap').prepend(note);
 }
}
// The bot commits to an answer and latency before the player responds.
function question(){
 const g=game,x=g.list[g.history.length],reverse=$('reverse').checked;
 const label=t=>reverse?t.w:meaning(t);
 const distractors=[],used=new Set([meaning(x)]);
 for(const t of [...shuffle(g.source),...shuffle(lexicon)]){
  if(used.has(meaning(t))||t.w===x.w)continue;
  distractors.push(t);used.add(meaning(t));
  if(distractors.length===3)break;
 }
 g.x=x;g.answers=shuffle([x,...distractors]);
 g.botPick=Math.random()<[.52,.75,.91][g.level]?x:sample(distractors);
 g.botAt=[5300,3100,1750][g.level]*(.8+.5*Math.random());
 g.duration=[16000,11000,8000][g.level];
 g.elapsed=0;g.waiting=false;g.locked=false;
 $('prompt').textContent=reverse?meaning(x):x.w;
 $('stage').textContent='Câu '+(g.history.length+1)+' / '+g.list.length;
 $('points').textContent=("Bài "+x.unit)+' · '+(reverse?'VI → EN':'EN → VI');
 $('you').textContent=g.score;$('cpu').textContent=g.bot;
 $('race').textContent='Bơ đang suy nghĩ…';
 $('feedback').textContent='Chọn đáp án hoặc nhấn phím 1 – 4.';
 $('choices').replaceChildren();$('next').hidden=true;
 g.answers.forEach((t,i)=>{
  const b=document.createElement('button'),index=document.createElement('kbd');
  index.textContent=i+1;b.append(index,label(t));b.onclick=()=>answer(i);$('choices').append(b);
 });
 quizTick(0);run();
}
function quizTick(dt){
 const g=game;
 g.elapsed+=dt;
 const left=Math.max(0,g.duration-g.elapsed);
 $('clock').textContent=Math.ceil(left/1000)+'s';
 document.querySelector('.meter i').style.transform='scaleX('+left/g.duration+')';
 if(!g.locked&&g.elapsed>=g.botAt){
  g.locked=true;
  $('race').textContent='Bơ đã chọn. Bạn vẫn có thể ghi 100 điểm!';
 }
 if(!left)answer(-1);
}
function answer(i){
 const g=game;
 if(!g||g.finished||g.paused||g.waiting||g.mode!=='solo')return;
 const at=g.elapsed+performance.now()-g.last;
 if(at>=g.duration)i=-1;
 g.waiting=true;cancelAnimationFrame(frame);
 const ok=g.answers[i]===g.x,botOk=g.botPick===g.x;
 const yours=ok?(at<g.botAt?150:100):0,theirs=botOk?(at>=g.botAt?150:100):0;
 g.score+=yours;g.bot+=theirs;
 track(g.x,ok);
 $('you').textContent=g.score;$('cpu').textContent=g.bot;
 Array.from($('choices').children).forEach((b,j)=>{
  b.disabled=true;
  if(g.answers[j]===g.x)b.classList.add('right');
  else if(j===i)b.classList.add('wrong');
  if(g.answers[j]===g.botPick){
   const tag=document.createElement('small');tag.textContent='Bơ';b.append(tag);
  }
 });
 $('race').textContent=(ok?'Chính xác!':i<0?'Hết giờ!':'Chưa đúng')+' · Bạn +'+yours+'   ·   Bơ +'+theirs+' ('+(g.botAt/1000).toFixed(1)+'s)';
 $('feedback').textContent=g.x.w+' — '+meaning(g.x)+(g.x.example?' · '+g.x.example:'');
 $('next').textContent=g.history.length===g.list.length?'Kết quả →':'Tiếp →';
 $('next').hidden=false;$('next').focus({preventScroll:true});
}
$('next').onclick=()=>{if(game?.waiting&&!game.paused)game.history.length===game.list.length?finish():question()};
document.addEventListener('keydown',e=>{
 if(!game||game.finished||game.paused||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){e.preventDefault();pause();return}
 if(game.mode==='solo'&&/^[1-4]$/.test(e.key)&&!e.repeat)answer(Number(e.key)-1);
 if(game.mode==='air'&&e.target!==$('type')&&/^[a-z]$/i.test(e.key))$('type').focus();
});


// Typing flight. Two targets may share the screen, never their first letter.
function launch(){
 const g=game;
 $('type').readOnly=false;g.todo=g.list.slice();g.sky=[];g.next=0;g.elapsed=0;
 g.blind=$('recall').checked;
 $('targets').replaceChildren();
 $('type').value='';
 $('tip').textContent='Gõ chữ đầu để ngắm. Gõ đủ từ, Mochi tự bắn.';
 $('field').classList.remove('hurt');
 flightTick(0);
 $('type').focus({preventScroll:true});fitFlight();run();
}
function spawn(){
 const g=game;
 const i=g.todo.findIndex(x=>g.sky.every(t=>t.x.w[0]!==x.w[0]));
 if(i===-1)return;
 const [x]=g.todo.splice(i,1),node=document.createElement('div');
 const dual=g.level>0&&!g.blind&&$('field').clientWidth>540;
 const lane=dual?(g.sky.length?100-g.sky[0].lane:sample([26,74])):sample([38,50,62]);
 const life=([15800,11000,7700][g.level]+Math.max(0,x.w.length-6)*560)*(g.blind?1.45:1);
 const item={x,node,lane,life,age:0,assisted:false,letters:0};
 node.className='target';node.innerHTML=svg(g.todo.length%2?'fighter':'ufo')+'<b><em></em><span></span></b>';
 node.style.left=lane+'%';
 node.onclick=()=>{if(!g.paused){$('type').value=x.w[0];typed();$('type').focus({preventScroll:true})}};
 $('targets').append(node);g.sky.push(item);
 g.next=[2500,4000,2850][g.level];refreshAim();
}
function refreshAim(){
 const g=game,raw=$('type').value;
 const item=g.sky.find(t=>keys(t.x.w).startsWith(raw));
 const selected=item||g.sky.find(t=>keys(t.x.w)[0]===raw[0])||g.sky[0];
 g.aim=selected;
 const invalid=!!raw&&!item;
 $('type').classList.toggle('invalid',invalid);
 if(invalid)$('tip').textContent='Kiểm tra lại chữ màu đỏ. Dùng Backspace để sửa.';
 else if($('tip').textContent.includes('Backspace'))$('tip').textContent='Gõ đủ từ, Mochi tự bắn.';
 $('hint').textContent=selected?("Bài "+selected.x.unit)+' · '+meaning(selected.x):'';
 $('reveal').disabled=!selected||selected.assisted;
 $('reveal').textContent=g.blind?'Hiện từ':'Gợi ý';
 $('ship').style.left=(selected?selected.lane:50)+'%';
 for(const t of g.sky){
  const w=t.x.w;let chars=0;
  if(t===item&&raw)while(chars<w.length&&keys(w.slice(0,chars)).length<raw.length)chars++;
  t.node.classList.toggle('aim',selected===t);
  const display=g.blind&&!t.assisted?w.slice(0,1)+'·'.repeat(w.length-1):w;
  if(chars>t.letters&&chars<w.length)shoot(t,false);
  t.letters=chars;
  t.node.querySelector('em').textContent=w.slice(0,chars);
  t.node.querySelector('span').textContent=display.slice(chars);
 }
 $('stage').textContent='Đã gặp '+g.history.length+' / '+g.list.length;
 $('points').textContent=g.score+' điểm';
 $('shield').textContent='♥'.repeat(g.lives)+'♡'.repeat(3-g.lives);
 $('streak').textContent='Chuỗi ×'+g.combo;
}
function flightTick(dt){
 const g=game;
 g.elapsed+=dt;g.next-=dt;
 if(g.endAt){if(g.elapsed>=g.endAt)finish();return}
 const dual=g.level>0&&!g.blind&&$('field').clientWidth>540;
 if(g.todo.length&&(!g.sky.length||(dual&&g.sky.length<2&&g.next<=0)))spawn();
 const h=$('field').clientHeight;
 for(const t of [...g.sky]){
  t.age+=dt;
  const ratio=t.age/t.life;
  // Use the bottom of the word label as the collision point.
  const y=11+Math.max(0,h*.76-t.node.offsetHeight-11)*Math.min(1,ratio);
  t.node.style.transform='translate(-50%,'+y+'px)';
  t.node.classList.toggle('danger',ratio>.78);
  if(ratio>=1){resolveTarget(t,false);if(g.endAt)break}
 }
}
function pointInSky(t){
 const area=$('field').getBoundingClientRect(),target=t.node.getBoundingClientRect();
 const x=target.left+target.width/2-area.left,y=target.top+target.height*.43-area.top;
 return {area,x,y};
}
function shoot(t,finish){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const {area,x,y}=pointInSky(t);
  const ship=$('ship').getBoundingClientRect();
  const sx=ship.left+ship.width/2-area.left,sy=ship.top+ship.height*.4-area.top;
  const ray=document.createElement('span');ray.className=finish?'ray':'ray miniRay';
  ray.style.cssText='bottom:'+(area.height-sy)+'px;left:'+sx+'px;height:'+Math.hypot(sy-y,x-sx)+'px;rotate:'+Math.atan2(x-sx,sy-y)+'rad';
  $('targets').append(ray);setTimeout(()=>ray.remove(),310);
}
function burst(t,ok){
 const {x,y}=pointInSky(t);
 if(ok)shoot(t,true);
 else{
  $('field').classList.remove('hurt');void $('field').offsetWidth;$('field').classList.add('hurt');
 }
 const effect=document.createElement('div');
 effect.className='effect';effect.style.left=x+'px';effect.style.top=y+'px';
 for(let i=0;i<9;i++)effect.insertAdjacentHTML('beforeend','<i style="--angle:'+i*40+'deg"></i>');
 effect.append(ok?'+'+t.points:'−1 ♥');$('targets').append(effect);
 setTimeout(()=>effect.remove(),760);
}
function resolveTarget(t,ok){
 const g=game;
 track(t.x,ok,t.assisted);
 if(ok){
  g.combo=t.assisted?0:g.combo+1;
  t.points=t.assisted?40:100+Math.min(5,g.combo-1)*10;
  g.score+=t.points;
 }else{g.combo=0;g.lives--}
 $('tip').textContent=(ok?'✓ ':'↻ ')+t.x.w+' — '+meaning(t.x);
 burst(t,ok);t.node.remove();g.sky.splice(g.sky.indexOf(t),1);
 if(g.aim===t||ok)$('type').value='';
 refreshAim();
 if(!g.lives||g.history.length===g.list.length){
  g.endAt=g.elapsed+710;$('type').readOnly=true;
 }else if(!g.sky.length)spawn();
}
function typed(){
 const g=game;
 if(!g||g.finished||g.paused||g.endAt||g.mode!=='air')return;
 const input=$('type');
 input.value=keys(input.value);
 refreshAim();
 if(g.aim&&keys(g.aim.x.w)===input.value)resolveTarget(g.aim,true);
}
$('type').oninput=e=>{if(!e.isComposing)typed()};
$('type').oncompositionend=typed;
$('reveal').onclick=()=>{
 const t=game.aim;
 if(t&&!game.paused){
  t.assisted=true;
  $('tip').textContent=(t.x.example||meaning(t.x))+' · Gợi ý +40 điểm nếu gõ đúng';
  refreshAim();$('type').focus({preventScroll:true});
 }
};
function fitFlight(){
 if(game?.mode!=='air'||game.finished)return;
 if($('field').clientWidth<=540&&game.sky.length===2){
  const spare=game.sky.find(t=>t!==game.aim);
  game.todo.unshift(spare.x);spare.node.remove();
  game.sky=game.sky.filter(t=>t!==spare);
  game.sky[0].lane=50;game.sky[0].node.style.left='50%';refreshAim();
 }
 const viewport=window.visualViewport;
 document.body.style.setProperty('--vh',(viewport?.height||innerHeight)+'px');
 if(viewport&&viewport.height<innerHeight*.8){
  $('console').scrollIntoView({block:'nearest'});
 }
}
window.visualViewport?.addEventListener('resize',fitFlight);
window.addEventListener('resize',fitFlight);

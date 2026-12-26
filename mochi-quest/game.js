'use strict';
const $=id=>document.getElementById(id), sound=$('sound'), modal=document.querySelector('dialog');
const saved=JSON.parse(localStorage.getItem('mochi-v1')||'{}'), results=saved.results||{}, edits=saved.edits||{};
let ti=saved.test||0, qi=saved.question||0, test,round,id,pg,start,end,full=false,loop=false,rate=1,chosen=[],checked=false,queue=null;
// Navigation in a second tab must not overwrite answers or clip edits from the first.
const progressKey='mochi-v1';
function mergeProgress(latest){
 for(const [target,fresh] of [[results,latest.results],[edits,latest.edits]]){
  for(const k of Object.keys(target))if(!Object.hasOwn(fresh||{},k))delete target[k];
  Object.assign(target,fresh);
 }
}
function save(change){
 const latest=JSON.parse(localStorage.getItem(progressKey)||'{}');
 latest.results??={};latest.edits??={};
 if(change==='result')latest.results[id]=results[id];
 if(change==='edit'){
  if(edits[id])latest.edits[id]=edits[id];else delete latest.edits[id];
 }
 mergeProgress(latest);
 localStorage.setItem(progressKey,JSON.stringify({...latest,test:ti,question:qi}));
}
addEventListener('storage',e=>{
 if(e.key!==progressKey)return;
 mergeProgress(JSON.parse(localStorage.getItem(progressKey)||'{}'));
 progress();
});
function btn(text,fn,cl=''){let b=document.createElement('button');b.textContent=text;b.type='button';b.className=cl;b.onclick=fn;return b}
function grid(){let g=document.createElement('div');g.className='grid';$('body').append(g);return g}
function show(title,wide=false){sound.pause();dispatchEvent(new Event(wide?'mochiStudy':'mochiMenu'));modal.classList.toggle('wide',wide);modal.querySelector('h2').textContent=title;$('body').replaceChildren();if(!modal.open)modal.showModal();modal.scrollTop=0}
$('close').onclick=()=>modal.close();
const label=t=>'Vol '+t.v+' · Đề '+t.t, key=(t,r)=>t.k+'-'+r.n, done=(t,r)=>results[key(t,r)]===1;
const count=t=>t.rounds.reduce((n,r)=>n+(done(t,r)?r.a.length:0),0);
function library(v=test.v){
 show('Thư viện Listening');let g=grid();
 for(let i=1;i<=8;i++)g.append(btn('Vol '+i,()=>library(i),v===i?'on':''));
 g=grid();bank.forEach((t,i)=>{if(t.v===v)g.append(btn('Đề '+t.t+' · '+count(t)+'/40',()=>{queue=null;go(i,Math.max(0,t.rounds.findIndex(r=>!done(t,r))))},ti===i?'on':''))});
 $('body').append('Bản 5B là đề bổ sung trong thư mục cập nhật. Mỗi đề có 40 câu. Các nhóm câu cùng bản đồ hoặc chọn nhiều đáp án được chơi chung.')
}
$('library').onclick=()=>library();
$('route').onclick=()=>{
 show('Mê cung · '+label(test));
 const maze=document.createElement('div');maze.className='maze';
 const path=[[0,0],[1,0],[2,0],[2,1],[2,2],[3,2],[4,2],[4,1],[4,0],[5,0],
 [6,0],[7,0],[8,0],[8,1],[8,2],[7,2],[6,2],[6,3],[6,4],[5,4],
 [4,4],[3,4],[2,4],[1,4],[0,4],[0,5],[0,6],[1,6],[2,6],[3,6],
 [4,6],[5,6],[6,6],[7,6],[8,6],[8,5],[8,4],[9,4],[9,3],[9,2]];
 let used=new Set();
 for(let j=0;j<path.length;j++){
  let [x,y]=path[j],index=test.rounds.findIndex(r=>r.n<=j+1&&r.n+r.a.length>j+1),r=test.rounds[index];
  used.add(x+','+y);
  let el=btn(j+1,()=>{queue=null;go(ti,index)},index===qi?'on':done(test,r)?'done':results[key(test,r)]===-1?'miss':'');
  el.title='Part '+r.part+' · Câu '+r.title;el.style.gridArea=(y+1)+' / '+(x+1);maze.append(el)
 }
 for(let x=0;x<10;x++)for(let y=0;y<7;y++)if(!used.has(x+','+y)){
  const tree=document.createElement('i');tree.textContent=['🌲','🌿','🍄','🌲','🪨','🌲'][(x*7+y)%6];tree.style.gridArea=(y+1)+' / '+(x+1);tree.style.animationDelay=-(x+y*.7)+'s';maze.append(tree)
 }
 $('body').append(maze,'Chọn một ô để luyện. Ô xanh là câu đúng, ô hồng là câu cần ôn.');
 grid().append(btn('Đến ải chưa vượt',()=>{queue=null;go(ti,Math.max(0,test.rounds.findIndex(r=>!done(test,r))))},'primary'))
};
$('review').onclick=()=>{let q=[];bank.forEach((t,i)=>t.rounds.forEach((r,j)=>{if(results[key(t,r)]===-1)q.push([i,j])}));show('Ôn lỗi · '+q.length+' ải');
 if(!q.length)$('body').append('Chưa có câu sai cần ôn.');else{const g=grid();q.forEach(([i,j],idx)=>g.append(btn(label(bank[i])+' · '+bank[i].rounds[j].title,()=>{queue=q.slice(idx).concat(q.slice(0,idx));go(i,j)}))) }};
function progress(){
 $('score').textContent='★ '+bank.reduce((a,t)=>a+count(t),0);
 $('route').textContent=count(test)+'/40 câu đúng　·　Mê cung ⌄';
 $('trail').replaceChildren();test.rounds.forEach((r,j)=>{if(r.part===round.part){
 let b=btn(r.title,()=>{queue=null;go(ti,j)},j===qi?'on':done(test,r)?'done':'');if(r.a.length>1)b.classList.add('grouped');$('trail').append(b)}})
 const path=$('trail'),active=path.querySelector('.on')
 if(active)path.scrollLeft=active.offsetLeft-(path.clientWidth-active.offsetWidth)/2

}
function page(n){
 pg=n;$('book').replaceChildren();$('pages').replaceChildren();
 test.pages.forEach((p,j)=>$('pages').append(btn('Tr. '+(j+1),()=>page(j),j===n?'on':'')));
 let img=new Image();img.alt='Đề gốc trang '+(n+1);img.onload=()=>{
 if(!img.isConnected)return;
 const pane=$('book'),h=img.clientHeight;
 let b=n===round.page?round.box||(round.row?[9,round.row-1,82,2]:null):null;
 if(b){
  let [x,y,w,height]=b;
  const mark=document.createElement('span');mark.className='focus';
  mark.style.cssText='left:'+Math.max(0,x-1)+'%;top:'+(y-.35)+'%;width:'+Math.max(4,w+2)+'%;height:'+(height+.7)+'%';
  img.parentElement.append(mark);
  pane.scrollTop=Math.max(0,h*y/100-pane.clientHeight*.37)
 }else if(round.map)pane.scrollTop=h*.1
};
 img.src=test.pages[n];img.onclick=()=>{$('zoom').click()};let wrap=document.createElement('div');wrap.className='sheet';wrap.append(img);$('book').append(wrap);$('book').scrollTop=0;
}
$('zoom').onclick=()=>{show(label(test)+' · Trang '+(pg+1),true);let img=new Image();img.src=test.pages[pg];img.onclick=()=>img.classList.toggle('magnified');$('body').append(img)};
const clock=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
let pendingSeek=null;
const position=()=>pendingSeek??sound.currentTime;
function update(){
 const d=sound.duration||end;
 let a=full?0:start,b=full?d:end;
 $('seek').min=a;$('seek').max=b;$('seek').value=position();
 $('time').textContent=clock(Math.max(0,position()-a))+' / '+clock(b-a);
 $('full').classList.toggle('on',full);$('loop').classList.toggle('on',loop);
}
function cue(){
 [start,end]=edits[id]||[round.s,round.e];$('status').textContent=clock(start)+' – '+clock(end)+' · '+(edits[id]?'Mốc của bạn':round.note)+'. Có thể mở cả file và đặt lại mốc trên máy này.';
 $('script').textContent=(edits[id]?'Lời thoại theo mốc ban đầu · ':'')+round.script||'Chưa có lời thoại cho đoạn này.';update()
}
function point(x){
 if(sound.readyState){
  pendingSeek=null;
  sound.currentTime=Math.max(0,Math.min(x,sound.duration));
 }else pendingSeek=x;
 update()
}
async function play(){try{if(!full&&(position()<start||position()>=end-.04))point(start);sound.playbackRate=rate;await sound.play()}catch(e){if(e.name!=='AbortError')$('message').textContent='Không phát được audio. Kiểm tra file '+round.file}}
sound.onloadedmetadata=()=>{sound.playbackRate=rate;point(pendingSeek??start)};
sound.onplay=()=>{$('play').textContent='Ⅱ'};sound.onpause=()=>{$('play').textContent='▶'};
setInterval(()=>{if(!sound.paused){if(!full&&sound.currentTime>=end){if(!loop)sound.pause();point(start)}update()}},45);
sound.onended=()=>{point(full?0:start);if(loop)play()};
$('more').onclick=()=>{if($('more').classList.toggle('on')){start=Math.max(0,start-10);end=Math.min(sound.duration||end+10,end+10);$('more').textContent='Mốc gốc'}else{cue();$('more').textContent='± 10 giây'}full=false;point(start);play()};
$('play').onclick=()=>sound.paused?play():sound.pause();
$('back').onclick=()=>{point(Math.max(full?0:start,position()-5));play()};
$('loop').onclick=()=>{loop=!loop;update()};
$('full').onclick=()=>{full=!full;if(!full)point(start);update()};
$('speed').onclick=()=>{rate=({1:1.25,1.25:1.5,1.5:.75,.75:.9,.9:1})[rate];sound.playbackRate=rate;$('speed').textContent=rate+'×'};
$('seek').oninput=e=>point(+e.target.value);
for(const name of ['left','right','reset'])$(name).onclick=()=>{
 let pair=name==='left'?[position(),end]:[start,position()];if(name==='reset')delete edits[id];else if(pair[1]-pair[0]>.5)edits[id]=pair;else return $('status').textContent='Điểm cuối phải sau điểm đầu ít nhất nửa giây.';$('more').classList.remove('on');$('more').textContent='± 10 giây';cue();point(start);save('edit')};
function go(i,j){
 dispatchEvent(new Event('mochiStudy'))
 modal.close();sound.pause();$('fox').className="";if(window.scrollY>150)window.scrollTo(0,0);ti=i;qi=j;test=bank[i];round=test.rounds[j];id=key(test,round);chosen=[];checked=false;full=false;
 $('vol').textContent=(queue?'Ôn lỗi · ':'')+label(test)+'　/　Part '+round.part;
 $('name').textContent=['Rừng đom đóm','Vịnh san hô','Đồi mây tím','Tháp ánh sao'][round.part-1];
 $('island').style.filter='none';$('scene').style.filter='hue-rotate('+(round.part-1)*30+'deg)';
 $('stage').textContent='Đề gốc · Câu '+round.title;$('q').textContent='Câu '+round.title;$('type').textContent=round.map?'Sơ đồ':round.multi?'Chọn '+round.a.length:round.options?'Trắc nghiệm':'Điền từ';
 $('task').textContent=round.prompt||(round.map?'Dựa vào sơ đồ, điền từng vị trí.':round.multi?'Chọn '+round.a.length+' đáp án trong đề.':round.options?'Chọn đáp án cho câu '+round.n+'.':'Điền vào chỗ trống số '+round.n+' trong đề.');
 $('message').textContent='';$('message').className='';$('check').textContent='Kiểm tra';$('prev').disabled=!!queue||!j;$('next').disabled=false;$('answer').replaceChildren();document.querySelector('details').open=false;
 $('hint').textContent=round.note.includes('ước lượng')?'Đoạn ước lượng · Mở rộng nếu cần':round.note.includes('theo đoạn sơ đồ')?'Nghe trọn nhóm sơ đồ':'';
 $('more').textContent='± 10 giây'; $('more').classList.remove('on');
 $('answer').classList.toggle('locations',!!round.places);
 const focusY=round.row??round.box?.[1];
 if(!round.prompt&&!round.map&&!round.multi&&focusY>4&&focusY<95){
 const fragment=document.createElement('div');fragment.className='fragment';
 const img=new Image();img.alt='Trích trang đề gốc, câu '+round.n;img.src=test.pages[round.page];
 img.onload=()=>{fragment.style.aspectRatio='1 / '+(img.naturalHeight/img.naturalWidth*(round.options?.length===3?.185:.089))};
 img.style.top='0';img.style.transform='translateY(-'+(focusY-(round.options?.length===3?2:3.5))+'%)';fragment.append(img);$('task').append(fragment)
 }
 if(round.options&&!round.map){
 [...round.options].forEach((x,index)=>{let b=btn(x+(round.labels?'　'+round.labels[index]:''),()=>{
 if(checked)return;if(chosen.includes(x))chosen=chosen.filter(v=>v!==x);else{if(!round.multi)chosen=[];if(chosen.length<round.a.length)chosen.push(x)}
 Array.from($('answer').children).forEach((el,n)=>el.classList.toggle('on',chosen.includes(round.options[n])));},round.labels?'option':'');$('answer').append(b)})}
 else round.a.forEach((a,n)=>{let l=document.createElement('label');l.textContent=round.a.length>1?String(round.n+n)+(round.places?' · '+round.places[n]:''):'';let field=document.createElement(round.options?'select':'input');field.setAttribute('aria-label','Câu '+(round.n+n));if(round.options){field.add(new Option('—',''));for(let x of round.options)field.add(new Option(x,x))}else{field.placeholder='Nhập đáp án…';field.autocomplete='off';field.spellcheck=false}l.append(field);$('answer').append(l)});
 progress();page(round.page);cue();if(sound.getAttribute('src')!==round.file){
  pendingSeek=start;sound.src=round.file;update()
 }else point(start);
 save()
}
function norm(s){return s.toLowerCase().trim().replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/(\d)(st|nd|rd|th)\b/g,'$1').replace(/(\d):(\d)/g,'$1.$2').replace(/[-\s’']/g,'').replace(/\.$/,'')}
function matches(x,a){return a.split(/[\/;]/).some(y=>[y,y.replace(/\([^)]*\)/g,''),y.replace(/[()]/g,'')].some(z=>norm(z)===norm(x)))}
function celebrate(){for(let i=0;i<19;i++){let e=document.createElement('span');e.className='spark';e.textContent=['✨','⭐','🌸'][i%3];e.style.cssText='top:0;left:'+Math.random()*95+'vw;animation-delay:'+Math.random()*.35+'s';document.body.append(e);setTimeout(()=>e.remove(),1800)}}
function check(){
 if(checked)return advance();
 const fields=Array.from($('answer').querySelectorAll('input,select')),values=fields.length?fields.map(f=>f.value.trim()):chosen;
 if(values.length!==round.a.length||values.some(x=>!x)){ $('message').textContent='Bạn cần điền đủ đáp án.';return }
 const already=done(test,round);let ok=round.multi?[round.a,...(round.alternatives||[])].some(key=>key.every(a=>values.some(x=>matches(x,a)))):values.every((x,i)=>matches(x,round.a[i]));
 results[id]=ok?1:-1;checked=true;save("result");progress();sound.pause();
 $('message').className=ok?'good':'';$('message').textContent=ok?(already?'Chính xác!':'Chính xác! +'+round.a.length+' ★'):'Đáp án đúng là '+round.a.join(' · ')+'. Đã lưu vào Ôn lỗi.';
 if(round.reason)$('message').textContent+=' '+round.reason;
 $('check').textContent='Tiếp tục →';fields.forEach(f=>f.disabled=true);
 dispatchEvent(new CustomEvent('mochiResult',{detail:{ok}}));
 petMood(ok?'win':'retry');if(ok){if(!lowMotion.matches)celebrate();}else $('message').append(' ',btn('Làm lại',()=>go(ti,qi)));
}
function advance(){sound.pause();
 if(checked&&!queue&&qi+1<test.rounds.length&&round.part!==test.rounds[qi+1].part){
 show('Qua chặng '+round.part+' ✦');
 let g=grid();g.append('Bạn đã chinh phục '+test.rounds.filter(r=>r.part===round.part&&done(test,r)).reduce((a,r)=>a+r.a.length,0)+'/10 câu.');
 grid().append(btn('Sang Part '+(round.part+1)+' →',()=>go(ti,qi+1),'primary'),btn('Mở mê cung',()=>$('route').click()));return
 }
 if(queue){queue.shift();if(queue.length)return go(...queue[0]);queue=null;show('Đã ôn hết lượt');$('body').append(btn('Chọn đề',()=>library()));return}
 if(qi+1<test.rounds.length)return go(ti,qi+1);
 show('Đúng '+count(test)+'/40 câu');const g=grid();g.append(btn('Luyện câu còn lại',()=>go(ti,Math.max(0,test.rounds.findIndex(r=>!done(test,r))))),btn('Chọn đề',()=>library()))
}
$('check').onclick=check;$('answer').onsubmit=e=>{e.preventDefault();check()};
$('next').onclick=advance;$('prev').onclick=()=>go(ti,qi-1);
document.addEventListener('keydown',e=>{if(e.defaultPrevented||document.querySelector('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,button,select,a,textarea,summary,[role=button]'))return;if(e.code==='Space'){e.preventDefault();$('play').click()}if(e.key==='Enter')check()});
for(let i=0;i<27;i++){let star=document.createElement('i');star.textContent='✦';star.style.cssText='left:'+(30+Math.random()*68)+'%;top:'+Math.random()*54+'%;font-size:'+(6+Math.random()*12)+'px;animation-delay:-'+Math.random()+'s';$('scene').append(star)}
if(!bank[ti]?.rounds[qi])ti=qi=0;
go(ti,qi);

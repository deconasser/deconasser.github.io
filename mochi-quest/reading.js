'use strict';
const $=id=>document.getElementById(id), sound=$('sound'), modal=document.querySelector('dialog');
const saved=JSON.parse(localStorage.getItem('mochi-read-v1')||'{}'), results=saved.results||{}, edits=saved.edits||{};
let ti=saved.test||0, qi=saved.question||0, test,round,id,pg,start,end,full=false,loop=false,rate=1,chosen=[],checked=false,queue=null;
// Navigation in a second tab must not overwrite answers or clip edits from the first.
const progressKey='mochi-read-v1';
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
 show('Thư viện Reading');let g=grid();
 for(let i=1;i<=8;i++)g.append(btn('Vol '+i,()=>library(i),v===i?'on':''));
 g=grid();bank.forEach((t,i)=>{if(t.v===v)g.append(btn('Đề '+t.t+' · '+count(t)+'/'+t.total+'',()=>{queue=null;go(i,Math.max(0,t.rounds.findIndex(r=>!done(t,r))))},ti===i?'on':''))});
 $('body').append('Chọn đề để tiếp tục ở câu chưa hoàn thành. Các nhóm chọn nhiều đáp án được chấm chung.')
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
 for(let j=0;j<test.numbers.length;j++){
  let [x,y]=path[j],index=test.rounds.findIndex(r=>r.n<=test.numbers[j]&&r.n+r.a.length>test.numbers[j]),r=test.rounds[index];
  used.add(x+','+y);
  let el=btn(test.numbers[j],()=>{queue=null;go(ti,index)},index===qi?'on':done(test,r)?'done':results[key(test,r)]===-1?'miss':'');
  el.title='Passage '+r.part+' · Câu '+r.title;el.style.gridArea=(y+1)+' / '+(x+1);maze.append(el)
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
 $('route').textContent=count(test)+ '/'+test.total+' câu đúng　·　Mê cung ⌄';
 $('trail').replaceChildren();test.rounds.forEach((r,j)=>{if(r.part===round.part){
 let b=btn(r.title,()=>{queue=null;go(ti,j)},j===qi?'on':done(test,r)?'done':results[key(test,r)]===-1?'miss':'');if(r.a.length>1)b.classList.add('grouped');$('trail').append(b)}})
}
function norm(s){return s.toLowerCase().trim().replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/(\d)(st|nd|rd|th)\b/g,'$1').replace(/(\d):(\d)/g,'$1.$2').replace(/[–\-\s’']/g,'').replace(/\.$/,'')}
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
let timerId=0,elapsed=0,since=0
function tick(){let n=elapsed+(timerId?Math.floor((Date.now()-since)/1000):0);$('clock').textContent=[Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':')}
$('timer').onclick=()=>{if(timerId){clearInterval(timerId);elapsed+=Math.floor((Date.now()-since)/1000);timerId=0}
 else{since=Date.now();timerId=setInterval(tick,500)}$('timer').textContent=timerId?'Tạm dừng':'Bấm giờ';tick()}
function zoom(src){show('Trang đề · '+label(test),true);let img=new Image();img.src=src;img.onclick=()=>img.classList.toggle('magnified');$('body').append(img)}
function paper(box,list,active){
 const where=$(box==='book'?'pages':'where')
 where.replaceChildren()
 let pane=$(box),same=pane.dataset.list===list.join('|')
 if(!same){
  pane.dataset.list=list.join('|');pane.replaceChildren()
  list.forEach((src,i)=>{
   const page=document.createElement('div');page.className='folio'
   let img=new Image();img.alt=(box==='book'?'Bài đọc':'Đề bài')+' trang '+(i+1)
   img.width=1370;img.height=test.heights[src]||1938;img.src=src;img.onclick=()=>zoom(src)
   page.append(img);pane.append(page)
  })
  pane.scrollTop=0
 }
 const move=(i,y=0)=>{let p=pane.children[i];pane.scrollTop=p.offsetTop+p.clientHeight*y;Array.from(where.children).forEach((b,j)=>b.classList.toggle('on',i===j))}
 list.forEach((src,i)=>where.append(btn('Tr. '+(i+1),()=>move(i),i===(active??0)?'on':'')))
 if(same&&box==='book'){
  const prev=Array.from(pane.children).findLastIndex(x=>x.offsetTop<=pane.scrollTop+pane.clientHeight*.33)
  Array.from(where.children).forEach((b,j)=>b.classList.toggle('on',prev===j))
 }
 if(box==='task'){
  pane.querySelectorAll('.pin').forEach(p=>p.remove())
  if(round.y!=null){
   let pin=document.createElement('div');pin.className='pin';pin.style.top=round.y*100+'%';pin.textContent=round.n;pane.children[active].append(pin)
  }
  move(active,Math.max(0,(round.y||0)-.21))
 }
 pane.onscroll=()=>{let i=Array.from(pane.children).findLastIndex(x=>x.offsetTop<=pane.scrollTop+pane.clientHeight*.33);Array.from(where.children).forEach((b,j)=>b.classList.toggle('on',i===j))}
 $(box==='book'?'zoom':'expand').onclick=()=>zoom(list[Math.max(0,Array.from(where.children).findIndex(b=>b.classList.contains('on')))])
}
function go(i,j){
 if(!bank[i]?.rounds[j])return
 modal.close();dispatchEvent(new Event('mochiStudy'))
 const flip=i!==ti||round?.part!==bank[i].rounds[j].part
 if(i!==ti){clearInterval(timerId);timerId=elapsed=0;tick();$('timer').textContent='Bấm giờ'}
 ti=i;qi=j;test=bank[i];round=test.rounds[j];id=key(test,round);chosen=[];checked=false
 const p=test.parts[round.part-1]
 $('vol').textContent=(queue?'Ôn lỗi · ':'')+label(test)+'　/　Reading'
 $('name').textContent='Passage '+round.part
 $('passages').replaceChildren()
 test.parts.forEach((part,k)=>$('passages').append(btn('Passage '+(k+1),()=>{queue=null;go(i,test.rounds.findIndex(r=>r.part===k+1))},round.part===k+1?'on':'')))
 $('stage').textContent='Bài đọc · '+p.lo+'–'+p.hi
 $('q').textContent='Câu '+round.title
 $('type').textContent=round.multi?'Chọn '+round.a.length:round.kind
 $('prev').disabled=!j||!!queue
 $('check').textContent='Kiểm tra'
 $('message').className='';$('message').textContent=''
 $('answer').replaceChildren()
 if(round.options)round.options.forEach(x=>{
  let b=btn(x,()=>{
   if(checked)return
   if(chosen.includes(x))chosen=chosen.filter(y=>y!==x)
   else if(!round.multi)chosen=[x]
   else if(chosen.length<round.a.length)chosen.push(x)
   Array.from($('answer').children).forEach(el=>{el.classList.toggle('on',chosen.includes(el.textContent));el.setAttribute('aria-pressed',el.classList.contains('on'))})
  });$('answer').append(b)
 })
 else{let input=document.createElement('input');input.spellcheck=false;input.autocomplete='off';input.placeholder='Nhập đáp án câu '+round.n;input.setAttribute('aria-label',input.placeholder);$('answer').append(input)}
 progress();paper('book',p.read);paper('task',p.ask,round.page)
 $('trail').classList.toggle('long',p.hi-p.lo>=12)
 const path=$('trail'),active=path.querySelector('.on')
 if(active)path.scrollLeft=active.offsetLeft-(path.clientWidth-active.offsetWidth)/2
 const missing=Array.from({length:40},(_,i)=>i+1).filter(n=>!test.numbers.includes(n))
 const warning=missing.length?'Bản gốc thiếu câu hoặc dữ kiện ở số '+missing.join(', ')+'. Đã bỏ qua khi tính điểm.':''
 $('notice').textContent=[round.note||(test.k===696?'Đáp án tham khảo được suy ra từ bài đọc.':''),warning].filter(Boolean).join(' ')
 if(test.k===252&&round.n>=21&&round.n<=26&&$('answer').querySelector('input'))$('answer').querySelector('input').placeholder='Nhập đáp án câu '+round.title
 if(flip&&window.scrollY>200)$('passages').scrollIntoView({block:'start'})
 save()
}
function advance(){
 if(queue){queue.shift();if(queue.length)return go(...queue[0]);queue=null;show('Đã ôn hết lượt');return}
 const next=test.rounds[qi+1]
 if(!next){if(timerId)$('timer').click();show('Đúng '+count(test)+'/'+test.total+' câu');grid().append(btn('Chọn đề',()=>library()),btn('Luyện lại',()=>go(ti,0)));return}
 if(checked&&next.part!==round.part){show('Qua Passage '+round.part+' ✦');grid().append(btn('Sang Passage '+next.part+' →',()=>go(ti,qi+1),'primary'));return}
 go(ti,qi+1)
}
$('check').onclick=check
$('answer').onsubmit=e=>{e.preventDefault();check()}
$('next').onclick=advance;$('prev').onclick=()=>go(ti,qi-1)
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||document.querySelector('dialog[open]')||e.target.closest('input,button,select,a,textarea,summary,[role=button]')||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.key==='Enter'){e.preventDefault();check()}
})
if(!bank[ti]?.rounds[qi])ti=qi=0
go(ti,qi)

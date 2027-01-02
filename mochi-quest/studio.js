'use strict';
(()=>{
const $=id=>document.getElementById(id), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const key='mochi.studio.v1', db=JSON.parse(localStorage.getItem(key)||'{"notes":{},"marks":[{},{},{}]}')
const save=()=>{try{localStorage.setItem(key,JSON.stringify(db))}catch{$('guide').textContent='Không đủ chỗ lưu trên trình duyệt.'}}
const titles=['Ghi ý chính','Bắt đuôi S','Số, tên & ngày'],subs=['Part 3 · Multiple choice','Part 1 & 4 · Điền từ','Thông tin chi tiết']
const tips=['Nghe cuộc trò chuyện, ghi ý thật gọn và chốt A, B hoặc C.','Nghe cả cụm từ rồi quyết định có cần viết s ở cuối.','Bắt từng cụm số, chữ cái và mốc thời gian ngay khi nghe.']
const paths=['M5 4h10M5 10h6M5 16h3M11 20l1-4 8-8 3 3-8 8z','M2 10v4m5-9v14m5-17v20m5-16v12m5-8v4','M3 5h18v16H3zM7 2v6m10-6v6M3 11h18m-13 5h2m4 0h2']
$('waves').innerHTML=Array.from({length:54},(_,i)=>'<b style="height:'+(9+62*Math.sin(i*.46)**2*(.6+.4*Math.cos(i*2)))+'px;animation-delay:-'+i*.12+'s"></b>').join('')
const rows=bank.flatMap(t=>t.rounds.map(r=>{const id=t.k+'-'+r.n;return {t,r,id,d:drills[id],q:labCopy.single[id]}})).filter(x=>x.d)
const sets=[rows.filter(x=>x.q),rows.filter(x=>!x.q&&x.d[0].some(v=>['s','plain','both'].includes(v))),rows.filter(x=>!x.q&&x.d[0].some(v=>['date','spell','num'].includes(v)))]
db.marks[3]??={}
const lookup=new Map(bank.flatMap(t=>t.rounds.map(r=>[t.k+'-'+r.n,{t,r}])))
sets.push(polarClips.map(([k,n,group,neg,s,e,p,q,text,j,i,base])=>{
 const {t,r}=lookup.get(k+'-'+n)
 return {t,r:{...r,s,e,script:text},id:'pol-'+r.file+'-'+s,base,d:[['pair-'+base,group,...(['is','are'].includes(base)?['short']:[])]],neg,p,qEnd:q,j,i}
}))
titles.push('Khẳng định / Phủ định')
subs.push('Part 1–4 · Âm n’t')
tips.push('Nghe và phân biệt dạng khẳng định với dạng rút gọn như aren’t, won’t và can’t.')
paths.push('M2 7l3 3 6-7M13 13l8 8m0-8-8 8')
const labels={all:'Tất cả',s:'Có s',plain:'Không s',both:'Nhiều đáp án',num:'Số & mã',spell:'Tên & đánh vần',date:'Ngày tháng'}
let mode=0,deck=[],pool=[],pos=0,cur,selected='',done=false,review=false,filter='all',part='all',audio=null,start,end,zoom=0,loop=false,raf
function button(text,fn,parent,cls=''){const b=document.createElement('button');b.className=cls;b.textContent=text;b.onclick=fn;$(parent).append(b);return b}
titles.forEach((title,i)=>{let b=button('',()=>{location.hash=['notes','endings','details','polarity'][i];if(mode===i)enter(i)},'modes');b.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>'+title+'<em>'+subs[i]+'</em>'})
function select(list,label,value,cb){
 const el=document.createElement('select');el.setAttribute('aria-label',label)
 for(const [k,v] of list)el.add(new Option(v,k))
 el.value=value;el.onchange=()=>cb(el.value);$('filters').append(el)
}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function enter(i){
 mode=i;review=false;part=filter='all'
 ;[...$('modes').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('intro').textContent=tips[i];$('filters').replaceChildren()
 if(!i){
 const tests=[...new Set(sets[0].map(x=>x.t))]
 select([['all','Ngẫu nhiên · '+tests.length+' đề'],...tests.map(t=>[t.k,'Vol '+t.v+' · Đề '+t.t])],'Đề Part 3','all',v=>{filter=v;build()})
 }else if(i===3){
 select([['all','Trộn tất cả · n’t'],...Object.entries(contractionPairs).map(([a,b])=>['pair-'+a,a+' / '+b]),['short','is + are'],['be','Nhóm be'],['can','can + could'],['do','do + does + did'],['will','will + would + should + must'],['have','have + has + had']],'Nhóm âm','all',v=>{filter=v;build()})
 select([['all','Part 1–4'],...[1,2,3,4].map(n=>[n,'Part '+n])],'Phần nghe','all',v=>{part=v;build()})
 }else{
 select((i===1?['all','s','plain','both']:['all','num','spell','date']).map(k=>[k,k==='all'?(i===1?'Trộn hai nhóm':'Trộn tất cả'):labels[k]]),'Nhóm luyện','all',v=>{filter=v;build()})
 select([['all','Part 1 + 4'],['1','Part 1'],['4','Part 4']],'Phần nghe','all',v=>{part=v;build()})
 }
 $('guide').textContent=['Chỉ ghi từ khóa. Khi nghe “but”, “actually” hoặc “instead”, kiểm tra xem người nói có đổi ý không.','Chú ý cả âm /s/, /z/ và /ɪz/. Chữ s cuối từ không phải lúc nào cũng biểu thị số nhiều.','Chia số thành cụm. Khi nghe “sorry” hoặc “I mean”, chờ người nói sửa thông tin.','Nghe cả cụm, chú ý nguyên âm và nhịp nói. Sau khi chọn, nghe lại ở 0.65× rồi kiểm tra ở 1×.'][i]
 build()
}
function build(){
 if(mode===3){
  const possible=sets[3].filter(x=>filter==='all'||x.d[0].includes(filter))
  const parts=$('filters').lastElementChild
  for(const o of parts.options){
   if(o.value==='all')continue
   const items=possible.filter(x=>x.r.part==o.value)
   const positive=new Set(items.filter(x=>!x.neg).map(x=>x.base))
   o.disabled=!items.some(x=>x.neg&&positive.has(x.base))
  }
  if(parts.selectedOptions[0]?.disabled)parts.value=part='all'
 }

 pool=sets[mode].filter(x=>(filter==='all'||(mode?x.d[0].includes(filter):x.t.k==filter))&&(part==='all'||x.r.part==part))
 if(review)pool=pool.filter(x=>db.marks[mode][x.id]===false)
 if(!pool.length&&review){review=false;return build()}
 if(!mode&&!review){
 let tests=shuffle(new Set(pool.map(x=>x.t)))
 if(tests.length>1&&tests[0]===cur?.t)tests.push(tests.shift())
 deck=tests.flatMap(t=>pool.filter(x=>x.t===t))
 }else if(mode===1&&filter==='all'){
 const a=shuffle(pool.filter(x=>x.d[0].includes('s'))),b=shuffle(pool.filter(x=>x.d[0].includes('plain')))
 deck=[];while(a.length||b.length)deck.push(...shuffle([...a.splice(-5),...b.splice(-5)]))
 }else if(mode===3&&!review){
 const rank=x=>db.marks[3][x.id]===true?1:0
 const balanced=[]
 for(const base of Object.keys(contractionPairs)){
  const items=pool.filter(x=>x.base===base)
  const side=neg=>shuffle(items.filter(x=>x.neg===neg)).sort((a,b)=>rank(a)-rank(b))
  const yes=side(0),no=side(1),n=Math.min(yes.length,no.length)
  balanced.push(...yes.slice(0,n),...no.slice(0,n))
 }
 deck=shuffle(balanced)
 }else deck=shuffle(pool)
 pos=0;render()
}
$('random').onclick=()=>{if(!mode){$('filters').firstChild.value=filter='all';review=false}build()}
$('wrong').onclick=()=>{review=!review;if(review){filter=part='all';for(const s of $('filters').children)s.value='all'}build()}
function stats(){
 const marks=db.marks[mode],n=sets[mode].filter(x=>marks[x.id]===false).length
 $('wrong').textContent=review?'← Học bình thường':'Ôn sai · '+n;$('wrong').disabled=!n&&!review;$('wrong').setAttribute('aria-pressed',review)
 $('stat').textContent=(pos+1)+' / '+deck.length+'　·　✓ '+deck.filter(x=>marks[x.id]).length
}
function render(){
 stop();if(audio){audio.onplay=audio.onpause=audio.ontimeupdate=audio.onerror=null;audio.removeAttribute('src');audio.load();audio=null}
 cur=deck[pos];selected='';done=false;zoom=0;loop=false;$('loop').setAttribute('aria-pressed',false)
 $('random').textContent=mode?'⤨　Xáo lại':'⤨　Đổi đề'
 $('result').replaceChildren();$('extra').replaceChildren();$('next').className='';$('next').textContent='Bỏ qua →';$('check').hidden=false
 stats()
 if(!cur){$('stat').textContent='';$('source').textContent='Chưa có câu phù hợp';$('question').textContent='Thử chọn nhóm khác hoặc cả hai Part.';$('entry').closest('article').hidden=true;return}
 $('entry').closest('article').hidden=false
 const {r,t,id,q}=cur
 $('source').innerHTML='Vol '+esc(t.v)+' · Đề '+esc(t.t)+' · Part '+r.part+'<b>Câu '+r.n+'</b>'
 $('task').textContent=mode?'Nghe & điền':'Sổ ghi ý'
 $('check').textContent=mode?'Kiểm tra':'So với ghi chú mẫu'
 if(mode===3){
 $('task').textContent='Nghe phân biệt'
 $('source').innerHTML='Vol '+esc(t.v)+' · Đề '+esc(t.t)+' · Part '+r.part+'<b>Nghe câu</b>'
 $('question').innerHTML='<h2>Bạn có nghe thấy dạng rút gọn n’t?</h2><div class="tip">Chọn <b>Phủ định</b> nếu nghe thấy dạng như isn’t hoặc won’t. Lời thoại sẽ mở sau khi bạn chọn.</div>'
 $('entry').innerHTML='<div class="pairButtons" id="pair"></div><p class="hint">Nghe ở 1× trước. Sau khi trả lời, bạn có thể nghe chậm riêng cụm cần phân biệt.</p>'
 $('check').hidden=true
 ;['Khẳng định','Phủ định'].forEach((name,index)=>{
  const option=button('',()=>judge(index),'pair')
  option.innerHTML='<b>'+(index?'−':'+')+'</b>'+name
 })
 }else if(q){
 $('question').innerHTML='<h2>'+esc(q[0])+'</h2>'
 q.slice(1).forEach((v,i)=>{
 let c='ABC'[i],b=button('',()=>{if(done)return;selected=c;document.querySelectorAll('.choice').forEach(o=>o.setAttribute('aria-pressed',o===b))},'question','choice')
 b.innerHTML='<b>'+c+'</b>'+esc(v)
 })
 $('question').insertAdjacentHTML('beforeend','<div class="tip">Ghi riêng ý của từng người. Đánh dấu ✓ khi cả hai đồng ý, gạch bỏ phương án bị bác.</div>')
 $('entry').innerHTML='<label for="answer">Ghi chú của bạn</label><textarea id="answer" placeholder="Ai nói gì? → Lý do → Ý chốt…" spellcheck="false"></textarea><div class="hint">Tự lưu trên máy · Chọn A/B/C trước khi mở mẫu.</div>'
 $('answer').value=db.notes[id]||'';$('answer').oninput=e=>{db.notes[id]=e.target.value;save()}
 }else{
 const has=r.prompt?.includes('___')
 $('question').innerHTML='<h2>'+esc(has?r.prompt:'Điền vào chỗ trống số '+r.n)+'</h2><div class="paper"><div class="sheet"><img alt="Trang đề gốc"></div></div>'
 const sheet=document.querySelector('.sheet'),paper=sheet.parentNode,img=sheet.firstChild
 const center=()=>{let [x,y]=r.box||[0,0];paper.scrollTop=sheet.clientHeight*y/100-paper.clientHeight*.42;paper.scrollLeft=sheet.clientWidth*x/100-paper.clientWidth*.35}
 if(r.box){let [x,y,w,h]=r.box;sheet.insertAdjacentHTML('beforeend','<b style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></b>')}
 img.onload=center;img.src=t.pages[r.page]
 const big=button('⤢ Phóng to',()=>{big.textContent=paper.classList.toggle('big')?'Thu nhỏ':'⤢ Phóng to';center()},'question');big.style.marginTop='10px'
 $('entry').innerHTML='<label for="answer">Đáp án của bạn</label><input id="answer" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Nhập đáp án câu '+r.n+'…"><div class="hint">'+(mode===1?'Nghe kỹ âm cuối trước khi chốt.':'Giữ số 0 ở đầu số điện thoại và mã.')+'</div>'
 $('answer').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)(done?$('next'):$('check')).click()}
 }
 if(mode===3)$('speed').value='1×'
 audio=new Audio();audio.preload='metadata';audio.src=r.file;audio.playbackRate=parseFloat($('speed').value)
 audio.onplay=()=>{$('play').textContent='Ⅱ';document.body.classList.add('playing');tick()}
 audio.onpause=()=>{if(audio?.paused)idle()};audio.ontimeupdate=limit
 audio.onerror=()=>{if(audio?.error)$('time').textContent='Lỗi tải audio'}
 segment()
}
function judge(index){
 if(done||mode!==3)return
 done=true;stop()
 const {neg,r,id,j,i,p,qEnd}=cur,ok=index===neg
 db.marks[3][id]=ok;save();stats()
 document.querySelectorAll('#pair button').forEach((b,k)=>{b.disabled=true;b.setAttribute('aria-pressed',index===k)})
 const sentence=r.script.split(' ').map((w,k)=>k>=j&&k<=i?'<mark>'+esc(w)+'</mark>':esc(w)).join(' ')
 $('result').innerHTML='<div class="'+(ok?'good':'bad')+'"><strong>'+(ok?'✓ Chính xác':'Chưa đúng')+' · '+(neg?'Phủ định':'Khẳng định')+'</strong><p class="utterance" lang="en">'+sentence+'</p></div><div class="listenAgain" id="again"></div>'
 function replay(a,b,speed){
  stop();start=a;end=b;audio.playbackRate=speed;$('speed').value=speed+'×'
  $('seek').max=end-start;audio.currentTime=start;play()
 }
 $('result').firstElementChild.append('Cặp âm · '+cur.base+' / '+contractionPairs[cur.base])
 button('↻ Cụm chậm · 0.65×',()=>replay(p,qEnd,.65),'again')
 button('▶ Cả câu · 1×',()=>replay(r.s,r.e,1),'again')
 $('next').className='ready';$('next').textContent=pos+1===deck.length?'Lượt mới →':'Câu tiếp →'
 if(innerWidth<821)$('result').scrollIntoView({block:'nearest'})
}
function idle(){cancelAnimationFrame(raf);$('play').textContent='▶';document.body.classList.remove('playing')}
function stop(){audio?.pause();idle()}
function segment(){
 stop();const {d,r}=cur
 ;[start,end]=zoom===2||d.length<5?[r.s,r.e]:zoom===1?d.slice(3,5):d.slice(1,3)
 $('zoom').hidden=d.length<5;$('zoom').textContent=['Sát từ','Nghe rộng','Đoạn ngắn'][zoom]
 $('seek').max=end-start;audio.currentTime=start;clock()
}
function fmt(t){t=Math.max(0,Math.round(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
function clock(){let p=Math.max(0,Math.min(end-start,audio.currentTime-start));$('seek').value=p;$('time').textContent=fmt(p)+' / '+fmt(end-start)}
function limit(){if(!audio)return;if(!audio.paused&&audio.currentTime>=end){if(loop)audio.currentTime=start;else stop()}clock()}
function tick(){limit();if(!audio.paused)raf=requestAnimationFrame(tick)}
function play(){if(audio.currentTime>=end-.04||audio.currentTime<start)audio.currentTime=start;audio.play().catch(e=>{if(e.name!=='AbortError')$('time').textContent='Thử phát lại'})}
$('play').onclick=()=>audio.paused?play():stop()
$('back').onclick=()=>{audio.currentTime=Math.max(start,audio.currentTime-3);play()}
$('speed').onchange=e=>audio.playbackRate=parseFloat(e.target.value)
$('seek').oninput=e=>{audio.currentTime=start+Number(e.target.value);clock()}
$('loop').onclick=()=>$('loop').setAttribute('aria-pressed',loop=!loop)
$('zoom').onclick=()=>{zoom=cur.q?0:(zoom+1)%3;segment();play()}

function norm(v){
 let s=v.toLowerCase().trim().replace(/(\d)(st|nd|rd|th)\b/g,'$1').replace(/(\d):(\d)/g,'$1.$2').replace(/[,£$]/g,'').replace(/percent/g,'%').replace(/[\s-]/g,'')
 const d=s.match(/^(\d{1,2})(january|february|march|april|may|june|july|august|september|october|november|december)(\d*)$/)
 if(d)return d[2]+Number(d[1])+d[3]
 return s
}
$('check').onclick=()=>{
 if(done)return
 const {r,d,q,id}=cur,a=r.a[0],text=$('answer').value.trim()
 if(q&&!selected||!text){$('result').textContent=q?'Ghi vài từ khóa và chọn một đáp án trước nhé.':'Bạn chưa điền đáp án.';return}
 stop();done=true
 const variants=a.split('/').flatMap(v=>[norm(v.replace(/[()]/g,'')),norm(v.replace(/\([^)]*\)/g,''))])
 const ok=q?selected===a:variants.includes(norm(text))
 db.marks[mode][id]=ok;save();stats()
 $('answer').readOnly=true
 $('result').innerHTML='<div class="'+(ok?'good':'bad')+'"><strong>'+(ok?'✓ Chính xác':'Chưa đúng')+' · '+esc(a)+'</strong></div>'
 if(q){
 document.querySelectorAll('.choice').forEach((o,i)=>{o.disabled=true;if('ABC'[i]===a)o.classList.add('good');else if('ABC'[i]===selected)o.classList.add('bad')})
 $('result').insertAdjacentHTML('beforeend','<div class="tip"><strong>✦ Ghi chú mẫu</strong><p>'+esc(d[0])+'</p>↳ '+esc(q['ABC'.indexOf(a)+1])+'</div><small class="hint">Chấm lựa chọn A/B/C. Tự đối chiếu ý, không cần viết giống mẫu.</small>')
 }else{
 let tip=''
 if(mode===1){
 const s=norm(text)
 tip=ok?'':variants.includes(s+'s')?'Bạn thiếu s cuối từ.':s.endsWith('s')&&variants.includes(s.slice(0,-1))?'Bạn đã thêm thừa s.':'So lại từng âm với đáp án.'
 tip+=' '+(d[0].includes('both')?'Đề chấp nhận nhiều cách điền.':d[0].includes('s')?'Đáp án kết thúc bằng s.':'Đáp án không kết thúc bằng s.')
 }else tip=d[0].includes('date')?'Kiểm tra thứ tự ngày và tháng.':d[0].includes('spell')?'So từng chữ cái và chú ý “double”.':'Đọc lại từng cụm số, chú ý số 0 và chữ số lặp.'
 $('result').insertAdjacentHTML('beforeend','<p>'+tip+'</p>')
 if(d.length>=5)button('↻ Nghe sát từ',()=>{zoom=1;segment();play()},'result')
 }
 $('extra').innerHTML='<details><summary>Lời thoại để đối chiếu</summary><p>'+esc(r.script)+'</p></details>'
 if(q&&labCopy.times[id]){
 const words=r.script.trim().split(/\s+/),lines=labCopy.times[id],p=$('extra').querySelector('p')
 p.textContent='Bấm từng dòng để nghe lại. Từ tô vàng gợi ý chỗ cần chú ý đến sự thay đổi ý.'
 lines.forEach(([i,s,e],j)=>{
 const caption=words.slice(i,lines[j+1]?.[0]).join(' ')
 if(s==null||!e){p.append(caption+' ');return}
 const b=document.createElement('button');b.className='cue';b.innerHTML='▷ '+esc(caption).replace(/\b(but|instead|however|actually|rather than|on the other hand|in fact|although|except|quite the reverse|initially|in the end)\b/gi,'<mark>$1</mark>')
 b.onclick=()=>{stop();start=s;end=e;$('seek').max=end-start;audio.currentTime=start;$('zoom').hidden=false;$('zoom').textContent='Cả đoạn';play()}
 p.append(b)
 })
 }
 $('check').hidden=true;$('next').className='ready';$('next').textContent=pos+1===deck.length?'Lượt mới →':!mode&&deck[pos+1].t!==cur.t?'Đề tiếp →':'Câu tiếp →'
}
$('next').onclick=()=>{if(++pos>=deck.length)build();else render();if(innerWidth<821)$('source').scrollIntoView({block:'start'})}
function route(){enter(Math.max(0,["#notes","#endings","#details","#polarity"].indexOf(location.hash)))}
window.addEventListener("hashchange",route);route()
})()

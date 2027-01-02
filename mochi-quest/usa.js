(()=>{
const $=id=>document.getElementById(id),{cards,topics}=usData
const key='mochi-us-life-v1',load=()=>JSON.parse(localStorage.getItem(key)||'{}')
const scheduler=FSRS.fsrs({request_retention:.9,learning_steps:['1m','10m'],relearning_steps:['10m'],enable_fuzz:false})
let active=0,review=false
const add=(el,tag,text,cls='')=>{const child=document.createElement(tag);child.className=cls;child.textContent=text;el.append(child);return child}
function button(el,text,action,cls){const b=add(el,'button',text,cls);b.type='button';b.onclick=action;return b}
function speak(text,rate=.9){
 if(!window.speechSynthesis){$('retry').textContent='Trình duyệt này chưa hỗ trợ đọc câu.';return}
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text)
 u.lang='en-US';u.rate=rate;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))$('retry').textContent='Chưa phát được. Hãy thử giọng tiếng Anh trên trình duyệt khác.'}
 speechSynthesis.speak(u)
}
function tab(id){
 window.speechSynthesis?.cancel()
 document.querySelectorAll('[data-tab]').forEach(b=>{const on=b.dataset.tab===id;$(b.dataset.tab).hidden=!on;b.setAttribute('aria-pressed',on)})
}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab))
topics.forEach(([icon,name],i)=>$('topic').add(new Option(icon+' '+name,i)))
function select(i,card){if(location.hash==='#handbook')location.hash='work';review=false;active=i;tab('work');draw(card);$('work').scrollIntoView({block:'start'})}
$('topic').onchange=e=>select(+e.target.value)
$('due').onclick=()=>{review=!review;draw()}
function draw(chosen){
 window.speechSynthesis?.cancel()
 const state=load(),now=Date.now(),due=cards.filter(c=>state[c[1]]?.due<=now).sort((a,b)=>state[a[1]].due-state[b[1]].due)
 $('topics').replaceChildren()
 topics.forEach(([icon,name],i)=>{
 const b=button($('topics'),icon+' '+name,()=>select(i))
 b.setAttribute('aria-pressed',!review&&active===i);add(b,'span',cards.filter(c=>c[0]===i&&state[c[1]]).length+'/12')
 })
 $('due').textContent=review?'← Về bài học':'Ôn ngay · '+due.length
 const pool=cards.filter(c=>c[0]===active),newCards=pool.filter(c=>!state[c[1]])
 const card=chosen||(review?due[0]:due.find(c=>c[0]===active)||newCards[0])
 const box=$('scene');box.replaceChildren();$('retry').textContent=''
 $('topic').value=card?.[0]??active
 $('status').textContent=review?'Ôn các chủ đề · '+due.length+' câu đến hạn':(12-newCards.length)+'/12 đã học · '+newCards.length+' tình huống mới'
 if(!card){
 add(box,'h2',review?'Chưa có câu đến hạn':'Đã luyện hết chủ đề này')
 const next=Math.min(...(review?cards:pool).map(c=>state[c[1]]?.due||Infinity))
 if(isFinite(next))add(box,'p','Lần ôn tới · '+new Date(next).toLocaleString('vi-VN'))
 button(box,'Chủ đề tiếp theo →',()=>select((active+1)%topics.length),'mainBtn')
 button(box,'Luyện ngẫu nhiên',()=>select(active,pool[Math.floor(Math.random()*12)]));return
 }
 const [i,w,vi,q,r]=card
 const a=add(box,'div','','bubble'),h=add(a,'div','','line')
 add(h,'small','01 · NGHE CÂU HỎI')
 button(h,'▶ Nghe',()=>speak(q));button(h,'0.7×',()=>speak(q,.7))
 const question=add(a,'p',q);question.lang='en'
 const toggle=button(box,'Ẩn lời thoại',e=>{question.hidden=!question.hidden;e.currentTarget.textContent=question.hidden?'Hiện lời thoại':'Ẩn lời thoại'})
 const mine=add(box,'div','','bubble mine')
 add(mine,'small','ĐẾN LƯỢT BẠN');const line=add(mine,'p','');line.lang='en'
 const pos=r.toLowerCase().indexOf(w.toLowerCase())
 line.append(r.slice(0,pos));const mark=add(line,'mark','_____');line.append(r.slice(pos+w.length))
 add(mine,'div',vi,'sub')
 const form=add(box,'form',''),input=add(form,'input','')
 input.placeholder='Gõ từ hoặc cụm từ tiếng Anh…';input.autocomplete='off';input.spellcheck=false;input.required=true;input.lang='en';input.setAttribute('aria-label','Cụm từ cần điền')
 add(form,'button','Kiểm tra','mainBtn')
 button(form,'Chưa biết',()=>finish(false))
 const normalize=v=>v.trim().toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ')
 form.onsubmit=e=>{e.preventDefault();if(input.value.trim())finish(normalize(input.value)===normalize(w))}
 function finish(ok){
 form.remove();toggle.remove();question.remove();window.speechSynthesis?.cancel()
 h.querySelector('small').textContent='02 · NGHE LẠI'
 mark.textContent=r.slice(pos,pos+w.length)
 add(box,'h3',ok?'✓ Đúng rồi!':input.value.trim()?'Câu mẫu dùng “'+w+'”':'Thử nói theo Mochi nhé')
 const row=add(box,'div','','line')
 button(row,'▶ Nghe câu đáp',()=>speak(r));button(row,'Nghe chậm',()=>speak(r,.7))
 const task=add(box,'form','','rewrite')
 add(task,'h3','Viết lại câu hỏi')
 add(task,'p','Nhớ lại câu hỏi vừa nghe. Bạn có thể nghe chậm nếu cần.','sub')
 const typed=add(task,'textarea','')
 typed.id='askAgain';typed.rows=2;typed.placeholder='Viết câu hỏi bằng tiếng Anh…'
 typed.autocomplete='off';typed.spellcheck=false;typed.lang='en';typed.required=true
 typed.setAttribute('aria-label','Viết lại câu hỏi')
 const replay=add(task,'div','','line')
 button(replay,'▶ Nghe lại',()=>speak(q))
 button(replay,'0.7×',()=>speak(q,.7))
 const check=add(task,'button','Kiểm tra câu hỏi','mainBtn')
 const help=button(task,'Chưa nhớ',()=>compare(true))
 const feedback=add(task,'div','','comparison');feedback.setAttribute('aria-live','polite')
 const clean=s=>normalize(s).replace(/[.,?!:;“”"]/g,'').replace(/\s+/g,' ').trim()
 typed.onkeydown=e=>{
  if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();task.requestSubmit()}
 }
 task.onsubmit=e=>{e.preventDefault();compare(false)}
 typed.focus({preventScroll:true});task.scrollIntoView({block:'nearest'})
 function compare(giveUp){
  if(typed.readOnly)return
  const value=clean(typed.value)
  if(!giveUp&&!value){typed.value='';typed.reportValidity();return}
  const match=value===clean(q)
  typed.readOnly=true;check.hidden=help.hidden=true
  add(feedback,'strong',match?'✓ Khớp với câu mẫu!':giveUp?'Câu hỏi mẫu':'Câu bạn viết khác câu mẫu',match?'correct':'different')
  const sample=add(feedback,'p',q);sample.lang='en'
  if(!match)button(feedback,'Viết lại lần nữa',()=>{
   feedback.replaceChildren();typed.value='';typed.readOnly=false;check.hidden=help.hidden=false
   box.querySelector('#scheduleUS').remove();typed.focus()
  })
  showGrades()
 }
 }
 function showGrades(){
 const section=add(box,'div','');section.id='scheduleUS'
 add(section,'p','Đọc lại thành tiếng, sau đó chọn mức nhớ để lưu lịch ôn.','sub')
 const grades=add(section,'div','');grades.id='grades'
 const now=new Date(),options=scheduler.repeat(state[w]?.card||FSRS.createEmptyCard(now),now)
 ;['Quên','Khó','Nhớ','Dễ'].forEach((label,j)=>{
 const model=options[j+1].card,ms=+model.due-now
 const b=button(grades,label,()=>{
 const updated=load()
 if(updated[w]?.due!==state[w]?.due){draw();return}
 const time=Date.now();model.due=new Date(time+ms);model.last_review=new Date(time)
 updated[w]={due:time+ms,card:model}
 try{localStorage.setItem(key,JSON.stringify(updated))}catch{$('retry').textContent='Không lưu được lịch ôn.';return}
 draw()
 })
 add(b,'span',ms<86400000?Math.round(ms/60000)+' phút':Math.round(ms/86400000)+' ngày')
 })
 grades.scrollIntoView({block:'nearest'})
 }
}
const category=$('group')
topics.forEach(([icon,title],i)=>category.add(new Option(icon+' '+title,i)))
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replaceAll('’',"'").trim()
function library(){
 const s=fold($('find').value),group=category.value
 const pool=cards.filter(c=>(group==='all'||(group==='new'?c[0]>=12:c[0]===Number(group)))&&fold(c.slice(1).join(' ')).includes(s))
 $('list').replaceChildren()
 $('resultCount').textContent=pool.length+' mục'
 for(const c of pool){
 const p=add($('list'),'p','')
 const text=add(p,'span','')
 button(text,topics[c[0]][0]+' '+c[1],()=>select(c[0],c))
 add(text,'span',c[2])
 const audio=button(p,'▶',()=>speak(c[1]))
 audio.setAttribute('aria-label','Nghe '+c[1])
 }
 if(!pool.length)$('list').textContent='Không tìm thấy. Thử từ ngắn hơn hoặc chọn tất cả chủ đề.'
}
$('find').oninput=category.onchange=library
function openLibrary(){
 tab('library')
 if(location.hash!=='#handbook')location.hash='handbook'
}
document.querySelector('[data-tab=library]').onclick=openLibrary
document.querySelector('[data-tab=work]').onclick=()=>{location.hash='work';tab('work')}
window.addEventListener('hashchange',()=>tab(location.hash==='#handbook'?'library':'work'))
library();tab(location.hash==='#handbook'?'library':'work');draw()
})()

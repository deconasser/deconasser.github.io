(()=>{

const cache='mochi-upgrade-ielts89-v1'
const saved=()=>JSON.parse(localStorage.getItem(cache)||'{}')
const deckButton=btn('✨ Nâng cấp từ vựng',()=>{undo=null;start()})
deckButton.id='upgrade'
document.querySelector('.journey').append(deckButton)
const query=new URLSearchParams(location.search)
const root=$('body')
let collection=wordCatalog.initial
let stack=[],index=0,choice='all',opened=false,previous=''
function node(tag,cls,txt){
 const el=document.createElement(tag);el.className=cls
 if(txt!=null)el.textContent=txt
 return el
}
function shuffle(items){
 const a=[...items]
 for(let j=a.length-1;j>0;j--){
  const i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]]
 }
 if(a.length>1&&a[0].w===previous)[a[0],a[1]]=[a[1],a[0]]
 return a
}
const day=86400000,minute=60000
const limitKey='mochi-upgrade-v1-limit'
let undo=null,skipped=new Set(),boundary=0
const today=()=>new Date().setHours(0,0,0,0)
const limit=()=>Number(localStorage.getItem(limitKey)||20)
const waiting=t=>{
 const m=Math.ceil((t-Date.now())/minute)
 return m<=0?'đến hạn':m<60?m+' phút':new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
}
function groups(state){
 const pool=wordCatalog.groups[collection].filter(x=>!['EN→VI','VI→EN'].includes(choice)||x.level===choice)
 const now=Date.now(),start=today()
 const used=Object.values(state).filter(h=>h.first>=start).length
 const due=[],fresh=[],later=[]
 for(const x of pool){
  const h=state[x.w]
  if(!h?.due)fresh.push(x)
  else if(h.due<=now)due.push(x)
  else later.push(x)
 }
 const byTime=(a,b)=>state[a.w].due-state[b.w].due
 due.sort(byTime);later.sort(byTime)
 return {due,fresh,later,used,left:Math.max(0,limit()-used)}
}
function start(group='all',focus='',keep=false){
 choice=group
 if(!keep)skipped.clear()
 const {due,fresh,left}=groups(saved())
 const available=x=>!skipped.has(x.w)
 stack=[...due.filter(available),...choice==='due'?[]:shuffle(fresh.filter(available)).slice(0,left)]
 index=0
 const target=focus&&wordCatalog.groups[collection].find(x=>x.w===focus)
 if(target&&(saved()[target.w]||left)){
  const rest=stack.filter(x=>x!==target)
  if(!saved()[target.w]&&rest.length===stack.length&&rest.length>due.filter(available).length)rest.pop()
  stack=[target,...rest]
 }
 draw()
}
function schedule(h){
 const d=h?.days||[0,1,3,7,14][h?.step||0]||0
 const learned=d>0&&!h?.learning
 const good=learned?Math.max(3,Math.round(d*2.4)):Math.max(1,Math.round(d*.5))
 return [
  ['Quên',minute,0],
  ['Khó',learned?Math.ceil(d*1.2)*day:6*minute,1],
  ['Nhớ',!learned&&h?.learning!==3?10*minute:good*day,2],
  ['Dễ',Math.max(4,good+1,Math.round(d*3.3))*day,2]
 ].map(([label,ms,stage])=>{
  ms=Math.min(ms,365*day)
  return {label,ms,stage,interval:ms<day?ms/minute+' phút':ms/day+' ngày'}
 })
}
function notify(){
 nextNotice=Math.min(...Object.values(records).map(h=>h.due).filter(t=>t>Date.now()),Infinity)
 const n=wordCatalog.groups.all.filter(x=>records[x.w]?.due<=Date.now()).length
 deckButton.textContent='✨ Nâng cấp từ vựng'+(n?' · Ôn '+n:'')
}
let records=saved(),nextNotice=0
notify()
setInterval(()=>{
 const now=Date.now()
 const panel=root.querySelector('.upgradePanel')
 if(panel&&modal.open){
  const timer=panel.querySelector('.srsTime')
  if(timer)timer.textContent=waiting(+timer.dataset.time)
  if(now>=boundary){
   if(!stack.length)start(choice,'',true)
   else{
    const b=panel.querySelector('.srsReminder')
    b.hidden=false
    boundary=Infinity
   }
  }
 }
 if(now>=nextNotice)notify()
},1000)
window.addEventListener('storage',e=>{
 if(e.key===cache||e.key===limitKey){records=saved();notify();boundary=0}
})
function draw(){
 show('Nâng cấp từ vựng')
 opened=false
 const panel=node('section','upgradePanel')
 root.append(panel)
 const tools=node('div','deckTools')
 const filter=node('select','deckFilter')
 filter.setAttribute('aria-label','Bộ thẻ')
 const set=wordCatalog.groups[collection]
 const state=saved(),g=groups(state),due=g.due.length
 for(const [v,t]of [['all','Hôm nay'],...['EN→VI','VI→EN'].map(l=>[l,l]),['due','Đến hạn · '+due]])filter.add(new Option(t,v))
 filter.value=choice;filter.onchange=()=>start(filter.value)
 const scope=node('select','deckSource')
 scope.setAttribute('aria-label','Nguồn từ')
 wordCatalog.select(scope,collection)
 scope.onchange=()=>{collection=scope.value;start(choice)}
 tools.classList.add('deckPicker')
 tools.append(scope,filter,btn('↻ Xáo lại',()=>start(choice)))
 panel.append(tools)
 const row=node('div','srsRow')
 const summary=node('details','srsSchedule')
 const next=g.later[0]
 const midnight=new Date().setHours(24,0,0,0)
 boundary=Math.min(midnight,next?state[next.w].due:Infinity)
 const caption=node('summary','','Đã học '+(due+g.later.length)+' · Chờ ôn '+g.later.length)
 if(next){
  const time=node('span','srsTime',waiting(state[next.w].due))
  time.dataset.time=state[next.w].due
  caption.append(' · Lần tới ',time)
 }
 summary.append(caption)
 summary.ontoggle=()=>{
  if(!summary.open||summary.children.length>1)return
  const list=node('div','srsList')
  for(const x of [...g.due,...g.later]){
   const item=node('div','')
   item.append(node('strong','',x.w),node('span','',waiting(state[x.w].due)))
   list.append(item)
  }
  summary.append(list)
 }
 const cap=node('select','')
 cap.setAttribute('aria-label','Số từ mới mỗi ngày')
 for(const n of [0,5,10,15,20,30,50,100])cap.add(new Option(n+' từ mới/ngày',n))
 cap.value=limit()
 cap.onchange=()=>{localStorage.setItem(limitKey,cap.value);start(choice)}
 row.append(node('b','','Ôn ngay '+due),node('b','','Mới '+Math.min(g.left,g.fresh.length)),cap)
 const reminder=btn('Có thay đổi · Cập nhật lượt học',()=>start(choice),'deckNew srsReminder')
 reminder.hidden=true
 panel.append(row,summary,reminder)
 const status=node('div','srsStatus')
 status.append(node('span','','Chưa học '+g.fresh.length+' · Hôm nay đã thêm '+g.used))
 if(undo){
  const u=undo
  status.append(btn('↶ Hoàn tác',()=>{
   const st=saved()
   if(st[u.w]?.due===u.due){
    if(u.old)st[u.w]=u.old
    else delete st[u.w]
    localStorage.setItem(cache,JSON.stringify(st));records=st;notify()
   }
   undo=null;start(choice,u.w)
  }))
 }
 panel.append(status)
 if(index>=stack.length){
  panel.append(node('h3','deckEnd',skipped.size?'Đã hết lượt này':choice==='due'?'Chưa có từ đến hạn':g.fresh.length?'Đã đủ mục tiêu hôm nay!':'Đã hết thẻ cần học!'))
  if(next)panel.append(node('p','','Thẻ tiếp theo sẽ tự hiện khi đến hạn nếu bạn giữ cửa sổ này mở.'))
  if(skipped.size)panel.append(btn('Xem lại từ bỏ qua',()=>start(choice)))
  if(choice!=='all')panel.append(btn('Về hôm nay',()=>start()))
  return
 }
 const x=stack[index];previous=x.w
 const meter=node('div','deckMeter')
 const progress=node('progress','');progress.max=stack.length+g.used;progress.value=g.used
 meter.append(progress,node('span','',(state[x.w]?'Ôn tập':'Từ mới')+' · Còn '+stack.length+' thẻ'))
 const card=btn('',reveal,'pictureCard')
 card.dataset.level=x.level
 const rev=x.level==='VI→EN'
 const category=node('span','deckTag','IELTS 8–9 · Bài '+x.unit+' · '+x.level)
 const word=node('strong','deckWord',rev?x.short:x.w)
 word.lang=rev?'vi':'en'
 const flip=node('span','flipTip','Chạm để xem đáp án')
 const emblem=node('span','',rev?'🇻🇳 → 🇬🇧':'🇬🇧 → 🇻🇳')
 emblem.style.cssText='font-size:28px;margin:22px 0 10px'
 card.append(category,emblem,word,flip)
 const back=node('div','deckBack')
 const actions=node('div','deckActions')
 const soundBtn=btn('🔊 Đọc từ',()=>{
  if(!window.speechSynthesis)return
  speechSynthesis.cancel()
  const utterance=new SpeechSynthesisUtterance(x.w);utterance.lang='en-GB';utterance.rate=.86
  speechSynthesis.speak(utterance)
 })
 const skip=btn('Bỏ qua →',()=>{skipped.add(x.w);start(choice,'',true)})
 actions.append(btn('Lật thẻ',reveal,'primary'),skip)
 const lower=node('div','deckTools')
 if(!rev&&window.speechSynthesis)lower.append(soundBtn)
 panel.append(meter,card,back,actions,lower)
 function rate({ms,stage}){
  const all=saved(),old=all[x.w],now=Date.now()
  if(old?.due!==state[x.w]?.due||(!old&&groups(all).left===0)){start(choice);return}
  const due=now+ms
  all[x.w]={first:old?old.first||0:now,due,learning:ms<day?stage+1:0,
   days:ms>=day?ms/day:old?.days||[0,1,3,7,14][old?.step||0]||0}
  localStorage.setItem(cache,JSON.stringify(all))
  if(query.has('word')){
   const url=new URL(location.href)
   url.searchParams.delete('word')
   try{history.replaceState(null,'',url)}catch{}
  }
  undo={w:x.w,old,due};records=all;notify()
  start(choice,'',true)
 }
 function reveal(){
  if(opened)return
  opened=true
  card.classList.add('flipped');card.onclick=null;flip.remove()
  emblem.remove()
  if(rev&&window.speechSynthesis)lower.append(soundBtn)
  const item=node('div','sense')
  item.append(node('b','',rev?x.w:x.vi))
  const hint=[x.ipa,x.pos==='Word'?'':x.pos].filter(Boolean).join(' · ')
  if(hint)item.append(node('p','',hint))
  if(rev&&x.vi!==x.short)item.append(node('p','',x.vi))
  if(x.note)item.append(node('p','',x.note))
  if(x.example)item.append(node('p','',x.example))
  back.append(item)
  actions.classList.add('srsGrades')
  actions.replaceChildren(...schedule(state[x.w]).map(item=>{
   const b=btn(item.label,()=>rate(item))
   b.append(node('small','',item.interval))
   return b
  }))
 }
 const info=node('details','deckCredit')
 info.innerHTML='<summary>Lịch ôn và nguồn</summary>Ôn thẻ đến hạn trước. Chọn Nhớ hai lần để chuyển từ 10 phút sang 1 ngày. Giới hạn từ mới dùng chung mọi bộ, đặt lại lúc nửa đêm. Tiến độ lưu trên trình duyệt này. Điểm nhớ được lưu riêng với Sổ từ. Nguồn thẻ · IETLS 8-9.apkg. Phiên âm và ví dụ hiển thị khi có trong thẻ gốc.'
 panel.append(info)
}
if(location.hash==='#upgrade')start(['EN→VI','VI→EN'].includes(query.get('level'))?query.get('level'):'all',query.get('word'))
})()

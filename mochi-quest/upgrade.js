(()=>{
const read=!!document.querySelector('.reader'),mode=read?'R':'L'
const cache='mochi-upgrade-v1'
const saved=()=>JSON.parse(localStorage.getItem(cache)||'{}')
const deckButton=btn('✨ Nâng cấp từ vựng',()=>{undo=null;start()})
deckButton.id='upgrade'
document.querySelector('.journey').append(deckButton)
function source(k,part,n){
 const i=bank.findIndex(t=>String(t.k)===String(k))
 const j=bank[i]?.rounds.findIndex(r=>r.part===part&&(read||r.n===n))
 if(!(j>=0))return
 queue=null;go(i,j)
 if(read)$('pages').children[n]?.click()
 else document.querySelector('details').open=true
 $('layout').scrollIntoView({block:'start'})
}
const query=new URLSearchParams(location.search)
if(query.has('studyWord')){
 const [k,p,n]=query.get('studyWord').split('-').map(Number)
 if([k,p,n].every(Number.isInteger))source(k,p,n)
}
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
const limitKey=cache+'-limit'
let undo=null,skipped=new Set(),boundary=0
const today=()=>new Date().setHours(0,0,0,0)
const limit=()=>Number(localStorage.getItem(limitKey)||20)
const waiting=t=>{
 const m=Math.ceil((t-Date.now())/minute)
 return m<=0?'đến hạn':m<60?m+' phút':new Date(t).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
}
function groups(state){
 const pool=wordCatalog.groups[collection].filter(x=>!['C1','C2'].includes(choice)||x.level===choice)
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
 if(target&&(saved()[target.w]||left))stack=[target,...stack.filter(x=>x!==target)]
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
 for(const [v,t]of [['all','Hôm nay'],...['C1','C2'].map(l=>[l,l]),['due','Đến hạn · '+due]])filter.add(new Option(t,v))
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
 const art=node('div','art')
 const icon=node('img','')
 icon.alt='';icon.src='word-art/'+Array.from(x.icon).filter(c=>c.codePointAt(0)!==65039).map(c=>c.codePointAt(0).toString(16)).join('-')+'.svg'
 icon.onerror=()=>icon.replaceWith(node('span','emoji',x.icon))
 art.append(icon)
 const category=node('span','deckTag',x.level+' · '+x.topic.replace('Listening mở rộng · ',''))
 const word=node('strong','deckWord',x.w)
 const flip=node('span','flipTip','Chạm để xem nghĩa và ví dụ')
 card.append(category,art,word,flip)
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
 if(window.speechSynthesis)lower.append(soundBtn)
 panel.append(meter,card,back,actions,lower)
 function rate({ms,stage}){
  const all=saved(),old=all[x.w],now=Date.now()
  if(old?.due!==state[x.w]?.due||(!old&&groups(all).left===0)){start(choice);return}
  const due=now+ms
  all[x.w]={first:old?old.first||0:now,due,learning:ms<day?stage+1:0,
   days:ms>=day?ms/day:old?.days||[0,1,3,7,14][old?.step||0]||0}
  localStorage.setItem(cache,JSON.stringify(all))
  undo={w:x.w,old,due};records=all;notify()
  start(choice,'',true)
 }
 function reveal(){
  if(opened)return
  opened=true
  card.classList.add('flipped');card.onclick=null;flip.remove()
  for(const [meaning,example]of x.meanings){
   const item=node('div','sense')
   item.append(node('b','',meaning),node('p','',example))
   back.append(item)
  }
  actions.classList.add('srsGrades')
  actions.replaceChildren(...schedule(state[x.w]).map(item=>{
   const b=btn(item.label,()=>rate(item))
   b.append(node('small','',item.interval))
   return b
  }))
  const context=node('details','deckContext')
  const options=node('select','')
  options.setAttribute('aria-label','Vị trí trong đề')
  const quote=node('p','quote')
  const local=x.sources.slice().sort((a,b)=>Number(b[0]===mode)-Number(a[0]===mode))
  const external=wordCatalog.order(x.official,collection,mode)
  const src=['all','original'].includes(collection)?[...local,...external]:[...external,...local]
  context.append(node('summary','',src.length===1?'Xem trong bài gốc':'Xem trong bài gốc · '+src.length+' vị trí'))
  src.forEach((place,z)=>{
   if(!Array.isArray(place))options.add(new Option(place.label,z))
   else{
    const [m,k,i,j,s,f,v,t]=place
    options.add(new Option((m==='R'?'Reading':'Listening')+' · Vol '+v+' · Đề '+t+' · '+(m==='R'?'Passage '+i:'Câu '+j),z))
   }
  })
  const externalLink=node('a','officialLink')
  externalLink.rel='noopener noreferrer';externalLink.target='_blank'
  const goTo=btn('Mở bài gốc',()=>{
   const [m,k,i,j]=src[+options.value]
   if(m===mode)source(k,i,j)
   else location.href=(m==='R'?'reading':'index')+'.html?studyWord='+[k,i,j].join('-')
  })
  function example(){
   const place=src[+options.value]
   externalLink.hidden=Array.isArray(place)
   goTo.hidden=!externalLink.hidden
   if(!Array.isArray(place)){
    quote.replaceChildren(node('b','',place.label),node('br'),'Dạng trong bài ',node('mark','',place.form))
    if(place.detail)quote.append(node('br'),place.detail)
    externalLink.href=place.url;externalLink.textContent=place.action
    return
   }
   const [,,,,text,form]=place
   const a=text.search(new RegExp('\\b'+form+'\\b','i'))
   quote.replaceChildren('… '+text.slice(0,a),node('mark','',form),text.slice(a+form.length)+' …')
  }
  options.hidden=src.length===1&&external.length===1
  options.onchange=example;example()
  context.append(options,quote,goTo,externalLink)
  panel.insertBefore(context,panel.querySelector('.deckCredit'))
 }
 const info=node('details','deckCredit')
 info.innerHTML='<summary>Lịch ôn và nguồn</summary>Ôn thẻ đến hạn trước. Chọn Nhớ hai lần để chuyển từ 10 phút sang 1 ngày. Giới hạn từ mới dùng chung mọi bộ, đặt lại lúc nửa đêm. Tiến độ lưu trên trình duyệt này. Điểm nhớ được lưu riêng với Sổ từ. Cấp độ tham khảo theo từ, có thể khác theo nghĩa. Ví dụ học được soạn riêng. Trích đoạn từ 8 Vol có thể có lỗi nhận dạng chữ. Mục Cambridge IELTS chỉ gồm các bản trích sách đánh số. Reading mẫu và Listening mẫu còn có bài tập từ Cambridge English, The Official Cambridge Guide và IELTS.org. Câu hỏi Listening có thể chứa phương án gây nhiễu. Chọn Lời thoại để học từ nghe thấy trong bản thu hoặc transcript. Nhãn C1 và C2 đối chiếu theo các danh sách dưới đây.<br><a href="https://github.com/tyypgzl/Oxford-5000-words" target="_blank" rel="noopener">Oxford 5000</a> · <a href="https://github.com/openlanguageprofiles/olp-en-cefrj" target="_blank" rel="noopener">Octanove</a> · Hình <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noopener">Twemoji © Twitter và cộng tác viên</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'
 panel.append(info)
}
if(location.hash==='#upgrade')start(['C1','C2'].includes(query.get('level'))?query.get('level'):'all',query.get('word'))
})()

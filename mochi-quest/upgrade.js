(()=>{
const read=!!document.querySelector('.reader'),mode=read?'R':'L'
const cache='mochi-upgrade-v1'
const saved=()=>JSON.parse(localStorage.getItem(cache)||'{}')
const deckButton=btn('✨ Nâng cấp từ vựng',()=>start())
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
function start(group='all'){
 choice=group
 const state=saved()
 const items=lexicon.filter(x=>group==='all'||group===x.level||group==='due'&&state[x.w]?.due<=Date.now())
 stack=shuffle(items);index=0
 draw()
}
function draw(){
 show('Nâng cấp từ vựng')
 opened=false
 const panel=node('section','upgradePanel')
 root.append(panel)
 const tools=node('div','deckTools')
 const filter=node('select','deckFilter')
 filter.setAttribute('aria-label','Bộ thẻ')
 const state=saved(),due=lexicon.filter(x=>state[x.w]?.due<=Date.now()).length
 for(const [v,t]of [['all','Tất cả · '+lexicon.length],...['B2','C1','C2'].map(l=>[l,l+' · '+lexicon.filter(x=>x.level===l).length]),['due','Đến hạn · '+due]])filter.add(new Option(t,v))
 filter.value=choice;filter.onchange=()=>start(filter.value)
 tools.append(filter,btn('↻ Xáo lại',()=>start(choice)))
 panel.append(tools)
 if(index>=stack.length){
  panel.append(node('h3','deckEnd',index?'Đã học hết lượt này!':'Chưa có từ đến hạn.'),btn('Xáo tất cả',()=>start(),'primary'))
  return
 }
 const x=stack[index];previous=x.w
 const meter=node('div','deckMeter')
 const progress=node('progress','');progress.max=stack.length;progress.value=index+1
 meter.append(progress,node('span','',(index+1)+' / '+stack.length))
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
 const skip=btn('Bỏ qua →',()=>{index++;draw()})
 actions.append(btn('Lật thẻ',reveal,'primary'),skip)
 const lower=node('div','deckTools')
 const prev=btn('← Từ trước',()=>{index--;draw()});prev.disabled=!index
 lower.append(prev)
 if(window.speechSynthesis)lower.append(soundBtn)
 panel.append(meter,card,back,actions,lower)
 function rate(ok){
  const all=saved(),step=all[x.w]?.step||0
  all[x.w]={step:ok?Math.min(4,step+1):0,due:Date.now()+(ok?[1,3,7,14,30][step]*86400000:600000)}
  localStorage.setItem(cache,JSON.stringify(all))
  index++;draw()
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
  const days=[1,3,7,14,30][state[x.w]?.step||0]
  actions.replaceChildren(btn('Chưa nhớ · 10 phút',()=>rate(false)),btn('Đã nhớ · '+days+' ngày',()=>rate(true),'primary'))
  const context=node('details','deckContext')
  context.append(node('summary','','Xem trong bài gốc · '+x.sources.length+' phần'))
  const options=node('select','');options.setAttribute('aria-label','Vị trí trong đề')
  const quote=node('p','quote')
  const src=x.sources.slice().sort((a,b)=>Number(b[0]===mode)-Number(a[0]===mode))
  src.forEach(([m,k,i,j,s,f,v,t],z)=>options.add(new Option((m==='R'?'Reading':'Listening')+' · Vol '+v+' · Đề '+t+' · '+(m==='R'?'Passage '+i:'Câu '+j),z)))
  const goTo=btn('Mở bài gốc',()=>{
   const [m,k,i,j]=src[+options.value]
   if(m===mode)source(k,i,j)
   else location.href=(m==='R'?'reading':'index')+'.html?studyWord='+[k,i,j].join('-')
  })
  function example(){
   const [,,,,text,form]=src[+options.value]
   const a=text.search(new RegExp('\\b'+form+'\\b'))
   quote.replaceChildren('… '+text.slice(0,a),node('mark','',form),text.slice(a+form.length)+' …')
  }
  options.onchange=example;example()
  context.append(options,quote,goTo)
  panel.insertBefore(context,panel.querySelector('.deckCredit'))
 }
 const info=node('details','deckCredit')
 info.innerHTML='<summary>Lịch ôn và nguồn</summary>Chọn Đã nhớ để ôn sau 1, 3, 7, 14 và 30 ngày. Lọc Đến hạn để ôn. Điểm nhớ được lưu riêng với Sổ từ. Cấp độ tham khảo theo từ, có thể khác theo nghĩa. Ví dụ học được soạn riêng. Trích đoạn lấy từ đề, có thể có lỗi nhận dạng chữ.<br><a href="https://github.com/tyypgzl/Oxford-5000-words" target="_blank" rel="noopener">Oxford 5000</a> · <a href="https://github.com/openlanguageprofiles/olp-en-cefrj" target="_blank" rel="noopener">Octanove</a> · Hình <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noopener">Twemoji © Twitter và cộng tác viên</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'
 panel.append(info)
}
if(location.hash==='#upgrade')start()
})()

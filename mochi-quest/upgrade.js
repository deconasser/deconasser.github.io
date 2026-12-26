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
function start(group='all',focus=''){
 choice=group
 const state=saved()
 const items=wordCatalog.groups[collection].filter(x=>group==='all'||group===x.level||group==='due'&&state[x.w]?.due<=Date.now())
 stack=shuffle(items);index=0
 const first=stack.findIndex(x=>x.w===focus)
 if(first>0)[stack[0],stack[first]]=[stack[first],stack[0]]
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
 const set=wordCatalog.groups[collection]
 const state=saved(),due=set.filter(x=>state[x.w]?.due<=Date.now()).length
 for(const [v,t]of [['all','C1 + C2 · '+set.length],...['C1','C2'].map(l=>[l,l+' · '+set.filter(x=>x.level===l).length]),['due','Đến hạn · '+due]])filter.add(new Option(t,v))
 filter.value=choice;filter.onchange=()=>start(filter.value)
 const scope=node('select','deckSource')
 scope.setAttribute('aria-label','Nguồn từ')
 wordCatalog.select(scope,collection)
 scope.onchange=()=>{collection=scope.value;start(choice)}
 tools.classList.add('deckPicker')
 tools.append(scope,filter,btn('↻ Xáo lại',()=>start(choice)))
 panel.append(tools)
 if(collection==='all'&&choice==='all'&&index===0){
  const offer=btn('✦  Học '+wordCatalog.groups.new.length+' từ mới trong đề mẫu  →',()=>{collection='new';start()},'deckNew')
  panel.append(offer)
 }
 if(index>=stack.length){
  panel.append(node('h3','deckEnd',index?'Đã học hết lượt này!':choice==='due'?'Chưa có từ đến hạn.':'Không có từ ở cấp độ này.'),btn('Xáo tất cả',()=>start(),'primary'))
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
 info.innerHTML='<summary>Lịch ôn và nguồn</summary>Chọn Đã nhớ để ôn sau 1, 3, 7, 14 và 30 ngày. Lọc Đến hạn để ôn. Điểm nhớ được lưu riêng với Sổ từ. Cấp độ tham khảo theo từ, có thể khác theo nghĩa. Ví dụ học được soạn riêng. Trích đoạn từ 8 Vol có thể có lỗi nhận dạng chữ. Mục Cambridge IELTS chỉ gồm các bản trích sách đánh số. Reading mẫu và Listening mẫu còn có bài tập từ Cambridge English, The Official Cambridge Guide và IELTS.org. Câu hỏi Listening có thể chứa phương án gây nhiễu. Chọn Lời thoại để học từ nghe thấy trong bản thu hoặc transcript. Nhãn C1 và C2 đối chiếu theo các danh sách dưới đây.<br><a href="https://github.com/tyypgzl/Oxford-5000-words" target="_blank" rel="noopener">Oxford 5000</a> · <a href="https://github.com/openlanguageprofiles/olp-en-cefrj" target="_blank" rel="noopener">Octanove</a> · Hình <a href="https://github.com/jdecked/twemoji" target="_blank" rel="noopener">Twemoji © Twitter và cộng tác viên</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>'
 panel.append(info)
}
if(location.hash==='#upgrade')start(['C1','C2'].includes(query.get('level'))?query.get('level'):'all',query.get('word'))
})()

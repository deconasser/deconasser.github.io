(()=>{
const reading=!!document.querySelector('.reader')
const skill=reading?'R':'L',name='mochi-treasury-v1'
const looks=[
 ['moon','Đêm trăng','🌙',0,'#352b60','#8f76d0'],
 ['sakura','Đồi hoa đào','🌸',20,'#783f77','#ee9c97'],
 ['aurora','Cực quang','✨',45,'#163967','#36bba7'],
 ['dawn','Bình minh','☀️',75,'#823d68','#f4aa53'],
 ['berry','Rừng việt quất','🫐',120,'#283267','#788bff']
]
const load=()=>JSON.parse(localStorage.getItem(name)||'null')||{coins:0,claimed:{},owned:['moon'],look:'moon',days:{}}
const day=dt=>[dt.getFullYear(),dt.getMonth()+1,dt.getDate()].join('-')
const wallet=btn('',shop);wallet.id='wallet'
$('score').after(wallet)
function render(s){
 document.documentElement.dataset.look=s.look
 wallet.replaceChildren();const coin=document.createElement('span');coin.textContent='✦'
 wallet.append(coin,' '+s.coins);wallet.title='Cửa hàng Mochi · '+s.coins+' xu'
 wallet.setAttribute('aria-label',wallet.title)
}
function store(s){localStorage.setItem(name,JSON.stringify(s));render(s)}
function shop(){
 const s=load(),today=day(new Date()),n=s.days[today]||0
 show('Cửa hàng Mochi')
 const card=document.createElement('section');card.className='questCard'
 const dt=new Date();let streak=0
 if(!n)dt.setDate(dt.getDate()-1)
 while(s.days[day(dt)]){streak++;dt.setDate(dt.getDate()-1)}
 card.innerHTML='<div class="line"><b>🔥 '+streak+' ngày liên tiếp</b><b>'+s.coins+' xu</b></div><p>Thử thách hôm nay · '+Math.min(n,10)+'/10 câu</p><progress value="'+n+'" max="10"></progress><div>'+(n>=10?'Đã nhận thưởng 10 xu hôm nay!':'Đạt 10 câu đúng mới để nhận thêm 10 xu.')+'</div>'
 $('body').append(card)
 const catalog=document.createElement('div');catalog.className='catalog'
 for(const [code,title,icon,price,a,b]of looks){
  const owned=s.owned.includes(code),active=s.look===code
  const tile=document.createElement('div')
  tile.innerHTML='<div class="swatch" style="background:linear-gradient(120deg,'+a+','+b+')">'+icon+'<span>✦　·　✧</span></div><b>'+title+'</b>'
  const action=btn(active?'Đang dùng':owned?'Áp dụng':'Mua · '+price+' xu',()=>{
   const current=load()
   if(!current.owned.includes(code)){
    if(current.coins<price)return shop()
    current.coins-=price;current.owned.push(code)
   }
   current.look=code;store(current);shop();petMood('love')
  },active?'on':'')
  action.disabled=active||(!owned&&s.coins<price);tile.append(action);catalog.append(tile)
 }
 const help=document.createElement('p')
 help.textContent='Mỗi câu đúng lần đầu được 5 xu. Hai kỹ năng dùng chung ví và giao diện trên trình duyệt này.'
 $('body').append(catalog,help)
}
function award(code,n){
 const s=load(),today=day(new Date())
 if(s.claimed[code])return
 s.claimed[code]=1
 const prior=s.days[today]||0
 s.days[today]=prior+n
 const bonus=prior<10&&prior+n>=10?10:0
 s.coins+=n*5+bonus;store(s)
 wallet.animate?.([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:500})
 return ' +'+n*5+' xu'+(bonus?' · Hoàn thành thử thách! +10 xu':'')
}
addEventListener('mochiResult',e=>{
 if(e.detail.ok){
  let gain=award(skill+id,round.a.length)
  if(gain)$('message').append(gain)
 }
})
addEventListener('storage',e=>{if(e.key===name)render(load())})
render(load())
const bar=document.createElement('div')
bar.className='journey'
$('island').after(bar)
const lands=['🌲 Rừng đom đóm','🐚 Vịnh san hô','🌸 Đồi hoa đào','🏜️ Sa mạc sao','🍄 Rừng nấm','❄️ Núi tuyết','🌋 Đảo dung nham','🏰 Thành trăng']
const colors=['#347761','#237ba5','#ba547a','#ae6231','#7750ae','#46739c','#aa414c','#463b8a']
const world=btn('',mapView),care=btn('🦊 Nuôi Mochi',petView)
bar.append(world,care)
function paint(){
 world.textContent='🌍 Bản đồ · Vol '+test.v
 $('island').style.setProperty('--region',colors[test.v-1])
 $('island').dataset.region=lands[test.v-1]
 bar.style.setProperty('--region',colors[test.v-1])
 const s=load()
 document.querySelectorAll('#fox svg,.runner svg').forEach(svg=>{
 svg.querySelector('[fill="#19b0a7"],.cloth')?.classList.add('cloth')
 svg.querySelector('.cloth')?.setAttribute('fill',s.scarf||'#19b0a7')
 svg.querySelector('.jersey')?.remove()
 if(s.shirt)svg.querySelector('.cloth')?.insertAdjacentHTML('beforebegin','<path class="jersey" stroke="#61384b" stroke-width="4" d="M65 126 Q46 136 55 159 L68 157 L70 170 Q100 179 130 170 L132 157 L145 159 Q154 136 135 126Z"/>')
 svg.querySelector('.jersey')?.setAttribute('fill',s.shirt)
 svg.querySelector('.hat')?.remove()
 if(s.hat){
 const hat=document.createElementNS('http://www.w3.org/2000/svg','text')
 hat.setAttribute('class','hat');hat.setAttribute('x','100');hat.setAttribute('y','54');hat.setAttribute('text-anchor','middle');hat.setAttribute('stroke','none');hat.style.fontSize='47px';hat.textContent=s.hat
 ;(svg.querySelector('#head,#minihead')||svg).append(hat)
 }
 })
}
new MutationObserver(paint).observe($('vol'),{childList:true})
addEventListener('storage',paint)
paint()
function mapView(){
 show('🌍 Thế giới '+(reading?'Reading':'Listening'))
 const area=document.createElement('div');area.className='landscape'
 lands.forEach((title,i)=>{
 const list=bank.filter(t=>t.v===i+1),points=list.reduce((a,t)=>a+count(t),0),total=list.reduce((a,t)=>a+(t.total||40),0)
 const tile=btn('',()=>library(i+1))
 tile.style.setProperty('--region',colors[i])
 tile.innerHTML='<small>VOL '+(i+1)+(test.v===i+1?' · Bạn ở đây':points===total?' · 🏆':'')+'</small><br>'+title+'<progress max="'+total+'" value="'+points+'"></progress>'+points+' / '+total+' câu'
 area.append(tile)
 })
 $('body').append(area,'Chọn một vùng để mở các đề. Hoàn thành cả vùng để nhận cúp.')
}
function petView(){
 show('🦊 Nuôi Mochi')
 const s=load(),level=Math.floor((s.food||0)/5)+1
 const card=document.createElement('div');card.className='questCard'
 card.innerHTML='<b>Mochi cấp '+level+'　·　'+s.coins+' xu</b><p>Thân thiết · '+((s.food||0)%5)+'/5 đến cấp tiếp theo</p><progress max="5" value="'+((s.food||0)%5)+'"></progress>'
 const preview=$('fox').querySelector('svg').cloneNode(true)
 preview.querySelectorAll('[id]').forEach(x=>{if(['happy','paw'].includes(x.id))x.style.display='none';x.removeAttribute('id')})
 preview.style.cssText='float:right;width:94px;height:94px'
 card.prepend(preview);$('body').append(card)
 for(const [slot,title,items]of [
 ['food','Cho ăn ngay',[['🍎 Táo',3,1],['🍙 Cơm nắm',8,3],['🍰 Bánh',12,5]]],
 ['shirt','Áo len',[['🌊 Biển xanh',20,'#409bd1'],['🍓 Dâu tây',25,'#ee4965'],['🍀 Cỏ non',25,'#55c68a']]],
 ['scarf','Khăn choàng',[['🩷 Hoa đào',15,'#ff6998'],['💛 Mật ong',15,'#ffca48'],['💜 Lavender',20,'#9870ed']]],
 ['hat','Phụ kiện',[['🌷 Hoa',10,'🌷'],['🎀 Nơ',20,'🎀'],['👑 Vương miện',50,'👑']]]]){
 $('body').append(title)
 const g=grid()
 for(const [label,cost,value]of items){
 const owned=s.owned.includes(value),on=slot!=='food'&&s[slot]===value
 const action=btn(label+' · '+(on?'Tháo':owned?'Đeo':cost+' xu'),()=>{
 const now=load()
 if(slot==='food'||!now.owned.includes(value)){
 if(now.coins<cost)return petView()
 now.coins-=cost
 if(slot!=='food')now.owned.push(value)
 }
 if(slot==='food')now.food=(now.food||0)+value
 else now[slot]=on?null:value
 store(now);paint();petMood('love');petView()
 },on?'on':'')
 action.disabled=!owned&&s.coins<cost;g.append(action)
 }
 }
}
if(reading){
 const key='mochi-vocab-v1',list=()=>JSON.parse(localStorage.getItem(key)||'[]')
 const notebook=btn('',()=>notes());bar.append(notebook)
 function refresh(){notebook.textContent='📒 Sổ từ · '+list().filter(x=>x.due<=Date.now()).length+' cần ôn'}
 function put(rows){localStorage.setItem(key,JSON.stringify(rows));refresh()}
 refresh();addEventListener('focus',refresh);addEventListener('storage',refresh)
 function notes(edit){
 show('📒 Sổ từ Reading')
 const form=document.createElement('form');form.className='wordForm'
 form.innerHTML='<input required maxlength="120" placeholder="Từ hoặc cụm từ"><textarea required maxlength="1200" placeholder="Nghĩa, ví dụ hoặc ghi chú"></textarea><button class="primary">'+(edit?'Cập nhật':'＋ Lưu từ')+'</button><output></output>'
 const [word,meaning]=form.querySelectorAll('input,textarea')
 word.value=edit?.word||'';meaning.value=edit?.meaning||''
 form.onsubmit=e=>{
 e.preventDefault()
 const rows=list(),w=word.value.trim(),m=meaning.value.trim()
 if(!w||!m)return
 if(rows.some(x=>x.id!==edit?.id&&x.word.toLowerCase()===w.toLowerCase())){form.querySelector('output').textContent='Từ đã có trong sổ.';return}
 if(edit){const old=rows.find(x=>x.id===edit.id);if(old)Object.assign(old,{word:w,meaning:m})}
 else rows.unshift({word:w,meaning:m,id:Date.now(),due:Date.now(),step:0,k:test.k,n:round.n})
 put(rows);notes()
 }
 const rows=list(),due=rows.filter(x=>x.due<=Date.now())
 $('body').append(form)
 const actions=grid()
 if(edit)actions.append(btn('Hủy sửa',()=>notes()))
 if(due.length)actions.append(btn('Ôn ngay · '+due.length,()=>reviewCards(due),'on'))
 $('body').append(rows.length+' từ · Lịch ôn sau 1, 3, 7, 14 và 30 ngày.')
 for(const x of rows){
 const block=document.createElement('section');block.className='wordCard'
 const title=document.createElement('b'),info=document.createElement('p')
 title.textContent=x.word+' · '+(x.due<=Date.now()?'Đến hạn':new Date(x.due).toLocaleString('vi-VN'))
 info.textContent=x.meaning
 const i=bank.findIndex(t=>t.k===x.k),j=bank[i]?.rounds.findIndex(r=>r.n===x.n)
 block.append(title,info)
 if(j>=0)block.append(btn(label(bank[i])+' · Câu '+x.n,()=>{queue=null;go(i,j)}))
 block.append(btn('Sửa',()=>notes(x)),btn('Xóa',()=>{if(confirm('Xóa từ “'+x.word+'”?')){put(list().filter(y=>y.id!==x.id));notes()}}))
 $('body').append(block)
 }
 word.focus()
 }
 function reviewCards(cards){
 if(!cards.length)return notes()
 const x=cards[0]
 show('Ôn từ · Còn '+cards.length)
 const front=document.createElement('section');front.className='questCard'
 const h=document.createElement('h2');h.textContent=x.word;front.append(h);$('body').append(front)
 const reveal=btn('Xem nghĩa',()=>{
 reveal.remove();const back=document.createElement('p');back.textContent=x.meaning;front.append(back)
 const days=[1,3,7,14,30][x.step]
 function rate(ok){
 const rows=list(),card=rows.find(y=>y.id===x.id)
 if(card){card.due=Date.now()+(ok?days*86400000:600000);card.step=ok?Math.min(4,x.step+1):0;put(rows)}
 reviewCards(cards.slice(1))
 }
 grid().append(btn('Chưa nhớ · 10 phút',()=>rate(false)),btn('Đã nhớ · '+days+' ngày',()=>rate(true),'on'))
 },'primary')
 $('body').append(reveal)
 }
}

})()
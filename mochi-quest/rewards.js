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
})()

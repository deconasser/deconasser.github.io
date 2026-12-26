(()=>{
const key='mochi-treasury-v1',load=()=>JSON.parse(localStorage.getItem(key)||'null')||{coins:0,owned:['moon'],look:'moon',claimed:{},days:{}}
const baseFox='<svg viewBox="0 0 200 200"><g stroke="#61384b" stroke-width="5" stroke-linejoin="round"><g class="foxtail"><path fill="#eb733a" d="M127 170 Q186 186 184 114 Q166 138 125 137Z"/><path fill="#fff5db" d="M184 114Q166 135 154 134L168 145L155 152L178 151Q184 144 184 114"/></g><ellipse cx="100" cy="147" rx="42" ry="34" fill="#e36a33"/><ellipse cx="100" cy="151" rx="26" ry="27" fill="#fff4db"/><path d="M72 163q-24 0-12 16h22l4-9M122 164q24-5 18 15h-22l-4-9" fill="#ff9b50"/><path fill="#19b0a7" d="M53 120Q99 150 146 119L139 140L115 144L124 162L103 164L94 144L59 139Z"/><g class="foxHead"><path fill="#ff9749" d="M42 77Q27 7 43 13Q68 20 84 46Q102 42 118 46Q156 2 163 17Q169 36 157 78Q193 134 100 135Q7 132 42 77Z"/><path fill="#ffcdc1" stroke="none" d="M47 63L43 28L71 51M132 51L156 28L153 64"/><path fill="#fff6df" stroke="none" d="M38 91Q66 76 100 105Q137 77 162 91Q178 130 100 132Q23 130 38 91"/><path fill="none" stroke="#423659" stroke-width="10" d="M34 88C28 6 173 6 166 88"/><rect x="20" y="70" width="23" height="44" rx="11" fill="#8a77ed"/><rect x="157" y="70" width="23" height="44" rx="11" fill="#8a77ed"/><g fill="#3e3042" stroke="none"><g class="foxeyes"><ellipse cx="70" cy="88" rx="7" ry="11"/><ellipse cx="130" cy="88" rx="7" ry="11"/><circle cx="68" cy="84" r="3" fill="white"/><circle cx="128" cy="84" r="3" fill="white"/></g><path class="foxhappy" d="M62 91q8-14 16 0M122 91q8-14 16 0" fill="none" stroke="#423047" stroke-width="5" stroke-linecap="round"/><ellipse cx="100" cy="100" rx="6" ry="4"/><path class="blush" stroke="#ffac9c" stroke-width="7" stroke-linecap="round" d="M55 104h9m72 0h9"/></g><g class="grin"><path d="M89 108Q100 111 111 108Q109 124 100 124Q91 124 89 108Z" fill="#61384b" stroke-width="2"/><path d="M94 118Q100 114 106 118Q100 127 94 118" fill="#ff9aaf" stroke="none"/></g><path class="mouth" d="M88 107q6 10 12 0q6 10 12 0" stroke-width="3" fill="none"/></g><g class="paw" stroke-width="4"><path fill="#ff964a" d="M77 146Q69 140 62 128Q57 118 47 123Q36 131 46 142L62 159Q80 166 77 146Z"/><ellipse cx="53" cy="133" rx="10" ry="11" fill="#fff3d7" stroke="none"/><g fill="#ff9f98" stroke="none"><ellipse cx="54" cy="136" rx="5" ry="4"/><circle cx="47" cy="131" r="2"/><circle cx="52" cy="127" r="2"/><circle cx="58" cy="129" r="2"/></g></g></g></svg>'
const sets=[
 ['magic','Pháp sư trăng',400,'#6650c2','#ffcb61','M54 49Q48 41 75 37L90 8L137 17L115 25L126 38Q154 42 144 50Q100 60 54 49Z','☾'],
 ['sea','Thuyền trưởng',400,'#255188','#f7d471','M66 49L56 25Q56 7 100 8Q144 7 144 25L134 49Z','⚓'],
 ['cake','Bếp dâu',450,'#fa7790','#fff2cd','M71 51V39C41 35 58 5 80 15Q99 -6 120 15C145 4 159 39 129 39V51Z','♥'],
 ['leaf','Thần rừng',550,'#237b63','#a7ed94','M55 47Q53 18 88 27Q96 6 133 8Q128 24 112 31Q137 25 145 49Q105 58 55 47Z','❧'],
 ['royal','Hoàng gia',700,'#983758','#ffce62','M68 51L58 14L84 30L100 5L116 30L142 14L132 51Z','♦'],
 ['frost','Nữ hoàng băng',800,'#478dde','#bcfbff','M61 51L53 23L76 36L79 12L92 26L100 3L108 26L122 12L124 36L147 23L139 51Z','❄'],
 ['night','Bá tước đêm',950,'#302643','#f95273','M51 50V42H72L65 7H135L128 42H149V50Z','♠'],
 ['sun','Thần mặt trời',1200,'#bd542a','#ffe482','M56 50L46 22L70 35L64 9L90 28L100 2L110 28L136 9L130 35L154 22L144 50Z','☀']
]
const tabs={set:'Bộ đồ',fur:'Màu lông',spec:'Kính',wing:'Cánh',ears:'Tai nghe',shirt:'Áo',scarf:'Khăn',hat:'Mũ'}
const goods={
 set:sets.map(([id,n,p])=>[id,n,p]),
 fur:[['#ebacbf','Đào sữa',200],['#bfc9e5','Cáo tuyết',260],['#b28cec','Tử đinh hương',290],['#966449','Ca cao',250],['#5dcdbd','Bạc hà',320],['#65638c','Chạng vạng',400]],
 spec:[['round','Học giả',110],['rose','Kẹo hồng',140],['dark','Điệp viên',190],['gold','Kính đơn',230]],
 wing:[['angel','Thiên thần',300],['fairy','Tiên bướm',350],['dragon','Rồng lửa',420],['cosmic','Ngân hà',520]],
 ears:[['#ff6f9f','Bubblegum',90],['#26ceaf','San hô',100],['#ffc638','Nắng mai',120],['#263557','Midnight',150]],
 shirt:[['#409bd1','Biển xanh',130],['#ee4965','Dâu tây',150],['#55c68a','Cỏ non',150]],
 scarf:[['#ff6998','Hoa đào',90],['#ffca48','Mật ong',90],['#9870ed','Lavender',110]],
 hat:[['🌷','Hoa tulip',100],['🎀','Nơ hồng',120],['👑','Vương miện',200]]
}
const elem=(tag,c,txt)=>{let e=document.createElement(tag);e.className=c;e.textContent=txt||'';return e}
function outfit(svg,s){
 svg.querySelectorAll('.costume').forEach(x=>x.remove())
 const head=svg.querySelector('[id$=head],.foxHead'),body=svg.firstElementChild
 const add=(el,markup,where='beforeend')=>el.insertAdjacentHTML(where,'<g class="costume" stroke-linejoin="round" stroke="#512e50" stroke-width="3">'+markup+'</g>')
 const color=(node,def,c)=>{if(node)node.setAttribute('fill',c||def)}
 const suit=sets.find(a=>a[0]===s.set)
 color(head.firstElementChild,'#ff9749',s.fur)
 color(body.children[1],'#e36a33',s.fur)
 color(body.firstElementChild.firstElementChild,'#eb733a',s.fur)
 color(body.children[3],'#ff9b50',s.fur)
 color(svg.querySelector('.paw path'),'#ff964a',s.fur)
 head.querySelectorAll('rect').forEach(x=>color(x,'#8a77ed',s.ears||suit?.[4]))
 const cloth=body.querySelector('.cloth')||body.children[4]
 cloth.classList.add('cloth');color(cloth,'#19b0a7',s.scarf||suit?.[4])
 if(s.shirt||suit){
 const a=s.shirt||suit[3],b=suit?.[4]||'#fff6db'
 add(cloth,'<path fill="'+a+'" d="M60 128Q43 135 50 159L65 157L63 171Q100 181 137 171L135 157L150 159Q157 135 140 128Z"/><path stroke="'+b+'" stroke-width="4" fill="none" d="M66 166Q100 175 134 166M83 141V169"/><circle cx="83" cy="155" r="4" fill="'+b+'"/>','beforebegin')
 }
 if(suit&&!s.hat){
 const [id,n,p,a,b,d,icon]=suit
 add(head,'<path d="'+d+'" fill="'+a+'"/><path d="M71 42Q100 48 129 42" stroke="'+b+'" stroke-width="8" fill="none"/><circle cx="100" cy="37" r="13" fill="'+b+'"/><text x="100" y="43" text-anchor="middle" font-size="18" fill="'+a+'" stroke="none">'+icon+'</text>')
 }
 if(s.hat&&goods.hat.some(x=>x[0]===s.hat))add(head,'<text x="100" y="54" font-size="47" text-anchor="middle" stroke="none">'+s.hat+'</text>')
 if(s.spec){
 const single=s.spec==='gold',tint={rose:'#ff7aba66',dark:'#242040dd'}[s.spec]||'#ffffff22'
 add(head,'<g fill="'+tint+'" stroke="'+(single?'#e59624':s.spec==='rose'?'#db3773':'#402d55')+'"><circle cx="130" cy="87" r="19"/>'+(single?'<path fill="none" d="M148 91Q163 139 138 142"/>':'<circle cx="70" cy="87" r="19"/><path d="M89 85Q100 78 111 85" fill="none"/>')+'</g><path d="M119 80l5-5" stroke="white" stroke-linecap="round"/>')
 }
 if(s.wing){
 const a={angel:'#fff8da',dragon:'#ff8c69',fairy:'#68e9db',cosmic:'#9474ff'}[s.wing]
 const d=s.wing==='dragon'?'M62 148Q40 91 3 93L14 112L3 126L20 128L17 150L41 143L57 163Z':s.wing==='fairy'?'M61 144C28 55 -25 89 22 132C-14 160 37 180 61 144Z':'M63 151Q13 105 3 91Q0 116 16 127Q-1 139 26 146Q17 163 61 158Z'
 add(body,[0,1].map(i=>'<g transform="'+(i?'translate(200 0) scale(-1 1)':'translate(0 0)')+'"><path d="'+d+'" fill="'+a+'"/><path d="M16 115L47 145M24 139L37 145" stroke="#fff" stroke-linecap="round"/></g>').join(''),'afterbegin')
 }
}
function model(s){
 let m=elem('div','dressFox');m.innerHTML=baseFox;outfit(m.firstChild,s);return m
}
const dialog=elem('dialog','closet')
document.body.append(dialog)
let slot='set',choice=null,ownedOnly=false
function open(){document.getElementById('sound')?.pause();slot='set';choice=null;ownedOnly=false;draw();dialog.showModal()}
function apply(s,k,v){
 if(k==='set'&&(v||s.set))s.hat=s.shirt=s.scarf=null
 s[k]=v;return s
}
function sync(){
 const s=load()
 document.querySelectorAll('#fox svg,.runner svg').forEach(x=>outfit(x,s))
 const pic=document.querySelector('.sky .dressFox')
 if(pic)pic.replaceWith(hero(s))
}
function hero(s){const m=model(s);m.tabIndex=0;m.role='button';bind(m);return m}
function bind(x){
 x.title='Phòng thay đồ Mochi';x.setAttribute('aria-label',x.title)
 x.onclick=()=>{if(typeof petMood==='function')petMood('love');open()}
 x.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)x.click()}}
}
function button(label,fn,c=''){let b=elem('button',c,label);b.onclick=fn;return b}
function draw(){
 const s=load(),v=choice?choice[0]:s[slot],trial=choice?apply({...s},slot,v):s
 const has=!v||s.owned.includes(v),price=has?0:choice?.[2]||0
 const active=!choice||(v===s[slot]&&!(slot==='set'&&v&&(s.hat||s.shirt||s.scarf)))
 const old=dialog.querySelector('.rack')?.scrollTop||0
 dialog.innerHTML='<div class="closetTop"><strong>Phòng thay đồ</strong><b>✦ '+s.coins+' xu</b></div><div class="dressing"><section class="mirror"></section><div class="closetRight"><div class="closetTabs"></div><div class="rack"></div></div></div>'
 dialog.firstChild.append(button('✕',()=>dialog.close()))
 const mirror=dialog.querySelector('.mirror'),tabsEl=dialog.querySelector('.closetTabs'),rack=dialog.querySelector('.rack')
 const title=choice?.[1]||goods[slot].find(x=>x[0]===v)?.[1]||'Mochi nguyên bản'
 const action=button(active?(v?'Đang mặc':'Mặc định'):has?'Áp dụng':price>s.coins?'Thiếu '+(price-s.coins)+' xu':'Mua và mặc · '+price+' xu',()=>{
 const now=load()
 if(v&&!now.owned.includes(v)){
 if(now.coins<price)return draw()
 now.coins-=price;now.owned.push(v)
 }
 apply(now,slot,v)
 try{localStorage.setItem(key,JSON.stringify(now))}catch{action.textContent='Không lưu được';return}
 window.dispatchEvent(new Event('mochiDressed'));sync();choice=null;draw()
 },'buy')
 action.disabled=active||price>s.coins
 mirror.append(model(trial),elem('strong','',title),action,elem('small','',price&&price<=s.coins?'Sau khi mua còn '+(s.coins-price)+' xu':price?'Cần thêm '+Math.ceil(Math.max(0,price-s.coins)/5)+' câu đúng mới':'80 câu đúng mới = 400 xu'))
 for(const [k,label]of Object.entries(tabs))tabsEl.append(button(label,()=>{choice=null;slot=k;rack.scrollTop=0;draw()},k===slot?'picked':''))
 tabsEl.append(button('✓ Đã mua',()=>{ownedOnly=!ownedOnly;choice=null;rack.scrollTop=0;draw()},ownedOnly?'picked':''))
 for(const item of [[null,slot==='set'?'Bỏ bộ đồ':'Mặc định',0],...goods[slot]]){
 const [id,label,cost]=item,owned=!id||s.owned.includes(id)
 if(ownedOnly&&!owned)continue
 const card=button('',()=>{choice=item;draw()},'hanger'+((v||null)===id?' picked':''))
 card.append(model(apply({...s},slot,id)),elem('strong','',label),elem('span','',id===s[slot]||(!id&&!s[slot])?'Đang mặc':owned?'Có sẵn':'✦ '+cost+' xu'))
 rack.append(card)
 }
 rack.scrollTop=old
}
document.querySelectorAll('#fox,.runner').forEach(bind)
document.querySelector('.sky img')?.replaceWith(hero(load()))
window.mochiCloset=open
window.addEventListener('storage',sync)
sync()
})()


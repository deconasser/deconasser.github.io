(()=>{
const dock=document.createElement('div')
dock.className='fxDock'
document.querySelector('header').after(dock)
dock.append($('halloween'))
const styles=document.createElement('style')
styles.textContent=`
@media(max-width:1250px){
.fxDock{display:flex;align-items:center;justify-content:flex-end;padding:10px 14px 0}
.fxDock button{position:static!important;font-size:12px!important;padding:6px 10px!important}
}
#player{container-type:inline-size}
#player .controls{display:flex;flex-wrap:nowrap;gap:4px;justify-content:space-between}
#player .controls button{white-space:nowrap;padding:7px clamp(3px,2cqw,10px);font-size:clamp(11px,3.65cqw,14px);line-height:1.4;letter-spacing:normal}
#player .hint:has(#hint:empty){display:none}
@container (max-width:295px){#player .controls button{padding-inline:3px;font-size:11px}}
path.glint{filter:drop-shadow(0 0 3px #ffce47)}
.grove{position:fixed;inset:0 auto 0 0;width:clamp(14px,calc(50vw - 588px),210px);pointer-events:none;z-index:1;overflow:hidden}
.grove.east{left:auto;right:0;transform:scaleX(-1)}
.grove svg{position:absolute;width:100%;overflow:visible;left:0}
.grove .woods{bottom:0;max-height:59vh}
.grove .arbor{top:0;max-height:38vh}
.wisp{position:absolute;left:var(--x);bottom:var(--y);width:5px;height:5px;border-radius:50%;background:#fffde3;box-shadow:0 0 4px 2px #ffce57,0 0 11px 5px #ffca5866}
#dusk .copse{position:absolute;width:15%;right:0;bottom:25%;overflow:visible}
@media(min-width:961px) and (max-width:1250px){.fxDock{padding-inline:8vw}}
@media(min-width:961px){
 main{width:88vw}
 header{padding-inline:max(7.3vw,calc(50% - 585px))}
 .grove{width:clamp(6vw,calc(50vw - 594px),206px)}
}
@media(max-width:960px){
 .grove{width:13px}.grove svg{width:60px;left:-47px}
 .grove .woods{bottom:45px}.grove .arbor{top:72px}
 .grove .wisp{display:none}
 #run .miniWoods{position:absolute;width:75px;right:0;bottom:0;pointer-events:none}
 #run .miniLantern{position:absolute;width:33px;right:28%;top:-2px;pointer-events:none}
}
@media(min-width:961px){#run .miniWoods,#run .miniLantern{display:none}}
@media(max-width:760px){.grove{width:11px}.grove svg{left:-49px}#dusk .copse{width:21%;right:25%}}
`
document.head.append(styles)
function pine(x,y,s,n){
 const colors=[['#cfc5ed','#b4a5e1'],['#9884ce','#7965ad'],['#5eb9ab','#338287'],['#316e79','#275365']][n]
 let tiers=''
 for(let i=0;i<4;i++){
  const w=19+6*i
  tiers+='<g transform="translate(0 '+(i*27-147)+') scale('+w/30+' 1)"><path fill="'+colors[1]+'" d="M0 0Q-9 31-30 44Q-22 49-13 45L-18 52Q-6 53 0 49Q11 54 21 51L15 45Q23 49 30 44Q10 28 0 0"/><path fill="'+colors[0]+'" d="M0 0Q-9 31-30 44Q-16 42-6 36L-11 43Q-3 41 3 35L8 40Q9 31 0 0"/></g>'
 }
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><g class="fir" style="--lag:-'+x*.13+'s;--pace:'+(1.45+s*.68)+'s"><path d="M-5 0L0-101L5 0" fill="#60426a"/>'+tiers+'</g></g>'
}
function spray(x,y,angle,s){
 return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')"><g class="leafy" style="--lag:-'+x*.17+'s"><path fill="#327c7b" d="M0 0Q12-16 29-7Q16 9 0 0"/><path fill="#79cfb2" d="M0 0Q12-16 29-7Q15-7 0 0"/><path fill="#508e98" d="M0 0Q-2 18 19 16Q16 3 0 0"/></g></g>'
}
function star(x,y,n){
 return '<g transform="translate('+x+' '+y+')"><path class="glint" style="--pace:1.05s;--lag:-'+n+'s" fill="#fff3a4" d="M0-7Q1-1 5 0Q1 1 0 7Q-1 1-5 0Q-1-1 0-7"/></g>'
}
for(let j=0;j<2;j++){
 const el=document.createElement('div')
 el.className='grove'+(j?' east':'')
 el.setAttribute('aria-hidden','true')
 const id='halo'+j
 el.innerHTML=`<svg class="arbor" viewBox="0 0 120 210" preserveAspectRatio="xMinYMin meet">
 <g class="bough" style="--lag:-${j*3}s">
 <path fill="#464069" d="M-8 -8Q6 61 87 76Q43 76 22 57Q27 115 -8 149Q21 85-8 64Z"/>
 <path stroke="#4c426d" stroke-width="3" fill="none" d="M17 46Q47 51 58 21M16 70Q23 109 51 120"/>
 <g transform="translate(66 73)"><g class="bell" style="--lag:-${j}s">
 <path stroke="#594773" stroke-width="2" d="M0 0V${j?67:39}"/>
 <g transform="translate(0 ${j?67:39})">
 <defs><radialGradient id="${id}"><stop stop-color="#ffce6a"/><stop offset="1" stop-color="#ffc34c" stop-opacity="0"/></radialGradient></defs>
 <circle class="glint" cy="15" r="38" fill="url(#${id})" style="--pace:1.3s"/>
 <path fill="#594171" d="M-14 6L0-4L14 6L10 28L0 34L-10 28Z"/>
 <path fill="#ffb253" d="M-10 8H10L7 25H-7Z"/><path fill="#fff5aa" d="M0 8Q-10 23 0 24Q10 23 0 8"/>
 </g></g></g>
 ${[[1,26,14,1.3],[17,48,-33,1.1],[43,37,-27,.92],[52,61,4,1],[73,72,16,.85],[17,77,46,1.1],[25,100,25,.84],[43,116,28,.65],[4,125,73,1]].map(a=>spray(...a)).join('')}
 </g></svg>
 <svg class="woods" viewBox="0 0 120 370" preserveAspectRatio="xMinYMax meet">
 ${pine(29,260,j?1.55:1.68,0)}${pine(78,259,j?1.18:.92,0)}
 ${pine(11,285,1.48,1)}${pine(62,301,j?.94:1.18,2)}${pine(19,335,1.26,3)}
 <path fill="#484075" d="M-5 244Q20 218 44 276Q77 252 84 310Q115 302 120 380H-5Z"/>
 ${[[3,273,-52,1.4],[39,290,-38,1],[64,313,-42,1],[80,319,-28,1.2],[10,323,-35,1.7]].map(a=>spray(...a)).join('')}
 <g transform="translate(47 287)"><path fill="#ffe2b9" d="M-3 0L-6 15Q0 18 6 15L3 0"/><path fill="#ff856b" d="M-13 1Q0-24 13 1Q0 6-13 1"/><circle cy="-6" r="2.5" fill="ivory"/><circle cx="7" cy="-1" r="1.5" fill="ivory"/></g>
 ${star(43,116,j+.2)}${star(16,192,j+.7)}${star(76,180,j+.5)}${star(29,278,j+1.6)}${star(25,169,j+.5)}${star(64,213,j+1.2)}${star(40,237,j+.1)}${star(80,263,j+2)}
 </svg>`
 for(let k=0;k<8;k++){
 const f=document.createElement('i')
 f.className='wisp'
 f.style.cssText='--x:'+(12+k*31%76)+'%;--y:'+(14+k*9)+'%;--pace:'+(4+k%3)+'s;--lag:-'+(k*.91+j)+'s'
 el.append(f)
 }
 document.body.append(el)
}
$('dusk').insertAdjacentHTML('beforeend','<svg aria-hidden="true" class="copse" viewBox="0 0 180 110">'+pine(175,110,.74,3)+pine(139,110,.55,2)+pine(112,110,.4,3)+'</svg>')
styles.textContent+=`
.grove .wisp,path.glint{animation:twinkle var(--period,3.5s) ease-in-out var(--shift,0s) infinite!important}
.bell circle{animation:ember 2.7s ease-in-out infinite!important}
.bell path[fill="#fff5aa"]{filter:drop-shadow(0 0 4px #fff5ac);animation:ember 1.8s ease-in-out infinite!important}
.east .bell circle,.east .bell path{animation-delay:-.8s!important}
@keyframes twinkle{0%,100%{opacity:.14}48%{opacity:1}70%{opacity:.52}}
@keyframes ember{0%,100%{opacity:.55}28%{opacity:1}51%{opacity:.68}67%{opacity:.94}}
.maze i{animation:none!important}
`
const mini=document.createElementNS('http://www.w3.org/2000/svg','svg')
mini.setAttribute('viewBox','0 0 120 112')
mini.setAttribute('class','miniWoods')
mini.innerHTML=pine(94,112,.69,2)+pine(53,112,.46,3)+star(85,53,.7)+star(57,78,1.4)
run.append(mini)
const lamp=mini.cloneNode(false)
lamp.setAttribute('class','miniLantern')
lamp.setAttribute('viewBox','-18 0 36 80')
lamp.append(document.querySelector('.bell').cloneNode(true))
lamp.querySelector('radialGradient').id='haloMini'
lamp.querySelector('circle').setAttribute('fill','url(#haloMini)')
run.append(lamp)

document.querySelectorAll('.grove .woods').forEach((wood,i)=>{
 for(const [x,y] of [[22,88],[52,146],[18,221],[55,255],[70,284]])wood.insertAdjacentHTML('beforeend',star(x,y,i))
})
document.querySelectorAll('.fir').forEach((tree,i)=>{
 const tier=tree.children[2]
 tier.insertAdjacentHTML('beforeend',star(i%2?-8:8,32,i))
})
document.querySelectorAll('path.glint,.grove .wisp').forEach((el,i)=>{
 el.style.setProperty('--period',(2.4+(i*37%151)/100)+'s')
 el.style.setProperty('--shift',-(i*.79%3)+'s')
})
})()

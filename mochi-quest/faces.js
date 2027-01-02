(()=>{
const faces=['wink','hearts','puff','stars','kiss','wow','giggling']
const eyes={
 wink:'<path d="M60 90q9-10 18 0"/><ellipse cx="130" cy="88" rx="6" ry="9" fill="#442d47"/><circle cx="128" cy="85" r="3" stroke="none" fill="white"/>',
 hearts:'<path fill="#fb5383" stroke="#ba335a" stroke-width="2" d="M70 98C45 83 66 71 70 82C75 71 95 83 70 98Z M130 98C105 83 126 71 130 82C135 71 155 83 130 98Z"/>',
 stars:'<path fill="#ffdc56" stroke="#8d512c" stroke-width="2.5" d="M70 74l4 9 10 1-8 6 2 10-8-5-9 5 2-10-7-6 10-1Z M130 74l4 9 10 1-8 6 2 10-8-5-9 5 2-10-7-6 10-1Z"/>',
 sleepy:'<path d="M60 87q10 10 20 0m40 0q10 10 20 0"/>',
 giggling:'<path d="M62 80l15 9-15 6m76-15-15 9 15 6"/>',
 retry:'<path d="M59 79q8 0 16-6m50 0q8 6 16 6"/><path d="M66 89v4m68-4v4" stroke-width="9"/>',
 wow:'<g fill="#432c46"><circle cx="70" cy="87" r="10"/><circle cx="130" cy="87" r="10"/></g><path stroke="white" stroke-width="7" d="M67 83h1m59 0h1"/>',
 kiss:'<path d="M60 90q10-12 20 0m40 0q10-12 20 0"/>'
}
const lips={
 kiss:'<path d="M96 107q13 2 4 6q9 5-4 6" stroke="#bf4569"/>',
 wow:'<ellipse cx="100" cy="114" rx="5" ry="6" fill="#ef8690"/>',
 sleepy:'<ellipse cx="100" cy="115" rx="7" ry="8" fill="#a34a60"/>',
 retry:'<path d="M93 116q7-9 14 0"/>',
 puff:'<path d="M94 112h12"/><g fill="#ffa396" stroke="none"><ellipse cx="61" cy="107" rx="13" ry="10"/><ellipse cx="139" cy="107" rx="13" ry="10"/></g><path d="M51 98q-8 10 2 17m96-17q8 10-2 17" stroke="#e28160" stroke-width="2"/>'
}
const spark={wink:'✦',hearts:'♥',puff:'…',stars:'★',kiss:'♥',wow:'!',giggling:'♫',sleepy:'Zᶻ',retry:'?',listening:'♪'}
const heads=[$('head'),$('minihead')]
for(const h of heads){
 const g=document.createElementNS('http://www.w3.org/2000/svg','g')
 g.setAttribute('class','expression')
 h.append(g)
}
let index=0,rest=0,timer
function paint(name){
 for(const h of heads){
  h.dataset.face=name
  const squint=name==='listening'?'sleepy':name
  const grinning=['hearts','stars','giggling','wink'].includes(name)
  const visible=(selector,on)=>h.querySelector(selector).style.display=on?'inline':'none'
  visible('[id$=eyes]',!eyes[squint])
  visible('[id$=happy]',false)
  visible('.mouth',!grinning&&!lips[name])
  visible('.grin',grinning)
  h.querySelector('.expression').innerHTML='<g stroke="#442d47" fill="none" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">'+(eyes[squint]||'')+'</g><g stroke="#61384b" fill="none" stroke-width="3.5" stroke-linecap="round">'+(lips[name]||'')+'</g>'
 }
 for(const host of [pet,buddy]){
  host.querySelector('.moodIcon')?.remove()
  if(!spark[name])continue
  const icon=document.createElement('i')
  icon.className='moodIcon';icon.setAttribute('aria-hidden','true')
  icon.textContent=spark[name];host.append(icon)
 }
}
function flash(name,duration){
 clearTimeout(timer)
 paint(name)
 timer=setTimeout(()=>paint(''),duration)
}
const base=petMood
petMood=function(mood){
 base(mood)
 flash(mood==='love'?faces[index++%faces.length]:mood==='win'?'stars':'retry',1500)
}
setInterval(()=>{
 if(document.hidden||modal.open||pet.matches('.love,.win,.retry'))return
 flash(sound.paused?['wink','giggling','sleepy','wow','kiss'][rest++%5]:'listening',1250)
},5600)
sound.addEventListener('playing',()=>flash('listening',1200))
const style=document.createElement('style')
style.textContent=`
@media(prefers-reduced-motion:no-preference){
 #fox:not(.listening,.retry,.love,.win) #head{transform-origin:100px 130px;animation:mochiNod 4.4s ease-in-out infinite!important}
 #fox:not(.listening,.retry,.love,.win):hover #head{animation-duration:1.8s!important}
 @keyframes mochiNod{0%,100%{transform:rotate(-3deg)}35%{transform:translateY(-3px) rotate(5deg)}60%{transform:rotate(2deg)}75%{transform:translateY(2px) rotate(-4deg)}}
}

#fox .moodIcon,.runner .moodIcon{position:absolute;left:88%;top:32%;color:#ffacc8;font:bold 28px Georgia;text-shadow:0 1px 3px #64266b;animation:popMood 1.48s both!important;pointer-events:none}
.runner .moodIcon{font-size:18px;top:51%;left:98%}
#fox:has(.moodIcon):after,.runner:has(.moodIcon):after{display:none}
#fox:has([data-face="stars"]) .moodIcon,.runner:has([data-face="stars"]) .moodIcon{color:#ffe478}
@keyframes popMood{0%{opacity:0;transform:scale(.3)}24%{opacity:1;transform:translateY(-7px) scale(1.2) rotate(8deg)}72%{opacity:1}100%{opacity:0;transform:translateY(-32px) scale(.8) rotate(-8deg)}}
@media(max-width:760px){#fox .moodIcon{left:0;font-size:19px}}
`
document.head.append(style)
})()

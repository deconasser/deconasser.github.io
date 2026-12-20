const pet=$('fox'), lowMotion=matchMedia('(prefers-reduced-motion: reduce)');
const sky=document.createElement('div');
sky.id='dusk';
sky.setAttribute('aria-hidden','true');
$('cloud').after(sky);
sky.innerHTML='<svg class="gate" viewBox="0 0 150 115"><path fill="#362b67" d="M0 115V44H10V34H20V44H30V34H40V54H53V21H48L75 0L102 21H97V54H110V34H120V44H130V34H140V44H150V115Z"/><path fill="#201c48" d="M57 115V79Q75 44 93 79V115Z"/><path class="torch" fill="#ffda88" d="M71 44V33Q75 24 79 33V44ZM17 71V61Q21 52 25 61V71ZM125 71V61Q129 52 133 61V71Z"/></svg>';
for(let i=0;i<16;i++){
 const light=document.createElement('i');
 light.style.cssText='left:'+(4+i*5.95)+'%;top:'+(48+(i*17)%34)+'%;animation-delay:-'+i*.71+'s';
 sky.append(light)
}
pet.insertAdjacentHTML('beforeend','<span aria-hidden="true">♪</span><span aria-hidden="true">♫</span><span aria-hidden="true">✦</span>');
for(const event of ['playing','pause','ended','emptied','waiting']){
 sound.addEventListener(event,()=>pet.classList.toggle('listening',event==='playing'&&!sound.paused))
}
let moodTimer;
function petMood(mood){
 clearTimeout(moodTimer);
 pet.classList.remove('win','retry','love');
 void pet.offsetWidth;
 pet.classList.add(mood);
 moodTimer=setTimeout(()=>pet.classList.remove(mood),1500)
}
pet.onclick=()=>petMood('love');
pet.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)pet.click()}};

const run=document.createElement('div');
run.id='run';
run.innerHTML='<div class="hills"></div><div class="pines"></div><div class="runner" role="button" tabindex="0" aria-label="Chơi với Mochi"></div><div class="eq" aria-hidden="true"></div>';
$('player').prepend(run);
const buddy=run.querySelector('.runner'),art=pet.querySelector('svg').cloneNode(true);
art.querySelectorAll('[id]').forEach(el=>el.id='mini'+el.id);
buddy.append(art);
buddy.onclick=pet.onclick;
buddy.onkeydown=pet.onkeydown;
buddy.addEventListener('keydown',e=>e.stopPropagation());
new MutationObserver(()=>{run.className=pet.className}).observe(pet,{attributes:true,attributeFilter:['class']});
for(let i=0;i<27;i++){
 const bar=document.createElement('i');
 bar.style.cssText='animation-delay:-'+(i*1.7%1)+'s;animation-duration:'+(0.35+i*0.17%0.42)+'s';
 run.querySelector('.eq').append(bar)
}
const passage=document.createElement('div');
passage.className='passage';
passage.innerHTML='<b>✦</b><b>✧</b>';
$('stage').after(passage);
// Halloween music
;(()=>{
let study=false
const toggle=btn('♫ Halloween',()=>{})
toggle.id='halloween'
toggle.style.cssText='position:fixed;bottom:10px;right:10px;z-index:9999;background:#35255c;color:#ffe4a6;border:1px solid #ae8dde;border-radius:28px;padding:7px 13px;font-size:13px;box-shadow:0 3px 12px #37256642'
document.body.append(toggle);document.body.style.paddingBottom='54px'
let ctx,mix,beat=0,next=0,enabled=localStorage.getItem('mochiMusic')!=='off',active=false
const tune=[76,79,83,86,83,79,78,81,84,87,84,81,76,79,83,88,86,83,75,78,81,84,78,75]
function tone(n,at,len,vol,type){
 const o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.value=440*2**((n-69)/12)
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.025);g.gain.exponentialRampToValueAtTime(.0001,at+len)
 o.connect(g).connect(mix);o.start(at);o.stop(at+len+.02)
}
function tick(){
 if(!active||ctx.state!=='running')return
 if(next<ctx.currentTime)next=ctx.currentTime+.02
 while(next<ctx.currentTime+.18){
  const j=beat%24
  if(j%6===0)tone([40,45,36,35][j/6],next,1.9,.12,'triangle')
  tone(tune[j],next,1.05,.055,'sine')
  tone(tune[j]+12,next,.26,.012,'sine')
  if(j%3===0)tone(tune[j]-12,next,1.25,.044,'triangle')
  next+=.285;beat++
 }
}
function sync(){
 const on=ctx?.state==="running"&&enabled&&!study&&sound.paused&&!document.hidden
 if(on!==active){
  active=on
  mix.gain.cancelScheduledValues(ctx.currentTime)
  mix.gain.setTargetAtTime(on?.96:0,ctx.currentTime,on?.09:.006)
  if(on){next=ctx.currentTime+.03;tick()}
 }
 toggle.textContent=active?'♫ Tắt nhạc Halloween':'♫ Bật nhạc Halloween'
 toggle.title=study?'Nhạc tự tắt khi làm bài':'Bật hoặc tắt nhạc Halloween'
 toggle.setAttribute('aria-pressed',String(active))
}
function unlock(){
 if(!enabled||study)return
 if(!ctx){ctx=new AudioContext();ctx.onstatechange=sync;mix=ctx.createGain();mix.gain.value=0;mix.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume()
 sync()
}
function enter(){study=true;sync()}
addEventListener('mochiStudy',enter)
addEventListener('mochiMenu',()=>{study=false;unlock();sync()})
sound.addEventListener('play',enter);modal.addEventListener('close',enter)
for(const type of ['pointerdown','keydown','focusin','input']){
 document.addEventListener(type,e=>{
  if(e.target.closest?.('#answer,#player,#check,#zoom,#book,#task,details'))enter()
  else if(type!=='focusin'&&e.target!==toggle)unlock()
 },true)
}
toggle.onclick=()=>{
 if(active)enabled=false
 else {sound.pause();study=false;enabled=true}
 localStorage.setItem('mochiMusic',enabled?'on':'off')
 unlock();sync()
}
document.addEventListener('visibilitychange',sync)
setInterval(tick,80);sync()
})()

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

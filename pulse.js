(()=>{
const panel=document.querySelector('.pulse-demo'),canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),button=panel.querySelector('button')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let running=true,visible=false,time=0,last=0,frame
const face=new Path2D('M-24 85 C-19 44 -62 40 -61 -4 C-62 -45 -37 -78 8 -76 Q54 -73 53 -29 Q54 -21 49 -15 Q46 -10 62 7 Q67 12 54 14 Q51 16 55 21 Q57 25 48 27 Q56 29 51 34 Q47 36 49 42 Q54 57 34 55 L17 53 Q9 67 16 85')
function draw(){
 const W=canvas.clientWidth,H=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
 if(!W)return
 if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H)
 const small=W<520,X=small?W*.205:W*.175,Y=H*.55,S=small?.71:1.08
 const L=small?W*.44:W*.35,R=W-28,mid=H*.56
 const gradient=ctx.createLinearGradient(0,0,W,0)
 ;[[0,'#394bb6'],[.28,'#8761dc'],[.54,'#ab4b9d'],[.82,'#e96053'],[1,'#ef7946']].forEach(([i,c])=>gradient.addColorStop(i,c))
 ctx.save();ctx.translate(X,Y);ctx.scale(S,S)
 ctx.strokeStyle='#7864be';ctx.lineWidth=.8
 for(let i=0;i<4;i++){
 ctx.globalAlpha=.19;ctx.beginPath();ctx.arc(0,-5,70+i*10,0,2*Math.PI);ctx.stroke()
 }
 ctx.globalAlpha=1
 let tint=ctx.createLinearGradient(-60,-50,54,60)
 tint.addColorStop(0,'#41399e');tint.addColorStop(.52,'#8966dd');tint.addColorStop(1,'#ee87aa')
 ctx.fillStyle=tint;ctx.fill(face)
 ctx.save();ctx.clip(face)
 ctx.strokeStyle='#fff';ctx.lineWidth=.8
 for(let i=-34;i<=34;i++){
 let y=i*3.3,k=9*Math.sin(i*.19+time*.65)
 ctx.globalAlpha=.45+.22*Math.cos(time+i*.16)
 ctx.beginPath();ctx.moveTo(-80,y);ctx.bezierCurveTo(-26,y-35+k,-9,y+32+k,74,y-16);ctx.stroke()
 }
 ctx.restore()
 const r=11+6*Math.sin(time*2)
 ctx.globalAlpha=.23;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(22,-6,r,0,Math.PI*2);ctx.fill()
 ctx.globalAlpha=1;ctx.beginPath();ctx.arc(22,-6,4,0,Math.PI*2);ctx.fill()
 ctx.restore()
 ctx.strokeStyle=gradient
 for(let i=-4;i<=4;i++){
 ctx.globalAlpha=i===0?1:.17;ctx.lineWidth=i===0?2.3:1
 ctx.beginPath();ctx.moveTo(X+22*S,Y-6*S)
 ctx.bezierCurveTo(X+48*S,mid-9+i*3,L-18,mid+12+i*5,L,mid)
 for(let x=L;x<=R;x++){
 let phase=(x-L)/(R-L),a=phase*Math.PI*(small?5:9)-time*2+i*.12
 let y=mid+Math.sin(a)*(8+34*Math.sin(phase*Math.PI)**2)+Math.cos(a*2+.8)*7+i*2.5
 ctx.lineTo(x,mid+(y-mid)*Math.min(1,(x-L)/24))
 }
 ctx.stroke()
 }
 ctx.globalAlpha=1
} 
function step(now){
 if(now-last>=40){time+=Math.min(.1,(now-last)/1000)*(motion.matches ? 0.25 : 1);last=now;draw()}
 frame=requestAnimationFrame(step)
}
function refresh(){
 cancelAnimationFrame(frame);draw()
 button.textContent=running?'Ⅱ':'▶';button.setAttribute('aria-label',running?'Pause animation':'Play animation')
 if(visible&&running&&!document.hidden)frame=requestAnimationFrame(step)
}
button.onclick=()=>{running=!running;refresh()}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(panel)
new ResizeObserver(draw).observe(panel)
document.addEventListener('visibilitychange',refresh)
motion.addEventListener('change',()=>{refresh()})
refresh()
})()



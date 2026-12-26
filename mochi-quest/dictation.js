(()=>{
const storage='mochi-dict-v1'
const read=()=>JSON.parse(localStorage.getItem(storage)||'{}')
function change(k,v){let list=read();list[k]={...list[k],...v};localStorage.setItem(storage,JSON.stringify(list))}
const catalog=new Map()
bank.forEach((t,i)=>t.rounds.forEach((r,j)=>catalog.set(key(t,r),{t,r,i,j})))
const errors=read()
for(const k in results)if(results[k]===-1&&!errors[k]&&catalog.has(k))errors[k]={}
localStorage.setItem(storage,JSON.stringify(errors))
const open=btn('✎ Dictation',()=>libraryDict());open.id='dictation'
$('review').after(open)
let clip,ticker
function stop(){
 clearInterval(ticker);if(clip){clip.pause();clip.removeAttribute('src');clip.load();clip=null}
}
modal.addEventListener('close',()=>{if(!modal.open)stop()})
addEventListener('pagehide',stop)
addEventListener('mochiResult',e=>{
 if(e.detail.ok)return
 const k=id
 change(k,{done:false})
 $('message').append(' ',btn('✎ Nghe chép',()=>practice(k)))
})
function title(k){let {t,r}=catalog.get(k);return label(t)+' · Câu '+r.title}
function libraryDict(completed=false){
 stop();show('Dictation · Nghe chép')
 const list=read(),keys=Object.keys(list).filter(k=>catalog.has(k)).reverse()
 const pending=keys.filter(k=>!list[k].done),done=keys.filter(k=>list[k].done)
 const intro=document.createElement('p')
 intro.textContent='Mỗi lần làm sai Listening, đoạn nghe sẽ được lưu tại đây. Bạn có thể nghe chậm, lặp và đối chiếu từng từ.'
 $('body').append(intro)
 grid().append(btn('Cần luyện · '+pending.length,()=>libraryDict(),completed?'':'on'),btn('Đã chép · '+done.length,()=>libraryDict(true),completed?'on':''))
 const group=completed?done:pending
 if(!group.length)$('body').append(completed?'Bạn chưa hoàn thành đoạn nào.':'Không còn đoạn nào cần luyện.')
 const g=grid()
 for(const k of group)g.append(btn(title(k)+(list[k].best!=null?' · '+list[k].best+'%':''),()=>practice(k)))
}
const tokens=s=>s.replace(/(\d),(?=\d{3}\b)/g,'$1').match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g)||[]
const clean=s=>s.toLowerCase().replace(/[’']/g,'')
function compare(a,b,box){
 const m=a.length,n=b.length,dp=Array.from({length:m+1},()=>new Uint16Array(n+1))
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)
  dp[i][j]=clean(a[i-1])===clean(b[j-1])?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1])
 const diff=[]
 for(let i=m,j=n;i||j;){
  if(i&&j&&clean(a[i-1])===clean(b[j-1])){diff.push(['span',a[--i]]);--j}
  else if(j&&(!i||dp[i][j-1]>=dp[i-1][j]))diff.push(['del',b[--j]])
  else diff.push(['ins',a[--i]])
 }
 box.replaceChildren()
 for(const [tag,x]of diff.reverse()){
  let word=document.createElement(tag);word.textContent=x;box.append(word,' ')
 }
 return Math.floor(100*dp[m][n]/Math.max(1,m,n))
}
function practice(k){
 stop();const {r,t,i,j}=catalog.get(k),saved=read()[k]||{}
 show('Nghe chép · Câu '+r.title);dispatchEvent(new Event('mochiStudy'))
 const panel=document.createElement('section');panel.className='dict'
 const a=r.s,b=r.e,words=tokens(r.script)
 panel.innerHTML='<div class="dictAudio"><div class="line"><b></b><output></output></div><input type="range" step="0.1" aria-label="Vị trí đoạn nghe"><div class="dictControls"></div></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="Nghe và gõ lại những gì bạn nghe được…" aria-label="Bản chép của bạn"></textarea><div class="line dictCheck"></div><p aria-live="polite"></p><div class="diff"></div><details><summary>Xem lời thoại gốc</summary><p></p></details><div class="grid"></div>'
 $('body').append(panel)
 const get=s=>panel.querySelector(s),text=get('textarea'),slider=get('input'),status=get('p')
 get('b').textContent=label(t)+' · Part '+r.part
 get('details p').textContent=r.script
 slider.min=a;slider.max=b;slider.value=a
 text.value=saved.draft||'';text.maxLength=Math.max(800,r.script.length*2)
 text.oninput=()=>{change(k,{draft:text.value});status.textContent='';get('.diff').replaceChildren()}
 const audio=clip=new Audio(r.file);audio.preload='metadata'
 let repeat=false,speed=1
 let pending=a
 const position=()=>pending??audio.currentTime
 function draw(){const t=Math.max(a,Math.min(b,position()));slider.value=t;get('output').textContent=clock(t-a)+' / '+clock(b-a)}
 function seek(t){pending=Math.min(b,Math.max(a,t));if(audio.readyState){audio.currentTime=pending;pending=null}draw()}
 async function startAudio(){
  if(position()<a||position()>=b-.04)seek(a)
  audio.playbackRate=speed;dispatchEvent(new Event('mochiStudy'))
  try{await audio.play()}catch(e){if(e.name!=='AbortError'&&audio===clip)status.textContent='Chưa phát được đoạn nghe. Hãy thử lại.'}
 }
 const playBtn=btn('▶ Nghe',()=>audio.paused?startAudio():audio.pause())
 const repeatBtn=btn('↻ Lặp',()=>{repeat=!repeat;repeatBtn.classList.toggle('on',repeat)})
 const rateBtn=btn('1×',()=>{speed=({1:.75,.75:.5,.5:.9,.9:1})[speed];audio.playbackRate=speed;rateBtn.textContent=speed+'×'})
 get('.dictControls').append(playBtn,btn('↶ 3s',()=>{seek(position()-3);startAudio()}),repeatBtn,rateBtn,btn('Từ đầu',()=>{seek(a);startAudio()}))
 audio.onloadedmetadata=()=>seek(pending??a)
 audio.onplay=()=>playBtn.textContent='Ⅱ Dừng'
 audio.onpause=()=>playBtn.textContent='▶ Nghe'
 slider.oninput=()=>seek(+slider.value)
 function finish(){if(repeat){seek(a);startAudio()}else{audio.pause();seek(a)}}
 audio.onended=finish
 ticker=setInterval(()=>{if(!audio.paused){if(audio.currentTime>=b)finish();else draw()}},45);draw()
 function grade(){
  if(!tokens(text.value).length){status.textContent='Hãy nhập bản chép trước khi kiểm tra.';return}
  audio.pause();const score=compare(words,tokens(text.value),get('.diff'))
  const old=read()[k]||{}
  change(k,{best:Math.max(score,old.best||0),done:old.done||score===100})
  status.textContent=score===100?'100% · Đã chép đúng cả đoạn!':score+'% trùng khớp · Màu cam là từ còn thiếu, gạch ngang là từ thừa.'
  petMood(score===100?'win':'love')
 }
 get('.dictCheck').append(btn('Đối chiếu',grade,'primary'),btn('Chép lại',()=>{text.value='';text.oninput();get('details').open=false;seek(a);text.focus()}))
 text.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))grade()}
 get('.grid').append(btn('← Danh sách',()=>libraryDict()),btn('Về câu hỏi',()=>{stop();queue=null;go(i,j)}),btn('Đoạn tiếp →',()=>{
  const list=read(),ids=Object.keys(list).filter(x=>catalog.has(x)).reverse(),idx=ids.indexOf(k)
  const next=ids.slice(idx+1).concat(ids.slice(0,idx)).find(x=>!list[x].done)
  if(next)practice(next);else libraryDict()
 }))
}
})()

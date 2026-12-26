const $=id=>document.getElementById(id),date=r=>r.date.split('-').reverse().join('/'),draft=r=>'mochi-writing-'+r.id
function read(k){try{return localStorage.getItem(k)||''}catch{return ''}}
let cur,pool,target,seconds,end,pageNo
function tick(){
 if(end)seconds=Math.max(0,Math.ceil((end-Date.now())/1000))
 if(!seconds)end=0
 $('timer').textContent=seconds?(end?'Ⅱ ':'▶ ')+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Hết giờ'
}
$('reset').onclick=()=>{end=0;seconds=cur.task*1200;tick()}
$('timer').onclick=()=>{tick();end=end?0:Date.now()+seconds*1000;tick()}
setInterval(tick,500)
function count(){
 let n=($('essay').value.match(/[a-zA-Z0-9]+(?:[’'-][a-zA-Z0-9]+)*/g)||[]).length
 $('count').textContent=n+' / '+target+' từ'
 $('progress').max=target;$('progress').value=n
 $('result').replaceChildren()
 return n
}
$('essay').oninput=()=>{
 count()
 try{if($('essay').value.trim())localStorage.setItem(draft(cur),$('essay').value);else localStorage.removeItem(draft(cur));$('saved').textContent='Đã lưu trên máy ✓'}
 catch{$('saved').textContent='Chưa lưu được, hãy sao chép bài'}
}
function openTask(t,id){
 pool=bank.filter(r=>r.task===t)
 const nextTask=pool.find(r=>r.id===+id)||pool[0]
 if(nextTask===cur)return
 cur=nextTask
 target=t===1?150:250
 $('one').setAttribute('aria-pressed',t===1);$('two').setAttribute('aria-pressed',t===2)
 $('library').textContent='☷ Kho đề 2026 · '+pool.length
 $('kind').textContent=cur.cat+' · YouPass tạo '+date(cur)
 $('title').textContent=cur.title;$('question').textContent=cur.q
 $('source').href=cur.url;$('figure').hidden=!cur.img;$('missing').hidden=true
 $('chart').onerror=()=>{if(cur.img){$('missing').hidden=false;$('figure').hidden=true}}
 if(cur.img)$('chart').src=cur.img
 $('essay').value=read(draft(cur));$('saved').textContent=$('essay').value?'Đã mở nháp':'Tự lưu trên máy'
 count();$('reset').click()
 try{localStorage.setItem('lastWriting'+t,cur.id);localStorage.setItem('lastWriting',t)}catch{}
}
function select(t){if(cur?.task===t)return;openTask(t,read('lastWriting'+t))}
$('one').onclick=()=>select(1);$('two').onclick=()=>select(2)
$('next').onclick=()=>openTask(cur.task,pool[(pool.indexOf(cur)+1)%pool.length].id)
$('shuffle').onclick=()=>openTask(cur.task,pool[(pool.indexOf(cur)+1+Math.floor(Math.random()*(pool.length-1)))%pool.length].id)
$('figure').onclick=()=>{$('large').src=cur.img;$('zoom').showModal()}
function show(i=0){
 const a=pool.filter(r=>(!$('drafts').checked||read(draft(r)))&&(!$('type').value||r.cat===$('type').value)&&(r.id+' '+r.title+' '+r.q).toLowerCase().includes($('search').value.trim().toLowerCase()))
 pageNo=i;$('list').replaceChildren()
 for(let r of a.slice(i*6,i*6+6)){
  let b=document.createElement('button'),s=document.createElement('small')
  s.textContent=date(r)+' · '+r.cat+' · #'+r.id+(read(draft(r))?' · Có nháp':'')
  b.append(s,r.title);b.onclick=()=>{$('picker').close();openTask(cur.task,r.id)}
  $('list').append(b)
 }
 $('prev').disabled=!i;$('more').disabled=(i+1)*6>=a.length
 $('page').textContent=a.length?(i+1)+' / '+Math.ceil(a.length/6)+' · '+a.length+' đề':'Không có đề phù hợp'
}
$('library').onclick=()=>{
 $('which').textContent='Task '+cur.task+' · 2026'
 $('search').value='';$('drafts').checked=false
 $('type').replaceChildren(new Option('Mọi dạng đề',''),...[...new Set(pool.map(r=>r.cat))].map(c=>new Option(c,c)))
 show();$('picker').showModal()
}
for(let id of ['search','drafts','type'])$(id).oninput=()=>show()
$('prev').onclick=()=>show(pageNo-1);$('more').onclick=()=>show(pageNo+1)
$('grade').onclick=()=>{
 const n=count(),r=$('result'),t=cur.task,m=measure(cur.q,$('essay').value)
 function line(title,msg){let p=document.createElement('p'),b=document.createElement('b');b.textContent=title;p.append(b,document.createElement('br'),msg);r.append(p)}
 if(n<target*.6)return line('Chưa đủ dữ liệu để ước tính','Viết thêm ít nhất '+(Math.ceil(target*.6)-n)+' từ để chấm thử. Mục tiêu của bài là '+target+' từ.')
 if(m.copy||m.unique<.7||m.distinct<n*.19||m.english<n*.06||m.f[1]<3)return line('Chưa thể chấm đáng tin cậy','Hãy diễn đạt lại đề bằng lời của bạn, viết thành các câu tiếng Anh hoàn chỉnh và tránh lặp đoạn.')
 const sum=[0,0,0,0]
 for(let tree of forests[t]){
  let z=tree
  while(Array.isArray(z[2]))z=m.f[z[0]]<=z[1]?z[2]:z[3]
  z.forEach((v,i)=>sum[i]+=v/forests[t].length)
 }
 const band=v=>(Math.round(v*2)/2).toFixed(1)
 line('Band tham khảo · '+band(sum.reduce((a,b)=>a+b)/4),(n<target?'Còn thiếu '+(target-n)+' từ. ':'')+'Sai lệch trung bình trên mẫu thử khoảng 1 band. Hãy tự đối chiếu nội dung với đề.')
 const tips=[!m.hits&&m.key.length?'Ít từ khóa trùng với đề. Kiểm tra xem bạn đã trả lời đúng trọng tâm chưa.':t===1?(!m.overview?'Bổ sung phần tổng quan nêu hai đặc điểm nổi bật nhất.':'Đối chiếu từng chi tiết với hình và làm rõ điểm khác biệt chính.'):(!m.example?'Thêm ví dụ cụ thể để minh họa luận điểm.':'Đối chiếu từng yêu cầu của đề với luận điểm và ví dụ của bạn.'),
 m.par<3?'Tách phần mở, thân và kết hoặc tổng quan thành các đoạn riêng.':!m.connect?'Làm rõ quan hệ nguyên nhân hoặc đối lập giữa các ý.':'Kiểm tra xem mỗi đoạn có một ý chính xuyên suốt không.',
 m.distinct/n<.4?'Rà lại những từ lặp nhiều và thay bằng cụm từ phù hợp ngữ cảnh.':'Kiểm tra kết hợp từ và sắc thái của các động từ chính.',
 m.errors?'Có dấu hiệu cần kiểm tra viết hoa, mạo từ, dấu câu hoặc hòa hợp chủ ngữ và động từ.':m.sub<2?'Thử nối hai ý liên quan bằng mệnh đề phụ.':'Rà soát thì động từ và dấu câu trong các câu dài.']
 ;[t===1?'Task Achievement':'Task Response','Coherence & Cohesion','Lexical Resource','Grammatical Range & Accuracy'].forEach((label,i)=>line(label+' · '+band(sum[i]),tips[i]))
 r.scrollIntoView({block:'nearest'})
}
select(read('lastWriting')==='2'?2:1)

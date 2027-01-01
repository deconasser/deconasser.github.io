(()=>{
 const button=btn('✨ Nâng cấp từ vựng',()=>location.href='vocabulary.html')
 button.id='upgrade'
 document.querySelector('.journey').append(button)
 function jump(){
  if(location.hash==='#upgrade')location.replace('vocabulary.html'+location.search)
 }
 window.addEventListener('hashchange',jump)
 jump()
})()
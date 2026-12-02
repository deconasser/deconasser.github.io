const links=[...document.querySelectorAll('.nav a')];
const sections=links.map(a=>document.querySelector(a.hash));
function updateNavigation(){let current=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<=170)current=section;if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)current=sections.at(-1);for(const link of links){const active=link.hash==='#'+current.id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}}
addEventListener('scroll',updateNavigation,{passive:true});addEventListener('resize',updateNavigation);updateNavigation();
document.querySelector('#year').textContent=new Date().getFullYear();
const dialog=document.querySelector('.lightbox');
let opener;
for(const button of document.querySelectorAll('.figure-button'))button.addEventListener('click',()=>{opener=button;dialog.querySelector('img').src=button.dataset.figure;dialog.querySelector('img').alt=button.dataset.title+' — main figure';dialog.querySelector('.lightbox-caption').textContent=button.dataset.title;dialog.showModal();document.body.style.overflow='hidden'});
document.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{document.body.style.overflow='';opener?.focus()});

(()=>{
const all=s=>[...document.querySelectorAll(s)]
const observer=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
 if(isIntersecting){target.classList.add('arrived');observer.unobserve(target)}
}),{threshold:.08})
all('.news-item').forEach(x=>observer.observe(x))
})()


function measure(q,e){
 const words=s=>s.toLowerCase().match(/[a-z]+(?:['’-][a-z]+)*|\d+(?:\.\d+)?/g)||[]
 const w=words(e),p=words(q),n=w.length||1,u=new Set(w),sent=e.split(/[.!?]+(?:\s|$)/).filter(x=>x.trim()),m=sent.length||1
 const count=r=>(e.match(r)||[]).length
 const errors=count(/\s+[,.;]|[,.!?][a-zA-Z]|[.!?]\s+[a-z]|\bi\b|\b(?:they|we|people|you) (?:is|has|was)\b|\b(?:it|he|she) (?:are|have|were)\b|\ba [aeiou][a-z]+|\b([a-z]+) \1\b/g)
 const lens=sent.map(s=>words(s).length),par=e.trim().split(/\n+/).filter(s=>s.trim()).length
 const variety=w.filter(x=>x.length>=7).length/n
 const connect=count(/\b(however|although|whereas|therefore|while|despite|moreover|furthermore|in contrast|consequently|as a result|nevertheless|in addition|on the other hand|by contrast|similarly)\b/gi)
 const sub=count(/\b(that|which|whose|who|if|when|unless|since|because|as|while|where|although|though)\b/gi)
 const overview=count(/\b(overall|in summary|in general|generally|it is clear|on the whole|broadly)\b/gi)
 const stance=count(/\b(i believe|my view|my opinion|i agree|i disagree|i think|i would argue|i strongly|i support|i favour|i consider)\b/gi)
 const example=count(/\b(for example|for instance|such as|to illustrate)\b/gi)
 const key=p.filter(x=>x.length>4&&!/^(should|would|people|their|there|these|those|which|about|below|shows|think|agree|disagree|opinion|views|discuss|following|information|extent|summarise|relevant|features|comparisons)$/.test(x))
 const hits=key.filter(x=>w.some(y=>y.startsWith(x.slice(0,5)))).length
 const unique=new Set(sent.map(s=>s.trim().toLowerCase())).size/m
 const data=count(/\d+|%/g)
 const english=count(/\b(a|the|in|of|to|it|with|from|for|this|that|is|are|on|was|and|as|by|at|an|be|or|has|have)\b/gi)
 const f=[n,m,par,n/m,Math.max(0,...lens),lens.filter(x=>x>35).length/m,u.size,u.size/n,variety,w.join('').length/n,errors/n,errors,connect,sub/m,overview,stance,example,hits/(key.length||1),unique,data,english/n,count(/,/g)/m,count(/[;:]/g),count(/\b(the|a|an)\b/gi)/n,count(/\b(was|were|been|being|is|are)\b/gi)/n,count(/\b(than|compared|higher|lower|more|less|most|least|between|respectively)\b/gi),count(/\b(in conclusion|to sum up|to conclude)\b/gi),new Set(w.filter(x=>x.length>7)).size,count(/\b[A-Z][a-z]/g)/m,count(/[.!?]/g),w.filter(x=>p.includes(x)).length/n]
 return {f,par,errors,connect,sub,overview,stance,example,hits,key,unique,data,english,n,distinct:u.size,copy:w.join(' ').includes(p.join(' '))&&p.length>12}
}
if(typeof module!=='undefined')module.exports=measure

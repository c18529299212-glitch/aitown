'use strict'
;(()=>{
 const root=document.getElementById('token-tool')
 if(!root)return
 const en=document.documentElement.lang==='en'
 const models=JSON.parse(root.dataset.models)
 const text=document.getElementById('token-text'),out=document.getElementById('token-output'),calls=document.getElementById('token-calls'),stats=document.getElementById('token-stats'),tbody=document.getElementById('token-rows')
 function estimate(s){
  const cjk=(s.match(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/g)||[]).length
  const rest=s.replace(/[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/g,'')
  const words=(rest.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)||[]).length
  const digits=(rest.match(/\d/g)||[]).length
  const punct=(rest.match(/[^\sA-Za-z\d]/g)||[]).length
  const cjkTokens=Math.ceil(cjk*0.8),enTokens=Math.ceil(words*1.33+digits*0.5+punct*0.5)
  return {chars:[...s].length,cjk,cjkTokens,enTokens,total:cjkTokens+enTokens}
 }
 function update(){
  const e=estimate(text.value),output=Math.max(0,out.valueAsNumber||0),count=Math.max(1,calls.valueAsNumber||1)
  stats.textContent=en?`${e.chars} characters · Chinese ~${e.cjkTokens} tokens · English/other ~${e.enTokens} tokens · total ~${e.total} tokens per call`
   :`${e.chars} 字符 · 中文约 ${e.cjkTokens} Token · 英文及其他约 ${e.enTokens} Token · 每次输入共约 ${e.total} Token`
  const priced=models.map(m=>({m,q:textQuote(m,{input:Math.max(1,e.total),output,count},en)}))
   .sort((a,b)=>(a.q.total??1e18)-(b.q.total??1e18)).slice(0,12)
  tbody.innerHTML=priced.map(({m,q})=>`<tr><th scope="row">${m.name.replace(/[<>&"]/g,'')}</th><td>${costAmount(q.rate.input)}</td><td>${costAmount(q.rate.output)}</td><td>${q.error||costAmount(q.total)}</td></tr>`).join('')
 }
 for(const el of [text,out,calls])el.addEventListener('input',update)
 update()
})()

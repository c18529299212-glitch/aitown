'use strict'
;(()=>{
 const root=document.getElementById('calculator')
 if(!root)return
 const en=document.documentElement.lang==='en'
 const models=JSON.parse(root.dataset.models)
 const fields=[...root.querySelectorAll('input')]
 const presets=[...root.querySelectorAll('button')]
 const bars=root.querySelectorAll('.tg-bar')
 const rows=document.querySelectorAll('#rates tbody tr')
 const alert=document.getElementById('cost-error')
 function update(){
  const valid=fields.every(f=>f.validity.valid&&Number.isSafeInteger(f.valueAsNumber))
  const key=fields.map(f=>f.valueAsNumber).join(',')
  for(const button of presets)button.setAttribute('aria-pressed',valid&&button.dataset.values===key?'true':'false')
  for(const f of fields)f.setAttribute('aria-invalid',String(!f.validity.valid))
  alert.textContent=valid?'':en?'Use whole numbers from 1 to 10 million tokens and up to 100 million calls. The last valid results are shown.':'请输入正整数，单次输入输出各不超过 1,000 万，请求次数不超过 1 亿。下方保留上次有效结果。'
  if(!valid)return
  const work=Object.fromEntries(fields.map(f=>[f.name,f.valueAsNumber]))
  const quotes=models.map(m=>textQuote(m,work,en))
  const max=Math.max(...Array.from(bars,b=>quotes[b.dataset.index].total||0),1e-10)
  for(const bar of bars){
   const q=quotes[bar.dataset.index]
   bar.querySelector('i').style.width=100*(q.total||0)/max+'%'
   bar.querySelector('b').textContent=q.error||costAmount(q.total)
  }
  const tbody=rows[0]?.parentNode
  ;[...rows].sort((x,y)=>{const a=quotes[x.dataset.index],b=quotes[y.dataset.index];return (a.error?Infinity:a.total)-(b.error?Infinity:b.total)}).forEach(row=>tbody.append(row))
  rows.forEach(row=>{
   const q=quotes[row.dataset.index]
   row.cells[1].textContent=costAmount(q.rate.input)
   row.cells[2].textContent=costAmount(q.rate.output)
   row.cells[3].textContent=q.error||costAmount(q.total)
  })
 }
 for(const f of fields){
  f.disabled=false
  f.addEventListener('input',update)
 }
 for(const button of presets)button.addEventListener('click',()=>{
  const values=button.dataset.values.split(',')
  fields.forEach((f,i)=>f.value=values[i])
  update()
 })
 root.querySelector('.tg-presets').hidden=false
 update()
})()

'use strict'
;(()=>{
 const root=document.getElementById('tool-filter')
 if(!root)return
 const en=document.documentElement.lang==='en'
 const search=document.getElementById('tool-search'),price=document.getElementById('tool-price')
 const count=document.getElementById('tool-count'),empty=document.getElementById('tool-empty')
 const chips=[...root.querySelectorAll('.tool-chip')]
 const cards=[...document.querySelectorAll('.tool-card')]
 const groups=[...document.querySelectorAll('.tool-group')]
 let cat='all'
 function update(){
  const q=search.value.trim().toLowerCase()
  const [lo,hi]=price.value==='all'?[0,1e9]:price.value.split('-').map(Number)
  let shown=0
  for(const card of cards){
   const p=parseFloat(card.dataset.price||'0')
   const ok=(cat==='all'||card.dataset.cat===cat)&&p>=lo&&(hi>=9999?p>50:p<=hi)&&(!q||card.dataset.search.includes(q))
   card.hidden=!ok
   if(ok)shown++
  }
  for(const g of groups)g.hidden=![...g.querySelectorAll('.tool-card')].some(c=>!c.hidden)
  count.textContent=en?shown+' of '+cards.length+' tools':'显示 '+shown+' / '+cards.length+' 个工具'
  empty.hidden=shown>0
 }
 for(const chip of chips)chip.addEventListener('click',()=>{
  cat=chip.dataset.cat
  for(const c of chips)c.setAttribute('aria-pressed',String(c===chip))
  update()
 })
 search.addEventListener('input',update)
 price.addEventListener('change',update)
 update()
})()

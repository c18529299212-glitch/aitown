'use strict'
;(()=>{
 const root=document.getElementById('tool-filter')
 if(!root)return
 const en=document.documentElement.lang==='en'
 const search=document.getElementById('tool-search'),price=document.getElementById('tool-price')
 const count=document.getElementById('tool-count'),empty=document.getElementById('tool-empty')
 const clear=document.getElementById('tool-clear')
 const chips=[...root.querySelectorAll('.tool-chip')]
 const cards=[...document.querySelectorAll('.tool-card')]
 const groups=[...document.querySelectorAll('.tool-group')]
 // Single filter state. Default (no URL params) is unfiltered: all tools.
 // "All" and "Clear filters" reset category, price and search together.
 let cat='all'
 function syncUrl(){
  try{
   const url=new URL(location.href)
   if(cat==='all')url.searchParams.delete('cat');else url.searchParams.set('cat',cat)
   if(price.value==='all')url.searchParams.delete('price');else url.searchParams.set('price',price.value)
   const q=search.value.trim()
   if(q)url.searchParams.set('q',q);else url.searchParams.delete('q')
   history.replaceState(history.state,'',url.pathname+url.search+url.hash)
  }catch{}
 }
 function update(){
  const q=search.value.trim().toLowerCase()
  const allPrices=price.value==='all'
  const [lo,hi]=allPrices?[0,Infinity]:price.value.split('-').map(Number)
  let shown=0
  for(const card of cards){
   const p=parseFloat(card.dataset.price||'0')
   const ok=(cat==='all'||card.dataset.cat===cat)&&(allPrices||(p>=lo&&(hi>=9999?p>50:p<=hi)))&&(!q||card.dataset.search.includes(q))
   card.hidden=!ok
   if(ok)shown++
  }
  for(const g of groups)g.hidden=![...g.querySelectorAll('.tool-card')].some(c=>!c.hidden)
  count.textContent=en?shown+' of '+cards.length+' tools':'显示 '+shown+' / '+cards.length+' 个工具'
  empty.hidden=shown>0
  for(const c of chips)c.setAttribute('aria-pressed',String(c.dataset.cat===cat))
  syncUrl()
 }
 function reset(){
  cat='all';search.value='';price.value='all';update()
 }
 for(const chip of chips)chip.addEventListener('click',()=>{
  if(chip.dataset.cat==='all'){reset();return}
  cat=chip.dataset.cat;update()
 })
 if(clear)clear.addEventListener('click',reset)
 search.addEventListener('input',update)
 price.addEventListener('change',update)
 // Restore a shared/bookmarked filter from the URL; anything unknown is ignored.
 try{
  const params=new URLSearchParams(location.search)
  const wanted=params.get('cat')
  if(wanted&&chips.some(c=>c.dataset.cat===wanted))cat=wanted
  const wantedPrice=params.get('price')
  if(wantedPrice&&[...price.options].some(o=>o.value===wantedPrice))price.value=wantedPrice
  const wantedQuery=params.get('q')
  if(wantedQuery)search.value=wantedQuery
 }catch{}
 update()
})()

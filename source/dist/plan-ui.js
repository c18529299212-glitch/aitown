'use strict'
// One interactive board per page. Keep comparison choices local to this visit.
const subscriptionsUI=(()=>{
 const state={active:true,group:'all',brand:'all',sort:'brand',selections:{personal:[],team:[]}}
 const html=en=>renderPlans(en,state)
 function showPrices(block,expanded){
   if(!block)return
   block.querySelector('[data-sp-jump]').setAttribute('aria-expanded',String(expanded))
   block.querySelector('.sp-matrix-scroll').hidden=!expanded
 }
 function reveal(block){
   showPrices(block,true)
   block?.scrollIntoView({block:'start'})
   block?.focus({preventScroll:true})
 }
 function update(target,focus){
   const root=target.closest('.subscription-board')
   if(!root)return
   const open=root.querySelector('.sp-method')?.open
   const before=target.getBoundingClientRect().top
   const scroll=new Map([...root.querySelectorAll('[data-sp-panels],.sp-matrix-scroll')].map(el=>[
     el.dataset.spPanels||'compare-'+el.closest('[data-sp-compare]').dataset.spCompare,el.scrollLeft
   ]))
   const template=document.createElement('template')
   template.innerHTML=html(root.dataset.spLang==='en')
   const next=template.content.firstElementChild
   if(open)next.querySelector('.sp-method').open=true
   // Keep open comparisons in the other section, and when removing a column.
   for(const button of root.querySelectorAll('[data-sp-jump][aria-expanded=true]')){
     if(target.dataset.spPick&&target.dataset.spSection===button.dataset.spSection)continue
     showPrices(next.querySelector('[data-sp-compare="'+button.dataset.spSection+'"]'),true)
   }
   root.replaceWith(next)
   for(const el of next.querySelectorAll('[data-sp-panels],.sp-matrix-scroll')){
     const key=el.dataset.spPanels||'compare-'+el.closest('[data-sp-compare]').dataset.spCompare
     if(scroll.get(key))el.scrollLeft=scroll.get(key)
   }
   const anchor=next.querySelector(focus)||next.querySelector('[data-sp-group][aria-pressed="true"]')
   anchor?.focus({preventScroll:true})
   if(anchor&&(anchor.getBoundingClientRect().left<0||anchor.getBoundingClientRect().right>window.innerWidth))
     anchor.scrollIntoView({inline:'nearest',block:'nearest'})
   if(target.hasAttribute('data-sp-pick')&&anchor){
     window.scrollBy(0,anchor.getBoundingClientRect().top-before)
     const toolbar=anchor.closest('.sp-picker').previousElementSibling
     if(toolbar.matches('.sp-result')&&toolbar.getBoundingClientRect().top<70&&anchor.getBoundingClientRect().bottom-toolbar.getBoundingClientRect().top<window.innerHeight-84)
       toolbar.scrollIntoView({block:'start'})
   }else if(anchor&&target.hasAttribute('data-sp-clear'))anchor.scrollIntoView({block:'center',inline:'nearest'})
   else if(anchor&&(anchor.getBoundingClientRect().bottom<0||anchor.getBoundingClientRect().top>window.innerHeight))anchor.scrollIntoView({block:'center'})
 }
 document.addEventListener('keydown',e=>{
   const panel=e.target
   if(!panel.matches?.('.sp-panels,.sp-matrix-scroll')||e.altKey||e.ctrlKey||e.metaKey)return
   const offset={'ArrowLeft':-1,'ArrowRight':1}[e.key]
   if(!offset||panel.scrollWidth<=panel.clientWidth)return
   e.preventDefault()
   const column=panel.querySelector('.tg-plan,th[data-sp-key]')
   const gap=parseFloat(getComputedStyle(panel).columnGap)||0
   panel.scrollLeft+=offset*(column.getBoundingClientRect().width+gap)
 })
 document.addEventListener('change',e=>{
   const key=e.target.dataset?.spSelect
   if(!['sort','brand'].includes(key))return
   state[key]=e.target.value
   update(e.target,'[data-sp-select="'+key+'"]')
 })
 document.addEventListener('click',e=>{
   const shortcut=e.target.closest('[data-sp-to]')
   if(shortcut?.dataset.spTo){
     const card=shortcut.closest('.sp-picker').querySelector('.tg-plan[data-sp-brand="'+shortcut.dataset.spTo+'"]')
     const rail=card.parentElement
     rail.scrollLeft+=card.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-card.offsetWidth)/2
     card.querySelector('[data-sp-pick]').focus({preventScroll:true})
     return
   }
   const btn=e.target.closest('[data-sp-group],[data-sp-pick],[data-sp-clear],[data-sp-remove],[data-sp-jump]')
   if(!btn)return
   const {spGroup,spPick,spRemove,spClear,spSection}=btn.dataset
   const keys=state.selections[spSection]
   const firstPick='[data-sp-section="'+spSection+'"][data-sp-pick]'
   const last=keys?.at(-1)
   const returnTo=()=>last&&btn.closest('.subscription-board')?.querySelector('[data-sp-pick="'+last+'"]')?'[data-sp-pick="'+last+'"]':firstPick
   const scope='[data-sp-compare="'+spSection+'"]'
   if(btn.hasAttribute('data-sp-jump')){
     const out=btn.closest('.subscription-board').querySelector(scope)
     if(btn.getAttribute('aria-expanded')==='false')reveal(out)
     else{
       showPrices(out,false)
       const choice=btn.closest('.subscription-board').querySelector(returnTo())
       choice.scrollIntoView({block:'center',inline:'nearest'})
       choice.focus({preventScroll:true})
     }
     return
   }
   let focus='[data-sp-group][aria-pressed="true"]'
   if(spGroup){
     state.group=spGroup
   }else if(spPick){
     if(keys.includes(spPick))state.selections[spSection]=keys.filter(k=>k!==spPick)
     else if(keys.length<4)keys.push(spPick)
     else{
       const block=btn.closest('.subscription-board').querySelector(scope)
       reveal(block)
       return
     }
     focus='[data-sp-pick="'+spPick+'"]'
   }else if(spRemove){
     const remaining=keys.filter(k=>k!==spRemove)
     state.selections[spSection]=remaining
     const neighbor=remaining[Math.min(keys.indexOf(spRemove),remaining.length-1)]
     focus=neighbor?'[data-sp-remove="'+neighbor+'"]':returnTo()
   }else if(spClear!==undefined){
     state.selections[spSection]=[]
     focus=returnTo()
   }
   update(btn,focus)
 })
 // The static guides already contain the full price list for readers without JS.
 const serverBoard=document.querySelector('.subscription-board[data-static]')
 if(serverBoard?.dataset?.spLang){
   serverBoard.outerHTML=html(serverBoard.dataset.spLang==='en')
   function openSection(){
     const section=document.getElementById?.(location.hash.slice(1))
     if(!section?.matches('details:is(#plan-references,#cases,#subscription-or-api)'))return
     section.open=true
     section.scrollIntoView({block:'start'})
   }
   openSection()
   if(typeof window!=='undefined')window.addEventListener('hashchange',openSection)
 }
 return {html}
})()

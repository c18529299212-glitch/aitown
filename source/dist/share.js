// Share only a reader permalink. Never relay the viewing host, query or fragment.
;(()=>{
 const root=document.documentElement
 root.setAttribute('data-sharing',typeof globalThis.navigator?.share==='function'?'native':'copy')
 document.addEventListener('click',async event=>{
  const button=event.target.closest('button[data-copy],button[data-share]')
  if(!button)return
  const path=button.dataset.copy||button.dataset.share
  if(!/^\/(?:feed-(?:en|zh)\.xml$|(?:en|zh)\/(?:news|project|model|edition)\/)/.test(path))return
  const url=new URL(path,'https://aitown.work')
  if(url.origin!=='https://aitown.work')return
  const href=url.origin+url.pathname
  const en=root.lang==='en',holder=button.parentElement
  holder.querySelector('[data-manual-copy]')?.remove()
  if(button.dataset.share){
   try{
    await navigator.share({title:document.querySelector('h1')?.textContent||document.title,url:href})
    return
   }catch(error){
    if(error?.name==='AbortError')return
   }
  }else{
   try{
    await navigator.clipboard.writeText(href)
    const label=button.textContent
    button.textContent=en?'Copied':'已复制'
    button.disabled=true
    setTimeout(()=>{button.disabled=false;button.textContent=label},1800)
    return
   }catch{}
  }
  if(!button.isConnected)return
  const label=document.createElement('label'),input=document.createElement('input')
  label.dataset.manualCopy='1'
  label.textContent=en?'Select and copy the link':'请手动复制链接'
  input.readOnly=true
  input.value=href
  label.append(input)
  holder.append(label)
  input.focus()
  input.select()
 })
})()

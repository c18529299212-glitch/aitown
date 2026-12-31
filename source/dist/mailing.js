'use strict'
const signalistInbox=(()=>{
 function feeds(){
  const rows=(en?['en','zh']:['zh','en']).map(lang=>{
    const url='/feed-'+lang+'.xml',label=lang==='en'?'English':'简体中文'
    return '<div class="feed-copy"><a href="'+url+'">'+label+' RSS ↗</a><button data-copy="'+url+'" aria-live="polite">'+t('复制地址','Copy URL')+'</button></div>'
  })
  return '<section class="rss-options"><h1>'+t('订阅早晚报','Follow the briefings')+'</h1><p>'+t('在 RSS 阅读器中添加下方链接，可收到已发布的早晚报。也可以在下方订阅邮件。','Add a feed to your RSS reader, or subscribe by email below.')+'</p>'+rows.join('')+'</section>'
 }
 const choice=()=>location.hash.match(/^#subscribe\/(confirm|delete)\/([a-f0-9]{64}\.[a-f0-9]{64})$/)
 const language=()=>t('zh','en')
 const dropdown=(name,entries)=>'<select name="'+name+'">'+entries.map(([value,label])=>'<option value="'+value+'"'+(value===language()?' selected':'')+'>'+label+'</option>').join('')+'</select>'
 function pageView(){
  const action=choice()?.[1]
  const caption=action==='delete'?t('退订并删除资料','Unsubscribe and erase data'):action?t('确认邮件订阅','Confirm subscription'):t('订阅 AI 早晚报','Subscribe to the AI briefing')
  document.title=caption+' · Aitown'
  const form='<form id="mail-form" method="post" action="#subscribe" autocomplete="off">'+
   '<label>'+t('邮件语言','Email language')+dropdown('lang',[['zh','简体中文'],['en','English']])+'</label>'+
   '<label>'+t('接收频率','Delivery')+dropdown('frequency',[['both',t('每日早晚各一期','Morning and evening')],['am',t('仅早报','Mornings only')],['pm',t('仅晚报','Evenings only')]])+'</label>'+
   '<fieldset disabled><label>'+t('邮箱地址','Email address')+'<input type="email" autocomplete="email" name="email" maxlength="254" required></label>'+
   '<label class="mail-check"><input type="checkbox" required name="consent"><span>'+t('我同意 Aitown 保存订阅资料，并通过 Resend 向我发送确认信和所选简报。','I agree to Aitown storing my subscription and sending confirmation and selected issues via Resend.')+'</span></label>'+
   '<button class="mail-primary" type="submit">'+t('发送确认信','Send confirmation')+'</button></fieldset></form>'
  const review='<p>'+ (action==='delete'?t('确认后会停止后续投递，并从本站删除邮箱和订阅偏好。已发送的邮件无法撤回。','This stops future delivery and removes your email and preferences from this site. Sent messages cannot be recalled.'):t('确认后将按申请时选择的语言和频率接收简报。非本人申请请直接关闭本页。','Confirm the language and delivery settings in your request. If you did not request this, close this page.'))+'</p><button class="mail-primary" id="mail-review" disabled>'+caption+'</button>'

  return '<div id="mail-page"><section class="mail-settings box"><div class="mail-logo" aria-hidden="true"><svg viewBox="0 0 38 30" fill="none" stroke="currentColor" stroke-width="2" width="32"><rect x="2" y="3" rx="4" width="34" height="24"/><path d="M3 6l16 12L35 6"/></svg></div><h1>'+caption+'</h1>'+
   '<div id="mail-status" role="status">'+t('正在检查投递服务…','Checking mail service…')+'</div>'+(action?review:form)+
   '<p id="mail-result" role="status"></p><details><summary>'+t('确认、变更与隐私','Confirmation, changes and privacy')+'</summary>'+
   '<p>'+t('只有点击确认信并在本站确认才会订阅。确认链接 24 小时有效。更改偏好时重新提交同一邮箱，确认后生效。每小时最多申请一次。','Open the emailed link and confirm on this site within 24 hours. To change preferences, resubmit the same address and confirm again. One request per hour.')+'</p>'+
   '<p>'+t('本站在私有存储中保存邮箱、语言、频率、同意时间和投递状态，仅用于发信与防滥用。过期申请会在后续清理时移除。每封邮件底部都有退订删除入口，退订不影响邮件服务商依法保留的记录。','Private storage holds your address, language, frequency, consent times and delivery state for mailing and abuse prevention. Expired requests are cleared on subsequent cleanup. Every email includes a deletion link. Provider retention requirements still apply.')+'</p></details>'+
   '<a class="mail-back" href="#editions">'+t('浏览全部早晚报','Browse all briefings')+'</a></section>'+
   '<section class="mail-preview box"><div class="head"><h2>'+t('最新一期预览','Latest issue preview')+'</h2><button id="mail-save" disabled>'+t('导出 HTML','Download HTML')+'</button></div><p id="mail-hint"></p><iframe id="mail-frame" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" title="'+t('邮件预览','Email preview')+'"></iframe></section></div>'
 }
 function offline(lang){
  const issue=d.editions?.[0]
  if(!issue)return null
  const word=(x,k)=>esc((lang==='en'?x[k+'En']:x[k])||x[k]||'')
  const html='<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aitown</title></head><body style="background:#0e1820;color:#dceef5;font:16px/1.75 Arial;padding:24px;margin:auto;max-width:680px"><b style="color:#61f1d4">Aitown · '+esc(issue.key)+'</b><h1>'+word(issue,'title')+'</h1><p>'+word(issue,'lead')+'</p>'+issue.items.map(x=>'<h2>'+word(x,'title')+'</h2><p>'+word(x,'body')+'</p><p style="color:#addddd">'+word(x,'why')+'</p>'+(safeUrl(x.url)!=='#'?'<a style="color:#67f2da" href="'+safeUrl(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.source)+'</a>':'')).join('')+'<p>'+word(issue,'takeaway')+'</p></body></html>'
  return {key:issue.key,html}
 }
 async function api(path,payload){
  if(typeof fetch!=='function'||location.protocol==='file:')throw Error('offline')
  const res=await fetch('/api/mail/'+path,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000),...(payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})})
  const value=await res.json()
  if(!res.ok)throw Error(res.status===429?'limited':value.error)
  return value
 }
 async function init(){
  const root=document.getElementById('mail-page')
  if(!root?.querySelector||!root.isConnected)return
  const el=key=>root.querySelector('#mail-'+key),form=el('form'),review=el('review'),auth=choice()
  const result=el('result'),status=el('status')
  let previewID=0
  async function preview(){
   const ticket=++previewID,lang=form?.elements.lang.value||language()
   const save=el('save'),frame=el('frame'),hint=el('hint')
   save.disabled=true
   let data,local=false
   try{data=await api('preview?lang='+lang)}
   catch{data=offline(lang);local=true}
   if(ticket!==previewID||!root.isConnected)return
   if(!data?.html){
    hint.textContent=t('暂无可预览的简报。','No published briefing yet.')
    frame.hidden=true
    return
   }
   frame.hidden=false
   hint.textContent=data.key.slice(0,10)+' · '+(data.key.endsWith('pm')?t('晚报','Evening'):t('早报','Morning'))+' · '+(local?t('本地快照','Local snapshot'):t('不含个人资料','No personal data'))
   if(frame.classList?.contains('rss-issue')){
    const issue=d.editions.find(i=>i.key===data.key)||d.editions[0]
    frame.innerHTML='<a href="#editions/'+issue.key+'">'+esc(t(issue.title,issue.titleEn))+' →</a><p>'+esc(t(issue.lead,issue.leadEn))+'</p>'+
     issue.items.map(i=>'<p>'+esc(t(i.title,i.titleEn))+'</p>').join('')
   }else frame.srcdoc=data.html
   save.disabled=false
   save.onclick=()=>{
    const url=URL.createObjectURL(new Blob([data.html],{type:'text/html;charset=utf-8'}))
    const a=document.createElement('a')
    a.download='Aitown-'+data.key+'-'+lang+'.html';a.href=url;a.click()
    setTimeout(()=>URL.revokeObjectURL(url),3000)
   }
  }
  async function submit(button,path,payload){
   button.disabled=true
   result.textContent=t('正在处理…','Working…')
   try{
    const value=await api(path,payload)
    if(value.state==='requested'){
     result.textContent=t('已受理申请。请查收确认信，重复申请不会反复发信。确认前不会开通或更改订阅。','Request received. Check your inbox. Duplicate requests do not resend email. Confirm before any subscription or change takes effect.')
     form.elements.email.value='';form.elements.consent.checked=false
    }else if(value.state==='deleted'||value.state==='confirmed'){
     result.textContent=value.state==='deleted'?t('已退订，本站订阅资料已删除。','Unsubscribed. Your subscription data has been erased.'):t('已确认，订阅偏好已生效。','Confirmed. Your preferences are active.')
     if(auth&&root.isConnected){
      history.replaceState(null,'','#subscribe')
      review.hidden=true
     }
    }
   }catch(err){
    result.textContent=err.message==='limited'?t('申请过于频繁，请稍后重试。','Too many requests. Try again later.'):err.message==='invalid_link'?t('链接无效或已过期。请查看最新邮件。','Invalid or expired link. Check your latest email.'):err.message==='invalid'?t('请检查邮箱格式和订阅选项。','Check your email and preferences.'):t('未能确认请求成功，请稍后再试。','Unable to confirm success. Please try again later.')
   }finally{button.disabled=false}
  }
  if(form){
   form.elements.lang.onchange=preview
   form.onsubmit=e=>{
    e.preventDefault()
    const fields=form.elements
    if(!fields.consent.checked||el('form').querySelector('fieldset').disabled)return
    submit(form.querySelector('button'),'subscribe',{email:fields.email.value,frequency:fields.frequency.value,lang:fields.lang.value,consent:true})
   }
  }
  preview()
  let service
  try{service=await api('status')}catch{}
  if(!root.isConnected)return
  const ok=service?.enabled===true
  status.classList.toggle('mail-ready',ok)
  status.textContent=ok?t('投递服务已启用。订阅需验证邮箱。','Mail enabled. Email confirmation required.'):service?t('邮件投递尚未开启，可预览并导出简报。','Delivery is off. You can preview and export briefings.'):t('暂时无法连接邮件服务，仅可查看本地快照。','Mail service unavailable. Local preview only.')
  if(form)form.querySelector('fieldset').disabled=!ok
  if(review){
   review.disabled=!(ok||auth[1]==='delete'&&service)
   review.onclick=()=>submit(review,auth[1],{token:auth[2]})
  }
 }
 return {pageView,init}
})()
function mailingPage(){return signalistInbox.pageView()}
function initMailing(){return signalistInbox.init()}

function subscribeModule(context){
 const reset=context==='resets'
 return '<section class="sub-module box" data-sub-module><h2>'+(reset?t('额度重置了，邮件通知你','Get reset alerts by email'):t('订阅 AI 早晚报','Get the AI briefing by email'))+'</h2><p>'+(reset?t('Tibo 等厂商的重置预告和到账，汇总进早晚报发到你邮箱。免费，随时退订。','Reset previews and grants from Tibo and other providers, summarized in the morning and evening briefings. Free, unsubscribe anytime.'):t('每天早晚两期，双语，免费。确认后才开始投递，随时退订。','Morning and evening issues, bilingual and free. Delivery starts after you confirm. Unsubscribe anytime.'))+'</p>'+
 '<form class="sub-form"><label class="sub-email">'+t('邮箱地址','Email address')+'<input type="email" name="email" autocomplete="email" maxlength="254" required placeholder="you@example.com"></label>'+
 '<label class="sub-check"><input type="checkbox" name="consent" required><span>'+t('我同意 Aitown 保存订阅资料并发送确认信和简报。','I agree to Aitown storing my subscription and sending confirmation and briefings.')+'</span></label>'+
 '<button class="mail-primary" type="submit">'+t('发送确认信','Send confirmation')+'</button><p class="sub-result" role="status"></p></form></section>'
}
function initSubscribeModules(){
 document.querySelectorAll('[data-sub-module]').forEach(root=>{
  if(root.dataset.ready)return;root.dataset.ready='1'
  const form=root.querySelector('form'),result=root.querySelector('.sub-result'),button=form.querySelector('button')
  form.onsubmit=async e=>{
   e.preventDefault()
   if(!form.elements.consent.checked)return
   button.disabled=true;result.textContent=t('正在处理…','Working…')
   try{
    const res=await fetch('/api/mail/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.elements.email.value,frequency:'both',lang:t('zh','en'),consent:true})})
    const value=await res.json().catch(()=>({}))
    if(!res.ok)throw Error(res.status===429?'limited':value.error)
    result.textContent=t('已受理，请查收确认信，确认后开始投递。','Request received. Check your inbox and confirm to start delivery.')
    form.elements.email.value='';form.elements.consent.checked=false
   }catch(err){
    result.textContent=err.message==='limited'?t('申请过于频繁，请稍后重试。','Too many requests. Try again later.'):err.message==='invalid'?t('请检查邮箱格式。','Check your email address.'):t('未能确认请求成功，请稍后再试。','Unable to confirm success. Please try again later.')
   }finally{button.disabled=false}
  }
 })
}

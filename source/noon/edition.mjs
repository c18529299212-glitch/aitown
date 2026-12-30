// Apply the five checked guides to a working copy only. Never edit the raw feed.
import edition from './edition.json' with { type: 'json' }
export {edition}
export function sourceKey(url){
 const u=new URL(url)
 if(u.hostname==='help.openai.com'){
  const article=u.pathname.match(/\/articles\/(\d+)/)
  if(article)return 'help.openai.com/'+article[1]
 }
 if(u.hostname==='api-docs.deepseek.com'&&/^\/(?:zh-cn\/)?guides\/search\/?$/.test(u.pathname))return 'deepseek/search'
 if(['help.aliyun.com','www.alibabacloud.com'].includes(u.hostname)&&/^\/(?:help\/)?(?:zh|en)\/model-studio\/model-depreciation\/?$/.test(u.pathname))return 'bailian/deprecation'
 if(u.hostname==='developers.openai.com'&&/^\/ads\/bidding-and-budgets\/?$/.test(u.pathname))return 'openai/ads/bidding'
 return u.origin+u.pathname.replace(/\/$/,'')+u.search
}
export function addNoonGuides(d){
 const additions=[]
 for(const row of edition){
  const {key,id,title,titleEn,summary,summaryEn,source,sections,extraSources,resetId,focus,deck}=row
  const match=sourceKey(row.url)
  const same=d.news.filter(x=>x.source&&sourceKey(x.url)===match)
  if(same.length>1)throw new Error('More than one existing story for '+id)
  const old=same[0],url=old?.url||row.url
  const article={id:old?.id||id,source,url,title:titleEn,summary:summaryEn,kind:'company',channel:source.toLowerCase(),
   // This is the Aitown verification day, never the date a promotion started.
   time:'2026-12-26',checked:key==='bailian'?'2026-12-27':'2026-12-26',dateBasis:[row.dateBasis,row.dateBasisEn],
   noon:key,extraSources,...(resetId?{resetId}:{}),...(focus?{focus,deck}:{})}
  if(old)Object.assign(old,article)
  else additions.push(article)
  d.translations[url]={original:titleEn,title,titleEn,summary,summaryEn,sections}
 }
 d.news.unshift(...additions)
 return d
}

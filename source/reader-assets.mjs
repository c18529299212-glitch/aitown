import {createHash} from 'node:crypto'
import {runInNewContext} from 'node:vm'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function prepareReader(files,data){
 const paths={}
 runInNewContext(files['/paths.js'][1],paths)
 const url='https://aitown.work/'
 data=paths.publicNewsSnapshot(data)
 const hero=paths.homepageCovers(data)[0]
 const image=(hero&&paths.coverPath(hero))||'/art/sentinel.webp'
 const imageAlt=escape(paths.coverDescription(image,true,hero))
 const preload=paths.optimizedCover(image)||image
 let html=files['/index.html'][1]
 const scripts=[...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]).filter(x=>x!=='data.js')
 const styles=[...html.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m=>m[1])
 function bundle(names,ext){
  const contents=names.map(x=>files['/'+x][1]).join(ext==='js'?'\n;\n':'\n')
  const key='/reader-'+createHash('sha256').update(contents).digest('hex').slice(0,16)+'.'+ext
  files[key]=[files['/'+names[0]][0],contents]
  return key
 }
 const js=bundle(scripts,'js'),css=bundle(styles,'css')
 const link=x=>'<li><a href="/en/'+escape(paths.readingPath(x))+'">'+escape(data.translations[x.url]?.titleEn||x.titleEn||x.title)+'</a></li>'
 const links=[...data.editions.slice(0,2),...data.news.filter(x=>x.night||x.afternoon||x.morning||x.evening||x.noon),...(data.selectedProjects||[]),...paths.homepageNews(data).filter(x=>!x.night&&!x.afternoon&&!x.morning&&!x.evening&&!x.noon&&x.kind!=='community').slice(0,6)]
 const meta=`<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${url}en/">
<link rel="alternate" hreflang="zh" href="${url}zh/">
<link rel="alternate" hreflang="x-default" href="${url}">
<link rel="preload" as="image" href="${escape(preload)}"${preload.endsWith('.webp')?' type="image/webp"':''} fetchpriority="high">
<script>document.documentElement.classList.add("js")</script><style>.js .launch-news{display:none}</style>
<link rel="stylesheet" href="${css}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Aitown">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="zh_CN">
<meta property="og:title" content="Aitown | Daily AI news and model rankings">
<meta property="og:description" content="Read AI briefings, compare models and find open-source projects to try.">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${url.slice(0,-1)+escape(image)}">
<meta property="og:image:alt" content="${imageAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${url.slice(0,-1)+escape(image)}">
<meta name="twitter:image:alt" content="${imageAlt}">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization","@id":"${url}#organization","name":"Aitown","url":"${url}","email":"ads@aitown.work","description":"Bilingual AI intelligence: daily briefings, model and GitHub rankings, subscription price comparison and usage-reset tracking."},{"@type":"WebSite","@id":"${url}#website","name":"Aitown","url":"${url}","inLanguage":["en","zh"],"publisher":{"@id":"${url}#organization"}}]}</script>
<script defer src="/data.js"></script><script defer src="${js}"></script>`
 html=html.replace(/<link rel="stylesheet" href="[^"]+">/g,'').replace(/<script src="[^"]+"><\/script>/g,'').replace('<!-- reader metadata -->',()=>meta)
 const pricing=data.arena?.models?.length?'<a href="/en/api-cost/">API costs</a> · ':''
 const fallback=`<section class="box launch-news"><h1>Daily AI news and analysis</h1><p>Aitown tracks AI news, model rankings, GitHub projects, subscription prices and usage-limit resets in English and Chinese, with sources and verification dates.</p><ul>${links.map(link).join('')}</ul><nav><a href="/en/">English index</a> · <a href="/zh/" lang="zh-CN">中文目录</a> · ${pricing}<a href="/en/usage-resets/">Usage resets</a> · <a href="/en/subscriptions/">Compare subscriptions</a> · <a href="/en/models/">Model rankings</a> · <a href="/en/github/">GitHub rankings</a> · <a href="/en/tools/">AI tools directory</a> · <a href="/en/token-counter/">Token counter</a> · <a href="/en/guides/ai-subscription-prices/">Subscription price guide</a> · <a href="/en/about/">About</a> · <a href="/en/advertise/">Advertise</a></nav></section>`
 files['/index.html'][1]=html.replace('<div id="body"></div>',()=>'<div id="body">'+fallback+'</div>')
}

const byline=['alexgyurov','computeondemand','Latent.Space','rasengan0','Anthony Ha','amichail','Anthony Ha','shakermaker83','ksec','Brajeshwar','Brotikset','a_tsyganok','shaunatfe']
import {readFileSync} from 'node:fs'
const rows=JSON.parse(readFileSync(new URL('./news.json',import.meta.url)))
const links={
 2:[['https://www.goodfire.com/research/reward-hacking-activation-monitors','Goodfire 研究说明','Goodfire research']],
 3:[['https://www.govinfo.gov/content/pkg/BILLS-119hr11301ih/xhtml/BILLS-119hr11301ih.html','众议院提案原文','Introduced House bill']],
 6:[['https://www.science.org/doi/10.1126/science.ael6556','《科学》论文','Science paper']]
}
export function middaySources(d){
 for(const x of [...d.news,...d.archive]){
  const i=rows.findIndex(r=>r.url===x.url)
  if(i<0||d.translations[x.url]?.original!==x.title)continue
  const tr=d.translations[x.url]
  tr.sourceInfo={author:[byline[i]],published:x.time.slice(0,10),publishedUtc:x.time.slice(11,16)}
  if(links[i])tr.links=links[i]
  x.illustration=true
 }
 return d
}

// Prices are normalized once to USD per million tokens. Keep measurements
// distinct from catalogue prices: a routed request may use a different provider.
export async function collectArena(previous,read,now=Date.now()){
 const root='https://openrouter.ai/api/v1/models'
 const asof=new Date(now).toISOString()
 const vendors=['openai','anthropic','google','deepseek','qwen','moonshotai','x-ai','mistralai','meta-llama','minimax','z-ai','amazon','prime-intellect','meta','xiaomi','liquid']
 const positive=x=>Number.isFinite(x)&&x>0
 const price=x=>((typeof x==='string'&&x.trim())||typeof x==='number')&&positive(+x)?+(+x*1e6).toFixed(9):null
 function parse(m){
  const id=m.id||'',provider=id.split('/')[0],pr=m.pricing||{}
  const input=price(pr.prompt),output=price(pr.completion)
  const arch=m.architecture||{},formats=arch.input_modalities||[],params=m.supported_parameters||[]
  if(!/^[\w-]+\/[\w.-]+$/.test(id)||!vendors.includes(provider)||!input||!output||!positive(m.context_length))return null
  if(!formats.includes('text')||arch.output_modalities?.length!==1||arch.output_modalities[0]!=='text'||!Array.isArray(params))return null
  if(/cyber|embed|safety|moderation|guard|\btts\b|preview-free/i.test(id)||+pr.request>0)return null
  const tiers=[]
  let timed=false,unsupported=false
  for(const o of pr.overrides||[]){
   if(o.utc_days||o.utc_start!=null||o.utc_end!=null){timed=true;continue}
   if(positive(o.min_prompt_tokens)&&price(o.prompt)&&price(o.completion)){
    tiers.push({min:o.min_prompt_tokens,input:price(o.prompt),output:price(o.completion)})
   }else unsupported=true
  }
  const flags=['image','audio','video','file'].filter(k=>formats.includes(k))
  if(params.includes('tools'))flags.push('tools')
  if(params.includes('reasoning')||m.reasoning?.mandatory)flags.push('reasoning')
  if(params.includes('structured_outputs'))flags.push('json')
  if(m.is_open_weight===true)flags.push('open')
  const cap=m.top_provider?.max_completion_tokens
  const name=String(m.name||id).replace(/^[^:]{1,32}:\s*/,'').slice(0,80)
  return {id,provider,name,input,output,context:m.context_length,max:positive(cap)?cap:null,flags,
   tiers:tiers.sort((a,b)=>b.min-a.min),timed,unsupported,created:positive(m.created)?m.created:0}
 }
 try{
  const results=JSON.parse(await read('arena',root)).data
  const pool=[]
  for(const m of results){
   try{const x=parse(m);if(x)pool.push(x)}catch{/* skip malformed metadata */}
  }
  pool.sort((a,b)=>b.created-a.created||a.id.localeCompare(b.id))
  const grouped=vendors.map(v=>Array.from(new Map(pool.filter(x=>x.provider===v).map(x=>[x.id,x])).values()).slice(0,2))
  const models=[...grouped.map(g=>g[0]),...grouped.map(g=>g[1])].filter(Boolean)
  if(grouped.filter(g=>g.length).length<5||models.length<(previous?.models?.length||0)*.65)throw Error('Insufficient catalogue coverage')
  for(const m of models){
   const rate=m.tiers.find(x=>x.min<=10000)||m
   m.standard=+(rate.input*.01+rate.output*.001).toFixed(12)
  }
  // Fixed basket ranks, giving tied prices the same rank.
  const ranked=models.filter(m=>m.context>=11000&&(!m.max||m.max>=1000))
  for(const m of ranked)m.rank=1+ranked.filter(other=>other.standard<m.standard).length
  const history=(previous?.history||[]).filter(h=>h.date<asof.slice(0,10)&&Date.parse(h.date)>=Date.parse(asof.slice(0,10))-13*86400000)
  history.push({date:asof.slice(0,10),ranks:Object.fromEntries(ranked.map(m=>[m.id,m.rank]))})
  const queue=models.slice(0,7)
  async function sample(){
   while(queue.length){
    const m=queue.shift()
    try{
     const body=JSON.parse(await read('endpoint-'+m.provider,root+'/'+m.id+'/endpoints')).data
     const rates=body.endpoints.filter(row=>row.model_id===m.id&&row.status===0&&!row.service_tier)
      .map(row=>row.throughput_last_30m?.p50).filter(positive).sort((a,b)=>a-b)
     if(rates.length){
      const mid=(rates.length-1)/2
      m.speed=+(0.5*(rates[Math.floor(mid)]+rates[Math.ceil(mid)])).toFixed(2)
      m.samples=rates.length
     }
    }catch{/* A missing speed is not a zero and must not invalidate prices. */}
   }
  }
  await Promise.all([sample(),sample(),sample()])
  // P0-01: price ranking order is blended price (75% input + 25% output), low first.
  models.sort((a,b)=>(a.input*.75+a.output*.25)-(b.input*.75+b.output*.25)||a.input-b.input||a.name.localeCompare(b.name,'en'))
  return {asof,models,history,ok:true}
 }catch{
  return previous?.models?.length?{...previous,ok:false}:{ok:false,models:[],history:[],asof:''}
 }
}

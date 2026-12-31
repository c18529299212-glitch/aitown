// Aitown print series. Each subject is constructed from paths in a 400-unit studio.
// No external fonts, remote images, model calls or account data.
const printSubjects=[
 ['mask',/google\/gnm\b|face|avatar|human model|head model|deepfake/],
 ['storage',/deepseek-ai\/3fs|database|postgres|database|\bstorage\b|filesystem|retrieval|dossier|rag\b|dataset|archive/],
 ['film',/kimi-k3-2-flash|hollywood|animation|movie|video|cinema|youtube|film|moneyprinter/],
 ['price',/financial-services|financ|invest|trading|predict.*market|polymarket|econom|valuation|funding|billion|pricing|stock market|sales/],
 ['legal',/export|court|lawsuit|antitrust|copyright|polic(y|ies)|legislation|crypto war|regulat|legal|congress|ban(s|ned)?\b|\blaw\b/],
 ['review',/review|audit|proofread|verification|fact.check/],
 ['power',/power grid|data cent|renewabl|electric|energy|nuclear|solar|batter(y|ies)/],
 ['chip',/chip|nvidia|semiconductor|hardware|gpu|quantiz|inference|dflash|vllm|ollama|token.econom|inference|optimis|optimiza|esp32|silicon|cpu/],
 ['sound',/audio|speech|voice|sound|music|podcast|interview|talk with|fridman|dwarkesh/],
 ['scope',/biolog|science|scienti|pharma|discov|lab\b|proteins?|medicine|hospital|medical|health|drug|nurse|cancer|disease/],
 ['orbit',/space\b|universe|quantum|planet|astronom|physics|orbit|spacex|voyager|rocket/],
 ['shield',/cyber|safety|secur|privac|guard|protect|trust|garak|vulnerab|breach|reverse-api|openhack|sapper-v2|password|attack/],
 ['search',/search|brows|crawl|firecrawl|website|traffic|online|internet|web page|deep research|deer-flow/],
 ['book',/learn|school|teach|classroom|educat|course|book|from.scratch|guide |tutorial|lesson|paper\b|artex|research paper|student/],
 ['cube',/3d|gaussian|sand3d|game.anything|geometry|simulation|world model|genie|diffus/],
 ['pad',/games?|gamer|gta |minecraft|video.game|chess|esports/],
 ['camera',/image|vision|creati|photograph|camera|drawing|paint|picture|artwork|generative art|visual /],
 ['mobile',/phone|mobile|ios\b|android|devices?|apple watch|wearable/],
 ['robot',/robots?|robotic|microduck|humanoid|physical ai|drones?|automation|auto.?gpt|self.driv/],
 ['mail',/chat|messages?|social|whatsapp|discord|slack|email|assistant|prompts|companions?|muses?|conversation|community|tweet|reddit|mika|hermes-agent/],
 ['city',/offices?|compan(y|ies)|labor|business|workforce|jobs?|recruit|enterprise|employee|hiring|ceo|startups?|headquarters|founder|partnership/],
 ['palette',/design|interface|ui\b|ux\b|frontend|bootstrap|transitions.dev|html\b|cinetic|vitejs|graphic|figma|css|studio/],
 ['branch',/git(hub)?\b|version|commit|open.source|maintainer|repository|merge |pull request/],
 ['terminal',/codex|code|program|dev(elop)?er|software|programming|\.asm|sdk|cli\b|python|terminal|jcode|n8n|rtk-ai|caveman|ponytail|openultron|opens?hands/],
 ['stack',/skills?|toolkit|harness|workflows?|build|stack|apps?|framework|langchain|dify|paperclip|plugins?|tools/],
 ['graph',/agent|multi.?modal|graph|network|orchestrat|collective|system|memory|connect|pipeline/],
 ['language',/language|tokens?|text|translat|writ|novel|essay|blogs?|news|humanizer|reader|publishing|yomiyasu|answer/],
 ['globe',/world|global|china|policy|country|countries|europe|india|china|japan|international|africa|government|public/],
 ['model',/model|neural|train|reason|llm|opus|claude|gemini|gpt|transformer|deepseek|benchmark|sonnet|weights|reinforcement/]
]
function printArt(row){
 const github=row.stars!=null
 const key=(row.title+' '+(row.id||'')).toLowerCase()
 const find=words=>printSubjects.filter(([,re])=>re.test(words)).map(x=>x[0])
 const themes=[...new Set([...find(key),...find((row.desc||row.summary||row.intro||'').toLowerCase())])]
 const subject=themes[0]||(row.person?'sound':github?'terminal':'language')
 let seed=2166136261
 for(const ch of row.url)seed=Math.imul(seed^ch.codePointAt(0),16777619)>>>0
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const choose=list=>list[Math.floor(random()*list.length)]
 const range=(lo,hi)=>Math.round(lo+(hi-lo)*random())
 const [ink,base,warm,paper]=choose([
  ['#10203c','#408aff','#ff895a','#fff3cd'],['#143235','#2ab89e','#ffc043','#fff3de'],
  ['#29224e','#9176f9','#fb7956','#ffefdc'],['#3b2238','#da5264','#ffc860','#fff7de'],
  ['#123846','#2597a7','#f26b42','#f8efcd'],['#1c3057','#4676be','#c6ea62','#fbf5d9'],
  ['#392623','#d76b3d','#81ddc0','#fff3d9'],['#152742','#4356b7','#f4a42c','#e4f4fc']
 ])
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const shape=(tag,attrs,fill=paper,stroke='none',w=0)=>'<'+tag+' '+attrs+' fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 const path=(d,...s)=>shape('path','d="'+d+'"',...s)
 const line=(d,color=ink,w=6)=>path(d,'none',color,w)
 const box=(x,y,w,h,r,...s)=>shape('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"',...s)
 const oval=(x,y,a,b,...s)=>shape('ellipse','cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"',...s)
 const dot=(x,y,r,...s)=>oval(x,y,r,r,...s)
 const group=(t,content,opacity=1)=>'<g transform="'+t+'" opacity="'+opacity+'">'+content+'</g>'
 const rotate=(a,v)=>group('rotate('+a+')',v)
 const burst=(n,r,l,c,w)=>many(n,i=>rotate(i*360/n,line('M0 '+r+'v'+l,c,w)))
 const grid=(n)=>many(n,i=>line('M-144 '+(i*24-104)+'h288',ink,3))
 const accent=choose([base,warm,ink])
 const dial=()=>dot(0,0,127,paper,ink,9)+burst(24,97,13,ink,5)+rotate(range(-105,105),path('M-12 10L0 -95L12 10Z',warm,ink,4))+dot(0,0,15,ink)
 const bars=()=>many(5,i=>{const h=range(40,109)+i*23;return box(i*54-134,108-h,40,h,4,i===4?warm:base,ink,5)})
 const tag=(s,x,y,size,color=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="Arial,Helvetica,sans-serif" text-anchor="middle" font-weight="800" font-size="'+size+'">'+markup(s)+'</text>'
 const nodes=(n)=>{let pts=Array.from({length:n},(_,i)=>{const a=2*Math.PI*i/n,r=range(99,150);return [Math.round(Math.sin(a)*r),Math.round(Math.cos(a)*r)]})
 return line('M'+pts.join('L')+'Z',paper,6)+pts.map(([x,y],i)=>line('M0 0L'+x+' '+y,paper,7)+dot(x,y,range(15,29),i%2?warm:paper,ink,6)).join('')+dot(0,0,47,ink,paper,7)+dot(0,0,19,warm)}
 const lens=()=>line('M48 48L139 139',ink,39)+line('M73 73L135 135',warm,22)+dot(-20,-20,99,paper,ink,10)+dot(-20,-20,77,base,ink,5)+line('M-70 -27 Q-63 -68 -24 -72',paper,9)
 const doc=()=>path('M-110 -148H45L110 -82V148H-110Z',paper,ink,7)+path('M45 -148V-82H110Z',warm,ink,6)+many(6,i=>line('M-78 '+(i*31-46)+'h'+range(64,153),i===2?base:ink,i===2?12:7))
 const screen=()=>box(-166,-111,332,222,16,paper,ink,8)+line('M-165 -64H165')+many(3,i=>dot(i*24-141,-88,7,[warm,base,ink][i]))
 const fileStack=()=>many(3,i=>group('translate(0 '+(66-68*i)+')',path('M-142 0L0 -63L142 0V23L0 86L-142 23Z',ink,ink,8)+path('M-142 0L0 -63L142 0L0 63Z',[base,warm,paper][i],ink,6)))
 const film=()=>box(-182,-103,364,206,11,ink)+many(12,i=>box(-169+29*i,-93,15,13,2,paper)+box(-169+29*i,80,15,13,2,paper))+box(-159,-65,318,130,4,base)+dot(0,0,57,paper)+path('M-15 -31L35 0L-15 31Z',warm,ink,5)
 const icons={
  mask:()=>path('M-77 145L-69 87C-147 17 -141 -150 1 -149C83 -149 108 -94 107 -46L147 13L111 21L102 89L33 100L36 145Z',paper,ink,7)+many(6,i=>line('M'+(i*18-70)+' 82Q'+(i*31-170)+' -34 '+(i*13-52)+' -126',base,2))+line('M-94 -62L44 -41L-102 0L39 88L-21 -102L90 -49L48 35Z',ink,3)+dot(75,-28,10,ink)+dot(44,-41,14,warm,ink,4)+dot(48,35,12,warm,ink,4),
  storage:()=>many(3,i=>group('translate(0 '+(87-i*83)+')',path('M-138 -20V35C-138 90 138 90 138 35V-20Z',i===1?base:paper,ink,6)+oval(0,-22,138,40,i===2?warm:paper,ink,6)+dot(92,29,7,ink)+dot(67,37,7,ink)))+oval(0,-101,83,19,'none',ink,4)+oval(0,-101,22,7,ink),
  film,price:()=>box(-166,-129,332,258,10,paper,ink,9)+grid(10)+bars()+line('M-132 -6L-62 -82L6 -54L100 -128',ink,13)+path('M67 -138L132 -154L106 -94Z',warm,ink,6),
  legal:()=>line('M0 -112V120M-82 124H82M-124 -77H124',ink,16)+dot(0,-78,18,warm,ink,7)+[-1,1].map(i=>group('translate('+i*113+' 0)',line('M-57 30L0 -77L57 30',paper,5)+path('M-67 28A67 60 0 0 0 67 28Z',i<0?paper:warm,ink,6))).join(''),
  review:()=>rotate(-11,doc())+group('translate(78 33) scale(.73)',lens()+line('M-60 -14L-29 13L17 -51',paper,13)),
  power:()=>dot(0,0,132,ink,paper,8)+burst(22,146,17,warm,5)+path('M20 -138L-96 18L-14 26L-42 138L101 -24L24 -30L64 -133Z',warm,paper,7),
  chip:()=>many(4,i=>rotate(i*90,many(7,j=>line('M'+(j*31-93)+' -102V-154',paper,10))))+box(-120,-120,240,240,22,ink,paper,6)+box(-84,-84,168,168,9,base)+many(4,i=>many(4,j=>box(-77+i*40,-77+j*40,32,32,2,choose([paper,ink,warm]),ink,2))),
  sound:()=>many(31,i=>{let h=range(9,92);return line('M'+(12*i-180)+' '+(-h)+'v'+2*h,base,6)})+box(-60,-145,120,204,58,paper,ink,8)+many(5,i=>line('M-34 '+(i*24-101)+'h68',ink,9))+line('M-90 -20V1A90 90 0 0 0 90 1V-20M0 94V143M-60 144H60',ink,14)+dot(0,23,11,warm),
  scope:()=>path('M-48 -128H48L38 -29L125 91Q140 125 110 140H-110Q-142 125 -125 91L-38 -29Z',paper,ink,8)+line('M-59 -126H59',ink,14)+path('M-56 27Q0 0 60 25L114 106Q122 128 93 128H-90Q-124 128 -114 104Z',warm)+many(10,i=>dot(range(-40,40),range(-15,112),range(4,10),i%2?ink:base)),
  orbit:()=>dot(0,0,111,paper,ink,7)+many(7,i=>line('M-86 '+(i*22-65)+'q93 27 166 0',base,6))+rotate(-24,oval(0,0,196,36,'none',ink,17)+oval(0,0,196,36,'none',warm,8))+dot(122,-117,23,warm,ink,6),
  shield:()=>path('M0 -149L123 -101Q135 95 0 155Q-135 95 -123 -101Z',paper,ink,9)+path('M0 -119L97 -83Q101 73 0 122Z',base)+line('M-58 -4L-11 42L59 -48',ink,22),
  search:lens,
  book:()=>path('M-163 -110Q-58 -138 0 -80Q55 -138 163 -110V110Q62 90 0 138Q-71 90 -163 110Z',paper,ink,8)+line('M0 -80V131')+many(6,i=>line('M-133 '+(i*27-78)+'q56 -9 108 16M27 '+(i*27-62)+'q38 -24 106 -16',i%3?ink:base,6))+path('M66 -112V-18L90 -37L108 -26V-119Z',warm,ink,4),
  cube:()=>path('M-133 -70L0 -143L133 -70V78L0 151L-133 78Z',base,ink,8)+path('M-133 -70L0 -143L133 -70L0 2Z',paper,ink,7)+path('M0 2L133 -70V78L0 151Z',warm,ink,7)+many(4,i=>line('M-133 '+(i*29-41)+'l133 72l133 -72',ink,3)),
  pad:()=>path('M-44 -81Q-116 -132 -149 -17C-211 162 -130 136 -65 63H65C130 136 211 162 149 -17Q116 -132 44 -81Z',paper,ink,9)+line('M-118 -16H-47M-82 -51V18',ink,21)+dot(113,-32,19,warm,ink,5)+dot(66,-2,19,base,ink,5),
  camera:()=>box(-166,-93,332,211,23,paper,ink,8)+box(-77,-128,105,34,9,ink)+dot(14,12,87,ink)+dot(14,12,62,base,paper,5)+dot(14,12,39,ink)+dot(-4,-6,14,paper)+dot(124,-54,12,warm),
  mobile:()=>box(-86,-155,172,310,35,paper,ink,10)+box(-66,-123,132,240,19,base)+dot(0,136,8,ink)+box(-25,-143,50,10,5,ink)+many(4,i=>box(i%2?-108:-39,i*49-95,146,32,16,i%2?warm:paper,ink,5)),
  robot:()=>line('M0 -142V-72M-150 2H150',ink,19)+dot(0,-137,22,warm,ink,6)+box(-122,-90,244,199,52,paper,ink,9)+box(-91,-50,182,87,33,ink)+dot(-41,-7,17,warm)+dot(41,-7,17,warm)+line('M-25 68H25',ink,10),
  mail:()=>box(-157,-103,314,206,10,paper,ink,9)+line('M-151 96L0 -11L151 96',ink,6)+path('M-152 -97L0 32L152 -97Z',warm,ink,6)+dot(0,21,24,base,ink,7),
  city:()=>many(6,i=>{let n=range(3,10);return group('translate('+(i*57-167)+' '+(130-n*30)+')',box(0,0,58,n*30,1,i%2?paper:base,ink,6)+many(n,j=>box(12,9+j*30,12,12,0,ink)+box(33,9+j*30,12,12,0,choose([warm,ink]))))}),
  palette:()=>screen()+box(-144,-42,88,133,7,base)+box(-40,-42,182,55,6,warm)+line('M-37 35H132M-37 60H86')+path('M30 -12L53 114L86 85L126 130L151 102L110 62L146 40Z',paper,ink,6),
  branch:()=>line('M-62 -103V106M-62 66C-62 5 75 26 75 -65',ink,23)+[-106,109].map(i=>dot(-62,i,34,paper,ink,10)).join('')+dot(75,-80,34,warm,ink,10),
  terminal:()=>screen()+box(-146,-49,292,140,4,ink)+line('M-105 -17L-58 24L-105 62M-18 61H72',warm,15),
  stack:fileStack,graph:()=>nodes(range(5,9)),language:doc,
  globe:()=>dot(0,0,138,paper,ink,8)+many(3,i=>oval(0,0,34*(1+i),137,'none',base,4))+many(3,i=>oval(0,0,137,31*i+24,'none',ink,4))+dot(72,-68,21,warm,ink,6),
  model:()=>many(11,i=>rotate(i*16.36,oval(0,0,range(55,79),range(120,155),'none',i%3?paper:warm,6)))+dot(0,0,42,ink,paper,5)+dot(0,0,14,warm),
  dial
 }
 const background=range(0,4)
 const x=range(451,547),y=range(212,236),rotation=range(-17,17)
 const planet=dot(x+range(-96,90),y+range(-62,65),range(153,222),choose([accent,base,paper,warm]))
 const mountains=many(22,i=>line('M-10 '+(390-i*7)+'C258 '+(104-i*9)+' 371 '+(630-i*15)+' 819 '+(260-i*8),paper,2))
 const rays=group('translate('+range(116,570)+' '+range(50,370)+')',burst(range(25,67),83,820,paper,3))
 const plate=group('translate('+x+' '+y+') rotate('+rotation+')',icons[subject]())
 const second=themes[1]||choose(['dial','stack','graph','globe','model','language'].filter(f=>f!==subject))
 const supporting=group('translate('+range(119,243)+' '+range(115,327)+') rotate('+range(-30,30)+') scale(0.43)',icons[second]())
 const field=[
  ()=>group('',rays,.19)+planet+group('',mountains,.21),
  ()=>group('translate('+x+' '+y+')',many(20,i=>oval(0,0,80+i*16,80+i*12,'none',paper,2)),.4)+path('M0 410L800 40V455H0Z',base)+group('',mountains,.26),
  ()=>group('translate(400 225) rotate('+range(-35,35)+')',many(20,i=>box(-612+64*i,-550,39,1100,4,i%2?base:ink)),.43)+planet,
  ()=>group('',mountains,.4)+group('translate('+x+' '+y+') rotate('+range(-60,60)+')',many(6,i=>oval(0,0,364-i*27,120-i*11,'none',paper,4)),.53),
  ()=>group('translate(350 235) rotate('+range(-44,44)+')',many(7,i=>box(-74*i,-76*i,148*i,152*i,41,'none',warm,9)),.45)+group('',rays,.09)
 ][background]()
 const spark=(x,y,s)=>group('translate('+x+' '+y+') scale('+s+')',path('M0 -32Q4 -4 32 0Q4 4 0 32Q-5 4 -32 0Q-4 -4 0 -32Z',paper))
 const decals=many(3,i=>spark(i?range(633,757):range(236,346),i===2?range(300,400):range(42,125),range(4,11)/10))
 const proof=github?row.title.split('/').pop():row.source
 const strip=group('translate(43 225) rotate(-90)',line('M-183 0H-137M137 0H183',paper,2)+tag(String(proof).slice(0,30),0,6,Math.min(17,370/String(proof).length),paper),.9)
 return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 800 450" stroke-linecap="round" stroke-linejoin="round">'+
  '<defs><linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+ink+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient><pattern id="dot" width="5" height="5" patternUnits="userSpaceOnUse">'+dot(2,2,1,ink)+'</pattern></defs>'+
  box(0,0,800,450,0,'url(#sky)')+field+supporting+group('translate(11 13)',plate,.24)+plate+decals+strip+group('',box(0,0,800,450,0,'url(#dot)'),.11)+'</svg>'
}

let printIndex
function servePrint(path,request,d){
 if(printIndex?.snapshot!==d){
  const entries=new Map()
  for(const item of [...d.news,...readingData().voices,...d.trending,...d.repos,...d.launch,...(d.archive||[])]){
   const url=coverPath(item)
   if(url&&!entries.has(url))entries.set(url,item)
  }
  printIndex={snapshot:d,entries}
 }
 const item=printIndex.entries.get(path)
 if(!item)return new Response('Not found',{status:404})
 return new Response(request.method==='HEAD'?null:printArt(item),{headers:{'Content-Type':'image/svg+xml; charset=utf-8','Cache-Control':'public, max-age=2592000, stale-while-revalidate=86400'}})
}

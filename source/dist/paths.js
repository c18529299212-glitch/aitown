// The slim first-paint snapshot drops the duplicated original title and
// marks the row edited instead; the full snapshot keeps the title check.
function editedTranslation(row,item){return !!row&&(row.edited===true||row.original===item?.title)}
// Both the client and Worker use the same durable, locale-independent suffix.
function readingPath(item){
 // Preserve the established permalink when the source feed omits the final slash.
 if(item.id==='ada-animation'&&item.url==='https://openai.com/index/animating-worlds')item={...item,url:item.url+'/'}
 if(item.key)return 'edition/'+item.key
 if(!item.source)return (item.stars==null?'model/':'project/')+item.title.split('/').map(encodeURIComponent).join('/')
 // A human-readable slug plus two stable checksums to distinguish publishers.
 let a=0,b=7
 for(const ch of item.url){
  a=(Math.imul(a,31)+ch.codePointAt(0))>>>0
  b=(Math.imul(b,131)+ch.codePointAt(0))>>>0
 }
 const stem=String(item.id||item.source).toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,64).replace(/^-|-$/g,'')
 return 'news/'+(stem||'story')+'-'+a.toString(36)+'-'+b.toString(36)
}

// The feed and a profile may point to the very same article. Keep the profile
// but reuse the edited story only while the current feed title still matches.
function profileStory(snapshot,profile){
 const tr=snapshot.translations?.[profile.url]
 if(!tr?.sections?.length&&!tr?.hasSections)return profile
 const source=snapshot.news.find(row=>row.url===profile.url&&row.id===profile.id&&(tr.edited||row.title===tr.original))
 return source?{...profile,title:source.title,time:source.time}:profile
}
// A discussion can refer to a story we covered, or a project may have its own
// newsroom feature. Resolve these links only if both entries remain readable.
function companionReading(snapshot,item){
 if(!item?.url||(!item.source&&item.stars==null))return null
 const norm=s=>typeof s==='string'?s.replace(/\/$/,''):''
 const url=norm(item.url)
 const stories=[...snapshot.news,...(snapshot.archive||[])].filter(x=>x.source)
 const findStory=u=>stories.find(x=>x.kind!=='community'&&norm(x.url)===u)
 let row
 if(item.kind==='community')row=item.original&&findStory(norm(item.original))
 else if(!item.source)row=findStory(url)
 else if(url.startsWith('https://github.com/')){
  row=[...snapshot.trending,...snapshot.repos,...snapshot.launch,...(snapshot.archive||[])]
   .find(x=>!x.source&&x.stars!=null&&norm(x.url)===url)
 }else row=stories.find(x=>x.kind==='community'&&norm(x.original)===url)
 if(!row||readingPath(row)===readingPath(item))return null
 const labels=!row.source?['项目指南','Project guide']:row.kind==='community'?['社区讨论','Community discussion']:['相关报道','Related coverage']
 return {row,labels}
}
// Older RSS snapshots can include encoded markup and end halfway through a tag.
// Return plain copy for the UI and reader. Each HTML renderer still escapes it.
function feedExcerpt(value){
 const raw=String(value||'')
 if(!/<\/?(?:img|p|div|span|a|code|strong|em|br|ul|li|h[1-6])\b/i.test(raw))return raw
 const plain=raw.replace(/<\/?[a-z][^>]*(?:>|$)/gi,' ').replace(/&(?:nbsp|amp|quot|apos|#39);/g,x=>({'&nbsp;':' ','&amp;':'&','&quot;':'"','&apos;':"'",'&#39;':"'"})[x]).replace(/\s+/g,' ').trim()
 return raw.length>=239&&!/[.!?。！？…]$/.test(plain)?plain.replace(/\s+\S+$/,'')+'…':plain
}
const homePlates=new Map([
 ["https://learn.chatgpt.com/docs/changelog?type=chatgpt-desktop-app",1],
 ["https://github.com/openai/codex/releases/tag/rust-v0.180.0",2],
 ["https://www.kimi.com/en/blog/kimi-k3-2-flash",3],
 ["https://www.theverge.com/features/1055139/no-human-in-the-loop",4],
 ["https://www.theverge.com/gadgets/1061905/violet-phone-vibe-code-ai-apps-os",5],
 ["https://www.wired.com/story/former-student-tricked-me-for-new-york-times-story-about-ai",6],
 ["https://latent.space/p/ainews-openhands-micro1",7],
 ["https://www.wired.com/story/meet-the-eus-russia-hawk-who-wants-to-target-crypto-to-put-putin-in-his-place",8],
 ["https://simonwillison.net/2026/Dec/22/llm-anthropic",9],
 ["https://www.theverge.com/ai-artificial-intelligence/1061790/grammarly-expert-review-ai-lawsuit-settlement",10],
 ["https://techcrunch.com/2026/12/22/friends-ai-pendant-now-does-errands-for-a-whopping-999-a-month",11],
 ["https://techcrunch.com/2026/12/22/ai-agents-are-asking-questions-about-their-consciousness",12],
 ["https://www.theverge.com/ai-artificial-intelligence/1061344/mathematicians-challenge-openai-to-show-receipts-millennium-prize",13],
 ["https://www.wired.com/story/theres-good-news-and-bad-news-in-anthropics-new-open-source-patch-report",14],
 ["https://arstechnica.com/tech-policy/2026/12/congress-just-made-it-a-lot-harder-for-trump-to-keep-his-trade-truce-with-china",15],
 ["https://www.dwarkesh.com/p/sergey-levine-2",16],
 ["https://techcrunch.com/2026/12/22/cognition-brings-its-ai-coding-agent-devin-to-iphone-and-ipad",17],
 ["https://blog.github.com/ai-and-ml/github-copilot/qubot-season-two-how-githubs-in-house-analytics-agent-learned-to-dream",18],
 ["https://techcrunch.com/2026/12/22/have-your-muse-talk-to-my-muse-and-well-get-something-on-the-calendar",19]
])
// The list follows the numbered files, independent of the current headline order.
const homeDescriptions=[
 ["电路板上的铁轨分岔，橙色光线沿右侧延伸","An orange light taking the right fork at a rail switch on a circuit board"],
 ["刻有终端提示符的旋钮和青色分段进度环","A terminal prompt on a dial with a turquoise progress ring"],
 ['绿色镜头前伸出一条发光的影像带','A luminous strip of video frames emerging from a green lens'],
 ['机械臂在发光的课本上绘制几何图形','A robotic arm tracing geometry in a glowing textbook'],
 ["立体应用图标从紫色手机屏幕上升起","App tiles lifting off a violet phone screen"],
 ["阶梯教室里，一架带有数字网格的纸飞机从键盘上飞起","A paper plane with a digital mesh wing lifting off a keyboard in a lecture hall"],
 ["一叠印有代码的绿色数据薄片挂着橙色价签","A stack of green sheets etched with code and tied to an orange price tag"],
 ["欧盟旗帜前，一枚比特币被铁链缠住","A Bitcoin token wrapped in chains in front of the EU flag"],
 ["两枚橙色模块插入电路板的相邻插槽","Two orange modules fitting into neighboring sockets on a circuit board"],
 ["文稿上的红色人像印记、印章和钢笔","A red profile imprint, stamp and fountain pen on a manuscript"],
 ['带有青色指示灯的球形吊坠概念图','Concept rendering of a spherical pendant with a cyan indicator'],
 ['紫色光球在光滑表面上形成倒影','A violet sphere mirrored on a polished surface'],
 ['仪器之间悬浮着由紫色光线组成的扭结','A knot of violet light suspended between instruments'],
 ['金属镊子将青色六边形嵌入网格','Tweezers fitting a teal hexagon into a grid'],
 ['货运集装箱穿过橙色光幕','A shipping container passing through an amber scanner'],
 ['白色机械手指捏着一只绿色纸鹤','White robotic fingers holding a green origami crane'],
 ['手机和平板电脑之间延伸出蓝色分支','Blue branches rising from a phone resting on a tablet'],
 ['蓝金色数据柱组成弯月形状','Blue and gold data columns forming a crescent'],
 ['青色和橙色棱镜在日程格上方交换光信号','Teal and orange prisms exchanging light above a calendar grid']
]
// Models are keyed by their permanent URL, never by position in a chart.
const modelPlates=new Map([
 ['https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B','cascade'],
 ['https://huggingface.co/LoyalAI/loyal-6gb','loyal'],
 ['https://huggingface.co/GeneralReasoning/Relic-Y2K-20B-Chat','y2k'],
 ['https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B','swarm'],
 ['https://huggingface.co/banyohavlusu23/Qwen4-35B-A3B-Fable-5-Coding-Distilled-GGUF','distill']
])
const issuePlates=new Map([
 ['2026-12-23-am','/art/news/histimg-1231-02.jpg'],
 ['2026-12-23-pm','/art/news/histimg-1231-03.jpg']
])
const compactCovers=new Map([
 ['/art/news/dec26-deepseek.jpg',["白色搬运机器人底部，四角取景标记框住一枚橙色脚轮","Four corner marks frame an orange caster beneath a white warehouse robot."]],
 ['/art/news/dec26-monthly.jpg',["白色台历的一格嵌着一枚琥珀色玻璃方片","An amber glass tile marks one square on a cream desk calendar."]],
 ['/art/news/dec26-plugins.jpg',["酒红色文件夹上，两只秒表的指针指向不同刻度","Two stopwatches show different readings on a burgundy folder."]],
 ['/art/news/dec26-bailian.jpg',["机柜左侧端口接着浅蓝色光纤，绿灯亮起，右侧端口覆有红色防尘盖","A green light glows above an aqua fiber cable beside a second port sealed with a red dust cap."]],
 ['/art/news/dec26-ads.jpg',["三支红尾飞镖落在靶心附近，后方是模糊的折线图","Three red darts land near the bullseye with a line chart in the background."]],
 [issuePlates.get('2026-12-23-am'),['暗色石板桌上，黄铜天平两端放着芯片与空白卡片，旁有放大镜','A brass balance weighs a processor chip against blank cards beside a magnifier on dark slate']],
 [issuePlates.get('2026-12-23-pm'),['暗色桌面上，透明侧板的小型工作站旁放着检查镜头与黄铜挂锁','A compact workstation with a clear side panel beside an inspection lens and brass padlock on a dark desk']],
 ['/art/repos/01.jpg',["键盘上的白色光标越过方格终点线","A white cursor crossing a checkered finish line on a keyboard"]],
 ['/art/repos/02.jpg',["白色人头模型向后逐渐变成蓝色三角网格","A white head model transitioning into a blue triangular mesh"]],
 ['/art/repos/03.jpg',["多束光缆汇入堆叠的存储设备","Fiber cables converging on a stack of storage units"]],
 ['/art/repos/05.jpg',["蓝色折叠工具展开多种工具和一个 USB 插头","A blue multitool with fold-out implements and a USB plug"]],
 ['/art/repos/06.jpg',["从索引抽屉中抽出一张星形镂空卡片","A card with a star cutout being selected from an index drawer"]],
 ['/art/models/cascade.jpg',["绿光沿玻璃阶梯逐层传递并分成三束","Green light cascading through glass steps and splitting into three beams"]],
 ['/art/models/loyal.jpg',["金属夹具压紧多层金色薄片","A metal vise compressing a stack of fine gold layers"]],
 ['/art/models/y2k.jpg',["复古半透明电脑在显像管屏幕上显示折线图","A translucent vintage computer displaying a line chart on its CRT"]],
 ['/art/models/swarm.jpg',["五架无人机围绕水面上的光点列队飞行","Five drones circling a point of light above water"]],
 ['/art/models/distill.jpg',["漏斗下的一滴蓝色液体即将落在芯片上","A blue drop about to fall from a funnel onto a processor"]]
])
// Feature plates begin
const featurePlates=new Map(),jpegDetails=new Set()
for(const [url,path,zh,en,alt] of [
["2026-12-26-am","/art/news/histimg-1231-04.jpg","深色玻璃桌上，黄铜夹夹着一排空白卡片，一张卡片在放大镜下，旁有红铅笔","Blank cards held by brass clips on dark glass, one singled out under a magnifier beside a red pencil",true],
["2026-12-22-pm","/art/news/histimg-1231-01.jpg","暗色木桌上，无标志键盘与鼠标旁立着黄铜检查镜头，一枚键帽泛着琥珀光","A brass inspection lens watches over an unbranded keyboard and mouse on a dark desk, one keycap glowing amber",true],
["https://techcrunch.com/2026/12/25/2026-was-the-year-ai-pace-quitting-became-a-thing","/art/features/003.jpg","红挂绳门禁卡留在空椅前，门外是亮着蓝灯的机房","An access badge on a red lanyard beside an empty chair, with blue server lights beyond the door",true],
["https://news.ycombinator.com/item?id=51053188","/art/features/004.jpg","两个蓝色玻璃珠方阵并排放置，右边一颗珠子亮起了琥珀色的光","Two grids of pale blue glass beads with a single amber bead on the right",true],
["https://news.ycombinator.com/item?id=51052341","/art/features/005.jpg","雪夜的铜钟下连着一束蓝色发光光纤","A brass bell with a glowing blue fiber-optic rope above a snowy town",true],
["https://news.ycombinator.com/item?id=51051890","/art/features/006.jpg","白色镊子从多层蓝色网格中夹起一枚橙色薄片","White tweezers lift an orange tile from a layered blue network",true],
["https://news.ycombinator.com/item?id=51051727","/art/features/007.jpg","机房里，机械夹爪从橙色运输箱中提起金属散热器","A robotic gripper lifts a metal heatsink from an orange transit case in a server room",true],
["https://news.ycombinator.com/item?id=51050975","/art/features/008.jpg","木工刨和一卷刨花被封在透明罩内","A wood plane and a curled shaving inside a clear case",true],
["https://news.ycombinator.com/item?id=51050669","/art/features/009.jpg","四个带散热片的计算模块以琥珀色光纤连接中央设备","Four finned computing modules linked by amber fibers to a central hub",true],
["https://news.ycombinator.com/item?id=51050528","/art/features/010.jpg","铜色指纹下方的隐私开关拨在左侧","A privacy switch set to the left beneath a copper fingerprint",true],
["https://news.ycombinator.com/item?id=51050198","/art/features/011.jpg","一根蓝色短网线连着两个银色模块，后面堆着缠绕的长线","A short blue network cable connects two silver modules in front of a tangle of longer cables",true],
["https://www.theverge.com/ai-artificial-intelligence/1057707/jensen-huang-founder-myth","/art/features/012.jpg","空椅子背后，绿幕上投着团队的剪影","A team’s shadows behind an empty executive chair",true],
["https://techcrunch.com/2026/12/24/in-defense-of-openais-anti-capitalist-poet-ai-agents","/art/features/013.jpg","老式打字机的字杆上伸出一片末端泛着蓝光的白羽毛","A white feather tipped with blue light rises from a vintage typewriter",true],
["https://latent.space/p/greptile","/art/features/014.jpg","两根铜线的接头之间立着一把绿色挂锁","A closed green padlock stands between the ends of two copper cables",true],
["https://news.ycombinator.com/item?id=51041330","/art/features/015.jpg","空荡的议事厅里，麦克风立在镶有电路纹样的木质讲台上","A microphone stands on a wooden lectern with a circuit inlay in an empty council chamber",true],
["https://www.theverge.com/ai-artificial-intelligence/1062692/rabbit-r1-rebirth-os3-software-update","/art/features/016.jpg","蓝色背景下的橙色掌上设备与黑色充电线概念图","An orange handheld device encircled by a charging cable, a concept image",true],
["https://news.ycombinator.com/item?id=51040212","/art/features/017.jpg","展台上的橙色跑鞋在两面镜子中层层映现","An orange running shoe on a plinth repeats into the distance in two mirrors",true],
["https://techcrunch.com/2026/12/24/why-tech-made-us-feel-insane-this-year","/art/features/018.jpg","雨后，一辆无人配送车行驶在面包店前的斑马线上","A delivery robot crosses the wet street outside a bakery",true],
["https://news.ycombinator.com/item?id=51039208","/art/features/019.jpg","黄铜天平两端分别放着小型电脑和蓝色支付卡","A brass balance weighs a compact desktop computer against blue payment cards",true],
["https://news.ycombinator.com/item?id=51038697","/art/features/020.jpg","暮色窗边，玻璃杯里的水泛起粉色波纹","Pink ripples in a glass by a window at dusk",true],
["https://techcrunch.com/2026/12/24/popular-to-do-app-things-now-works-with-chatgpt-and-claude","/art/features/021.jpg","金属笔尖在蓝色待办清单上轻按薄荷绿色的对勾","A metal stylus presses a mint-green checkmark onto a blue to-do list",true],
["https://www.theverge.com/ai-artificial-intelligence/1062683/meta-entrepreneur-lawsuit-unredacted-quotes","/art/features/022.jpg","报纸上，青色玻璃珠绕着透明对话气泡分成两路","Teal glass beads split into two paths around a clear speech bubble on a newspaper",true],
["https://www.theverge.com/science/1058124/spacex-orbital-data-centers-starmind-astronomy-night-sky","/art/features/023.jpg","卫星轨迹划过山顶天文台上方的星空","Satellite trails cross the starry sky over a mountaintop observatory",true],
["https://news.ycombinator.com/item?id=51036170","/art/features/024.jpg","绿色冷却管连接着服务器机柜中的金属模块","Green coolant lines connecting metal blocks in a server rack",true],
["https://www.wired.com/story/expired-tired-wired-ai-memes-fake-content","/art/features/025.jpg","戴太空头盔的绿树蛙坐在显示星空的手机上","A green tree frog in a space helmet perched on a phone showing the night sky",true],
["https://www.wired.com/story/expired-tired-wired-ai-religion","/art/features/026.jpg","读书会圆桌上，黄铜台灯照亮书页间的木十字架","A brass lamp lights a wooden cross in an open book at a reading circle",true],
["https://www.theverge.com/ai-artificial-intelligence/1062640/openai-eim-1-model-testing-security-incident","/art/features/027.jpg","绿色芯片在透明防护罩内发光，橙色数据线未连接","A green chip glows inside a clear protective enclosure beside an unplugged orange cable",true],
["https://latent.space/p/ainews-agent-oversight","/art/features/028.jpg","三只检测镜头下，金属小球停在轨道分岔处","A metal ball at a fork in a track beneath three inspection lenses",true],
["https://news.ycombinator.com/item?id=51033881","/art/features/029.jpg","夜幕下的会议桌上放着一座黄铜浑仪","A brass armillary sphere sits on a boardroom table against a nighttime skyline",true],
["https://news.ycombinator.com/item?id=51029902","/art/features/030.jpg","放大镜下并排摆着两幅紫色细胞图像","Two purple cell images appear side by side under a magnifying glass",true],
["https://techcrunch.com/2026/12/23/sam-altman-proposes-a-new-federal-agency-says-ai-safety-requires-the-attention-of-the-federal-government","/art/features/031.jpg","电路图纸上，一座尚未搭完的白色穹顶建筑模型前放着一根立柱","A loose column lies in front of a partially built model of a domed civic building on circuit plans",true],
["https://news.ycombinator.com/item?id=51028795","/art/features/032.jpg","自动分拣线上，一只红色包裹驶向岔道","A red parcel at a junction on a sorting conveyor",true],
["https://news.ycombinator.com/item?id=51028508","/art/features/033.jpg","法律图书馆的木桌上并排放着黄铜天平和红色卷宗夹","Brass scales and a red expanding file side by side on a law library desk",true],
["https://news.ycombinator.com/item?id=51028083","/art/features/034.jpg","两块处理器分别置于蓝色玻璃罩和金属网罩下","Two processors sit beneath a blue glass dome and a metal mesh cover",true],
["https://news.ycombinator.com/item?id=51027798","/art/features/035.jpg","二手电子商店里，一块积着灰尘的双风扇显卡挂着纸签","A dusty dual-fan graphics card with a paper tag in a secondhand electronics shop",true],
["https://news.ycombinator.com/item?id=51027595","/art/features/036.jpg","带着透明文件夹的人们走上石阶","People with transparent document folders ascending stone steps",true],
["https://techcrunch.com/2026/12/23/inside-anthropic-ai-agents-run-the-show-and-humans-try-to-catch-up","/art/features/037.jpg","一名工程师面前的多块显示器上划过蓝色与橙色光迹","An engineer faces an array of monitors streaked with blue and amber light",true],
["https://arstechnica.com/ai/2026/12/avoid-americanisms-drowning-in-ai-complaints-uk-judge-suggests-better-prompts","/art/features/038.jpg","法律书架前，一大摞用粉红色带子扎好的文件立在笔记本电脑旁","A towering bundle of papers tied with pink legal tape stands beside a laptop",true],
["https://news.ycombinator.com/item?id=51026753","/art/features/039.jpg","有盾形浮雕的金色奖牌置于玻璃罩下","A gold medal bearing a shield sits under a glass dome",true],
["https://techcrunch.com/2026/12/23/palo-alto-networks-to-acquire-terra-security-to-tackle-ai-security-threats","/art/features/040.jpg","两块金属拼片拼成盾牌图案","A shield engraved across two metal puzzle pieces",true],
["https://news.ycombinator.com/item?id=51026332","/art/features/041.jpg","放大镜聚焦于玻璃对话气泡中的橙色一枚","A magnifier singles out an orange glass speech bubble among blue and white ones",true],
["https://arstechnica.com/tech-policy/2026/12/chip-crunch-expected-to-worsen-in-2027-as-trump-warns-of-large-scale-trade-war","/art/features/042.jpg","泛着金红色光泽的晶圆与一块银灰色矿石靠在一起","An iridescent silicon wafer rests against a silver-grey ore specimen",true],
["https://techcrunch.com/2026/12/23/cloudflare-reports-3000-jump-in-cyberattack-response-calls-in-december-as-ai-hacking-takes-off","/art/features/043.jpg","黑色话务耳机放在亮起橙色和红色按键的调度台上","A black headset rests among amber and red buttons on a dispatch console",true],
["https://www.theverge.com/ai-artificial-intelligence/1062107/anthropic-metr-evaluation-cheating-safeguards","/art/features/044.jpg","红色光束照出成叠玻璃圆片的细微错位","A red beam reveals a slight offset in stacked glass discs",true],
["https://arstechnica.com/ai/2026/12/ars-live-from-an-ai-bill-of-rights-to-state-level-action","/art/features/045.jpg","展开的卷宗上，两枚大小不同的黄铜齿轮相互啮合","Two brass gears of different sizes mesh on an unrolled parchment",true],
["https://www.theverge.com/ai-artificial-intelligence/1061986/claude-is-refusing-to-do-a-ton-of-math-now","/art/features/046.jpg","机械臂夹住的铅笔停在几何图上的红色护栏前","A robotic drawing arm holds a pencil above a red barrier on a geometric sketch",true],
["https://latent.space/p/openai-agentic-modes","/art/features/047.jpg","三枚陶瓷按键上分别有循环、窗口和圆点图案","Three ceramic keys show a loop, overlapping windows and a row of dots",true],
["https://news.ycombinator.com/item?id=51023381","/art/features/048.jpg","开发者在分体键盘旁试拼木榫","A developer assembles a wooden joint beside a split keyboard",true],
["https://www.theverge.com/ai-artificial-intelligence/1061968/friend-ai-pendant-999","/art/features/049.jpg","灰色羊毛外套上亮着绿色指示灯的白色圆形挂件概念图","Concept image of a round white pendant with a green light against a gray wool coat",true],
["https://news.ycombinator.com/item?id=51022760","/art/features/050.jpg","礼堂的木讲台前，一台白色机器人面向观众","A white robot stands at a wooden lectern facing an audience",true],
["https://news.ycombinator.com/item?id=51022204","/art/features/051.jpg","空教室里，录音笔放在摊开的笔记本上","A voice recorder lies on an open notebook in an empty classroom",true],
["https://news.ycombinator.com/item?id=51021662","/art/features/052.jpg","笔记本电脑外壳上两处琥珀色反光","Two amber reflections on a closed laptop",false],
["https://news.ycombinator.com/item?id=51020354","/art/features/053.jpg","银色通道中亮起红灯的玻璃闸机与远处的行人","A red light on a glass barrier in a silver corridor with a pedestrian in the distance",false],
["https://news.ycombinator.com/item?id=51019267","/art/features/054.jpg","一张白纸从显示器上卷起，露出空白处","A white sheet curls away from a monitor, leaving a blank space",false],
["https://news.ycombinator.com/item?id=51018567","/art/features/055.jpg","游标卡尺夹住一排蓝色玻璃柱中的一根","A caliper measures one of several blue glass columns on grid paper",false],
["https://news.ycombinator.com/item?id=51017485","/art/features/056.jpg","空会议室里，话筒的红色指示灯亮着","A conference microphone lit red in an empty boardroom",false],
["https://news.ycombinator.com/item?id=51016411","/art/features/057.jpg","一条橙色线条从磨砂玻璃制成的文件页上掀起","An orange strip lifts out of a frosted glass document",false],
["https://openai.com/index/surprising-agent-behavior-in-eim1","/art/features/058.jpg","几只机械臂在工作台上用铜丝编出一朵花","Robotic arms weave a copper wire flower on a workbench",false],
["https://news.ycombinator.com/item?id=51013783","/art/features/059.jpg","透明薄片上的蓝色光线汇入一颗小立方体","Blue light from a fan of transparent sheets converges on a small cube",false],
["https://news.ycombinator.com/item?id=51013474","/art/features/060.jpg","夕阳下，岸边的冷却设备倒映在湖面","Cooling units reflected in a lake at sunset",false],
["https://news.ycombinator.com/item?id=51011848","/art/features/061.jpg","一只手在蓝色玻璃幕墙前举起，掌心朝外示意停止","A hand raised in a stop gesture against a blue glass building",false],
["https://news.ycombinator.com/item?id=51010164","/art/features/062.jpg","诊室桌上，录音设备放在盘起的听诊器中间","A recorder stands inside a coiled stethoscope in a consultation room",false],
["https://news.ycombinator.com/item?id=51008586","/art/features/063.jpg","金黄色矿物晶体放在显微镜物镜下","A golden mineral crystal sits beneath microscope lenses",false],
["https://news.ycombinator.com/item?id=51008187","/art/features/064.jpg","医院走廊里，听诊器搭在电脑推车上","A stethoscope on a computer cart in a hospital corridor",false],
["https://news.ycombinator.com/item?id=51006986","/art/features/065.jpg","一封盖着火漆印的信放在显示蓝色声波的手机上","A wax-sealed letter rests on a smartphone displaying a blue waveform",false],
["https://news.ycombinator.com/item?id=51004292","/art/features/066.jpg","黄色塔吊将一间由电路板拼成的房间吊到建筑模型上方","A yellow crane lowers a room built from circuit boards onto a model building",false],
["https://news.ycombinator.com/item?id=51004044","/art/features/067.jpg","一片橙色半透明隔页立在报纸中缝","A translucent orange divider stands in the fold of a newspaper",false],
["https://news.ycombinator.com/item?id=50998800","/art/features/068.jpg","阳光照在图书馆桌上半开的蓝色精装书上","A blue hardback standing open on a sunlit library desk",false],
["https://news.ycombinator.com/item?id=50996897","/art/features/069.jpg","深红色幕布之间露出一台亮着摄录灯的摄影机","A cinema camera with its recording light on peers through red velvet curtains",false],
["https://news.ycombinator.com/item?id=50993159","/art/features/070.jpg","展厅里的聚光灯照亮一座朱红色鸟居模型","A gallery spotlight singles out a miniature vermilion torii gate",false],
["https://news.ycombinator.com/item?id=50988148","/art/features/071.jpg","游戏手柄上方，上锁的玻璃盒里悬着有松树和瀑布的小岛","A locked glass case holds a floating island with a pine and waterfall above a game controller",false],
["https://news.ycombinator.com/item?id=50984235","/art/features/072.jpg","工厂里，蓝色传送带在黄色地面上绕了个弯","A blue conveyor doubles back on a yellow factory floor",false],
["https://news.ycombinator.com/item?id=50984133","/art/features/073.jpg","一辆白色自动小车偏离蓝色引导线，停在黄色护栏旁","A small white rover has left its blue guide line and stopped by a yellow barrier",false],
["https://news.ycombinator.com/item?id=50984048","/art/features/074.jpg","传送带上的金色小球在一道红色闸门前停住","Gold beads on a conveyor stop at a red gate",false],
["https://news.ycombinator.com/item?id=50983657","/art/features/075.jpg","文件袋上的红色火漆印有芯片图案","A red wax seal on a document envelope bears the imprint of a microchip",false],
["https://news.ycombinator.com/item?id=50982629","/art/features/076.jpg","黄铜铅锤悬在芯片上方","A brass plumb bob suspended above a processor",false],
["https://news.ycombinator.com/item?id=50981622","/art/features/077.jpg","案板上的厨刀映出电路纹路，一旁摆着香草、卡尺和电路板","A chef’s knife reflecting circuitry on a cutting board beside herbs, a caliper and a circuit board",false],
["https://news.ycombinator.com/item?id=50977135","/art/features/078.jpg","嵌有电路的蓝色透明巨石在晨曦中的盐地上投下倒影","A blue monolith filled with circuitry reflects in the salt flats at dawn",false],
["https://news.ycombinator.com/item?id=50974465","/art/features/079.jpg","蓝色扫描灯照亮图书馆抽屉里的目录卡","A blue scanning light illuminates the cards in a library catalog drawer",false],
["https://news.ycombinator.com/item?id=50970720","/art/features/080.jpg","金属滤网拦住橙色圆片，白色纸片穿过网孔","A steel strainer holds back orange discs as paper falls through",false],
["https://news.ycombinator.com/item?id=50970628","/art/features/081.jpg","一枚黄色棋子面前三座黑色玻璃高楼挡住去路","Three dark glass towers block the path of a yellow game piece",false],
["https://news.ycombinator.com/item?id=50970379","/art/features/082.jpg","实验室大门敞开，台上摆着一台拆下侧板的电脑","A computer with its side panel removed sits at the open entrance to a lab",false],
["https://news.ycombinator.com/item?id=50969502","/art/features/083.jpg","空办公室的蓝色座椅上放着一顶带黄穗的学位帽","A graduation cap with a yellow tassel rests on a blue chair in an empty office",false],
["https://news.ycombinator.com/item?id=50968446","/art/features/084.jpg","黄铜放大镜下是画有芯片和工厂的资产卡片","A brass magnifier over asset cards illustrated with chips and factories",false],
["https://news.ycombinator.com/item?id=50967788","/art/features/085.jpg","蓝色光迹沿着草地间的 S 形赛道蜿蜒","A blue light trail follows the bends of a chicane through green fields",false],
["https://news.ycombinator.com/item?id=50960304","/art/features/086.jpg","两排服务器之间，黄铜栏杆护着实验室的玻璃门","A brass railing surrounds a glass lab entrance between rows of servers",false],
["https://huggingface.co/blog/qvac/transcribepsy2","/art/features/087.jpg","领夹麦克风旁的手机屏幕上，红黄蓝三色声波交织","Red, yellow and blue waveforms on a phone screen beside a lapel microphone",false],
["https://huggingface.co/blog/phonon-15-languages","/art/features/088.jpg","彩色声波环绕银色话筒","Colorful sound waves around a silver microphone",false],
["https://huggingface.co/blog/color-speech","/art/features/089.jpg","透明麦克风前罩映出身后扇形色卡的彩虹色","A transparent microphone reflects the rainbow of color swatches fanned out behind it",false],
["https://blog.github.com/ai-and-ml/generative-ai/podcast-from-algoraves-to-quantum-computing","/art/features/090.jpg","紫绿色光轨投在笔记本电脑和电子琴上","Green and violet light trails sweep across a laptop and a musical keyboard",false],
["https://blogs.nvidia.com/blog/perplexity-computer-accelerated-computing-productivity","/art/features/091.jpg","木桌下的电脑透过侧窗露出双风扇显卡和绿色灯光","A dual-fan graphics card glows green through a desktop case under a wooden desk",false],
["https://deepmind.google/blog/nano-banana-3-brings-precise-creative-control-to-your-images","/art/features/092.jpg","摄影灯下，一块红色滤片改变了半只柠檬的颜色","A red filter changes the color of part of a lemon in a studio",false],
["https://deepmind.google/blog/introducing-gemini-helium","/art/features/093.jpg","一只悬挂仪器的半透明高空气球漂浮在日出时的云层上方","A translucent research balloon carries an instrument above sunlit clouds at dawn",false],
["https://blogs.nvidia.com/blog/reindustrializing-america-advanced-semiconductors-supply-chains","/art/features/094.jpg","自动化生产线旁的栏杆上放着黄色安全帽和皮手套","A yellow hard hat and leather gloves rest on a railing by an automated production line",false],
["https://blogs.nvidia.com/blog/neurips-open-models-research","/art/features/095.jpg","河谷中的山体覆盖着白色三角网格","A white triangular mesh follows the contours of a ridge in a river valley",false],
["https://www.anthropic.com/news/joint-statement-cryptography","/art/features/096.jpg","两支钢笔之间的玻璃镇纸在纸上投下光纹","A glass paperweight between two pens casts patterns of light",false],
["https://blogs.nvidia.com/blog/gtc-washington-dc-gilad-shainer","/art/features/097.jpg","成束的青色线缆横跨两列服务器机柜","Bundles of turquoise cables span the aisle between two rows of server racks",false],
["https://blogs.nvidia.com/blog/grid-data-centers","/art/features/098.jpg","输电塔和数据中心模型之间嵌着一个大型调节滑块","A large control slider sits among miniature power pylons and data centers",false],
["https://blogs.nvidia.com/blog/gtc-washington-dc-2026-sam-stanwyck-quantum","/art/features/099.jpg","实验室里的低温制冷装置，层叠的金色圆盘间穿着弯曲的线缆","A cryogenic refrigerator with curved cables running between tiers of gold-colored plates in a lab",false],
["https://www.dwarkesh.com/p/no-internal-external-gap","/art/features/100.jpg","透出蓝光的磨砂玻璃盒被黑色缎带束住","A black ribbon around a frosted box glowing blue",false],
["https://lexfridman.com/daniel-kokotajlo","/art/features/101.jpg","一名登山者站在山脊上俯瞰星空下的城市灯火","A hiker on a ridge overlooks city lights beneath the Milky Way",false],
["https://deepmind.google/blog/cellgemma-predicting-cell-responses-to-help-accelerate-cancer-research","/art/features/102.jpg","青绿色细胞上浮现分叉的光点网络，数字概念图","A digital illustration of a turquoise cell with a branching pattern of light",false],
["https://deepmind.google/blog/scientific-data-curation-citation-verification-with-google-antigravity","/art/features/103.jpg","黄铜放大镜放大纸质散点图中的一组红点","A brass loupe magnifies a cluster of red dots on a printed scatter plot",false],
["https://www.microsoft.com/en-us/research/blog/forgotten-or-just-hidden-stress-testing-how-ai-models-unlearn","/art/features/104.jpg","橡皮擦过后，纸上仍有树枝状压痕","Branching impressions remain on paper beside an eraser",false],
["https://www.dwarkesh.com/p/daniel-kokotajlo-ege-erdil","/art/features/105.jpg","录音室内，蓝色和橙色座椅之间的圆桌上有两支话筒","Two microphones on a studio table between blue and orange armchairs",false],
["https://deepmind.google/blog/interpreting-mass-spectra-with-google-antigravity","/art/features/106.jpg","代表质谱峰的金属细杆上托着红白球棍模型","Steel rods resembling mass spectrum peaks support a red and white molecular model",false],
["https://deepmind.google/blog/finding-faster-quantum-algorithms-with-agents-and-formal-verification","/art/features/107.jpg","聚变装置模型中，铜线圈围住一圈紫红色的光","Copper coils surround a violet ring of light in a fusion reactor model",false],
["https://deepmind.google/blog/introducing-gemini-4-neon","/art/features/108.jpg","绿色霓虹管绕着乳白色玻璃球","A green neon tube loops around an opal glass sphere",false],
["https://deepmind.google/blog/introducing-gemini-4-live-and-gemini-4-live-translate","/art/features/109.jpg","一列由青色渐变到橙色的玻璃声波连接黑白耳机","A glass waveform changes from teal to orange between black and white earbuds",false],
["https://deepmind.google/blog/genie-4-is-now-available","/art/features/110.jpg","游戏手柄前的发光门框里出现草甸和天然石拱","A glowing portal reveals a meadow and a stone arch beyond a game controller",false],
["https://www.microsoft.com/en-us/research/podcast/can-ai-help-build-a-healthier-future","/art/features/111.jpg","蓝色听诊器放在显示心电波形的平板上","A blue stethoscope rests on a tablet displaying a heart rhythm",false],
["https://www.dwarkesh.com/p/rsi","/art/features/112.jpg","蓝白小方块沿斜面倾泻而下","Blue and white cubes cascade down a slope",false],
["https://www.microsoft.com/en-us/research/blog/lazare-veni-foras-reprogramming-dormant-neurons-to-backdoor-ai-agents","/art/features/113.jpg","蓝色神经网络模型中的一个节点亮起橙红色的光","A single node glows red-orange in a model of a blue neural network",false],
["https://www.microsoft.com/en-us/research/blog/formally-verifying-agent-written-full-stack-web-apps-with-pdd-kit","/art/features/114.jpg","多层青色六边形薄片嵌入钢制检具","A layered blue hexagon fits inside a steel inspection gauge",false],
["https://www.microsoft.com/en-us/research/blog/from-synthetic-enterprise-data-evaluations-to-real-microsoft-copilot-ai-confidence","/art/features/115.jpg","白色办公室模型中央摆着一组半透明的青色办公桌","Translucent turquoise desks stand at the center of a white office model",false],
["https://lexfridman.com/math-ai-crisis","/art/features/116.jpg","透明水槽中，红色染料卷入蓝色涡环","Red dye curls into a blue vortex ring in a clear tank",false],
["https://www.dwarkesh.com/p/noam-brown","/art/features/117.jpg","夕阳下，一队小型四旋翼无人机沿弧线掠过山谷","A line of small quadcopters arcs over a valley at sunset",false],
["https://www.dwarkesh.com/p/john-beren-charlie","/art/features/118.jpg","机械臂弯回身，用螺丝刀调整自己的关节","A robotic arm bends back to adjust its own joint with a screwdriver",false],
["https://www.dwarkesh.com/p/ajeya-cotra","/art/features/119.jpg","一排金属球前方的透明挡板外，红光照着一颗落单的小球","A red beam illuminates one steel ball separated from the others by a clear barrier",false],
["https://www.dwarkesh.com/p/openai-huggingface-narration","/art/features/120.jpg","电路板边缘，微缩城市的一角开始坍落","A miniature city crumbles at the edge of a circuit board",false],
["https://lexfridman.com/dhh-2","/art/features/121.jpg","车库工作台上的机械键盘和红色赛车手套","A red racing glove draped over a mechanical keyboard in a garage",false],
["https://lexfridman.com/jensen-huang","/art/features/122.jpg","黑色话筒悬在带绿色冷却管的服务器机架前","A black microphone hangs in front of a server rack with green cooling pipes",false],
["https://lexfridman.com/peter-steinberger","/art/features/123.jpg","工作台上，橙红色机械夹爪夹起白色鼠标","An orange-red gripper lifts a white mouse over a workbench",false],
["https://lexfridman.com/ai-sota-2026","/art/features/124.jpg","两只播客话筒对着展示计算硬件的机箱","Two podcast microphones frame a computer with its side panel open",false],
["https://blog.samaltman.com/sora-update-number-1","/art/features/125.jpg","放大镜下的电影胶片记录下海浪卷起的瞬间","A loupe magnifies a breaking wave on a strip of film",false],
["https://blog.samaltman.com/sora-2","/art/features/126.jpg","日落时分，天台上的投影仪映出一头由金色光点勾勒的鲸","At sunset, a rooftop projector casts a whale made of golden light",false],
["https://blog.samaltman.com/abundant-intelligence","/art/features/127.jpg","沿海小镇的灯光在山顶通信塔周围亮起","The lights of a coastal town glow around a hilltop communications tower at dusk",false],
["https://blog.samaltman.com/jakub-and-szymon","/art/features/128.jpg","画着网络图的黑板前摆着两杯咖啡","Two cups of coffee in front of a network diagram on a chalkboard",false],
["https://lexfridman.com/demis-hassabis-2","/art/features/129.jpg","红球压低蓝色网格布，一颗小蓝珠沿斜面滚向它","A red ball bends blue grid fabric as a small blue marble rolls toward it",false],
["https://blog.samaltman.com/the-gentle-singularity","/art/features/130.jpg","晨光中，一株绿芽从芯片阵列中长出","A green shoot emerges from a field of chips at sunrise",false],
["https://blog.samaltman.com/three-observations","/art/features/131.jpg","三枚透镜让同一片白色点阵呈现不同的大小","Three lenses show the same grid of white dots at different scales",false],
["https://blog.samaltman.com/reflections","/art/features/132.jpg","笔记本电脑旁，蛋糕上点着两支蜡烛","Two birthday candles on a cake beside a laptop",false],
["https://blog.samaltman.com/gpt-4o","/art/features/133.jpg","木桌上的白色音箱中央嵌着摄像头的概念图","Concept image of a white desktop speaker with an integrated camera lens",false],
["https://borischerny.com/ai/2026/12/21/software-singularity.html","/art/features/134.jpg","桌面机器不断吐出蓝色积木，一旁的手机样机只有外框","A desktop fabricator drops blue blocks beside the empty frame of a prototype phone",false],
["https://lexfridman.com/boris-cherny-katelyn-lesse-transcript","/art/features/135.jpg","测试台的金属扳杆旁亮着四盏绿灯和一盏黄灯","Four green lights and one amber light glow beside a metal test lever",false],
["https://lexfridman.com/dhh-2-transcript","/art/features/136.jpg","折起的纸张让红线直接跨过迷宫","A fold in the paper lets a red line cross a maze",false],
["https://lexfridman.com/jensen-huang-transcript","/art/features/137.jpg","单个机柜侧面露出一列服务器和铜制冷却管","A server rack with a side panel removed to reveal stacked units and copper cooling pipes",false],
["https://blogs.nvidia.com/blog/gtc-2026-news/#keynote","/art/features/138.jpg","一只折叠机械臂置于透明防护罩内，锁孔中插着黄铜钥匙","A folded robotic arm sits in a clear case with a brass key in its lock",false],
["https://steipete.me/posts/2026/openclaw","/art/features/139.jpg","一把手柄呈三爪形的黄铜钥匙横放在透明台座上","A brass key with a three-pronged handle rests on a clear pedestal",false],
["https://lexfridman.com/peter-steinberger-transcript","/art/features/140.jpg","拱桥连接砖砌方台和白色曲面建筑模型","A model bridge links angular brick terraces and curved white forms",false],
["https://www.meta.com/superintelligence","/art/features/141.jpg","海边落日下，黑色智能眼镜的镜框上嵌有摄像头","Black smart glasses with a camera in the frame at sunset by the sea",false],
["https://lexfridman.com/demis-hassabis-2-transcript","/art/features/142.jpg","高速摄像机对准桌面，红球的连续影像勾出反弹轨迹","A high-speed camera captures a red ball bouncing in a sequence of exposures",false],
["https://lexfridman.com/sundar-pichai-transcript","/art/features/143.jpg","两个蓝色链环将纸卡与几张资料页连在一起","Two linked blue loops join a small card to a stack of papers",false],
["https://x.com/karpathy/status/1886192184808149383","/art/features/144.jpg","红色话筒与键盘之间连接着螺旋光带","A red spiral connects a microphone to a laptop keyboard",false],
["https://about.fb.com/news/2024/07/open-source-ai-is-the-path-forward","/art/features/145.jpg","打开的绿色工具箱中分格放着带彩色散热片的电子模块","An open green toolbox holds separate electronic modules with colorful heat sinks",false],
["https://lexfridman.com/yann-lecun-3-transcript","/art/features/146.jpg","逆光下，带有露珠的枫叶一侧逐渐化为白色网格","One side of a backlit maple leaf with dewdrops fades into a white mesh",false],
["https://lexfridman.com/jeff-bezos-transcript","/art/features/147.jpg","黄铜望远镜的镜片上浮现木星与四颗卫星的影像","Jupiter and four moons appear in the lens of a brass telescope",false],
["https://lexfridman.com/elon-musk-4-transcript","/art/features/148.jpg","放大镜下叠着同一座山的多张底片","Overlapping mountain photographs under a film loupe",false],
["https://lexfridman.com/mark-zuckerberg-3-transcript","/art/features/149.jpg","三台摄像机前，青色网格沿着白色石膏面具的轮廓弯曲","A teal grid follows the contours of a white plaster mask in front of three cameras",false],
["project:https://github.com/mlflow/mlflow","/art/features/150.jpg","三个彩色提手的实验模块连着记录仪，纸带上印出三条曲线","Three color-coded modules feed a recorder that prints three matching traces",true],
["project:https://github.com/Gamer92000/echo-dot-assist","/art/features/151.jpg","亮着蓝色光环的智能音箱摆在暖色台灯旁","A smart speaker with a blue light ring sits beside a warm desk lamp",true],
["project:https://github.com/ccch1mneyyy/dsh-TUI","/art/features/152.jpg","复古终端屏幕上亮着绿色对话气泡","Green speech bubbles on a vintage terminal",true],
["project:https://github.com/pydantic/monty","/art/features/153.jpg","透明沙箱里的黄铜蛇雕塑盘绕着一枚芯片","A brass snake sculpture coils around a chip in a clear sand-filled box",true],
["project:https://github.com/armanlife/arman-vpn-client","/art/features/154.jpg","平板电脑的画面与蓝色隧道相接，底座上放着一把钥匙","A tablet screen lines up with a blue tiled tunnel, with a key at its base",true],
["project:https://github.com/thesysdev/openui","/art/features/155.jpg","柱状图、方格与开关造型的界面模块嵌在透明底板上","A chart, grid and switch fit into a translucent board as separate interface tiles",true],
["project:https://github.com/BerriAI/litellm","/art/features/156.jpg","三根彩色编织线接入同一个白色转接器","Three braided cables meet at a white adapter",true],
["project:https://github.com/0x0funky/agent-sprite-forge","/art/features/157.jpg","由橙色小方砖拼成的搬运机器人抱着包裹走过网格桌垫","A delivery robot made of orange tiles carries a parcel across a gridded work mat",true],
["project:https://github.com/pingdotgg/t3code","/art/features/158.jpg","手机和电脑屏幕上显示相同的绿色进度环","Matching green progress rings appear on a phone and a laptop",true],
["project:https://github.com/NVlabs/nanolize","/art/features/159.jpg","弧形轨道上的微型摄影机对准红色圆环雕塑，后方挂着分镜草图","A miniature camera on curved rails faces a red ring sculpture in front of storyboard sketches",true],
["project:https://github.com/flohoeller/affectui","/art/features/160.jpg","半透明彩色方片悬挂成树状结构","A tree-shaped mobile of translucent colored tiles",true],
["project:https://github.com/opensetlabs/openset-llm","/art/features/161.jpg","窗边的电脑主板上，一株微型盆栽从处理器上长出","A tiny bonsai grows from a desktop processor on a motherboard by a window",true],
["https://news.ycombinator.com/item?id=51021542","/art/features/162.jpg","橙色绑带将白色计算模块固定在黑色测试架上","Orange straps secure a white computing module to a black test rig",false],
["https://news.ycombinator.com/item?id=51019938","/art/features/163.jpg","键盘上降下红白相间的小拦杆，顶部亮着警示灯","A red-and-white barrier with an amber light blocks the keys on a keyboard",false],
["https://news.ycombinator.com/item?id=51019266","/art/features/164.jpg","镜面映出校准格上方的检测镜头","An inspection lens reflected in a mirror above a calibration grid",false],
["https://news.ycombinator.com/item?id=51019239","/art/features/165.jpg","金属压机下，由蓝色小球和金色连杆组成的网格逐渐折叠","A lattice of blue beads and gold links folds under a metal press",false],
["https://news.ycombinator.com/item?id=51012497","/art/features/166.jpg","黑色服务器机柜上方挂着红色警铃","A red alarm bell hangs above a black server cabinet",false],
["https://news.ycombinator.com/item?id=51012173","/art/features/167.jpg","一蓝一银两辆赛车并排抵达终点线","A blue race car and a silver one reach the finish line side by side",false],
["https://news.ycombinator.com/item?id=50985192","/art/features/168.jpg","听证室的话筒旁放着一册蓝色卷宗","A blue binder by a hearing-room microphone",false],
["https://news.ycombinator.com/item?id=50967763","/art/features/169.jpg","机房玻璃隔墙外的红色急停手柄旁亮着橙色指示灯","An amber light glows beside a red emergency shutoff lever outside a glass-walled server room",false],
["https://news.ycombinator.com/item?id=50965255","/art/features/170.jpg","山顶的笔记本上压着一块晶石，远处群峰迎来日出","A crystal holds down an open notebook above mountains at sunrise",false],
["https://news.ycombinator.com/item?id=50956920","/art/features/171.jpg","办公室的纸箱里装着盆栽、笔记本和刻有发光网络的透明方块","A potted plant, notebook and clear cube with a glowing network sit in a moving box in an office",false],
["https://news.ycombinator.com/item?id=50955200","/art/features/172.jpg","空机柜中放着一台小型计算机","A compact computer inside a nearly empty server rack",false],
["https://news.ycombinator.com/item?id=50955160","/art/features/173.jpg","带有扬声器的毛绒熊坐在空货架前的纸箱里","A teddy bear with a built-in speaker sits in a carton in front of empty shelves",false],
["https://news.ycombinator.com/item?id=50954030","/art/features/174.jpg","键盘上，一卷文件带有压着代码符号的红色蜡封","A rolled document on a keyboard bears a red wax seal with a code symbol",false],
["https://news.ycombinator.com/item?id=50949692","/art/features/175.jpg","蓝色游戏手柄的摇杆被限制在一道金属直槽中","A straight metal slot restricts the joystick on a blue game controller",false],
["https://news.ycombinator.com/item?id=50949205","/art/features/176.jpg","网格阴影落在微缩住宅区上","A grid casts shadows on a miniature residential neighborhood",false],
["https://news.ycombinator.com/item?id=50948647","/art/features/177.jpg","三个等高的黄铜圆柱摆在高度递增的深色石台上","Three matching brass cylinders sit on dark stone plinths of increasing height",false],
["https://news.ycombinator.com/item?id=50943084","/art/features/178.jpg","空会议室里，一根羽毛从扩音器前飘过","A feather floats in front of a megaphone in an empty boardroom",false],
["https://news.ycombinator.com/item?id=50935626","/art/features/179.jpg","阳光照进陶艺工作室，转盘上是湿润的陶罐，后方是合上的电脑","Sunlight falls on a wet clay pot on a wheel, with a closed laptop behind it",false],
["https://news.ycombinator.com/item?id=50934735","/art/features/180.jpg","一道红光扫过两座面部轮廓不同的雕像","Red light crosses two sculptures with distinct profiles",false],
["https://news.ycombinator.com/item?id=50929977","/art/features/181.jpg","水库中的碧水从钢制闸门中央的窄口流出","Turquoise water pours from a narrow opening in a steel sluice gate",false],
["https://news.ycombinator.com/item?id=50927560","/art/features/182.jpg","一位长者转动木制弹珠轨道的黄铜摇柄","An older hand turns the brass crank of a wooden marble run",false],
["https://news.ycombinator.com/item?id=50927051","/art/features/183.jpg","城市模型的屋顶由光纤相连，三处橙色光点构成三角形","Fiber optics connect rooftops in a city model, with three amber nodes forming a triangle",false],
["https://news.ycombinator.com/item?id=50925606","/art/features/184.jpg","一支黄色纸箭头与灰色箭头指向相反","One yellow paper arrow points against a field of gray arrows",false],
["https://news.ycombinator.com/item?id=50925475","/art/features/185.jpg","镊子夹着橙色模块，对准芯片布局模型中央的凹槽","Tweezers hold an orange block above a slot in a model chip layout",false],
["https://news.ycombinator.com/item?id=50922488","/art/features/186.jpg","木偶面前的机械臂在墙上投出巨大的人形影子","A robotic arm facing a wooden figure casts a huge human-shaped shadow",false],
["https://news.ycombinator.com/item?id=50921838","/art/features/187.jpg","双显卡机箱通过两根铜管连接热水罐的概念图","Concept image of two graphics cards connected to a hot water tank by copper pipes",false],
["https://news.ycombinator.com/item?id=50921804","/art/features/188.jpg","打开的练习本上摆着红绳木环解谜玩具","A wooden ring and cord puzzle on an open workbook",false],
["https://news.ycombinator.com/item?id=50921788","/art/features/189.jpg","雨滴落在玻璃罩上，罩内的房屋模型亮着暖灯","Rain beads on a glass dome sheltering a miniature house with a warm light inside",false],
["https://news.ycombinator.com/item?id=50921426","/art/features/190.jpg","空教室的课桌上摆着红书包和平板电脑","A red schoolbag and a tablet rest on a desk in an empty classroom",false],
["https://news.ycombinator.com/item?id=51014633","/art/features/191.jpg","银色奖杯立在一摞歪斜的彩色透明砖上","A silver trophy balances on a crooked stack of translucent colored blocks",false],
["https://news.ycombinator.com/item?id=51012335","/art/features/192.jpg","玻璃罩下摆着一本绿色笔记本","A green notebook under a glass bell jar",false],
["https://news.ycombinator.com/item?id=50958206","/art/features/193.jpg","工作室里的相机屏幕显示着一座有瀑布的空中岛屿","A studio camera screen shows a floating island with a waterfall",false],
["https://news.ycombinator.com/item?id=50917761","/art/features/194.jpg","阅片室的眼镜后方，显示器呈现一张模拟胸片","Reading glasses sit before a monitor displaying a simulated chest X-ray",false],
["https://news.ycombinator.com/item?id=51008060","/art/features/195.jpg","两只黑色公文箱并排立在石柱长廊中，阳光从门缝照进来","Two black briefcases stand in a colonnade as sunlight streams through a partly open door",false],
["https://news.ycombinator.com/item?id=51005287","/art/features/196.jpg","木制算盘底座连着一块小电路板","A wooden abacus connected to a small circuit board",false],
["https://news.ycombinator.com/item?id=51002983","/art/features/197.jpg","刻有循环箭头的浅紫色卡片被剪成两半","A lavender card embossed with circular arrows has been cut in two",false],
["https://news.ycombinator.com/item?id=51002896","/art/features/198.jpg","电脑键盘上展开的迷你行李箱里装着键帽和一条青色线缆","An open miniature suitcase on a keyboard holds keycaps and a teal cable",false],
["https://news.ycombinator.com/item?id=51002442","/art/features/199.jpg","透明蓝色窗口模型上立着两根构成暂停符号的琥珀色方柱","Two amber bars form a pause symbol on a blue glass model of a browser window",false],
["https://news.ycombinator.com/item?id=51000903","/art/features/200.jpg","树枝上的椭圆相框围成一幅家谱","Oval picture frames arranged on branches as a family tree",false],
["https://news.ycombinator.com/item?id=51000839","/art/features/201.jpg","玻璃展柜中的两枚芯片上放着一张空白红色价签","A blank red price tag rests on two chips in a glass display case",false],
["https://news.ycombinator.com/item?id=50999634","/art/features/202.jpg","红色绒盒里放着钢笔和自动铅笔，透明盒盖上有电路纹路","A fountain pen and a mechanical pencil lie in a velvet case with circuit patterns on the lid",false],
["https://news.ycombinator.com/item?id=50996047","/art/features/203.jpg","青色铁盒里码着带有黑色遮挡条的记录纸卷","Rolls of paper with black redaction bars sit in a turquoise metal box",false],
["https://news.ycombinator.com/item?id=50984099","/art/features/204.jpg","一座木制模型桥的桥面留着缺口","A gap in the deck of a model wooden bridge",false],
["https://news.ycombinator.com/item?id=50982754","/art/features/205.jpg","铅笔尖上的微型扬声器振起一道金色声波","A miniature loudspeaker balanced on a pencil tip sends out a wave of golden dust",false],
["https://news.ycombinator.com/item?id=50914441","/art/features/206.jpg","电路板上，锈蚀的继电器旁立着透明外壳的新元件","A corroded relay stands beside a new clear-cased component on a circuit board",false],
["https://news.ycombinator.com/item?id=50913292","/art/features/207.jpg","一座机械星象仪用黑色立方体、玻璃球和圆片模拟虚构星系","A mechanical orrery models a fictional solar system with a black cube, a glass sphere and a disk",false],
["https://news.ycombinator.com/item?id=50997884","/art/features/208.jpg","水泥台阶上放着红白扩音器和纸板","A red and white megaphone and cardboard signs on a concrete step",false],
["https://news.ycombinator.com/item?id=50967756","/art/features/209.jpg","关闭的金库门前摆着一根拔下的白色网线","An unplugged white Ethernet cable lies in front of a closed bank vault",false],
["https://news.ycombinator.com/item?id=50955073","/art/features/210.jpg","两支话筒前，耳机中间摆着两枚硬币","Two coins rest between the earcups of headphones in front of a pair of microphones",false],
["https://news.ycombinator.com/item?id=50947294","/art/features/211.jpg","绿色电路板上的铜线从一个焊点分叉，在另一个焊点汇合","Copper traces on a green circuit board split at one joint and meet at another",false],
["https://news.ycombinator.com/item?id=50923129","/art/features/212.jpg","黄昏海港里，一座黄色浮标亮着灯","An amber buoy shines in a harbor at dusk",false],
["https://news.ycombinator.com/item?id=50918411","/art/features/213.jpg","水平仪的黄绿色液体中，气泡略偏向右侧刻线","A bubble in a yellow-green spirit level sits just to the right of center",false],
["https://news.ycombinator.com/item?id=50911359","/art/features/214.jpg","一叠金色硬币顶起键盘上的黑色按键","A stack of gold coins lifts a black keycap above a keyboard",false],
["https://news.ycombinator.com/item?id=50906959","/art/features/215.jpg","一张背面朝上的照片贴在熄屏手机上，旁边放着一朵白花","A photograph is taped face down on a dark phone beside a white flower",false],
["https://www.dwarkesh.com/p/openai-huggingface","/art/features/216.jpg","一块橙色骨牌倒向白色螺旋队列","An orange domino tips into a spiral of white tiles",false],
["https://news.ycombinator.com/item?id=50984205","/art/features/217.jpg","绘图仪笔尖下，平行的墨线拐成一道蓝色螺旋","Parallel lines curve into a blue spiral beneath a plotter pen",false],
["https://huggingface.co/zai-org/GLM-5.4","/art/features/218.jpg","芯片连接着一圈绿色发光光纤，环上分布着三个金色模块","A chip connects to a green fiber-optic loop with three gold modules",true],
["https://huggingface.co/FermionResearch/Neutrino-2","/art/features/219.jpg","千分尺夹着一叠呈扇形散开的紫色薄片","A micrometer holds a fan of thin violet wafers",true],
["https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF","/art/features/220.jpg","芯片旁的青色光纤绕着同一轴心成环","Turquoise fiber loops around a common hub beside a chip",true],
["https://huggingface.co/sabicap/sabi-noema-1.5","/art/features/221.jpg","带有五格橙色指示灯的多功能折叠工具放在黑色键盘上","A blue multitool with five amber lights rests on a black keyboard",false],
["https://huggingface.co/Nanbeige/Nanbeige4.3-3B","/art/features/222.jpg","桌钟旁的小型机械臂正在翻动橙色日程卡片","A miniature arm turns an orange schedule card beside a desk clock",false],
["https://huggingface.co/BILGEM-AI/Bilge-9B-base","/art/features/223.jpg","两本封面一红一蓝的书在桌上展开，旁边是一杯茶","Two open books with red and blue covers sit by a glass of tea",false],
["https://huggingface.co/ego-ai/Gemma-4-31B-Persona-Voice-GGUF","/art/features/224.jpg","酒红色靠椅上的耳麦旁，珊瑚色丝线围成对话气泡","Coral threads form a speech bubble beside a headset on a burgundy chair",false],
["https://huggingface.co/LiquidAI/LFM3-1.7B","/art/features/225.jpg","手机屏幕的便笺上立着一个蓝色折纸铃铛","A blue paper bell sits atop a sticky note on a phone",false],
["https://huggingface.co/PreTrainBench/gemini-4-neon-seed2","/art/features/226.jpg","一只带红色指针的秒表放在排列整齐的芯片上","A stopwatch with a red hand rests on a grid of processors",false],
["https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF","/art/features/227.jpg","蓝框算盘的三根铜杆上串着黑、白、绿三色方珠，底座嵌有电路板","A blue abacus with black, white and green cubes on three brass rods stands on a circuit board",false],
["https://huggingface.co/Amazon-FMR/Ergo","/art/features/228.jpg","自动档案架从多排文件夹中取出一份连着铜线的橙色档案","An automated lift selects an orange folder linked by wires to a shelving unit",false],
["https://huggingface.co/Akahsizrr/voltron-1.4-mini","/art/features/229.jpg","一张蓝色存储卡放在酒红色微型设备旁","A blue memory card lies beside a compact burgundy device",false],
["https://huggingface.co/OBLITERATUS/Kimi-K3.1-Pro-OBLITERATED","/art/features/230.jpg","图书馆木桌上摊开的厚书里夹着红蓝两条丝带书签","Red and blue ribbon bookmarks run through the fanned pages of a thick book on a library table",false],
["https://huggingface.co/orcarouter/Qwen4-35B-A3B-abliterated-GGUF","/art/features/231.jpg","红、青两种提手的打印机吐出相同的蓝色方格纸带","Two printers with red and teal handles produce matching strips of blue graph paper",false],
["https://huggingface.co/zai-org/GLM-5.3","/art/features/232.jpg","一枚橙色齿轮与长排传动机构里的黄铜齿轮啮合","An orange gear meshes with brass cogs in a long drive mechanism",false],
["https://huggingface.co/peasantsmith/DeepSeek-V4.1-Flash-1214-Maya-GGUF","/art/features/233.jpg","亮黄色背景上，三张带金色触点的透明存储卡由大到小套在一起","Three translucent memory cards with gold contacts nest inside one another against a bright yellow background",false],
["https://huggingface.co/0xSero/DeepSeek-V4.1-Flash-1214-Obliterated","/art/features/234.jpg","显微镜下，三块铜片上的网格由粗到细","Three copper plates with different grid densities sit beneath a microscope",false],
["https://huggingface.co/Relic-Studios/DWD-UltraFrame","/art/features/235.jpg","一条绿色胶片穿过放映机，镜头射出金色光束","A green filmstrip runs through a projector casting a golden beam",false],
["https://huggingface.co/WarmBloodAban/Minimax-h3_Singularity","/art/features/236.jpg","一尾红白锦鲤从白边照片中跃出，水珠溅上深色石面","A red and white koi leaps out of a white-bordered photograph, splashing water across dark stone",false],
["https://huggingface.co/openbmb/VoxCPM2","/art/features/237.jpg","紫色录音间里，白瓷嘴唇雕塑前浮现一圈圈光波","Rings of violet light spread from a white ceramic sculpture of lips in a recording booth",false],
["https://huggingface.co/sahilmahendrakar/Earlybird-29M","/art/features/238.jpg","清晨，一只金翅雀站在树枝上的录音麦克风上鸣叫","A goldfinch sings from a recorder microphone on a mossy branch in the morning light",false],
["https://huggingface.co/third-intelligence/Haas-ja-v1.5","/art/features/239.jpg","夜间站台的笔记本上放着一台录音机，背后列车疾驰而过","A field recorder sits on a notebook as a train speeds past a station platform at night",false],
["https://huggingface.co/krea/Krea-2-Raw","/art/features/240.jpg","暗房红灯下，相纸在显影盘里浮现白色梨子图案","A white pear emerges on a photographic print under red darkroom light",false],
["https://huggingface.co/longyu1315/king-balance-preview","/art/features/241.jpg","调音台上的两枚推子停在同一高度，上方两列指示灯亮起","Two mixer faders sit at the same height below matching rows of indicator lights",false],
["https://huggingface.co/Comfy-Org/ACE-Music-V1-Flash","/art/features/242.jpg","一根弯成波浪形的珊瑚色音频线连接着两台青绿色设备","A coral patch cable curves like a wave between two teal audio modules",false],
["https://huggingface.co/LoyalAI/Pack-of-Pups","/art/features/243.jpg","木质小方盒的孔阵中，八枚三色圆柱凸起","Eight pegs in three colors rise from the grid of a small wooden device",false],
["https://huggingface.co/PrimeIntellect/INTELLECT-4","/art/features/244.jpg","铺着绿色毡布的木托盘层层嵌套，中心放着一颗钢珠","Green felt-lined wooden trays nest around a single steel ball",false],
["https://huggingface.co/Sauers/daughter-eim1","/art/features/245.jpg","毛笔尖的墨滴悬在松树山水画上方，两侧是红梅和砚台","A drop of ink hangs from a brush above a painted pine and mountains, flanked by red plum blossoms and an inkstone",false],
["https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16","/art/features/246.jpg","金属旋钮周围环绕着四个琥珀色指示灯","Four amber lights surround a metal selector knob",false],
["https://huggingface.co/meta-llama/Meta-Llama-3-8B-Instruct","/art/features/247.jpg","蓝白两只陶瓷对话气泡上分别有三个圆点和三道横线","Two ceramic speech bubbles, blue with three dots and white with three raised lines",false],
["https://huggingface.co/AtomicChat/DeepSeek-V4.1-Flash-1214-Uncensored-GSQ-RCO-GGUF","/art/features/248.jpg","五只大小递减的金属盒里各装着一卷泛绿光的薄带，另有一卷立在前方","Five open metal cases of decreasing size hold glowing green coils, with one more roll standing in front",false],
["https://huggingface.co/LoyalAI/Loyal-Puli-30B","/art/features/249.jpg","小型折叠工具盒中排着黑、白、银三色金属片","A small folding tool case holds black, white and silver strips",false],
["https://huggingface.co/third-intelligence/edama-petit-0.1-31b-a3b","/art/features/250.jpg","深浅两色木条相互咬合，组成方形益智拼具","Light and dark wooden bars interlock to form a cube puzzle",false],
["https://huggingface.co/Kujirachan/Muse-Glimmer-1.5-30B-CHiPS-Abliterated-GGUF","/art/features/251.jpg","紫、橙、青三色透明对话气泡彼此重叠，在暗色台面上投下倒影","Overlapping purple, orange and teal glass speech bubbles reflect in a dark tabletop",false],
["https://huggingface.co/AtomicChat/GLM-5.4-Uncensored-GSQ-RCO-GGUF","/art/features/252.jpg","检查灯照亮两只分别系着黄线和蓝线的半透明纸袋","An inspection lamp illuminates two translucent envelopes tied with yellow and blue string",false],
["https://huggingface.co/strata-engine/Qwen4-35B-A3B-Strata","/art/features/253.jpg","模型升降机载着橙色方块穿行于石墨、铜和玻璃层之间","A miniature elevator carries an orange cube between layers of graphite, copper and glass",false],
["https://huggingface.co/LoyalAI/Loyal-Puli-1.5-30B","/art/features/254.jpg","电路板上立着金属拨杆，底座的三个圆点中间亮着青色灯光","A metal toggle rises from a circuit board, with the center of three indicator dots glowing cyan",false],
["https://huggingface.co/zai-org/GLM-5.4-BF16","/art/features/255.jpg","检测台上的红色激光标出两块金属的高度差","A red laser highlights a height difference between metal blocks on a precision bench",false],
["https://huggingface.co/OpenUncensored/GLM-5.4-Uncensored","/art/features/256.jpg","两张光盘分别贴有红色与蓝绿色圆形标签","Two optical discs marked with red and teal seals in overlapping cases",false],
["https://huggingface.co/StudioYebisu-ship-it/edama-petit-0.1-31b-a3b-roleplay-character-lora-kit-ja","/art/features/257.jpg","围着蓝围巾的木雕狐狸提线偶站在纸灯下，身旁是几叠扎好的卡片","A wooden fox marionette in a blue scarf stands beside bundles of cards under a paper lantern",false],
["https://huggingface.co/perplexity-ai/hydra-1-flash","/art/features/258.jpg","几人围在资料板前，用彩线将三张照片连到同一张索引卡","A team connects three photos to one index card with colored threads",false],
["https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-NVFP4","/art/features/259.jpg","一本厚书的书页中伸出一条红色丝带书签","A red bookmark ribbon emerges from the pages of a thick book",false],
["https://huggingface.co/ecogpt/humanizer-v195b-nvfp4","/art/features/260.jpg","黄铅笔尾端的粉色橡皮正擦去纸上的锯齿线，下方留着一道平滑曲线","A pink pencil eraser rubs out a jagged line above a smooth curve on paper",false],
["https://huggingface.co/pengsonal/DeepSeek-V4-All-Devices-GGUF","/art/features/261.jpg","抽屉里的模块各有不同的接口和彩色标签","A drawer holds modules with different connectors and colored tabs",false],
["https://huggingface.co/nvidia/Qwen4-35B-A3B-NVFP4","/art/features/262.jpg","蓝色玻璃波浪的一侧平滑，另一侧由阶梯状方块组成","A blue glass wave transitions from a smooth curve to stepped cubes",false],
["https://huggingface.co/OS-Software/Qwen4-35B-A3B-Uncensored-Heretic-v3-GGUF","/art/features/263.jpg","光学实验台上，光束穿过蓝橙色棱镜，在圆形屏幕上投出同心光环","A beam passes through blue and amber prisms on an optical bench, casting concentric rings on a circular screen",false],
["https://huggingface.co/meta-llama/Llama-3.1-8B-Instruct","/art/features/264.jpg","八个彩色对话气泡围绕着一只金属地球仪","Eight colored speech bubbles encircle a metal globe",false],
["https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B","/art/features/265.jpg","走马盘内壁排列着燕子振翅的连续画格","Successive drawings of a swallow in flight line a zoetrope drum",false],
["https://huggingface.co/Lightricks/LTX-2.5-Diffusers","/art/features/266.jpg","摄影棚的聚光灯下，一缕金色微尘沿着半开的黑白场记板飘散","A trail of golden dust follows the raised arm of a black and white clapperboard under a studio spotlight",false],
["https://huggingface.co/Wan-AI/Wan2.2-T2V-A14B","/art/features/267.jpg","片场里，橙色摄影车载着一台黑色摄影机沿弯曲轨道行驶","An orange camera dolly carries a black cinema camera along curved rails on a soundstage",false],
["https://huggingface.co/AmaLS367/MiniMax-H3-AmaFloat","/art/features/268.jpg","一片淡黄色羽毛悬在朝上的电影镜头上方","A pale yellow feather floats above an upward-facing cinema lens",false],
["https://huggingface.co/SulphurAI/Sulphur-2-base","/art/features/269.jpg","一筒亮黄色晶体置于金属片盘上，深色胶片环绕在周围","A glass cylinder of bright yellow crystals rests on a metal reel surrounded by loops of dark film",false],
["https://huggingface.co/tencent/HunyuanVideo-1.5","/art/features/270.jpg","纸面上，微型摄影机正对着纸浪中的红帆船","A miniature camera films a red sailboat among waves rising from a sheet of paper",false],
["https://huggingface.co/OliviaRossi/Minimax-H3-Hybrid-DMAD-PDMD","/art/features/271.jpg","橙色与青色光束在胶片剪辑器的玻璃片上会合","Amber and turquoise beams meet in the glass of a film viewer",false],
["https://huggingface.co/Wan-AI/Wan2.1-T2V-1.3B","/art/features/272.jpg","青绿色桌面上，翻动的画册连续画出一艘红色小帆船驶过蓝色波浪","The turning pages of a flipbook on a teal table show a red sailboat riding blue waves",false],
["https://huggingface.co/Lightricks/LTX-2.5","/art/features/273.jpg","一只橙色蝴蝶扇动翅膀，仿佛要从晾起的照片上飞出来","An orange butterfly lifts its wings from a photograph hanging on a line",false],
["https://huggingface.co/DataifyResearch/Minimax-h3_Singularity_V3","/art/features/274.jpg","水珠仿佛从樱桃落水的相片中跃出","Droplets appear to rise out of a photograph of a cherry splashing into water",false],
["https://huggingface.co/indhic-ai/MiniMax-H3-CrispVAE","/art/features/275.jpg","枫叶前的透明棱镜中，五个橙色叶影仿佛在逐帧转动","A clear prism in front of a maple leaf shows five orange leaf images at successive angles",false],
["https://huggingface.co/OliviaRossi/Minimax-H3-Sulphur3-10Erosmax-SingularityV2-TriPrism-TurboFusion","/art/features/276.jpg","照片里的红色丝带穿过玻璃棱镜，在空中飘动","A red ribbon flows out of a photograph through a glass prism",false],
["https://huggingface.co/Comfy-Org/Wan-2.2","/art/features/277.jpg","翻起的画册纸页上排列着蓝色帆船逐浪的连续画面","Successive drawings of a blue sailboat riding waves appear along the curling pages of a flipbook",false],
["https://huggingface.co/GensPI/Vidu-S3","/art/features/278.jpg","一只蓝绿色蜂鸟悬停在橙花前，翅膀的多重曝光留下连续振翅的轨迹","A turquoise hummingbird hovers at an orange blossom, with multiple exposures tracing its wingbeats",false],
["https://huggingface.co/BobMcoy/MinimaxH3_Temporal_Upscaler4x","/art/features/279.jpg","放大镜下，胶片上奔跑的猎豹清晰可见","A loupe magnifies a frame of a sprinting cheetah on a filmstrip",false],
["https://huggingface.co/Wan-AI/Wan2.2-I2V-A14B","/art/features/280.jpg","方形取景框中，一枚红色陀螺正快速旋转","A red top spins inside a square camera viewfinder",false],
["https://huggingface.co/neuphonic/neutts-mini-1","/art/features/281.jpg","一只亮着绿灯的深蓝色迷你扬声器夹在橙色文件夹边缘，几张白纸从夹内露出","A navy mini speaker with a green light clips to an orange folder holding white sheets of paper",false],
["https://huggingface.co/KingNish/Chotu-TTS-v0.3","/art/features/282.jpg","草地上的黄色花朵中心嵌着一枚微型扬声器","A tiny speaker sits at the center of a yellow flower in a meadow",false],
["https://huggingface.co/naklecha/caramel-2","/art/features/283.jpg","摊开的书页间伸出一只琥珀色喇叭","An amber horn rises from the pages of an open book",false],
["https://huggingface.co/ampixa/sanoTTS","/art/features/284.jpg","酒红色背景上，米白色折纸做成微张的嘴唇和向两侧扩散的声波","Pleated cream paper forms parted lips and radiating sound waves against a burgundy background",false],
["https://huggingface.co/bgub/pokka","/art/features/285.jpg","酒红色舞台幕布前，提线木鸟嘴边延伸出一串圆形纸片","A chain of paper circles extends from a wooden bird puppet’s beak against a red curtain",false],
["https://huggingface.co/mesmertech/mesm-tts","/art/features/286.jpg","一枚圆形扬声器嵌在红色打字机的按键中间","A round speaker sits among the keys of a red typewriter",false],
["https://huggingface.co/fishaudio/drama-3","/art/features/287.jpg","聚光灯下，白色笑脸和蓝色悲剧面具靠在复古黄铜麦克风旁","A smiling ivory mask and a sorrowful blue mask sit beside a vintage brass microphone under a spotlight",false],
["https://huggingface.co/hexgrad/Kokoro-82M","/art/features/288.jpg","录音室的木框里，红色小扬声器排成心形与声波","Small red speakers form a heart and a waveform inside a wooden studio frame",false],
["https://huggingface.co/TelegramMessenger/TinyASR","/art/features/289.jpg","一枚装有微型麦克风的蓝色玻璃气泡映在手机屏幕上","A glass speech bubble containing a tiny microphone is reflected on a phone screen",false],
["https://huggingface.co/CohereLabs/cohere-transcribe-2.0","/art/features/290.jpg","一条白纸带从深青色录音磁带中伸向桌前，末端叠成整齐的一摞","A white strip of paper streams from a dark teal cassette and folds into a stack on the desk",false],
["https://huggingface.co/FeanorLabs/Kirinki-110M","/art/features/291.jpg","麦克风下方，红蓝小片落入玻璃漏斗，在木盘中排成几行","Red and blue tiles drop from a microphone into a glass funnel and line up in a wooden tray",false],
["https://huggingface.co/CohereLabs/cohere-transcribe-2.0-nano","/art/features/292.jpg","浅绿色小型打印机送出印有波形和短线的纸条","A mint-green printer feeds out paper marked with a waveform and short bars",false],
["https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3","/art/features/293.jpg","一只虎皮鹦鹉站在老式打字机的空格键上，探身靠近银色领夹麦克风","A budgerigar perched on a vintage typewriter’s space bar leans toward a silver lapel microphone",false],
["https://huggingface.co/openai/whisper-large-v3-turbo","/art/features/294.jpg","一根白色羽毛轻触黑色麦克风的金属网罩","A white feather brushes the mesh of a black microphone",false],
["https://huggingface.co/openai/whisper-large-v3","/art/features/295.jpg","蓝色光丝汇入吸音棉上的白瓷耳朵模型","Blue filaments converge on a white ceramic ear resting on acoustic foam",false],
["https://huggingface.co/audarai/Audar-ASR-V2-Edge","/art/features/296.jpg","带灰色防风罩的麦克风架在山岩上的小三脚架上，远处是冰川和雪峰","A microphone with a gray windscreen stands on a small tripod overlooking a glacier and snowy peaks",false],
["https://huggingface.co/speridlabs/iris-360","/art/features/297.jpg","荒漠中的镜面球映出晚霞，旁边放着纸笔","A mirrored sphere reflects a desert sunset beside a pencil and notepad",false],
["https://huggingface.co/0ppxnhximxr/SnapRef-Moss-v4","/art/features/298.jpg","苔藓和蕨叶从木框里的森林素描延伸到桌面","Moss and ferns spill from a framed forest drawing onto a desk",false],
["https://huggingface.co/Qwen/Qwen-Image-2.1","/art/features/299.jpg","画笔在白色画布上刷出一道鲜红笔触，蓝色蝴蝶在红花上方展翅","A blue butterfly spreads its wings above a red flower in a brushstroke of crimson paint on white canvas",false],
["https://huggingface.co/black-forest-labs/FLUX.1-dev","/art/features/300.jpg","玻璃墨水瓶里，盘旋的蓝色墨水托起一只白天鹅","A white swan rises from swirling blue ink inside a glass inkwell",false],
["https://huggingface.co/abenzerps/Qwen-Image-2.1-Turbo-Quantized","/art/features/301.jpg","蓝色底板上的黄色小瓷片拼成一朵向日葵","A mosaic of yellow ceramic tiles forms a sunflower against a blue background",false],
["https://huggingface.co/black-forest-labs/FLUX.1-schnell","/art/features/302.jpg","黄色即影即有相机放在长满青苔的石头上，正吐出一张秋林小径的照片","A yellow instant camera on a mossy rock ejects a photo of an autumn forest path",false],
["https://huggingface.co/krea/Krea-2-Turbo","/art/features/303.jpg","风扇吹起红黄颜料，纸面上显出一轮夕阳","A fan blows red and yellow pigment onto a card to form a sunset",false],
["https://huggingface.co/MiniMaxAI/MiniMax-H3-Image","/art/features/304.jpg","银色相机吐出一张红底白纸鹤的照片","A silver instant camera ejects a picture of a white paper crane against red",false],
["https://huggingface.co/ACE-Music/ACE-Music-V1-Flash","/art/features/305.jpg","木质共鸣箱上的银色音叉两端闪过一道蓝色电弧和金色火花","A blue arc and golden sparks flash between the prongs of a silver tuning fork on a wooden resonator",false],
["https://huggingface.co/stabilityai/stable-audio-3-small-sfx","/art/features/306.jpg","拟音棚里，麦克风对准踩进干树叶的靴子","A microphone points at a boot striking dry leaves in a Foley studio",false],
["https://huggingface.co/goldhub/YuE2-RS-FTW-4.6B","/art/features/307.jpg","木质音乐盒里，铜滚筒与金属音梳前垂下一条空白纸带","A blank paper strip hangs below a brass drum and metal comb in a wooden music box",false],
["https://huggingface.co/stabilityai/stable-audio-open-1.0","/art/features/308.jpg","头戴式耳机的一侧露出铜线圈和振膜，拆下的圆形网罩放在木桌上","One side of a pair of headphones reveals a copper coil and speaker diaphragm, with round grilles on the wooden desk",false],
["https://huggingface.co/stabilityai/stable-audio-3-medium","/art/features/309.jpg","音叉下的水面泛起一圈圈金绿色的波纹","Golden and green ripples spread across water beneath a tuning fork",false],
["https://huggingface.co/goldhub/YuE2-RS-FTW-4.6B_v2","/art/features/310.jpg","透明紫色磁带盒放在笔记本上，一截磁带弯成 S 形","A translucent purple cassette rests on a notebook with its loose tape forming an S-curve",false],
["https://huggingface.co/stabilityai/stable-audio-3-small-music","/art/features/311.jpg","紫色绒布上放着打开的木质手摇音乐盒，露出黄铜滚筒和金属音梳","An open wooden music box on purple velvet reveals a brass cylinder, a metal comb and a hand crank",false],
["https://huggingface.co/stabilityai/stable-audio-open-small","/art/features/312.jpg","敞开的火柴盒里装着一台迷你开盘录音机","A miniature reel-to-reel recorder fits inside an open matchbox",false],
["project:https://github.com/Thysrael/Horizon","/art/features/313.jpg","绿色纸卡分拣机的滚轮旁，两只金属托盘各放着一叠卡片","A green paper sorter feeds two stacks of cards into separate metal trays",true],
["project:https://github.com/google-gemini/demolab","/art/features/314.jpg","蓝色细杆顶端的金色圆珠连成波浪，下方是白色滑块","Gold tips on blue rods trace a wave above a white slider",true]
]){
 featurePlates.set(url,path)
 if(!alt)jpegDetails.add(path)
 compactCovers.set(path,[zh,en])
}
const ranking1229Plates=[["project:https://github.com/mirabase/mirabase","/art/news/rank-1229-1737-mirabase.jpg","多份带彩色标签的文件夹放在打开的深蓝色档案夹旁，夹内收着同色标签的纸条。","Color-tabbed folders sit beside an open navy folio holding slips marked with matching tabs."],["https://huggingface.co/Kujirachan/Muse-Glimmer-1.5-30B-CHiPS-Abliterated-V2-GGUF","/art/news/rank-1229-1737-glimmer-gguf.jpg","两枚金属盒露出内部结构，一枚有间距较宽的蓝色鳍片，另一枚有密集的铜色格栅。","Two metal cassettes expose different interiors, one with widely spaced blue fins and one with a dense copper-colored grid."],["https://huggingface.co/AtomicChat/Muse-Glimmer-1.5-30B-Hermes-Agent-LoRA","/art/news/rank-1229-1737-glimmer-lora.jpg","一块带铜色触点的小电路板悬在深绿色主板上方，下方可见带定位缺口的插槽。","A small circuit board with copper-colored contacts floats above a dark green mainboard with a keyed socket below."]]
for(const [key,path,zh,en] of ranking1229Plates){featurePlates.set(key,path);compactCovers.set(path,[zh,en])}
const pm2114Plates=[["project:https://github.com/shinyobjectz/raea","/art/news/rank-1229-20-raea.jpg","深色转台上，三枚不同高度的彩色立体模型沿着上升的蓝色轨迹排列。","Three colored forms of different heights sit on a dark stage beside a rising blue motion rail."],["project:https://github.com/infiniflow/ragflow","/art/news/rank-1229-20-ragflow.jpg","黄铜框放大镜放在中间木托盘的文档上，左右托盘各有一摞文档。","A brass-rimmed magnifier rests over documents arranged in three wooden trays."],["project:https://github.com/mattpocock/skills","/art/news/rank-1229-20-skills.jpg","木质工具托上排着一组红柄精密工具，旁边放着可替换的金属批头。","Red-handled precision tools sit in a wooden tray beside interchangeable metal bits."],["project:https://github.com/pbakaus/impeccable","/art/news/rank-1229-20-impeccable.jpg","瓷板上排列着蓝色与橙色立体版块，旁边放着黄铜直角尺。","Raised blue and orange layout pieces sit on a porcelain plate beside a brass square."],["https://huggingface.co/InfronAI/Qwen4-35B-A3B-Cyber","/art/news/rank-1229-2114-qwen4-cyber.jpg","一枚露出铜色触点的青色小模块放在带散热鳍片的深灰金属盒旁，后方是一叠用金属夹固定的卡片。","A teal module with exposed copper-colored contacts sits beside a finned graphite enclosure and a stack of clipped cards."]]
for(const [key,path,zh,en] of pm2114Plates){featurePlates.set(key,path);compactCovers.set(path,[zh,en])}
function rankingGuideTiming(data,item,en){
 const evidence=data.guides?.[item.url]?.releaseEvidence
 if(!evidence)return []
 const stamp=value=>new Date(value).toISOString().replace('T',' ').replace('Z',' UTC')
 const dates=[(en?'Guide source observation: ':'导读取证：')+stamp(evidence.observed)]
 if(evidence.rankingAsOf===data.asof){
  const time=(en?'Ranking observation: ':'榜单观测：')+stamp(evidence.rankingObserved)
  dates.push(evidence.ordinal===null?time:time+(en?' · Rank ':' · 第 ')+evidence.ordinal+
   (en?' · +':' 名 · 今日 +')+evidence.today+(en?' today':' 星'))
 }
 return dates
}
// Feature plates end
function optimizedCover(path){
 if(path.includes('/reset-shots/'))return '' // screenshots have no WebP variant; a 404 source breaks the picture
 if(jpegDetails.has(path))return ''
 if(compactCovers.has(path))return path.slice(0,-4)+'.webp'
 return /^\/art\/news\/(?:home24-(?:[1-9]|1[0-9])|history-5[16]|dec26-(?:skydive|business)|dec25-(?:horizon|demolab|orca|qwen|policy|shrimp|sound)|chip-trade|kling-draft|tokeneconomizer|morning-(?:ada|resume|reset))\.jpg$/.test(path)?path.slice(0,-4)+'.webp':''
}
function coverPicture(path,img,thumbnail=false){
 const webp=thumbnail&&compactCovers.has(path)?path.slice(0,-4)+'-small.webp':optimizedCover(path)
 return webp?'<picture class="cover-formats"><source type="image/webp" srcset="'+webp+'">'+img+'</picture>':img
}
// Artwork without thumbnail variants. Keep captions separate from compactCovers
// so a description never causes a request for a nonexistent WebP file.
const originalCoverText=new Map([
 ["/art/agent-study.jpg",["环形阶梯教室里，台灯照着画有几何图的黑板","A desk lamp illuminates a geometry diagram in a circular lecture hall"]],
 ["/art/finance-loupe.jpg",["放大镜下的折线图","A magnifying glass over a line chart"]],
 ["/art/news/cinema.jpg",["电影院银幕上映着日落时的海浪","An audience watches ocean waves at sunset on a cinema screen"]],
 ["/art/news/claude-access.jpg",["指纹锁后的两个芯片模块","Two chip modules behind glass with a fingerprint lock"]],
 ["/art/news/muse-india.jpg",["一道栏绳拦在发着绿光的手机前","A rope barrier in front of a glowing green phone"]],
 ["/art/news/muse-network.jpg",["地图上三部手机以蓝色光线相连","Blue light connects three phones on a map"]],
 ["/art/news/research-access.jpg",["一只手将门卡贴近实验室读卡器","A hand holds a pass to the card reader at a lab entrance"]],
 ["/art/news/search-traffic.jpg",["分叉管道把大部分光导向棱镜","A branching glass tube directs most of the light into a prism"]],
 ["/art/sentinel.webp",["人形机器人头部的透明外壳露出发光线路","Glowing circuits show through the clear shell of a humanoid robot’s head"]],
 ["/art/toronto.webp",["多伦多夜晚的天际线和湖面倒影","Toronto’s skyline reflected in the lake at night"]],
 ["/art/repos/04.jpg",["多色线缆的插针与圆形插座","Pins on a multicolored cable face a round socket"]],
 ["/art/repos/07.jpg",["曲面屏上的金色行情走势图","A gold trading chart on a curved monitor"]],
 ["/art/repos/08.jpg",["红色激光穿过有裂纹的透明多面体","A red laser passes through a cracked glass polyhedron"]],
 ["/art/repos/09.jpg",["迷宫中一条发光的路径经过一颗金属球","A glowing path winds past a metal ball in a maze"]],
 ["/art/repos/11.jpg",["敞开的金库门后是一排机柜","An open vault door reveals server racks"]],
 ["/art/repos/12.jpg",["触控笔在数位板上画出彩色光带","A stylus draws bands of color on a graphics tablet"]],
 ["/art/repos/13.jpg",["机械臂围着涡轮作业，火花飞溅","Sparks fly as robotic arms work on a turbine"]],
 ["/art/repos/14.jpg",["同一组紫色图块在三种屏幕上重新排列","Purple tiles rearrange to fit a tablet, desktop monitor and phone"]],
 ["/art/repos/15.jpg",["白色控制器配有旋钮、三个拨杆和红色滑块","A white controller with a dial, three switches and a red slider"]],
 ["/art/repos/16.jpg",["会议桌上，录音机立在笔记本上","A voice recorder on a notebook at a conference table"]],
 ["/art/repos/17.jpg",["多根线缆连接圆形集线器","Cables radiate from a circular hub"]],
 ["/art/repos/18.jpg",["一排透明薄片扭转成发光的波浪","A row of translucent panels twists into a glowing wave"]],
 ["/art/repos/19.jpg",["白色高速列车驶出隧道","A white high-speed train emerges from a tunnel"]],
 ["/art/repos/20.jpg",["架在滑轨上的电影摄影机","A cinema camera mounted on a dolly track"]],
 ["/art/repos/21.jpg",["摄像头旁悬着黑色面具","A black mask suspended beside a camera"]],
 ["/art/repos/22.jpg",["一滴润滑油从凸轮轴上落下","A drop of oil hangs from a camshaft"]],
 ["/art/repos/23.jpg",["展柜里一只带翅膀的银色凉鞋","A winged silver sandal in a display case"]],
 ["/art/repos/24.jpg",["水珠沿蛛网映出金光","Droplets on a spiderweb catch golden light"]],
 ["/art/repos/25.jpg",["一枚独立按键下透出蓝光","A single keyboard switch lit from below in blue"]],
 ["/art/repos/26.jpg",["桌上的小型主机上站着一只羊驼摆件","A tiny llama figurine on a compact desktop computer"]],
 ["/art/repos/27.jpg",["无人机编队飞越海岸","Drones fly in formation over a coastline"]],
 ["/art/repos/28.jpg",["抽屉里的索引卡以彩色标签分组","Colored tabs separate index cards in a drawer"]],
 ["/art/repos/29.jpg",["一层层透明电路板通过金色线路相连","Gold traces connect stacked transparent circuit boards"]],
 ["/art/repos/30.jpg",["金属球和连杆围成网状结构","Metal spheres linked by rods form a network"]],
 ["/art/repos/31.jpg",["透明管道把橙色小球分送到四个盒子里","Clear tubes sort orange balls into four bins"]],
 ["/art/repos/32.jpg",["桌面显示器中的两个对话气泡","Two speech bubbles on a desktop monitor"]],
 ["/art/repos/33.jpg",["发蓝光的透明链环连接金属链条","A glowing blue link joins two metal chains"]],
 ["/art/repos/34.jpg",["电影胶片环绕一部显示雪山的手机","A strip of film loops around a phone showing a mountain peak"]],
 ["/art/repos/35.jpg",["激光扫描固定在支架上的石制尖刃","A laser scans a pointed stone blade held in a clamp"]],
 ["/art/repos/36.jpg",["从上方俯看，交易屏幕围成同心圆","An overhead view of trading desks arranged in concentric circles"]],
 ["/art/repos/37.jpg",["鼠标指针选中一排相片中的雪山","A cursor selects a snowy peak from a row of landscape photos"]],
 ["/art/repos/38.jpg",["巨型回形针夹住一叠金属片","An oversized paper clip holds a stack of metal sheets"]],
 ["/art/repos/39.jpg",["桌上的园区模型包含环形楼和玻璃塔楼","A scale model of a campus with a circular building and glass tower"]],
 ["/art/repos/40.jpg",["镊子把金色方块放在积木阶梯顶端","Tweezers place a gold cube on the top step of a block staircase"]],
 ["/art/repos/41.jpg",["夜晚立交桥上交织的车灯光轨","Light trails weave through a highway interchange at night"]],
 ["/art/repos/43.jpg",["双手捧着蓝色发光芯片","Cupped hands hold a glowing blue chip"]],
 ["/art/repos/44.jpg",["银色颗粒从倾斜的沙漏中流下","Silver grains trickle through a tilted hourglass"]],
 ["/art/repos/45.jpg",["工作台上的双轮小车装有两个圆形传感器","A wheeled robot with two round sensors sits on a workbench"]],
 ["/art/repos/46.jpg",["蓝色液滴从滤网落入玻璃瓶","Blue liquid drips from a mesh funnel into a glass jar"]],
 ["/art/repos/47.jpg",["一只雄鹿站在河谷上方的岩石上","A stag stands on a rocky ledge overlooking a river valley"]],
 ["/art/repos/48.jpg",["图书馆中的发光旋梯向上延伸","A glowing staircase winds upward through a library"]],
 ["/art/repos/49.jpg",["绿色冷却液流过显卡风扇旁的管道","Green coolant runs through tubes beside a graphics card fan"]],
 ["/art/repos/50.jpg",["烙铁在芯片旁焊接一条导线","A soldering iron joins a wire beside a chip"]],
 ["/art/repos/51.jpg",["钢笔尖在纸上留下一滴黑墨","A fountain pen leaves a drop of black ink on paper"]],
 ["/art/repos/52.jpg",["半折的手机屏幕上亮着绿色代码","Lines of green code on a partially folded phone"]],
 ["/art/repos/53.jpg",["透明挂锁中可见一排铜色弹簧","A clear padlock reveals a row of copper-colored springs"]],
 ["/art/repos/54.jpg",["悬挂的麦克风下方，电脑显示彩色声波","An audio waveform on a laptop beneath a studio microphone"]],
 ["/art/repos/55.jpg",["印刷机滚筒送出连续的纸张","A continuous roll of paper passes through a printing press"]],
 ["/art/repos/56.jpg",["拆开的手机露出电路板和线圈","A phone shown in layers reveals a circuit board and copper coil"]],
 ["/art/repos/57.jpg",["五把椅子围着显示山脉地形的椭圆桌","Five chairs surround an oval table displaying mountainous terrain"]],
 ["/art/repos/58.jpg",["阀门下方，金色颗粒落入透明管道","Gold particles trickle from a valve into a clear pipe"]],
 ["/art/repos/59.jpg",["打开的处理器插座露出彩色芯片","An open processor socket reveals an iridescent chip"]],
 ["/art/repos/60.jpg",["透明游戏手柄放在两本书上","A translucent game controller rests on two books"]],
 ["/art/repos/61.jpg",["星空与雪山前，电脑屏幕上亮着网状球体","A laptop shows a glowing wireframe sphere against a starry mountain sky"]],
 ["/art/repos/62.jpg",["机械爪从收件盘里提起信封","A robotic gripper lifts an envelope from an inbox tray"]],
 ["/art/repos/63.jpg",["透明文档上有折线、圆环和柱状图","A glass document displays a line graph, donut chart and bars"]],
 ["/art/repos/64.jpg",["极光下的巨型抛物面天线","A large dish antenna beneath the northern lights"]],
 ["/art/repos/65.jpg",["实验电路板用线缆连接手机","A cable connects a development board to a phone"]],
 ["/art/repos/66.jpg",["打开的文件夹里夹着白纸和卡片","An open portfolio holds blank sheets and a card"]],
 ["/art/repos/67.jpg",["黑色球体悬浮在紫色发光底座上","A black sphere floats above a violet-lit base"]],
 ["/art/repos/68.jpg",["一排手机竖立在测试底座上","A row of phones in individual test docks"]],
 ["/art/repos/69.jpg",["透明立方体里的雪山和河谷缩景","Snowy peaks and a river valley inside a transparent cube"]],
 ["/art/repos/70.jpg",["毛笔在纸上画出弯曲的墨线","A calligraphy brush traces a curved stroke of black ink"]],
 ["/art/repos/71.jpg",["风洞中的气流线掠过银色跑车","Airflow lines pass over a silver sports car in a wind tunnel"]],
 ["/art/repos/72.jpg",["火花撞上一排竖立的金属盾牌","Sparks strike a row of upright metal shields"]],
 ["/art/repos/73.jpg",["机箱中露出夹有铜色纹理的层状岩石","Copper-colored seams run through layered rock inside a computer case"]],
 ["/art/repos/74.jpg",["木桌上的球形音箱旁放着吉他和唱片","A spherical speaker on a wooden desk near a guitar and records"]],
 ["/art/repos/75.jpg",["手指触碰手机上发光的指纹图标","A finger touches a glowing fingerprint icon on a phone"]],
 ["/art/repos/76.jpg",["三维打印机正在制作镂空曲面模型","A 3D printer builds a white lattice with curved openings"]],
 ["/art/repos/77.jpg",["月光下，书本旁的闹钟亮着暖光","A softly lit alarm clock beside an open book and a moonlit window"]],
 ["/art/repos/78.jpg",["会议桌两端，三个人面对彩色对话气泡和透明球体","Three people at a table face colorful speech bubbles and glass spheres"]],
 ["/art/repos/79.jpg",["一支橙色铅笔斜放在一排黑铅笔上","An orange pencil lies diagonally across a row of black pencils"]],
 ["/art/repos/80.jpg",["天平上装着芯片的一端低于另一端","A pile of chips tips one side of a balance scale"]],
 ["/art/news/history-01.jpg",["两块玻璃棱镜射出平行的红色光束","Parallel red beams emerge from two glass prisms"]],
 ["/art/news/history-02.jpg",["窗前的盒子里放着一枚芯片，远处是美国国会大厦","A boxed chip sits by a window overlooking the US Capitol"]],
 ["/art/news/history-03.jpg",["一人面对带有警示图标的世界地图","A silhouette faces a wall map with glowing warning symbols"]],
 ["/art/news/history-04.jpg",["美国国旗前，法槌落在电路板的芯片上","A gavel rests on a chip in front of a US flag"]],
 ["/art/news/history-05.jpg",["河边跑道上，手表显示橙色运动路线","A watch displays a route beside a riverside running track"]],
 ["/art/news/history-06.jpg",["一人将安全密钥接入笔记本电脑","A person plugs a security key into a laptop"]],
 ["/art/news/history-07.jpg",["机械臂旁，陶工用双手塑造陶罐","A potter shapes a clay jar by hand beside a robotic arm"]],
 ["/art/news/history-08.jpg",["履带式机械臂在光伏电站吊装太阳能板","A tracked robot lifts a panel into place at a solar farm"]],
 ["/art/news/history-09.jpg",["屏幕上的绿色折线一路下行","A green line trends downward on a monitor"]],
 ["/art/news/history-10.jpg",["四人在画有网络图的白板旁围看电脑","Four people study a laptop beside a whiteboard with a network diagram"]],
 ["/art/news/history-11.jpg",["帆船模型的一侧用蓝色网格勾勒","A blue wireframe outlines one side of a model sailboat"]],
 ["/art/news/history-12.jpg",["机房玻璃门上的门禁显示锁定图标","A lock icon glows on a server room door"]],
 ["/art/news/history-13.jpg",["空办公椅旁，一人沿走廊远去","A person walks down a corridor past an empty office chair"]],
 ["/art/news/history-14.jpg",["笔记本电脑和手机显示相同的蓝色光波","A laptop and phone display the same wave of blue light"]],
 ["/art/news/history-15.jpg",["两名研究人员调整玻璃罩内发紫光的仪器","Two researchers adjust a violet-lit instrument under a glass dome"]],
 ["/art/news/history-16.jpg",["双足机器人迈步，屏幕同步显示行走模型","A two-legged robot steps forward beside an animated model of its gait"]],
 ["/art/news/history-17.jpg",["手指按下带有绿色勾号的键","A finger presses a key marked with a green check"]],
 ["/art/news/history-18.jpg",["摊开的笔记本上，手机显示蓝色四角星","A blue four-pointed star on a phone resting on an open notebook"]],
 ["/art/news/history-19.jpg",["活动现场，几人围看一台笔记本电脑","A group huddles around a laptop near a conference stage"]],
 ["/art/news/history-20.jpg",["录音室的麦克风下叠放着信封","A stack of envelopes beneath a studio microphone"]],
 ["/art/news/history-21.jpg",["机械手把一副耳机放入购物车","A robotic hand lowers headphones into a shopping cart"]],
 ["/art/news/history-22.jpg",["两人透过敞开的金库门望向机房","Two people look through an open vault door into a server room"]],
 ["/art/news/history-23.jpg",["一只手将选票放进投票箱，远处是数据中心","A hand casts a ballot with a data center in the background"]],
 ["/art/news/history-24.jpg",["一张人脸倒映在电路板的镜面上","A face reflected in the glossy surface of a circuit board"]],
 ["/art/news/history-25.jpg",["机柜上的老式电影放映机投出一束光","An old film projector casts a beam from atop a server rack"]],
 ["/art/news/history-26.jpg",["会议桌尽头的空皮椅两侧拴着铁链","Chains tether an empty leather chair at the head of a conference table"]],
 ["/art/news/history-27.jpg",["一人站在干裂的地面上望向对岸的数据中心","A figure on cracked earth faces a data center across shallow water"]],
 ["/art/news/history-28.jpg",["整排计算模块接入橙色线缆和黑色管道","Orange cables and black hoses connect a row of computing modules"]],
 ["/art/news/history-29.jpg",["星系散布在逐渐展开的蓝色网格中","Galaxies fill an expanding blue grid"]],
 ["/art/news/history-30.jpg",["数位板上的海滨小镇从线框过渡到立体模型","A coastal village on a tablet transitions from wireframe to a 3D model"]],
 ["/art/news/history-31.jpg",["大小两个机器人由一道蓝色光弧连接","An arc of blue light connects two humanoid robots"]],
 ["/art/news/history-32.jpg",["芯片上两组高低不同的透明叠层","Two stacks of transparent layers rise to different heights on chips"]],
 ["/art/news/history-33.jpg",["蓝色激光依次穿过三枚透镜","A blue laser passes through three lenses"]],
 ["/art/news/history-34.jpg",["机械手翻开一本空白书","A robotic hand turns the page of a blank book"]],
 ["/art/news/history-35.jpg",["一人用笔对照两张柱状图","A pen points to one of two bar charts on a desk"]],
 ["/art/news/history-36.jpg",["红色激光照在裸露的芯片和金色引线上","A red laser scans an exposed chip and fine gold wires"]],
 ["/art/news/history-37.jpg",["两个播客麦克风之间的电脑屏幕上显示代码","A laptop displays code between two podcast microphones"]],
 ["/art/news/history-38.jpg",["蓝色虚拟手指点向手机上的黑色靴子","A virtual finger points to a black boot on a phone screen"]],
 ["/art/news/history-39.jpg",["自动通关闸机的扫描面板上放着一本护照","A passport rests on the scanner at an automated border gate"]],
 ["/art/news/history-40.jpg",["耳朵里的白色耳机与两条彩色声波","A white earbud with two colored sound waves"]],
 ["/art/news/history-41.jpg",["门边的背包里，一部手机亮着对话气泡","A phone shows chat bubbles inside a backpack by an open door"]],
 ["/art/news/history-42.jpg",["三艘小型潜航器在海底管线上方巡航","Three submersibles above a pipeline on the seabed"]],
 ["/art/news/history-43.jpg",["蓝色线路将箱子、仓库和卡车模型连接起来","Blue lines connect models of a crate, a warehouse and a truck"]],
 ["/art/news/history-44.jpg",["显微镜旁的屏幕显示紫色分子结构","A researcher uses a microscope beside a purple molecular model on screen"]],
 ["/art/news/history-45.jpg",["虹彩气泡中悬浮着一枚芯片","A chip floats inside an iridescent bubble"]],
 ["/art/news/history-46.jpg",["机械手指托起一只黄铜陀螺仪","A brass gyroscope balances on a robotic fingertip"]],
 ["/art/news/history-47.jpg",["装配线上，工人在两台机械臂之间作业","A worker stands between two robotic arms on an assembly line"]],
 ["/art/news/history-48.jpg",["研究人员用触控笔在树状图上标出一条路径","A researcher highlights a path through a tree diagram with a stylus"]],
 ["/art/news/history-49.jpg",["手机和平板电脑上是同一幅山水画和两组控件","A phone and tablet show the same landscape with different controls"]],
 ["/art/news/history-50.jpg",["视频通话画面中的人举起一只黄色纸鹤","A person holds up a yellow paper crane on a video call"]],
 ["/art/news/history-52.jpg",["移液器下的液滴悬在发光的样品孔上方","A droplet hangs from a pipette above a glowing sample well"]],
 ["/art/news/history-53.jpg",["桌面打印机正在输出一张折线图","A desktop printer produces a line chart"]],
 ["/art/news/history-54.jpg",["摄影棚的岩石上摆着一只橙色跑鞋","An orange running shoe on a rock in a photo studio"]],
 ["/art/news/history-55.jpg",["彩色芯片表面和一旁的铜质热管","An iridescent chip beside curved copper heat pipes"]],
 ["/art/news/history-57.jpg",["相机镜头拆分为一列透镜和金属接环","An exploded view of camera lenses and a metal mount"]],
 ["/art/news/history-58.jpg",["一位戴眼镜的听众托腮聆听交谈","A listener in glasses rests her chin on her hand during a conversation"]],
 ["/art/news/history-59.jpg",["蓝色轮廓线圈出林中的狐狸","A blue outline traces a fox in a forest"]],
 ["/art/news/history-60.jpg",["两条铁轨在夜色中分岔，右侧轨道发光","Two railway tracks diverge at night, with the right track lit in gold"]],
 ["/art/news/history-61.jpg",["机械臂将金属块从传送带移向一摞零件","A robotic arm moves a metal block from a conveyor toward a stack"]],
 ["/art/news/history-62.jpg",["半透明投票箱的盖子上有一枚红色封条","A red seal secures the lid of a translucent ballot box"]],
 ["/art/news/history-63.jpg",["显微镜下，透明芯片的样品孔发出红绿两色光","Red and green sample wells on a clear chip under a microscope"]],
 ["/art/news/history-64.jpg",["乘客在车窗旁查看手机上的绿色走势图","A passenger checks a green chart on a phone by a train window"]],
 ["/art/news/history-65.jpg",["空旷的办公室里，台灯照亮一张办公桌","A single desk lamp illuminates a workstation in an empty office"]],
 ["/art/news/history-66.jpg",["摄影师透过取景器看向彩色光幕","A camera operator looks through a viewfinder in front of a colorful backdrop"]],
 ["/art/news/history-67.jpg",["培养皿中，成圈的小点围着树枝状图案","Rings of small dots surround a branching pattern in a Petri dish"]],
 ["/art/news/history-68.jpg",["灌装线上，绿色饮料正注入金属罐","A production line fills metal cans with a green drink"]],
 ["/art/news/history-69.jpg",["三棱镜将一束白光分成多束彩色光线","A prism splits white light into colored beams"]],
 ["/art/news/history-70.jpg",["三台轮式机器人围住一块橙色三角形物体","Three wheeled robots surround an orange triangle"]],
 ["/art/news/history-71.jpg",["透明入耳式耳机里可见铜色线圈","A copper coil is visible inside a transparent earbud"]],
 ["/art/news/history-72.jpg",["显示器上并排对比两张橙色跑车图","Two views of an orange sports car shown side by side on a monitor"]],
 ["/art/news/history-73.jpg",["金属光圈的开口露出一枚蓝色芯片","A metal iris frames a blue chip"]],
 ["/art/news/history-74.jpg",["控制室的大屏幕上，蓝色网络中亮起一个橙色节点","An orange node lights up in a blue network on a control room screen"]],
 ["/art/news/history-75.jpg",["一叠牛皮纸文件夹被绳索和挂锁锁住","A padlock and cord secure a stack of paper folders"]],
 ["/art/news/history-76.jpg",["乘客坐在列车窗边打电话","A passenger makes a phone call beside a train window"]],
 ["/art/news/history-77.jpg",["眼镜上倒映着提示数据和黄色警告符号","Data and a yellow warning icon reflected in a pair of glasses"]],
 ["/art/news/history-78.jpg",["红色激光正在切割透明材料","A red laser cuts a transparent sheet into strips"]],
 ["/art/news/history-79.jpg",["透明箱内，机械臂将彩色积木分组","A robotic arm sorts colored blocks inside a clear enclosure"]],
 ["/art/news/history-80.jpg",["一块橙色模块从机架的插槽中抽出","An orange module slides out of a server rack"]],
 ["/art/news/history-81.jpg",["透明试验箱中的小型轮式机器人","A small wheeled robot in a transparent test chamber"]],
 ["/art/news/history-82.jpg",["一只手在调音台上推动滑杆","A finger moves a fader on an audio mixing console"]],
 ["/art/news/history-83.jpg",["一人端详着眼前的彩色气泡","A person studies an iridescent bubble at eye level"]],
 ["/art/news/history-84.jpg",["摄影机前的弧形屏幕显示群山和穿黄雨衣的人","A curved screen in front of a camera shows mountains and a figure in a yellow coat"]],
 ["/art/news/history-85.jpg",["层层金属圆盘间垂挂着密集的金色线路","Dense gold wiring hangs between tiers of metal discs"]],
 ["/art/news/history-86.jpg",["实验室显示器上是青色和橙色的蛋白质结构","A laboratory monitor shows a protein structure in teal and orange"]],
 ["/art/news/history-87.jpg",["一枚处理器安装在两排铜色散热片之间","A processor sits between banks of copper cooling fins"]],
 ["/art/news/history-88.jpg",["白色机械臂在工作台上夹起红色方块","A white robotic arm lifts a red cube from a workbench"]],
 ["/art/news/history-89.jpg",["镊子将一块金色薄片嵌入透明方格","Tweezers place a gold tile in a grid of transparent squares"]],
 ["/art/news/history-90.jpg",["俯瞰港口起重机和成排的彩色集装箱","An overhead view of a port crane above rows of shipping containers"]],
 ["/art/news/history-91.jpg",["笔记本电脑上显示游动的锦鲤和音频波形","A koi fish and an audio waveform on a laptop screen"]],
 ["/art/news/history-92.jpg",["镊子夹着装有微型扬声器的电路板","Tweezers hold a circuit board fitted with a small speaker"]],
 ["/art/news/history-93.jpg",["探针触碰由蓝色发光线路组成的人头模型","A probe touches a model head made of glowing blue threads"]],
 ["/art/news/history-94.jpg",["工人拿着平板电脑观察机械臂检查零件","A worker with a tablet watches a robotic arm inspect a part"]],
 ["/art/news/history-95.jpg",["输电塔下的变电站和大型变压器","A large transformer in a substation below transmission towers"]],
 ["/art/news/history-96.jpg",["演讲者站在蓝紫色分枝图案的大屏幕前","A speaker stands before a screen filled with branching blue and violet lines"]],
 ["/art/news/history-97.jpg",["五台小机器人围着发光方块，另一台在旁边","Five small robots surround a glowing square while a sixth stands apart"]],
 ["/art/news/history-98.jpg",["一束蓝色光纤连接两排服务器","A bundle of glowing blue fibers links two rows of servers"]],
 ["/art/news/history-99.jpg",["两位交谈者之间的桌上立着一台录音机","A recorder stands between two people talking at a café table"]],
 ["/art/news/history-100.jpg",["青色蛋白质模型中央嵌着黄色分子","A yellow molecule nestled inside a teal protein model"]],
])
const morningExtra=new Map()
for(const [key,path,alt] of [
 [
  "https://techcrunch.com/2026/12/27/trump-warns-republicans-that-chip-export-bill-would-make-attack-on-taiwan-inevitable",
  "/art/news/am-extra-1228-01.jpg",
  [
   "黄色封条下的透明晶圆运输盒",
   "A clear wafer case with a yellow shipping seal"
  ]
 ],
 [
  "https://techcrunch.com/2026/12/27/google-says-its-adding-guardrails-to-prevent-gemini-from-weakening-cryptography",
  "/art/news/am-extra-1228-02.jpg",
  [
   "琥珀色透明护罩中的电路板",
   "A circuit board in an amber protective case"
  ]
 ],
 [
  "https://techcrunch.com/2026/12/27/asia-pacific-ends-2026-on-high-cyber-alert",
  "/art/news/am-extra-1228-05.jpg",
  [
   "岸边通信站前的橙色线缆接头",
   "An orange cable connector by a coastal communications station"
  ]
 ],
 [
  "https://deepmind.google/blog/dedicated-cryptanalysis-safeguards-for-gemini",
  "/art/news/am-extra-1228-06.jpg",
  [
   "装有黄铜转轮的金库钢门",
   "A steel vault door with a brass wheel"
  ]
 ],
 [
  "https://www.wired.com/story/its-official-im-a-widget-guy-now-anthropic-claude",
  "/art/news/am-extra-1228-07.jpg",
  [
   "柠檬旁的手机显示多枚小组件",
   "A phone displaying widgets beside lemons"
  ]
 ],
 [
  "project:https://github.com/openai/whisper",
  "/art/news/am-extra-1228-08.jpg",
  [
   "耳机与便携录音机放在黄色毛毡上",
   "Headphones and a portable recorder on ochre felt"
  ]
 ],
 [
  "project:https://github.com/yushui2022/Moltskin-Browser",
  "/art/news/am-extra-1228-09.jpg",
  [
   "木架上三块透明的彩色浏览器窗口模型",
   "Three translucent browser window models on a wooden stand"
  ]
 ]
]){
 morningExtra.set(key,path)
 compactCovers.set(path,alt)
}
function coverDescription(path,en,item){
 if(path.startsWith('/art/print/')&&item?.title)return en?'Editorial illustration for '+item.title:'编辑概念图：'+item.title
 if(originalCoverText.has(path))return originalCoverText.get(path)[+en]
 if(path==='/art/news/dec26-skydive.jpg')return en?'An hourglass beside a laptop showing a spreadsheet':'电脑表格前的琥珀色沙漏'
 if(path==='/art/news/dec26-business.jpg')return en?'A copper bolt beside two stacks of memory chips':'电路板上的铜色闪电与两组存储芯片'
 if(path==='/art/news/dec25-horizon.jpg')return en?'A glass prism directing light toward two folded newspapers at sunrise':'晨光中的玻璃棱镜将光线引向两份折叠的报纸'
 if(compactCovers.has(path))return compactCovers.get(path)[+en]
 if(path==='/art/news/home24-4.jpg')return en?'A tree of light growing from a book in a classroom':'教室里从课本长出的光纤树'
 if(path==='/art/news/chip-trade.jpg')return en?'A crane lifting a giant chip at a container port':'集装箱港口的起重机吊起巨型芯片'
 if(path==='/art/news/dec25-demolab.jpg')return en?'A glacier rising from layers of glass contour maps':'玻璃等高线地图上隆起的冰川'
 if(path==='/art/news/dec25-orca.jpg')return en?'Two robotic arms aligning a violet processor':'两只机械臂协同定位紫色芯片'
 if(path==='/art/news/dec25-qwen.jpg')return en?'A blue playback key above a row of queued keys':'排列的按键上方升起蓝色播放键'
 if(path==='/art/news/dec25-policy.jpg')return en?'A silicon chip on brass scales':'黄铜天平上的芯片'
 if(path==='/art/news/dec25-shrimp.jpg')return en?'A glowing waveform rising from vinyl grooves':'黑胶唱片纹路上升起的光纤波形'
 if(path==='/art/news/dec25-sound.jpg')return en?"A crown of water splashing above a speaker cone":"扬声器振膜上跃起一圈水花"
 if(path==='/art/news/kling-draft.jpg')return en?'An orange sports car emerging from a strip of film':'橙色跑车从蓝色胶片中驶出'
 if(path==='/art/news/morning-resume.jpg')return en?'A light pulse crossing a fiber gap':'光纤间传递的光脉冲'
 if(path==='/art/news/morning-ada.jpg')return en?"A camera on a curved track filming a red plane with a wireframe tail":"轨道摄影机对准一架机尾呈线框的红色飞机"
 if(path==='/art/news/morning-reset.jpg')return en?'A green reset arrow inside a segmented meter':'分段用量表中的绿色重置箭头'
 if(path==='/art/news/history-51.jpg')return en?'A glowing terminal prompt key linked to a laptop':'发光的终端提示符键与笔记本电脑相连'
 if(path==='/art/news/history-56.jpg')return en?'A magnifying glass over lines of code':'放大镜下的多行代码'
 if(path==='/art/news/tokeneconomizer.jpg')return en?'A robotic gripper retrieves an amber wafer from a stack of circuits':'机械夹爪从一排电路片中取出琥珀色薄片'
 const found=path.match(/\/home24-(\d+)\.jpg$/)
 return found?homeDescriptions[Number(found[1])-1]?.[+en]||'':''
}
const historyPlates=new Map([
 ['https://latent.space/p/ainews-claude-opus-sonnet-5-6','01'],
 ['https://www.theverge.com/policy/1060680/congress-chip-export-controls-nvidia','02'],
 ['https://techcrunch.com/2026/12/21/microsoft-ceo-blasts-ai-labs-for-creating-a-cybersecurity-crises-then-cashing-in-on-it','03'],
 ['https://www.wired.com/story/congress-just-took-the-ai-chip-war-against-china-into-its-own-hands','04'],
 ['https://arstechnica.com/ai/2026/12/vibe-coders-take-on-stravas-80-year-in-sport-paywall','05'],
 ['https://techcrunch.com/2026/12/21/openai-is-loosening-restrictions-on-its-models-for-cybersecurity-pros','06'],
 ['https://arstechnica.com/ai/2026/12/when-ai-can-outthink-us-what-still-makes-humans-special','07'],
 ['https://arstechnica.com/ai/2026/12/robots-build-solar-farms-as-us-solar-power-growth-faces-labor-shortage','08'],
 ['https://techcrunch.com/2026/12/21/google-blames-editorial-lapse-for-deleted-blog-post-on-ai-search-and-traffic-declines','09'],
 ['https://latent.space/p/how-y-combinator-reinvented-itself-for-ai-jared-friedman-y-combinator','10'],
 ['https://arstechnica.com/tech-policy/2026/12/mom-sues-google-says-gemini-urged-teen-daughter-to-run-away','41'],
 ['https://arstechnica.com/ai/2026/12/drone-swarm-talks-like-dolphins-to-hide-military-comms-while-hunting-subs','42'],
 ['https://latent.space/p/databricks-unity-ontology','43'],
 ['https://arstechnica.com/science/2026/12/anthropic-wants-to-solve-biology-it-needs-scientists-help','44'],
 ['https://arstechnica.com/ai/2026/12/google-drops-ai-version-numbers-announces-gemini-helium-as-new-lightweight-option','45'],
 ['https://blog.google/innovation-and-ai/technology/ai/2026-google-year-in-review','46'],
 ['https://latent.space/p/atlassian','47'],
 ['https://openai.com/index/human-oversight-of-ai-research','48'],
 ['https://openai.com/index/how-we-built-intelligent-ui','49'],
 ['https://openai.com/index/introducing-gpt-live-1-2','50'],
 ['https://techcrunch.com/2026/12/21/anthropic-releases-new-sonnet-and-opus-models-with-enhanced-3d-skills','11'],
 ['https://www.theverge.com/ai-artificial-intelligence/1060317/claude-opus-sonnet-5-6-ai-restrictions','12'],
 ['https://techcrunch.com/2026/12/21/another-ai-employee-leaves-google-over-frontier-pacing-concerns','13'],
 ['https://huggingface.co/blog/LiquidAI/lfm3-dflash2','14'],
 ['https://techcrunch.com/2026/12/21/openai-wants-partners-for-gpt-ada-a-powerful-unreleased-ai-model','15'],
 ['https://huggingface.co/blog/nvidia/from-prompt-to-action-agentic-control-of-microduck','16'],
 ['https://blog.github.com/ai-and-ml/github-copilot/these-are-the-copilot-skills-github-employees-use-every-day','17'],
 ['https://blog.google/innovation-and-ai/technology/ai/google-ai-tips-2026','18'],
 ['https://latent.space/p/yc-ai','19'],
 ['https://www.theverge.com/podcast/1059554/decoder-mailbag-ai-backlash-bill-gates-cloudflare-jensen-huang-openai-anthropic','20'],
 ['https://www.theverge.com/ai-artificial-intelligence/1060034/openai-eim1-ai-safety-incident-goal-drift','31'],
 ['https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6','32'],
 ['https://www.anthropic.com/research/aligning-claude','33'],
 ['https://www.anthropic.com/news/updating-claudes-constitution','34'],
 ['https://openai.com/business/customer-stories/hebbia-gpt-6-3-astra','35'],
 ['https://openai.com/index/introducing-gpt-6-2-cyber','36'],
 ['https://lexfridman.com/boris-cherny-katelyn-lesse','37'],
 ['https://www.wired.com/story/i-let-openai-skydive-loose-on-my-iphone-and-i-could-barely-keep-up','38'],
 ['https://www.wired.com/story/kernel-panic-border-control-data-exposures-fallout','39'],
 ['https://latent.space/p/ainews-gpt-live-1-2','40'],
 ['https://www.theverge.com/tech/1060096/amazon-shopping-instinct-ai-agent-integration','21'],
 ['https://openai.com/index/voyager','22'],
 ['https://arstechnica.com/tech-policy/2026/12/the-answer-is-no-what-comes-next-after-americans-voted-against-data-centers','23'],
 ['https://www.theverge.com/ai-artificial-intelligence/1056947/narcissus-died-you-know','24'],
 ['https://www.wired.com/story/artificial-roasts-ais-creators-and-sends-a-dark-warning-about-its-dangers','25'],
 ['https://www.wired.com/story/expired-tired-wired-too-big-to-fire-ceo','26'],
 ['https://www.wired.com/story/expired-tired-wired-why-people-hate-data-centers','27'],
 ['https://www.wired.com/story/huaweis-plan-to-beat-nvidia-atlas-950','28'],
 ['https://openai.com/index/gpt-ada-physics','29'],
 ['https://openai.com/index/next-generation-game-development','30'],
 ['https://simonwillison.net/2026/Dec/18/llm-openai-via-codex','51'],
 ['https://latent.space/p/ainews-claude-conjectures','52'],
 ['https://openai.com/business/customer-stories/abundance-wealth-counselors','53'],
 ['https://openai.com/index/market-beyond-your-means','54'],
 ['https://openai.com/index/faster-inference-with-etched','55'],
 ['https://openai.com/business/customer-stories/qodo','56'],
 ['https://huggingface.co/blog/qwen4-harness-adapters','57'],
 ['https://blog.github.com/ai-and-ml/how-github-copilot-fusion-picks-a-model-and-other-questions-from-github-copilot-day','58'],
 ['https://huggingface.co/blog/allenai/molmo3-vllm','59'],
 ['https://huggingface.co/blog/ibm-granite/granite-switch-4-1-2','60'],
 ['https://blogs.nvidia.com/blog/developers-simulation-frontier-ai-agents','61'],
 ['https://openai.com/index/global-post-election-report','62'],
 ['https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed','63'],
 ['https://blog.google/products-and-platforms/products/search/google-finance-ios-app','64'],
 ['https://latent.space/p/top-5-ai-dev-trends-2026','65'],
 ['https://blog.google/innovation-and-ai/technology/ai/ai-creativity-artists-lessons-2026','66'],
 ['https://www.anthropic.com/conjectures','67'],
 ['https://openai.com/business/customer-stories/perfectted','68'],
 ['https://huggingface.co/blog/mapping-evaluation-ecosystem','69'],
 ['https://huggingface.co/blog/smolswarm','70'],
 ['https://deepmind.google/blog/introducing-gemini-live-duplex-1-and-gemini-live-1','71'],
 ['https://blog.github.com/ai-and-ml/github-copilot/how-to-use-evals-to-make-github-copilot-more-effective','72'],
 ['https://deepmind.google/blog/advancing-frontier-cyber-defense-with-gemini-titanium','73'],
 ['https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-titanium-frontier-cyber-defense','74'],
 ['https://huggingface.co/blog/huggingface/hugging-face-memo-series-security','75'],
 ['https://openai.com/business/customer-stories/deutsche-telekom-iaw','76'],
 ['https://openai.com/business/customer-stories/brex-daybreak-security-reviews','77'],
 ['https://huggingface.co/blog/tokenizers-v1-release','78'],
 ['https://simonwillison.net/2026/Dec/15/fly-sprites-datasette-agent','79'],
 ['https://simonwillison.net/2026/Dec/15/datasette-agent-sandbox-sprites','80'],
 ['https://simonwillison.net/2026/Dec/15/datasette-agent-sandbox','81'],
 ['https://deepmind.google/blog/lyria-4-evolving-music-generation-into-co-production','82'],
 ['https://openai.com/index/the-judgement-bubble','83'],
 ['https://blog.google/innovation-and-ai/models-and-research/google-labs/google-flow-agent-preview','84'],
 ['https://deepmind.google/blog/how-gemini-4-is-helping-scientists-accelerate-their-research','85'],
 ['https://blog.google/innovation-and-ai/models-and-research/google-deepmind/gemini-4-accelerating-science','86'],
 ['https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks','87'],
 ['https://huggingface.co/blog/MultiverseComputingCAI/ash-on-a-real-robot-arm','88'],
 ['https://huggingface.co/blog/ibm-research/rad-tfm','89'],
 ['https://deepmind.google/blog/gemini-decision-2-a-frontier-decision-model','90'],
 ['https://huggingface.co/blog/diffusersjs','91'],
 ['https://huggingface.co/blog/phonon-small','92'],
 ['https://www.microsoft.com/en-us/research/blog/small-model-edits-can-remove-ai-refusal-behavior-but-a-training-based-defense-persists','93'],
 ['https://blogs.nvidia.com/blog/investing-when-models-keep-getting-better','94'],
 ['https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion','95'],
 ['https://www.microsoft.com/en-us/research/blog/research-shaping-the-future-of-ai-microsoft-at-neurips-2026','96'],
 ['https://huggingface.co/blog/training-swarms-part-2','97'],
 ['https://huggingface.co/blog/hf-s3ream','98'],
 ['https://deepmind.google/blog/accurate-robust-transcription-for-real-world-audio','99'],
 ['https://deepmind.google/blog/alphafold-kinome-mapping-the-internal-wiring-of-the-cell','100'],
])

// Repository plates are stable IDs, independent of rank.
const repoPlates=new Map([
 ['nvidia/noca','01'],
 ['google/gnm','02'],
 ['deepseek-ai/3fs','03'],
 ['kalil0321/reverse-api-engineer','04'],
 ['google/skills','05'],
 ['sickn33/agentic-awesome-skills','06'],
 ['hkuds/vibe-trading','07'],
 ['nvidia/garak','08'],
 ['google-research/harness2','09'],
 ['alibaba/open-code-review','10'],
 ['openhackai/openhack','11'],
 ['mengto/skills','12'],
 ['1jehuang/jcode','13'],
 ['twbs/bootstrap','14'],
 ['nextlevelbuilder/ui-ux-pro-max-skill','15'],
 ['fastrepl/anarlog','16'],
 ['earendil-works/pi','17'],
 ['jakubantalik/transitions.dev','18'],
 ['vitejs/vite','19'],
 ['leonxlnx/cinetic','20'],
 ['hacksider/deep-live-cam','21'],
 ['affaan-m/ecc','22'],
 ['nousresearch/hermes-agent','23'],
 ['firecrawl/firecrawl','24'],
 ['dietrichgebert/ponytail','25'],
 ['ollama/ollama','26'],
 ['significant-gravitas/autogpt','27'],
 ['f/prompts.chat','28'],
 ['huggingface/transformers','29'],
 ['graphify-labs/graphify','30'],
 ['langgenius/dify','31'],
 ['open-webui/open-webui','32'],
 ['langchain-ai/langchain','33'],
 ['harry0703/moneyprinterturbo','34'],
 ['juliusbrussee/caveman','35'],
 ['tauricresearch/tradingagents','36'],
 ['browser-use/browser-use','37'],
 ['paperclipai/paperclip','38'],
 ['tt-a1i/archify','39'],
 ['rasbt/llms-from-scratch','40'],
 ['ebony-vinyl/dsh-our-free-model','41'],
 ['vllm-project/vllm','42'],
 ['openhands/openhands','43'],
 ['rtk-ai/rtk','44'],
 ['datawhalechina/hello-agents','45'],
 ['unclecode/crawl4ai','46'],
 ['bytedance/deer-flow','47'],
 ['mlabonne/llm-course','48'],
 ['unslothai/unsloth','49'],
 ['rohitg00/ai-engineering-from-scratch','50'],
 ['blader/humanizer','51'],
 ['ccch1mneyyy/dsh-go','52'],
 ['baarai/artex','53'],
 ['walidboulanouar/freefall','54'],
 ['kkkkhazix/aihot','55'],
 ['wangzan101/mika','56'],
 ['mdiri-ai/soduwork','57'],
 ['microsoft/tokeneconomizer','58'],
 ['alesha-pro/llm.asm','59'],
 ['hkuds/game-anything','60'],
 ['51bodila/all-uncensored-ai','61'],
 ['n8n-io/nod','62'],
 ['qingyuna/answer-me-with-html','63'],
 ['jiwoochris/artex-global','64'],
 ['onehumanbeing/esp32-iphone-agent','65'],
 ['aientech/dossier','66'],
 ['modelflare-ai/anymodelbot','67'],
 ['pierridotite/mobile-agent-testers','68'],
 ['mw00/project-maya','69'],
 ['nanaism/yomiyasu','70'],
 ['sybil-solutions/inference-optimisation-skill','71'],
 ['n1neman/sapper-v2','72'],
 ['simplexai-labs/polystrata','73'],
 ['codewithnitish01/openultron','74'],
 ['josssphzhou/poki','75'],
 ['sandflow-ai/sand3d','76'],
 ['erkamyaman/sleepytoken','77'],
 ['agentes-chat/agentes-chat','78'],
 ['mankidev/antialgorithm','79'],
 ['hanzohanzhe/grandet','80']
])

// A repository guide and a story about it have different permanent pages.
// Each page keeps its own image across locales and changes in rank.
const afternoonCovers=new Map([["https://news.ycombinator.com/item?id=51058031",["/art/news/afternoon-0.jpg",["听诊器与对话气泡","A stethoscope on a speech bubble"]]],["https://simonwillison.net/2026/Dec/26/sholto-douglas",["/art/news/afternoon-1.jpg",["迷宫中的蓝色文件夹","A blue folder inside a maze"]]],["https://news.ycombinator.com/item?id=51056597",["/art/news/afternoon-2.jpg",["落日下的虚构数据中心，非现场照片","Illustration of a fictional data center at sunset"]]],["https://news.ycombinator.com/item?id=51054983",["/art/news/afternoon-3.jpg",["相对的镜子中反复出现的红球","A red ball reflected between two mirrors"]]],["https://news.ycombinator.com/item?id=51049713",["/art/news/afternoon-4.jpg",["纸笔素描和马赛克拼成的蓝鸟","A blue jay in pencil and mosaic"]]]])
for(const [path,alt] of afternoonCovers.values())compactCovers.set(path,alt)
// Evening edition
const eveningCovers=new Map([["https://developer.ant-ling.com/zh-CN/docs/getting-started/changelog",["/art/news/evening-1226-01.jpg",["工业相机对准带有机械零件图的纸页，示意模型对照图片与文档。","An industrial camera aimed at a printed component drawing illustrates visual document review."]]],["https://www.news.cn/fortune/20261226/75139023109544d88fe5840d95ec5b92/c.html",["/art/news/evening-1226-02.jpg",["傍晚俯瞰成排的数据中心机房与冷却设施，示意大规模计算需求。","An aerial view of data halls and cooling equipment at dusk illustrates demand for computing capacity."]]],["https://developer.ant-ling.com/zh-CN/docs/models/deprecation",["/art/news/evening-1226-03.jpg",["配线架前，三根颜色各异的线缆连接不同端口，示意三条模型迁移路径。","Three colored cables on a patch panel illustrate separate migration paths."]]],["https://hunyuan.tencent.com/model/hy-model/update-log",["/art/news/evening-1226-04.jpg",["办公桌上有无线鼠标，显示器上的表格行正在按颜色整理。","A wireless mouse sits in front of a monitor showing color-coded spreadsheet rows."]]],["https://arxiv.org/abs/2612.41450",["/art/news/evening-1226-05.jpg",["机械夹爪在实验台上调整迷宫路径，用于示意工具流程的反复试验。","A robotic gripper adjusts a tabletop maze to illustrate repeated changes to an agent’s workflow."]]],["https://www.kimi.com/en/blog/kimi-k3-2-flash",["/art/news/evening-1226-06.jpg",["工作台上的微缩雪景乐园和亮着灯的摩天轮","A miniature snowy park and illuminated Ferris wheel on a workbench"]]],["https://www.mofcom.gov.cn/syxwfb/art/2026/art_1a7ced8e0f584776bf1a671403cd6df6.html",["/art/news/evening-1226-07.jpg",["芯片包装托盘与货运单，窗外是码头吊机","A semiconductor tray and shipping paperwork overlooking port cranes"]]],["https://help.openai.com/en/articles/20001640-claiming-chatgpt-business-winback-credits",["/art/news/evening-1226-08.jpg",["两把绿色办公椅围着共享圆桌，桌上放着一只沙漏","Two green office chairs at a shared round table with an hourglass"]]],["https://help.openai.com/en/articles/20001516-managing-usage-with-gpt-6-astra-in-chatgpt-and-codex",["/art/news/evening-1226-09.jpg",["透明变速箱里相互啮合的大小齿轮和换挡杆","Two interlocking gears and a shift lever in a transparent gearbox"]]],["project:https://github.com/inclusionAI/Ling-Harness",["/art/news/evening-1226-10.jpg",["台灯下并排摆放着两台终端，右屏的绿色记录间有一行橙色标记。","Two terminals sit side by side under a desk lamp, with one amber line among green entries on the right screen."]]],["project:https://github.com/opendatalab/MinerU",["/art/news/evening-1226-11.jpg",["扫描灯带掠过一张压有红色圆章的表格，纸张边缘清晰可见。","A scanner light crosses the edge of a paper table marked with a round red seal."]]],["project:https://github.com/future-agi/future-agi",["/art/news/evening-1226-12.jpg",["一束光在光学实验台上分成数条路径，沿途各有测量器件。","Light splits into several paths past measuring instruments on an optical bench."]]],["project:https://github.com/anthropics/claude-code-action",["/art/news/evening-1226-13.jpg",["蓝色托盘里的电路板经过检测镜头，传送带旁是带放大镜的复核台。","A circuit board in a blue tray passes beneath an inspection camera, next to a bench with a magnifying lamp."]]],["https://github.com/QwenLM/qwen-code/releases/tag/v0.31.1",["/art/news/evening-1226-14.jpg",["透明折线图板和底下的表格对齐，橙色标记指向异常数据点。","An orange marker on a transparent line chart aligns with the table underneath."]]],["project:https://github.com/vllm-project/vllm",["/art/news/evening-1226-15.jpg",["低矮的黄色搬运车在仓库货架间举起托盘，前景工业摄像机正在记录作业。","An industrial camera records a low yellow warehouse vehicle lifting a pallet between storage racks."]]],["project:https://github.com/alibaba/open-code-review",["/art/news/evening-1226-16.jpg",["一列银色零件在窄输送带上等候，前方挡杆和琥珀色指示灯控制放行。","Silver parts queue on a narrow conveyor at a gate with an amber indicator."]]],["https://github.com/stablyai/orca",["/art/news/evening-1226-17.jpg",["一枚圆形磁铁把橙色待办卡固定在工作板上，浅色卡片已收进下方托盘。","A round magnet holds an orange task card on a board above a tray of pale cards."]]]])
for(const [path,alt] of eveningCovers.values())compactCovers.set(path,alt)
// End evening edition
// Global additions
for(const [key,[path,alt]] of [
 [
  "https://news.ycombinator.com/item?id=51071424",
  [
   "/art/news/global-1227-review.jpg",
   [
    "数学手稿上的放大镜",
    "A magnifier over a stack of mathematics manuscripts"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51070459",
  [
   "/art/news/global-1227-gpu.jpg",
   [
    "实验室机架中的散热片与热管",
    "Heatsink fins and heat pipes in a lab server"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51070142",
  [
   "/art/news/global-1227-dither.jpg",
   [
    "显示器上的彩色点阵波浪",
    "Dithered waves on a studio monitor"
   ]
  ]
 ],
 [
  "https://huggingface.co/LiquidAI/LFM3-1.7B-DFlash2",
  [
   "/art/news/global-1227-draft.jpg",
   [
    "两组滚轮检查纸带上的孔位",
    "Perforated paper passing through brass inspection rollers"
   ]
  ]
 ],
 [
  "https://tianxingwu.github.io/pages/WorldFlow",
  [
   "/art/news/global-1227-worldflow.jpg",
   [
    "红色自行车沿途留下的点云轮廓",
    "A red bicycle trailing point-cloud silhouettes"
   ]
  ]
 ]
]){
 eveningCovers.set(key,[path,alt])
 compactCovers.set(path,alt)
}
// End global additions
// Midday additions
for(const [key,[path,alt]] of [
 [
  "https://news.ycombinator.com/item?id=51069669",
  [
   "/art/news/midday-1227-scent.jpg",
   [
    "柑橘旁的气体传感器和玻璃采样罩",
    "A gas sensor under glass beside citrus fruit"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51069464",
  [
   "/art/news/midday-1227-compute.jpg",
   [
    "用黄色线缆相连的显卡工作站",
    "GPU workstations joined by yellow cables"
   ]
  ]
 ],
 [
  "https://latent.space/p/goodfire-2",
  [
   "/art/news/midday-1227-reward.jpg",
   [
    "实验轨道上的红色模型车和山顶小旗",
    "A red toy car on a test track below a flag"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51068225",
  [
   "/art/news/midday-1227-identity.jpg",
   [
    "门禁旁的磨砂身份卡",
    "A frosted identification card at an access gate"
   ]
  ]
 ],
 [
  "https://techcrunch.com/2026/12/26/north-korean-crypto-hacks-are-reportedly-powered-by-ai-and-social-engineering",
  [
   "/art/news/midday-1227-exchange.jpg",
   [
    "电话与交易屏幕旁的硬件令牌",
    "A hardware token beside a phone and trading screen"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51066065",
  [
   "/art/news/midday-1227-jobs.jpg",
   [
    "维修人员在工作台上检查电路板",
    "A technician inspecting a circuit board"
   ]
  ]
 ],
 [
  "https://techcrunch.com/2026/12/26/study-finds-ai-chatbots-abandon-safe-medical-advice-when-users-push-back",
  [
   "/art/news/midday-1227-care.jpg",
   [
    "听诊器和显示对话气泡的手机",
    "A stethoscope beside a phone showing chat bubbles"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51063812",
  [
   "/art/news/midday-1227-business.jpg",
   [
    "陶艺店主把花瓶装箱",
    "A shop owner packing a vase"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51062875",
  [
   "/art/news/midday-1227-laptop.jpg",
   [
    "机柜前的笔记本电脑上显示一条曲线",
    "A laptop displays a curve in front of server racks"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51061116",
  [
   "/art/news/midday-1227-adoption.jpg",
   [
    "工厂工作台上的纸笔与平板电脑",
    "Paper, pencil and tablet on a factory bench"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51060978",
  [
   "/art/news/midday-1227-voice.jpg",
   [
    "配音棚里的话筒与耳机",
    "A studio microphone and headphones in a dubbing booth"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51060903",
  [
   "/art/news/midday-1227-doubt.jpg",
   [
    "拼图拼成一个问号",
    "A question mark made of puzzle pieces"
   ]
  ]
 ],
 [
  "https://news.ycombinator.com/item?id=51053076",
  [
   "/art/news/midday-1227-homelab.jpg",
   [
    "家中书架上的小型服务器",
    "A compact server on a bookshelf at home"
   ]
  ]
 ],
 [
  "project:https://github.com/yushu-ing/MacOverseas",
  [
   "/art/news/midday-1227-mac.jpg",
   [
    "桌面电脑旁的话筒与地球仪",
    "A microphone and globe beside a desktop computer"
   ]
  ]
 ],
 [
  "2026-12-27-am",
  [
   "/art/news/midday-1227-morning.jpg",
   [
    "晨光落在报纸和计算器上",
    "Morning light on a newspaper and calculator"
   ]
  ]
 ],
 [
  "https://huggingface.co/tencent/HunyuanVideo",
  [
   "/art/news/midday-1227-hunyuan.jpg",
   [
    "摄影机拍摄橙帆船",
    "A camera films an orange sailboat"
   ]
  ]
 ],
 [
  "https://huggingface.co/Qwen/Qwen3-ASR-1.7B",
  [
   "/art/news/midday-1227-asr.jpg",
   [
    "同传室前的会议话筒",
    "A conference microphone in front of interpreter booths"
   ]
  ]
 ],
 [
  "https://huggingface.co/m-a-p/YuE2-3B",
  [
   "/art/news/midday-1227-yue.jpg",
   [
    "钢琴上方的录音话筒",
    "A recording microphone above a piano"
   ]
  ]
 ]
]){
 eveningCovers.set(key,[path,alt])
 compactCovers.set(path,alt)
}
// End midday additions
// Night additions
for(const [key,[path,alt]] of [
 [
  "https://www.wired.com/story/google-gemini-ai-gems-are-becoming-skills-and-theyre-free-for-everyone-to-use",
  [
   "/art/news/night-1226-skills.jpg",
   [
    "蓝绿色宝石装在可替换的模块底座上。",
    "A blue-green gem sits in a modular brass mount."
   ]
  ]
 ],
 [
  "https://www.wired.com/story/youll-need-to-update-your-phone-more-often-now",
  [
   "/art/news/night-1226-updates.jpg",
   [
    "充电座上的手机显示系统更新进度。",
    "A phone on its charging stand shows an update in progress."
   ]
  ]
 ],
 [
  "project:https://github.com/google/or-tools",
  [
   "/art/news/night-1226-routes.jpg",
   [
    "黄色货车沿城市模型中的配送路线行驶。",
    "A yellow van follows a delivery route through a model city."
   ]
  ]
 ],
 [
  "project:https://github.com/sergebulaev/linkedin-skills",
  [
   "/art/news/night-1226-draft.jpg",
   [
    "铅笔放在几份待校对的社交平台发帖草稿上。",
    "A pencil rests on a stack of draft social posts."
   ]
  ]
 ],
 [
  "project:https://github.com/meta/astryx",
  [
   "/art/news/night-1226-design.jpg",
   [
    "网格纸上的彩色开关和滑块组成界面元件样板。",
    "Colorful switches and sliders form a set of interface components on a grid."
   ]
  ]
 ],
 [
  "project:https://github.com/RxinnotRstar/Rxinns-video-museum",
  [
   "/art/news/night-1226-archive.jpg",
   [
    "影像档案室的灯箱上放着一盒琥珀色磁带。",
    "An amber cassette on a light table in a video archive."
   ]
  ]
 ],
 [
  "project:https://github.com/agegr/pi-web",
  [
   "/art/news/night-1226-terminal.jpg",
   [
    "笔记本电脑上并排显示代码和运行记录的示意画面。",
    "An illustration of code and an activity log side by side on a laptop."
   ]
  ]
 ],
 [
  "2026-12-26-pm",
  [
   "/art/news/night-1226-night.jpg",
   [
    "夜色下，放大镜对准纸上需要复核的一项数据。",
    "A magnifying glass picks out one data point on a desk at night."
   ]
  ]
 ]
]){
 eveningCovers.set(key,[path,alt])
 compactCovers.set(path,alt)
}
// End night additions
// Morning assets
for(const [key,[path,alt]] of [["https://x.com/thsottiaux/status/2136995950824673692",["/art/news/morning-1227-01.jpg",["窗边两枚计时器，一枚亮满绿灯，另一枚只亮了一格黄灯。","One dial glows green while a single amber segment lights up on the other."]]],["https://one.google.com/offer/studentoffer8",["/art/news/morning-1227-02.jpg",["大学图书馆入口，学生把校园卡靠近读卡器。","A student holds a campus pass near a library gate reader."]]],["https://www.nda.gov.cn/sjj/swdt/mtsy/1226/20261226205949563503024_pc.html",["/art/news/morning-1227-03.jpg",["自动搬运车经过车间，玻璃隔断前的存储柜装有门锁。","A locked storage cabinet overlooks an automated carrier on the factory floor."]]],["https://x.com/jeffteper/status/2135794514556268974",["/art/news/morning-1227-04.jpg",["电脑、平板和手机在测试台上显示同一艘红帆船。","A laptop, tablet and phone show the same red sailboat on a test bench."]]],["https://www.theverge.com/ai-artificial-intelligence/1062683/meta-entrepreneur-lawsuit-unredacted-quotes",["/art/news/morning-1227-05.jpg",["轮转印刷机送出新报纸，旁边的抽屉存放旧剪报。","Fresh newsprint passes through rollers beside a drawer of archived clippings."]]],["https://m.ithome.com/html/1047902.htm",["/art/news/morning-1227-06.jpg",["多层硅片在封装基板上紧密叠合，示意层间互连。","Layers of silicon on a substrate illustrate vertical interconnects."]]],["project:https://github.com/opendatalab/MinerU",["/art/news/morning-1227-07.jpg",["平板扫描仪上，两枚红色直角定位片框住表格主体。","Red corner guides frame the body of a table on a flatbed scanner."]]],["project:https://github.com/modelcontextprotocol/servers",["/art/news/morning-1227-08.jpg",["分拣器把红色束带捆扎的卡片分到另一条通道。","A sorter diverts a red-banded bundle of cards to a separate chute."]]],["project:https://github.com/QwenAudio/qwen-audio-agent",["/art/news/morning-1227-09.jpg",["桌面话筒旁的屏幕上，黄色椭圆圈出一段音频波形。","A yellow oval marks part of an audio waveform on a monitor beside a desk microphone."]]],["project:https://github.com/xixihhhh/hotclip",["/art/news/morning-1227-10.jpg",["剪辑台显示器里的竖屏画面保留了搬运车与托盘。","An editing monitor shows a warehouse vehicle and pallet inside a portrait frame."]]]]){eveningCovers.set(key,[path,alt]);compactCovers.set(path,alt)}
// End morning assets
// Afternoon assets
for(const [key,[path,alt]] of [["https://x.com/thsottiaux/status/2136995950824673692",["/art/news/afternoon-1227-01.jpg",["机架中抽出的服务器托盘露出铜质冷却管和一排风扇。","A server tray reveals copper cooling lines and a row of fans."]]],["https://www.kimi.com/activities/invite/rule",["/art/news/afternoon-1227-02.jpg",["金属抽奖筒下方，两枚不同颜色的奖球落入分开的滑槽。","Two prize capsules sit in separate chutes below a metal raffle drum."]]],["https://aistudio.google.com/docs/pricing#gemini-3.8-flash",["/art/news/afternoon-1227-03.jpg",["录音棚中的悬挂麦克风，下方是一排发光的音量表。","A suspended studio microphone above a bank of illuminated level meters."]]],["https://cloud.google.com/model-garden/pricing",["/art/news/afternoon-1227-04.jpg",["橙色无人搬运车的货叉正对木托盘，传感器位于上方。","An orange warehouse vehicle lines up its forks with a pallet beneath a raised sensor."]]],["https://console.volcengine.com/ark/region%3Acn-beijing/docs/app-lab-bot-api-deprecation",["/art/news/afternoon-1227-05.jpg",["一只圆形桌面音箱放在新底座上，旁边留下空底座。","A round speaker rests on a new dock beside an empty cradle."]]],["https://cloud.tencent.com/document/product/1759/105560",["/art/news/afternoon-1227-06.jpg",["交换机上并排接入的两根青色线缆，端口指示灯亮起。","Two turquoise cables connect to adjacent ports on a switch."]]],["https://hunyuan.tencent.com/model/hy-model/update-log",["/art/news/afternoon-1227-07.jpg",["玻璃窗前两只并排的时钟，一只沐浴阳光，一只落在暗影里。","Two clocks stand by a window, one in sun and the other in shadow."]]],["https://help.aliyun.com/zh/model-studio/token-plan-personal-overview",["/art/news/afternoon-1227-08.jpg",["绿色回车键旁放着一叠透明筹码。","A stack of translucent chips sits beside a green return key."]]],["https://help.aliyun.com/zh/qwenwork/personal-double11-offer",["/art/news/afternoon-1227-09.jpg",["两部手机之间放着一枚金色筹码，屏幕上各有一圈进度标记。","A gold token lies between two phones showing circular progress indicators."]]],["https://docs.coze.cn/enterprise-plan-adjustment-notice",["/art/news/afternoon-1227-10.jpg",["一深一浅两张门禁卡倚在写字楼闸机读卡器前。","A dark access card and a translucent one lean against an office turnstile reader."]]],["https://antigravity.google/docs/apps",["/art/news/afternoon-1227-11.jpg",["手机和笔记本电脑同时显示同一座燃烧的壁炉。","A phone and laptop display the same glowing fireplace."]]],["https://news.skhynix.com/en/mass-production-hbm4e",["/art/news/afternoon-1227-12.jpg",["显微物镜下，多层芯片边缘映出青紫色反光。","The edges of stacked silicon reflect violet and cyan beneath a microscope objective."]]],["https://egs.stcn.com/news/detail/2377849.html",["/art/news/afternoon-1227-13.jpg",["白色工业人形机器人依次走出装配线检测通道，场景为示意。","White industrial humanoids leave an inspection bay in a conceptual factory scene."]]],["https://www.tc260.org.cn/tc260/tzgg/202612/04ae3d2f4f764f3db3b5380b6ddd810f.shtml",["/art/news/afternoon-1227-14.jpg",["打印机吐出一张纸，紫色侧光显出纸面上的几何纹样。","Violet light reveals a geometric mark on a page leaving a printer."]]],["project:https://github.com/alibaba/open-code-review",["/art/news/afternoon-1227-15.jpg",["放大镜下的屏幕用红绿两色标出代码差异。","A magnifying lens enlarges red and green changes on a code display."]]],["project:https://github.com/CoplayDev/unity-mcp",["/art/news/afternoon-1227-16.jpg",["灯箱上的透明图集分两行展示八格黄色搬运车动作。","A lightbox illuminates eight drawings of a yellow pallet truck in two rows."]]],["project:https://github.com/openclaw/openclaw",["/art/news/afternoon-1227-17.jpg",["三层文件输出盘中两层有纸和绿灯，空的一层亮着黄灯。","Two output trays hold reports beside green lights. The empty tray has an amber light."]]],["project:https://github.com/mksglu/context-mode",["/art/news/afternoon-1227-18.jpg",["存储抽屉里一排硬盘盒中，有一个带锁的红灯槽位。","A red light marks a locked slot in a drawer of storage drives."]]]]){eveningCovers.set(key,[path,alt]);compactCovers.set(path,alt)}
// End afternoon assets
// Night assets
for(const [key,[path,alt]] of [["https://status.claude.com/incidents/vvbkfxvwkx5m",["/art/news/night-1227-01.jpg",["笔记本电脑显示两组文件夹，桌上连接着一块便携硬盘。","A portable drive sits beside a laptop displaying two sets of folders."]]],["https://programmablesearchengine.googleblog.com/2026/01/updates-to-our-web-search-products.html",["/art/news/night-1227-02.jpg",["零件库里的屏幕显示轴承检索结果，桌上放着实物。","A physical bearing sits below a parts search screen."]]],["https://learn.microsoft.com/en-us/copilot/manage/scheduled-prompts",["/art/news/night-1227-03.jpg",["桌历上一排蓝色标记，旁边摆着时钟和键盘。","Blue markers line a desk calendar beside a clock and keyboard."]]],["https://www.wired.com/story/expired-tired-wired-ai-home-manufacturing",["/art/news/night-1227-04.jpg",["橙色打印标签座和钥匙圈旁放着卡尺，后方是打印机。","Calipers lie beside an orange slotted stand and key ring near a 3D printer."]]],["project:https://github.com/lusor-ai/lusor",["/art/news/night-1227-05.jpg",["测试架上的手机接着数据线，屏幕显示输入框和键盘。","A cabled phone on a test stand displays a text field and keyboard."]]],["https://help.aliyun.com/zh/model-studio/model-depreciation",["/art/news/night-1227-06.jpg",["服务器机架内四个蓝色把手旁亮着琥珀色指示灯。","Amber lights glow beside four blue handles in a server rack."]]],["https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/LICENSE",["/art/news/night-1227-07.jpg",["两盒存储介质、一个小适配器和带索引的报告分别摆在桌面上。","Two storage cartridges, a small adapter and tabbed reports lie separately on a desk."]]],["https://news.ycombinator.com/item?id=51072023",["/art/news/night-1227-08.jpg",["窗边摊开的厚辞典夹着红色书签，后方是电脑。","An open dictionary with red tabs sits by a window in front of a computer."]]],["project:https://github.com/Panniantong/Agent-Reach",["/art/news/night-1227-09.jpg",["剪辑屏幕里是一辆黄色搬运车，下方有音轨和字幕块。","A video editor shows a yellow warehouse cart above an audio waveform and caption blocks."]]],["project:https://github.com/NVIDIA/warp",["/art/news/night-1227-10.jpg",["机械臂前方一串白色光点沿网格向右下方延伸。","White dots trace a descending path across a grid beside a robotic arm."]]],["project:https://github.com/HeyPuter/everything",["/art/news/night-1227-11.jpg",["桌上的红白搬运车模型与电脑屏幕里的产品目录。","A red and white warehouse robot model sits in front of a laptop showing a product catalog."]]]]){eveningCovers.set(key,[path,alt]);compactCovers.set(path,alt)}
// End night assets
// Dawn assets
for(const [key,[path,alt]] of [["https://x.com/thsottiaux/status/2136995950824673692",["/art/news/dawn-1228-01.jpg",["电脑旁的沙漏已接近漏完。","An hourglass runs low beside a computer."]]],["https://status.claude.com/incidents/vvbkfxvwkx5m",["/art/news/dawn-1228-02.jpg",["技术人员对照两份表格，桌上放着两块移动硬盘。","A technician compares spreadsheets beside two portable drives."]]],["https://github.com/MoonshotAI/kimi-code/releases/tag/kimi-code-desktop%401.8.1",["/art/news/dawn-1228-03.jpg",["电路板上的拨杆和分岔的线路。","A metal toggle above branching circuit traces."]]],["https://github.com/stablyai/orca",["/art/news/dawn-1228-04.jpg",["两只机械夹爪交接一张蓝色卡片。","Two grippers exchange a blue card."]]],["https://x.com/perplexity_ai/status/2137306673471742213",["/art/news/dawn-1228-05.jpg",["一排深色键帽中特别明亮的两颗彩色键。","Two translucent colored keys stand out on a dark keyboard."]]],["https://www.mofcom.gov.cn/syxwfb/art/2026/art_1a7ced8e0f584776bf1a671403cd6df6.html",["/art/news/dawn-1228-06.jpg",["芯片托盘、带帽钢笔与文件，远处是港口。","A processor tray and capped pen rest on paperwork near a port."]]],["https://console.volcengine.com/ark/region%3Acn-beijing/docs/coding-plan-personal-model-deprecation",["/art/news/dawn-1228-07.jpg",["机柜中带不同颜色标签的两块服务器托盘。","Two differently tagged server trays slide out of a rack."]]],["https://www.kimi.com/en/blog/kimi-k3-2-flash",["/art/news/dawn-1228-08.jpg",["监视器里的仓储车画面与旁边的仪表。","A meter beside a display showing a warehouse vehicle."]]],["https://console.volcengine.com/ark/region%3Acn-beijing/docs/model-pricing",["/art/news/dawn-1228-09.jpg",["摄影机对准仓库通道里的搬运车。","A cinema camera points down a warehouse aisle toward a pallet vehicle."]]],["https://developers.openai.com/api/docs/deprecations",["/art/news/dawn-1228-10.jpg",["防护罩内的机械臂与仍在检测零件的相机。","An idle arm behind a guard beside an active inspection camera."]]],["https://programmablesearchengine.googleblog.com/2026/01/updates-to-our-web-search-products.html",["/art/news/dawn-1228-11.jpg",["放大镜下是一排带彩色索引的资料。","A magnifier over a row of color-tabbed references."]]],["https://docs.perplexity.ai/docs/resources/changelog.md",["/art/news/dawn-1228-12.jpg",["蓝色跳线接入网络机柜，旁边留有空接口。","A blue patch cable beside an open network port."]]],["https://www.mercor.com/blog/ai-still-cant-win-a-caption-contest",["/art/news/dawn-1228-13.jpg",["两张匿名卡片和一枚纸制对话气泡。","Two anonymous cards and a paper speech bubble."]]],["https://news.ycombinator.com/item?id=51073598",["/art/news/dawn-1228-14.jpg",["洁净室设备中，一片晶圆映出彩色光泽。","A patterned wafer reflects color inside cleanroom equipment."]]],["https://news.ycombinator.com/item?id=51078365",["/art/news/dawn-1228-15.jpg",["已有冷却设备的数据中心与旁边在建的机房。","Data center cooling equipment beside a building under construction."]]],["project:https://github.com/agegr/pi-web",["/art/news/dawn-1228-16.jpg",["安卓手机与桌面显示器呈现相似的终端画面。","An Android phone and desktop display show similar terminal views."]]],["project:https://github.com/Graphify-Labs/graphify",["/art/news/dawn-1228-17.jpg",["多层透明板上刻着略有不同的关联网络。","Layered clear plates carry slightly different dependency networks."]]],["project:https://github.com/xixihhhh/hotclip",["/art/news/dawn-1228-18.jpg",["剪辑台旋钮后方是分层的字幕与视频轨道。","A jog wheel sits in front of separate caption and video tracks."]]],["project:https://github.com/JosssphZhou/poki",["/art/news/dawn-1228-19.jpg",["手指停在手机屏幕上方，尚未触碰按钮。","A fingertip pauses above the phone’s controls."]]],["project:https://github.com/agentes-chat/agentes-chat",["/art/news/dawn-1228-20.jpg",["一台小型会议设备放在独立玻璃隔间内。","A small conference device inside a glass privacy booth."]]],["project:https://github.com/mdiri-ai/SoduWork",["/art/news/dawn-1228-21.jpg",["橙色回形针夹着几张零件照片，后方是笔记本电脑。","An orange clip holds photos of a component beside a laptop."]]],["project:https://github.com/0x0funky/agent-sprite-forge",["/art/news/dawn-1228-22.jpg",["转盘上的黄色玩具机器人托着蓝色箱子。","A yellow toy robot carries a blue box on a turntable."]]],["project:https://github.com/langchain-ai/langchain",["/art/news/dawn-1228-23.jpg",["金属工具盘里的空方槽和旁边的适配件。","An empty square recess beside fitted adapters in a tool tray."]]],["project:https://github.com/walidboulanouar/freefall",["/art/news/dawn-1228-24.jpg",["两个重叠的桌面窗口，前景窗格带有蓝色边框。","Two overlapping desktop windows with the front pane edged in blue."]]]]){eveningCovers.set(key,[path,alt]);compactCovers.set(path,alt)}
// End dawn assets
// The reviewed compute illustration also leads the briefing that opens with the same story.
issuePlates.set('2026-12-28-am',eveningCovers.get('https://news.ycombinator.com/item?id=51078365')[0])
const lateEditionPlates=new Map([["https://twitter.com/addyosmani/status/2137276318526148657",["/art/news/late-1228-pm-01-large.jpg",["安静办公室内，合起的笔记本电脑靠着一块半透明隔板。","A closed laptop beside a translucent divider in an office."]]],["https://github.com/ggml-org/llama.cpp/releases/tag/b13748",["/art/news/late-1228-pm-02-large.jpg",["工作台上的主板和内存模块。","A motherboard and memory modules on a repair bench."]]],["https://github.com/BitterSecurity/Decepticon",["/art/news/late-1228-pm-03-large.jpg",["玻璃隔断后是一台带红色指示灯的服务器，前方摆着检查表。","A checklist in front of a server with a red indicator behind glass."]]],["https://arxiv.org/abs/2612.32252",["/art/news/late-1228-pm-04-large.jpg",["纸张与一排透明方块摆在书桌上。","Papers and a row of transparent blocks on a desk."]]],["https://www.theverge.com/ai-artificial-intelligence/1061012/ai-race-rush-openai-anthropic-win",["/art/news/late-1228-pm-05-large.jpg",["黄昏时，多条有车道标线的道路向远处延伸。","Marked roads stretch toward the horizon at dusk."]]]])
for(const [path,alt] of lateEditionPlates.values())originalCoverText.set(path,alt)
for(const [url,[path,alt]] of [["https://github.com/thisnick/agent-wechat",["/art/news/late-1228-agent-wechat.jpg",["桌上的手机与终端并排摆放，屏幕上有抽象消息图形。","A phone and a desktop terminal show abstract message shapes side by side."]]],["https://github.com/BitterSecurity/Decepticon",["/art/news/late-1228-pm-03-large.jpg",["玻璃隔断后是一台带红色指示灯的服务器，前方摆着检查表。","A checklist in front of a server with a red indicator behind glass."]]]]){eveningCovers.set('project:'+url,[path,alt]);originalCoverText.set(path,alt)}
issuePlates.set("2026-12-28-pm",lateEditionPlates.get("https://twitter.com/addyosmani/status/2137276318526148657")[0])
// Approved standalone plates, with a full WebP and a square thumbnail for each.
for(const [key,[path,alt]] of [["https://github.com/LayoutXML/Umber-Finch-check",["/art/news/standalone-1229-01.jpg",["胡桃木工作台上放着无标志银色笔记本电脑、黄铜放大镜与琥珀色半透明隐私膜。","An unbranded matte silver laptop beside a brass magnifying lens and amber privacy film on a walnut bench."]]],["https://news.ycombinator.com/item?id=51091536",["/art/news/standalone-1229-02.jpg",["深色拉丝金属台面上，一排无标志金属钥匙牌旁放着微微发光的半透明磨砂玻璃沙箱立方体。","Unbranded anodized metal key tags arranged beside a softly glowing frosted-glass sandbox cube on dark brushed steel."]]],["https://github.com/facebookresearch/stem-fission",["/art/news/standalone-1229-03.jpg",["录音室调音台上方悬浮着四块半透明亚克力音频波形方块，分别代表四轨分离。","Four translucent acrylic waveform blocks float above a studio mixing desk representing four separated audio stems."]]],["https://techcrunch.com/2026/12/28/openai-thinks-perplexity-could-help-put-a-speed-limit-on-ai-researchers-see-some-blind-spots",["/art/news/standalone-1229-04.jpg",["深色石板桌上放着精密拉丝钢光学刻度盘，旁有两枚透明棱镜将相同的光线折射为不同路径。","A brushed-steel optical calibration dial beside two glass prisms refracting identical light beams into diverging paths on dark slate."]]],["https://github.com/ggml-org/llama.cpp/releases/tag/b13748",["/art/news/late-1228-pm-02-large.jpg",["工作台上的主板和内存模块。","A motherboard and memory modules on a repair bench."]]]]){
 eveningCovers.set(key,[path,alt])
 compactCovers.set(path,alt)
}
const morning1229Plates=new Map([["https://techcrunch.com/2026/12/28/openai-thinks-perplexity-could-help-put-a-speed-limit-on-ai-researchers-see-some-blind-spots/",["/art/news/standalone-1229-04.jpg",["深色石板桌上放着精密拉丝钢光学刻度盘，旁有两枚透明棱镜将相同的光线折射为不同路径。","A brushed-steel optical calibration dial beside two glass prisms refracting identical light beams into diverging paths on dark slate."]]],["https://github.com/LayoutXML/Umber-Finch-check",["/art/news/standalone-1229-01.jpg",["胡桃木工作台上放着无标志银色笔记本电脑、黄铜放大镜与琥珀色半透明隐私膜。","An unbranded matte silver laptop beside a brass magnifying lens and amber privacy film on a walnut bench."]]],["https://news.ycombinator.com/item?id=51091536",["/art/news/standalone-1229-02.jpg",["深色拉丝金属台面上，一排无标志金属钥匙牌旁放着微微发光的半透明磨砂玻璃沙箱立方体。","Unbranded anodized metal key tags arranged beside a softly glowing frosted-glass sandbox cube on dark brushed steel."]]],["https://github.com/Aligned-Institute/owasp-llm-procurement-checklist",["/art/news/briefing-1229-am-04.jpg",["烟熏玻璃桌上整齐摆放着无字米白评估卡片、哑光黄铜夹与彩色阳极氧化索引签。","Blank cream inspection cards secured with matte brass clips beside anodized index tabs on smoked glass."]]],["https://github.com/facebookresearch/stem-fission",["/art/news/standalone-1229-03.jpg",["录音室调音台上方悬浮着四块半透明亚克力音频波形方块，分别代表四轨分离。","Four translucent acrylic waveform blocks float above a studio mixing desk representing four separated audio stems."]]]])
for(const [path,alt] of morning1229Plates.values())compactCovers.set(path,alt)
issuePlates.set('2026-12-29-am',morning1229Plates.values().next().value[0])
const pm1229Plates=new Map([["https://github.com/ggml-org/llama.cpp/releases/tag/b13799", ["/art/news/briefing-1229-pm-01-v2.jpg", ["深色石桌上小型工作站旁排着三枚半透明玻璃方块", "Three translucent glass cubes beside a small workstation on a dark stone desk"]]], ["https://github.com/kklemon/gpucc", ["/art/news/briefing-1229-pm-02-v2.jpg", ["深色金属台面上显卡与主板由编织线缆相连", "A graphics card and motherboard linked by a braided cable on dark metal"]]], ["https://huggingface.co/zai-org/GLM-5.4", ["/art/news/briefing-1229-pm-03-v2.jpg", ["深色石板桌上发光绿色玻璃块围成圆环，中央是处理器芯片", "Glowing green glass blocks form a ring around a processor chip on dark slate"]]]])
for(const [path,alt] of pm1229Plates.values())compactCovers.set(path,alt)
issuePlates.set('2026-12-29-pm',pm1229Plates.values().next().value[0])
const am1231Plates=new Map([["https://www.thehindu.com/sci-tech/technology/google-reports-cyber-intrusion-says-attacker-copied-code-from-two-gemini-ai-models/article71870178.ece", ["/art/news/briefing-1231-am-01.jpg", ["打开的服务器机柜里，两枚蓝色发光芯片模块旁，透明防护罩被掀开，红色警示灯亮起。", "An open server cabinet with two glowing blue chip modules, a lifted clear cover and a red warning light."]]], ["https://seed.bytedance.com/en/blog/world-model-seedworld-launch", ["/art/news/briefing-1231-am-02.jpg", ["透明玻璃立方体里装着微缩的山丘、道路与建筑世界，旁边放着键盘按键与鼠标。", "A clear glass cube holding a miniature world of hills, roads and buildings, beside keyboard keys and a mouse."]]], ["https://www.channelnewsasia.com/business/ant-group-founded-ai-firm-robbyant-raises-840-million-in-funding-round-6740536", ["/art/news/briefing-1231-am-03.jpg", ["白色机器人手捏着一枚发光的金色圆盘，桌上有几摞金币。", "A white robotic hand holds a glowing gold disc above stacks of gold coins."]]], ["https://github.com/dkaraush/tinyasr", ["/art/news/briefing-1231-am-04.jpg", ["智能手机旁悬浮着半透明声波玻璃片，散落着小巧的芯片卡。", "Translucent sound-wave glass panels float beside a smartphone and small chip cards."]]], ["https://www.engadget.com/2359174/elon-musk-mark-zuckerberg-and-sam-altman-will-testify-in-congress-about-ai-safety/", ["/art/news/briefing-1231-am-05.jpg", ["听证会长桌后五把空椅子整齐排列，每把椅子前一支麦克风。", "Five empty chairs with microphones line a hearing-room table."]]], ["https://biz.chosun.com/en/en-it/2026/12/30/5QYOMBA5QJEQZGLGJDU5JM6WAI/", ["/art/news/briefing-1231-am-06.jpg", ["深色台面上三座不同高度的金属玻璃方块塔，周围环绕许多小方块。", "Three metal-and-glass block towers of different heights surrounded by many small blocks."]]]])
for(const [path,alt] of am1231Plates.values())compactCovers.set(path,alt)
for(const [url,[path,alt]] of am1231Plates)eveningCovers.set(url,[path,alt])
issuePlates.set('2026-12-31-am',am1231Plates.values().next().value[0])
const pm1231Plates=new Map([["https://www.reuters.com/business/media-telecom/spacex-covertly-used-anthropic-ai-train-grok-new-york-times-reports-2026-12-30/", ["/art/news/briefing-1231-pm-01.jpg", ["深色台面上两枚玻璃封装芯片模块，蓝色光点从高处模块流入较小模块，背景有小型火箭模型。", "Two glass-encased chip modules on a dark desk, blue droplets streaming from the taller into the smaller, a model rocket behind."]]], ["https://www.reuters.com/business/media-telecom/anthropic-saw-unsuccessful-hacking-attempts-around-same-time-google-ai-breach-2026-12-30/", ["/art/news/briefing-1231-pm-02.jpg", ["深色台面上玻璃罩护住小型服务器，红色探针臂停在罩外，琥珀警示灯反光。", "A small server under a glass dome on a dark desk, a red probe arm stopped outside, amber warning light reflecting."]]], ["https://qwen.ai/blog?id=qwen-image-3.5", ["/art/news/briefing-1231-pm-03.jpg", ["深色台面上一叠透明玻璃图层呈现微缩风景，顶层带透明棋盘格，旁放触控笔。", "A stack of transparent glass layers showing a miniature landscape on a dark desk, the top layer checkered, a stylus beside it."]]], ["https://robotics.xiaomi.com/zh/xiaomi-robotics-2.html", ["/art/news/briefing-1231-pm-04.jpg", ["白色机器人手折叠小纸箱，身后一排整齐折好的料箱，深色背景暖光。", "A white robotic hand folds a small cardboard box, a row of folded boxes behind it in warm light."]]], ["https://www.ithome.com/1/049/674.htm", ["/art/news/briefing-1231-pm-05.jpg", ["录音麦克风旁立着半透明声波玻璃片，桌上有三颗发光圆球。", "A studio microphone beside translucent sound-wave glass panels and three glowing orbs on a dark desk."]]], ["https://github.com/OpenBMB/MiniCPM-o", ["/art/news/briefing-1231-pm-06.jpg", ["打开的磨砂玻璃盒里露出蓝色发光芯片，旁有显示波形图案的笔记本电脑与平板。", "An open frosted-glass box reveals a glowing blue chip beside a laptop and tablet showing waveform patterns."]]], ["https://stockanalysis.com/news/openai-hardware-chief-own-chip-fab/", ["/art/news/briefing-1231-pm-07.jpg", ["镊子夹起一片彩虹反光的硅晶圆，下方是装有芯片的深色托盘。", "Tweezers hold an iridescent silicon wafer above a dark tray of chip dies."]]]])
for(const [path,alt] of pm1231Plates.values())compactCovers.set(path,alt)
for(const [url,[path,alt]] of pm1231Plates)eveningCovers.set(url,[path,alt])
issuePlates.set('2026-12-31-pm',pm1231Plates.values().next().value[0])
const am0101Plates=new Map([["https://testedintelligence.com/grok-5-beta-select-users/", ["/art/news/briefing-0101-am-01.jpg", ["深色台面上小型火箭模型旁是发光玻璃芯片模块，前方黄铜闸门半开，摆着几张空白通行卡。", "A model rocket beside a glowing glass chip module on a dark desk, a half-open brass gate and blank access cards in front."]]], ["https://www.ithome.com/1/050/221.htm", ["/art/news/briefing-0101-am-02.jpg", ["深色托盘上排满小型深色加速芯片，中央一枚芯片发光，编织线缆相连。", "A tray of small dark accelerator chips on a dark desk, one glowing chip in the center linked by braided cables."]]], ["https://siliconangle.com/2026/12/31/anthropic-pledges-to-make-cybersecurity-top-priority-in-2027-following-ai-lab-breaches/", ["/art/news/briefing-0101-am-03.jpg", ["玻璃罩内的小型服务器旁有黄铜盾牌与挂锁，琥珀警示灯亮起。", "A small server under a glass dome beside a brass shield plate and padlock, an amber warning light glowing."]]], ["https://www.jiemian.com/article/15509798.html", ["/art/news/briefing-0101-am-04.jpg", ["发光玻璃 token 如河流般流过深色台面，汇入微缩玻璃方块城市。", "Glowing glass tokens flow like a river across a dark desk into a miniature city of glass blocks."]]], ["https://chipdispatch.com/articles/google-doubles-gemini-3-8-flash-api-prices", ["/art/news/briefing-0101-am-05.jpg", ["天平两端各挂空白黄铜价签，一端金币明显更多，旁有发光芯片。", "Blank brass price tags hang from a balance scale, one side holding twice as many gold coins, a glowing chip beside it."]]], ["https://distributionstrategy.com/2026/12/new-ai-regulations-raise-compliance-stakes-for-distributors-in-2027/", ["/art/news/briefing-0101-am-06.jpg", ["黑屏智能手机旁立着半透明玻璃对话气泡，旁边空椅子上放着耳机。", "A dark-screen smartphone beside a translucent glass speech bubble and an empty chair with a headset."]]], ["https://huggingface.co/ByteDance/DreamLite2", ["/art/news/briefing-0101-am-07.jpg", ["智能手机上方悬浮层叠的透明玻璃相框，呈现微缩风景，旁放触控笔。", "Layered transparent glass photo frames showing a miniature landscape float above a smartphone, a stylus beside it."]]]])
for(const [path,alt] of am0101Plates.values())compactCovers.set(path,alt)
for(const [url,[path,alt]] of am0101Plates)eveningCovers.set(url,[path,alt])
issuePlates.set('2027-01-01-am',am0101Plates.values().next().value[0])
const pm0101Plates=new Map([["https://x.com/thsottiaux/status/2138805081932001443", ["/art/reset-shots/openai-tibo-newyear-2027-round-6.jpg", ["Tibo 新年全量重置原帖截图。", "Screenshot of Tibo\u0027s New Year full reset post."]]],["https://aitoolsthisweek.com/claude-sift-chat-titles", ["/art/news/briefing-0101-pm-01.jpg", ["深色台面上三张空白玻璃聊天卡片滑向敞开的黄铜信箱，旁有小型服务器与琥珀警示灯。", "Three blank glass chat cards slide toward an open brass mailbox beside a small server and amber warning light on a dark desk."]]],["https://tsnmedia.org/openai-codex-analytics-bug/", ["/art/news/briefing-0101-pm-02.jpg", ["深色台面上打开的笔记本电脑旁，一叠半透明代码差异玻璃片被红色丝带缠住，旁有黄铜挂锁。", "A stack of translucent code-diff glass plates tied with a red ribbon beside an open laptop and brass padlock on a dark desk."]]],["https://9to5mac.com/2026/12/31/grok-5-beta-access/", ["/art/news/briefing-0101-pm-03.jpg", ["深色台面上小型火箭模型旁是发光玻璃芯片，天平两端金币数量悬殊，背景五根高低不同的玻璃柱。", "A model rocket beside a glowing glass chip on a dark desk, a balance with unequal gold coins and five glass columns behind."]]],["http://maccus.fr/en/river-1-base-license/", ["/art/news/briefing-0101-pm-04.jpg", ["深色台面上层叠存储托盘塔旁放着三份空白卷宗与黄铜印章，微缩河流光带绕过。", "A tower of stacked storage trays beside three blank dossiers and a brass seal, a miniature river of light flowing past on a dark desk."]]],["https://www.reuters.com/legal/litigation/new-yorks-ai-safety-law-takes-effect-requiring-developers-report-critical-2027-01-01/", ["/art/news/briefing-0101-pm-05.jpg", ["深色台面上黄铜天平一端是芯片模块另一端是空白卷宗，旁边沙漏与小型长桌模型。", "A brass balance holding a chip module against a blank dossier, with an hourglass and miniature long table on a dark desk."]]],["https://www.sumtok.com/en/news/microsoft-copilot-credit-capacity-pack-price-rise-250-prepaid-discounts-end", ["/art/news/briefing-0101-pm-06.jpg", ["深色台面上整齐金币旁一枚空白黄铜价签，背景玻璃办公楼模型。", "Neat gold coins beside a blank brass price tag on a dark desk, a glass office building model behind."]]],["https://americatechdaily.com/2026/12/aws-raises-reserved-nvidia-b200-price-january-7", ["/art/news/briefing-0101-pm-07.jpg", ["深色台面上八枚加速芯片排成一列被黄铜夹固定，旁边上升的玻璃阶梯与空白预订卡。", "Eight accelerator chips in a row held by a brass clamp beside rising glass steps and a blank reservation card on a dark desk."]]]])
for(const [path,alt] of pm0101Plates.values())compactCovers.set(path,alt)
for(const [url,[path,alt]] of pm0101Plates)eveningCovers.set(url,[path,alt])
issuePlates.set('2027-01-01-pm',pm0101Plates.get('https://aitoolsthisweek.com/claude-sift-chat-titles')[0]) // banner uses tech cover; Tibo screenshot stays in its article
const am0102Plates=new Map([["https://www.morningstar.com/news/pr-newswire/20270101sf28496/introducing-apodex-flash-10-the-first-foundation-model-of-2027-born-in-silicon-valley-and-built-for-scientific-discovery", ["/art/news/briefing-0102-am-01.jpg", ["深色台面上烧瓶与显微镜旁是发光玻璃芯片模块与空白研究卡片。", "A flask and microscope beside a glowing glass chip module and blank research cards on a dark desk."]]], ["https://github.com/openai/math/blob/main/history.md", ["/art/news/briefing-0102-am-02.jpg", ["深色台面上黄铜算珠与一摞空白手稿旁放着放大镜。", "Brass counting beads and a stack of blank manuscripts beside a magnifying lens on a dark desk."]]], ["https://security.plaud.ai/notice", ["/art/news/briefing-0102-am-03.jpg", ["深色台面上小型录音机旁是半透明声波玻璃片、琥珀警示灯与敞开的黄铜信箱。", "A small voice recorder beside translucent sound-wave panels, an amber warning light and an open brass mailbox on a dark desk."]]], ["https://prod.chosunbiz.com/en/en-industry/2027/01/01/JBFRMTPJNVB27JFZNHKVZX53GE/", ["/art/news/briefing-0102-am-04.jpg", ["深色台面上两只白色人形机器人模型在微缩草皮上踢足球。", "Two white humanoid robot figurines playing soccer on miniature turf on a dark desk."]]], ["https://www.congress.gov/bill/119th-congress/senate-bill/6088/text", ["/art/news/briefing-0102-am-05.jpg", ["深色台面上八枚加速芯片被黄铜夹固定，旁有空白卷宗与黄铜天平。", "Eight accelerator chips in a brass clamp beside a blank dossier and brass balance on a dark desk."]]], ["https://arxiv.org/html/2612.49085", ["/art/news/briefing-0102-am-06.jpg", ["深色台面上方悬浮半透明玻璃三维椅子与花瓶形状，旁放触控笔。", "Translucent glass 3D chair and vase shapes float above a dark desk beside a stylus."]]], ["https://www.nist.gov/news-events/news/2026/12/accelerating-cryptographic-algorithm-transition-timelines", ["/art/news/briefing-0102-am-07.jpg", ["深色台面上黄铜挂锁与旧钥匙旁是发光玻璃钥匙模块与沙漏。", "A brass padlock and old keys beside a glowing glass key module and hourglass on a dark desk."]]], ["https://kuai123.top/news/tencent-hunyuan-hy3-shutdown-20261230", ["/art/news/briefing-0102-am-08.jpg", ["深色台面上金币旁是空白黄铜价签与发光玻璃 token 河流。", "Gold coins beside a blank brass price tag and a glowing glass token stream on a dark desk."]]]])
for(const [path,alt] of am0102Plates.values())compactCovers.set(path,alt)
for(const [url,[path,alt]] of am0102Plates)eveningCovers.set(url,[path,alt])
issuePlates.set('2027-01-02-am',am0102Plates.values().next().value[0])
const focus0102Plates=new Map([["https://x.com/_mohansolo/status/2139131737057951781",["/art/news/focus-0102-gemini-reset.jpg",["深色台面上笔记本电脑旁悬浮发光四角星棱镜，黄铜重置表盘与薄荷绿玻璃额度砖在旁。","A glowing four-point star prism floats beside a laptop on a dark desk, with a brass reset dial and mint glass quota tiles."]]]])
for(const [path,alt] of focus0102Plates.values())compactCovers.set(path,alt)
for(const [url,[path,alt]] of focus0102Plates)eveningCovers.set(url,[path,alt])
const pm0102Plates=new Map([["https://www.reuters.com/legal/litigation/incoming-us-house-speaker-jeffries-urges-ai-pause-ft-reports-2027-01-01/", ["/art/news/briefing-0102-pm-01.jpg", ["深色台面上黄铜法槌旁是发光玻璃芯片、空白卷宗与沙漏。", "A brass gavel beside a glowing glass chip, blank dossier and hourglass on a dark desk."]]], ["https://npcobserver.com/2026/12/31/china-ai-law-draft-npc/", ["/art/news/briefing-0102-pm-02.jpg", ["深色台面上红丝带捆扎的空白卷轴旁是黄铜印章与玻璃罩下的芯片。", "A blank scroll tied with red ribbon beside a brass seal and a chip under a glass dome on a dark desk."]]], ["https://www.techtimes.com/articles/333209/20261231/grok-trained-claude-nyt-says-musk-calls-data-microscopic-anthropic-terms-set-no-minimum.htm", ["/art/news/briefing-0102-pm-03.jpg", ["深色台面上模型火箭旁两张半透明玻璃聊天卡之间流光相连，旁有黄铜挂锁。", "A model rocket beside two translucent glass chat cards linked by flowing light, with a brass padlock on a dark desk."]]], ["https://chinaaiwire.com/news/minimax-m4-open-weights-countdown", ["/art/news/briefing-0102-pm-04.jpg", ["深色台面上层叠存储托盘塔旁是大型沙漏与发光玻璃芯片。", "A tower of stacked storage trays beside a large hourglass and glowing glass chip on a dark desk."]]], ["https://aistudio.google.com/docs/pricing", ["/art/news/briefing-0102-pm-05.jpg", ["深色台面上两摞金币一高一矮，旁有空白黄铜价签与四角星玻璃棱镜。", "Two gold-coin stacks, one twice the other, beside a blank brass price tag and four-point star prism on a dark desk."]]], ["https://huggingface.co/arcee-ai/Neo-Flash-Base", ["/art/news/briefing-0102-pm-06.jpg", ["深色台面上敞开的玻璃服务器塔被环形光带绕过，旁有存储托盘。", "An open glass server tower circled by looping light ribbons beside storage trays on a dark desk."]]], ["https://www.anthropic.com/conjectures#how-to-apply", ["/art/news/briefing-0102-pm-07.jpg", ["深色台面上烧瓶与显微镜旁是空白研究卡片、金币与发光分子模型。", "A flask and microscope beside blank research cards, gold coins and a glowing molecule model on a dark desk."]]]])
for(const [path,alt] of pm0102Plates.values())compactCovers.set(path,alt)
for(const [url,[path,alt]] of pm0102Plates)eveningCovers.set(url,[path,alt])
issuePlates.set('2027-01-02-pm',pm0102Plates.values().next().value[0])

// Deep-history plate refresh (2026-12-31): dark-desk still-life replacements for
// the oldest edition-page artwork. Old files stay in place; only mappings move.
const histimgPlates=new Map([
 ["https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents",["/art/news/histimg-1231-05.jpg",["暗色桌面上，玻璃罩内的芯片旁有小型机械臂，上方是检查镜头与琥珀警示灯","A robotic arm beside a chip under a glass dome, beneath an inspection lens and amber warning light"]]],
 ["https://openai.com/index/openai-safety-cases-update",["/art/news/histimg-1231-06.jpg",["暗色石板桌上，绳索捆扎的空白卷宗被黄铜挂锁锁住，台灯照亮一侧","Cord-tied blank dossiers secured by a brass padlock under a desk lamp on dark slate"]]],
 ["https://openai.com/index/chatgpt-financial-services-updates",["/art/news/histimg-1231-07.jpg",["暗色木桌上，金币堆、空白支付卡与芯片旁放着黄铜放大镜","Stacks of gold coins, blank payment cards and a chip beside a brass magnifier on a dark desk"]]],
 ["project:https://github.com/Thysrael/Horizon",["/art/news/histimg-1231-08.jpg",["暗色桌面上，黄铜纸卡分拣机将空白卡片送入两只金属托盘","A brass card sorter feeds blank cards into two metal trays on a dark desk"]]],
 // Second batch (2026-12-31): the 2026-12-26-pm / 2026-12-27-am banners and the
 // most diagram-like entries of the oldest four editions.
 ["2026-12-26-pm",["/art/news/histimg-1231-09.jpg",["暗色桌面上，两只金属托盘间转移空白卡片，一张卡片留在原托盘中，旁有黄铜台灯与扣放的手机","Blank cards move between two metal trays on a dark desk, one card left behind beside a brass lamp and a face-down phone"]]],
 ["2026-12-27-am",["/art/news/histimg-1231-10.jpg",["暗色木桌上，听诊器旁放着两张空白卡片与一枚琥珀色玻璃珠，后方是黑屏平板","A stethoscope beside two blank cards and an amber glass bead on a dark desk, a dark-screen tablet behind"]]],
 ["project:https://github.com/google/GNM",["/art/news/histimg-1231-11.jpg",["白色人头模型置于支架上被黄铜量具环绕，暗色桌面上放着镜头与空白测量卡","A white mannequin head on a stand framed by a brass gauge, with a camera lens and blank measurement cards on a dark desk"]]],
 ["https://www.theverge.com/ai-artificial-intelligence/1061344/mathematicians-challenge-openai-to-show-receipts-millennium-prize",["/art/news/histimg-1231-12.jpg",["黄铜夹夹着一排空白卡片，一张卡片在放大镜下，玻璃棱镜折出紫色光线","Blank cards held by brass clips, one under a magnifier, a glass prism casting a violet streak on a dark desk"]]],
 ["https://blog.github.com/ai-and-ml/github-copilot/qubot-season-two-how-githubs-in-house-analytics-agent-learned-to-dream",["/art/news/histimg-1231-13.jpg",["夜色暗桌上，小型电脑旁是木质抽屉柜、空白笔记本与沙漏","A mini computer beside wooden drawers, blank notebooks and an hourglass on a dark desk at night"]]],
 ["https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B",["/art/news/histimg-1231-14.jpg",["三枚芯片置于阶梯石台上，绿色光纤沿台阶垂落，旁有黄铜镊子","Three chips on stepped stone plinths with green fiber cables cascading down, brass tweezers beside"]]],
 ["https://huggingface.co/zai-org/GLM-5.4",["/art/news/histimg-1231-15.jpg",["打开的金属盒中露出层叠电路板与发光绿色芯片，旁有卡尺与空白卡片","Layered circuit boards with a glowing green chip inside an open metal case, calipers and blank cards beside"]]],
 ["https://www.theverge.com/gadgets/1061905/violet-phone-vibe-code-ai-apps-os",["/art/news/histimg-1231-16.jpg",["暗色桌面上，紫色手机黑屏平放，旁有发光玻璃小方块与编织充电线","A violet phone with a blank dark screen on a dark desk beside glowing glass tiles and a braided cable"]]],
 ["https://latent.space/p/how-y-combinator-reinvented-itself-for-ai-jared-friedman-y-combinator",["/art/news/histimg-1231-17.jpg",["玻璃罩内的幼苗旁放着合上的笔记本电脑、黄铜罗盘与空白卡片","A seedling under a glass dome beside a closed laptop, brass compass and blank cards on a dark desk"]]],
 ["https://news.ycombinator.com/item?id=51004292",["/art/news/histimg-1231-18.jpg",["建筑框架模型的一面墙是电路板，吊钩悬着空白金属板，下方是图纸","A building frame model with a circuit-board wall, a blank metal panel hanging from a crane hook above drawings"]]]
])
for(const [key,[path,alt]] of histimgPlates){eveningCovers.set(key,[path,alt]);compactCovers.set(path,alt)}
const histimgIssuePlates=new Map([
 ['2026-12-26-am|https://github.com/Thysrael/Horizon',histimgPlates.get('project:https://github.com/Thysrael/Horizon')],
 ['2026-12-23-am|https://github.com/google/GNM',histimgPlates.get('project:https://github.com/google/GNM')],
 ['2026-12-22-pm|https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B',histimgPlates.get('https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B')],
 ['2026-12-23-pm|https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B',histimgPlates.get('https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B')],
 ['2026-12-26-am|https://huggingface.co/zai-org/GLM-5.4',histimgPlates.get('https://huggingface.co/zai-org/GLM-5.4')]
])
// Final deep-history batch (2027-01-01): oldest four editions' remaining 7
// unique images + 9 print-SVG fallback projects. Old files stay; mappings move.
const histimg0101Plates=new Map([
 ["project:https://github.com/NVIDIA/NOCA",["/art/news/histimg-0101-01.jpg",["暗桌上玻璃隔离罩内的小型工作站，罩外黄铜检查镜头，一根编织线缆连到第二台迷你主机","A small workstation under a glass dome on a dark desk, a brass inspection lens outside, one braided cable to a second mini host"]]],
 ["https://github.com/NVIDIA/NOCA",["/art/news/histimg-0101-01.jpg",["暗桌上玻璃隔离罩内的小型工作站，罩外黄铜检查镜头，一根编织线缆连到第二台迷你主机","A small workstation under a glass dome on a dark desk, a brass inspection lens outside, one braided cable to a second mini host"]]],
 ["https://blog.github.com/ai-and-ml/github-copilot/these-are-the-copilot-skills-github-employees-use-every-day",["/art/news/histimg-0101-02.jpg",["深色木托盘里五枚无字金属键帽整齐排开，旁放合上的笔记本电脑与黄铜齿轮","Five blank metal keycaps in a dark wooden tray beside a closed laptop and brass gears"]]],
 ["https://www.wired.com/story/theres-good-news-and-bad-news-in-anthropics-new-open-source-patch-report",["/art/news/histimg-0101-03.jpg",["开裂的深色电路板上金属补丁片已铆合，数处裂口透琥珀光，镊子夹着下一块补丁片","Metal patch plates riveted over a cracked dark circuit board, amber light in remaining cracks, tweezers holding the next patch"]]],
 ["https://huggingface.co/LoyalAI/loyal-6gb",["/art/news/histimg-0101-04.jpg",["暗桌上打开的金属盒中层叠压缩的发光芯片层，旁有卡尺与小型迷你主机","Layered compressed glowing chip layers in an open metal case beside calipers and a mini host"]]],
 ["https://latent.space/p/ainews-openhands-micro1",["/art/news/histimg-0101-05.jpg",["深色台面上空白玻璃数据薄片叠成一摞挂无字黄铜价签，旁有天平与密封金属盒","A stack of blank glass data plates with a blank brass price tag beside scales and a sealed metal box"]]],
 ["https://techcrunch.com/2026/12/24/popular-to-do-app-things-now-works-with-chatgpt-and-claude",["/art/news/histimg-0101-06.jpg",["暗色桌面上无字笔记本与三枚空白圆环卡片，薄荷绿对勾瓷片旁放黑屏手机","A blank notebook and three blank ring cards on a dark desk, a mint check tile beside a dark-screen phone"]]],
 ["https://latent.space/p/greptile",["/art/news/histimg-0101-07.jpg",["两根铜缆经黄铜闸门开关相连、绿色指示灯亮起，旁放大镜压着一排空白审查卡","Two copper cables joined through a brass gate switch with a green indicator, a magnifier over blank review cards"]]],
 ["project:https://github.com/wzc520pyfm/open-intelligent-ui",["/art/news/histimg-0101-08.jpg",["暗桌上空白玻璃界面瓷片悬浮拼装成面板，旁放触控笔与散落的未用瓷片","Blank glass interface tiles assembling into a panel above a dark desk, stylus and spare tiles beside"]]],
 ["project:https://github.com/yungSNAT/reformed-agent",["/art/news/histimg-0101-09.jpg",["紧凑金属智能体方盒只连一根编织线缆，旁边两卷闲置线缆被推到暗处","A compact metal agent box on one braided cable, two idle cable coils pushed into shadow"]]],
 ["project:https://github.com/thom-heinrich/piratecontextprotocol",["/art/news/histimg-0101-10.jpg",["黄铜链环串起迷你终端盒、相机镜头与记忆模块，置于深色石板桌","Brass chain links joining a mini terminal box, camera lens and memory module on dark slate"]]],
 ["project:https://github.com/cursor/plugins",["/art/news/histimg-0101-11.jpg",["金属基座上插着数枚可拆卸空白模块块，一枚正被镊子插入插槽","Removable blank modules in a metal base, one being inserted with tweezers"]]],
 ["project:https://github.com/OpenBMB/VoxCPM",["/art/news/histimg-0101-12.jpg",["录音麦克风旁立半透明声波玻璃片，白瓷扬声器锥前浮一圈发光波纹","Translucent sound-wave glass beside a studio microphone, a glowing ripple before a white speaker cone"]]],
 ["project:https://github.com/coreyhaines31/marketingskills",["/art/news/histimg-0101-13.jpg",["黄铜漏斗下空白卡片逐级收拢成一摞，旁有放大镜与无数字金属柱状块","Blank cards narrowing into a stack under a brass funnel beside a magnifier and blank metal bars"]]],
 ["project:https://github.com/obra/superpowers",["/art/news/histimg-0101-14.jpg",["木质工具托上层叠无字技能卡与精密工具，中央一枚发光核心方块","Layered blank skill cards and precision tools on a wooden tray around a glowing core block"]]],
 ["project:https://github.com/physicsdolphin/nv-uefi-unlocker",["/art/news/histimg-0101-15.jpg",["暗桌上显卡旁放黄铜钥匙与打开的挂锁，固件芯片在检查镜头下泛光","A graphics card beside a brass key and open padlock, firmware chip gleaming under an inspection lens"]]],
 ["project:https://github.com/togg53192-cmd/jailbreaks",["/art/news/histimg-0101-16.jpg",["芯片模块外一圈弯折黄铜笼栅与断开的锁扣，旁叠一摞空白卡片","Bent brass cage bars and a broken clasp around a chip module beside a stack of blank cards"]]]
])
for(const [key,[path,alt]] of histimg0101Plates){eveningCovers.set(key,[path,alt]);compactCovers.set(path,alt)}
for(const [issue,url] of [['2026-12-22-pm','https://github.com/NVIDIA/NOCA'],['2026-12-23-pm','https://github.com/NVIDIA/NOCA'],['2026-12-22-pm','https://blog.github.com/ai-and-ml/github-copilot/these-are-the-copilot-skills-github-employees-use-every-day/'],['2026-12-23-am','https://www.wired.com/story/theres-good-news-and-bad-news-in-anthropics-new-open-source-patch-report/'],['2026-12-23-am','https://huggingface.co/LoyalAI/loyal-6gb'],['2026-12-23-pm','https://latent.space/p/ainews-openhands-micro1/'],['2026-12-26-am','https://techcrunch.com/2026/12/24/popular-to-do-app-things-now-works-with-chatgpt-and-claude/'],['2026-12-26-am','https://latent.space/p/greptile/']]){
 const plate=histimg0101Plates.get(url)||histimg0101Plates.get('project:'+url.replace(/\/$/,''))
 if(plate)histimgIssuePlates.set(issue+'|'+url,plate)
}
function issuePlate(issue,entry){
 const histimg=histimgIssuePlates.get(issue.key+'|'+entry.url)
 if(histimg)return histimg
 if(issue.key==='2027-01-01-pm')return pm0101Plates.get(entry.url)
 if(issue.key==='2027-01-01-am')return am0101Plates.get(entry.url)
 if(issue.key==='2026-12-31-pm')return pm1231Plates.get(entry.url)
 if(issue.key==='2026-12-31-am')return am1231Plates.get(entry.url)
 if(issue.key==='2026-12-29-pm')return pm1229Plates.get(entry.url)
 return issue.key==='2026-12-29-am'?morning1229Plates.get(entry.url):lateEditionPlates.get(entry.url)
}
function coverPath(item){
 if(item?.pmEditorial)return pm1229Plates.get(item.url)?.[0]||''
 const key=item?.key||item?.url?.replace(/\/$/,'')
 const extra=morningExtra.get(!item?.source&&item?.stars!=null?'project:'+key:key)
 if(extra)return extra
 const evening=eveningCovers.get(!item?.source&&item?.stars!=null?'project:'+key:key)||eveningCovers.get(key+'/')
 if(evening)return evening[0]
 if(afternoonCovers.has(key))return afternoonCovers.get(key)[0]
 const feature=featurePlates.get(!item?.source&&item?.stars!=null?'project:'+key:key)
 if(feature)return feature
 if(item?.key)return issuePlates.get(item.key)||''
 if(item?.noon){
  const cover='/art/news/dec26-'+item.noon+'.jpg'
  if(compactCovers.has(cover))return cover
 }
 if(!item?.url)return ''
 const address=item.url.replace(/\/$/,'')
 if(!item.source&&item.stars==null){
  const plate=modelPlates.get(address)
  return plate?'/art/models/'+plate+'.jpg':''
 }
 if(address==='https://www.microsoft.com/en-us/research/blog/tokeneconomizer-learning-from-experience-to-make-ai-coding-agents-more-efficient')return '/art/news/tokeneconomizer.jpg'
 if(address==='https://help.openai.com/en/articles/20001753-skydive-holiday-promo')return '/art/news/dec26-skydive.jpg'
 if(address==='https://help.openai.com/en/articles/12003714-chatgpt-business-models-and-limits')return '/art/news/dec26-business.jpg'
 if(address==='https://support.claude.com/en/articles/19096155-holiday-2026-usage-promotion')return '/art/news/morning-reset.jpg'
 if(address==='https://openai.com/index/animating-worlds')return '/art/news/morning-ada.jpg'
 if(address==='https://platform.claude.com/docs/en/build-with-claude/resumption')return '/art/news/morning-resume.jpg'
 if(address.toLowerCase()==='https://github.com/thysrael/horizon')return '/art/news/dec25-horizon.jpg'
 if(address==='https://github.com/google-gemini/demolab')return '/art/news/dec25-demolab.jpg'
 if(address==='https://github.com/stablyai/orca')return '/art/news/dec25-orca.jpg'
 if(address==='https://github.com/QwenLM/qwen-code/releases/tag/v0.31.1')return '/art/news/dec25-qwen.jpg'
 if(address==='https://apnews.com/article/3d10f19c663c16ac63dac554bcf4830f')return '/art/news/dec25-policy.jpg'
 if(address==='https://help.openai.com/en/articles/6825453-chatgpt-release-notes')return '/art/news/dec25-sound.jpg'
 if(address==='https://help.aliyun.com/zh/model-studio/kling-video-generation-api-reference')return '/art/news/kling-draft.jpg'
 if(address==='https://help.aliyun.com/en/model-studio/model-list-music-generation')return '/art/news/dec25-shrimp.jpg'
 const homePlate=homePlates.get(address)
 if(homePlate)return '/art/news/home24-'+homePlate+'.jpg'
 const historyPlate=historyPlates.get(address)
 if(historyPlate)return '/art/news/history-'+historyPlate+'.jpg'
 if(!item.source&&address.startsWith('https://github.com/')){
  const plate=repoPlates.get(address.slice(19).toLowerCase())
  if(plate)return '/art/repos/'+plate+'.jpg'
 }
 if(address==='https://www.wired.com/story/expired-tired-wired-hollywood-ai')return '/art/news/cinema.jpg'
 if(address==='https://www.theverge.com/tech/1060822/meta-muse-agent-network-shared-spaces')return '/art/news/muse-network.jpg'
 if(address==='https://simonwillison.net/2026/Dec/21/claude-5-6')return '/art/news/claude-access.jpg'
 if(address==='https://openai.com/index/openai-safety-cases-update')return '/art/agent-study.jpg'
 if(address==='https://openai.com/index/opening-an-openai-office-in-canada')return '/art/toronto.webp'
 if(address==='https://openai.com/index/chatgpt-financial-services-updates')return '/art/finance-loupe.jpg'
 if(address==='https://www.mofcom.gov.cn/syxwfb/art/2026/art_1a7ced8e0f584776bf1a671403cd6df6.html')return '/art/news/chip-trade.jpg'
 if(address==='https://techcrunch.com/2026/12/22/are-we-in-the-middle-of-the-next-crypto-war')return '/art/news/research-access.jpg'
 if(address==='https://techcrunch.com/2026/12/22/indian-nonprofit-asks-competition-regulator-to-block-muse-on-whatsapp-unless-rival-ai-assistants-are-allowed')return '/art/news/muse-india.jpg'
 if(address==='https://www.theverge.com/tech/1060907/google-admits-ai-reducing-search-traffic-websites')return '/art/news/search-traffic.jpg'
 if(item.id==='bringing-real-time-security-oversight-to-ai-agents'&&item.source==='Google DeepMind')return '/art/sentinel.webp'
 const [,a,b]=readingPath({url:address,source:'art'}).split('-')
 return '/art/print/'+a+'-'+b+'.svg'
}

// Public dates come from the source credit, never the build or review clock.
// These explicitly dated notices have only a review date in the original feed.
function storyMoment(data,x){
 const known={
  'claude-cloud-files-dec27':[x.dawn==='02'?x.time:'2026-12-27T12:13:28Z','update'],
  'custom-search-json-transition':['2026-01-20'],
  'copilot-prompt-retirement':['2026-12-14','update'],
  'refineicl-license-scope':['2026-12-22T06:10:45Z','update'],
  'hn-51072023':['2026-12-27T09:16:39Z'],
  'codex-plus-dec27':['2026-12-27T01:21:00Z','update'],
  'antigravity-apps-hosting':['2026-12-26T18:55:00Z','update'],
  'ubtech-production-milestone':['2026-12-26T12:09:00Z'],
  'china-token-volume-november':['2026-12-26T07:38:00Z'],
  'ark-bot-api-sunset':['2026-12-26','update'],
  'deepseek-image-search':['2026-12-25','update'],
  'ling-ming-december-retirements':['2026-12-26','update'],
  'sk-hynix-eight-high-hbm4e':['2026-12-27'],
  'ling-33-flash':['2026-12-26'],
  'worldflow-motion':['2026-12-21']
 }
 const tr=data.translations?.[x.url],info=editedTranslation(tr,x)?tr?.sourceInfo:null
 const manual=Object.hasOwn(known,x.id)?known[x.id]:
  x.dawn&&['03','04','05','06','13','14','15'].includes(x.dawn)?[x.time]:null
 const date=(x.standalone?x.time:null)||manual?.[0]||(info?.published?info.published+(/^\d\d:\d\d$/.test(info.publishedUtc)?'T'+info.publishedUtc+':00Z':''):(!x.checked?x.time:null))
 if(!date||!Number.isFinite(Date.parse(date)))return null
 return {date,at:Date.parse(date),type:x.pmEditorial&&x.channel==='models'?'observation':x.kind==='community'?'thread':x.standalone&&x.channel==='techcrunch'?'feed':manual?.[1]||'source'}
}
function storyStamp(data,x,en){
 const m=storyMoment(data,x)
 if(!m)return ''
 const label=m.type==='observation'?(en?'Observed':'观测'):m.type==='thread'?(en?'Discussion':'讨论'):m.type==='update'?(en?'Updated':'更新'):m.type==='feed'?(en?'Feed timestamp':'稿源时间'):(en?'Source':'原文')
 return label+' '+(m.date.length===10?m.date:fmtStamp(m.date,en))
}
// Match editorial clusters first, then specific products or a provider and topic.
const readingProducts=[
 /\bcodex\b/i,/\bchatgpt\b/i,/claude code/i,/\bclaude\b/i,/\bgemini\b/i,/antigravity/i,
 /\bgrok\b/i,/deepseek/i,/qwen|通义|千问/i,/\bkling\b|可灵/i,/\bsora\b/i,/\bmidjourney\b/i,
 /\bcopilot\b/i,/perplexity/i,/\bkimi\b/i,/\bllama\b/i,/mistral/i,/seedance/i,/doubao|豆包/i
]
const readingEntities=[...readingProducts,/\bopenai\b/i,/\banthropic\b/i,/\bgoogle\b|谷歌/i,/\bnvidia\b|英伟达/i
]
const readingThemes=[
 ['quota',/quota|usage limit|rate limit|reset|额度|重置/i],
 ['pricing',/pricing|subscription|inference cost|\brates?\b|价格|订阅|推理成本|调价/i],
 ['coding',/coding agent|code generation|software engineering|编程代理|代码生成/i],
 ['video',/video generation|image.to.video|视频生成|图生视频/i],
 ['security',/prompt injection|security oversight|提示注入|安全监督/i],
 ['benchmarks',/benchmark|leaderboard|评测|排行榜/i],
 ['open-weights',/open.weight|open.source|开源权重|开源模型/i],
 ['robotics',/robotics|\brobots?\b|humanoid|embodied|人形机器人|工业机器人|具身/i],
 ['files',/file (?:sharing|creation|uploads?)|cloud files|文件共享|文件上传/i],
 ['retirement',/retire|sunset|deprecat|下线|停用/i],
 ['translation',/localiz|translat|本地化|翻译/i],
 ['browser',/browser agent|web agent|computer use|浏览器代理|电脑操控/i],
 ['memory',/memory bandwidth|high.bandwidth memory|\bhbm[0-9]*\b|高带宽内存/i],
 ['context',/context window|long context|上下文窗口|长上下文/i],
 ['speech',/speech synthesis|text.to.speech|\btts\b|语音合成/i]
]
const crossEntityThemes=new Set(['coding','video','security','robotics','browser','memory','context','speech'])

function readingIdentity(item){
 try{
  const url=new URL(item.original||item.url)
  return url.hostname.replace(/^www\./,'')+url.pathname.replace(/\/$/,'')
 }catch{return item.url}
}
function readingSignals(data,item){
 const tr=data.translations?.[item.url]
 const headline=[item.id?.replaceAll('-',' '),item.title,item.titleEn,tr?.title,tr?.titleEn].join(' ')
 const text=[headline,tr?.summary,tr?.summaryEn,item.summary].join(' ')
 return {commercial:/pricing|subscription|\brates?\b|价格|调价|订阅/i.test(headline),entities:readingEntities.map(rule=>rule.test(headline)),themes:readingThemes.map(([,rule])=>rule.test(text)),headlineThemes:readingThemes.map(([,rule])=>rule.test(headline))}
}
function storyTrail(data,x,catalog,excluded=[]){
 const groups=catalog.filter(([,ids])=>ids.includes(x.id))
 const series=[
  ['gemini-flash-january-rates','robotics-er-streaming-prices'],
  ['ling-33-flash','ling-ming-december-retirements'],
  ['openclaw-foundation','openclaw-origin','peter-steinberger'],
  ['ark-plan-retirements','ark-bot-api-sunset'],
  ['claude-engineering','software-singularity'],
  ['these-are-the-copilot-skills-github-employees-use-every-day','how-to-use-evals-to-make-github-copilot-more-effective'],
  ['demis-world-model','demis-hassabis-2'],
  ['codex-plus-dec27','monthly-plus-pro-credits','ultrafast-62-rates'],
  ['business-winback-credits','business-fast-weekly','business-plugin-credits'],
  ['kling-45-draft','ada-animation'],
  ['claude-resumption','tokeneconomizer-learning-from-experience-to-make-ai-coding-agents-more-efficient']
 ].find(ids=>ids.includes(x.id))
 const source=readingSignals(data,x),anchor=storyMoment(data,x)?.at||Date.parse(data.asof)
 const seen=new Set([x,...excluded].map(readingIdentity))
 const slugs=new Set([x,...excluded].map(readingPath))
 const matches=[]
 for(const row of [...data.news,...(data.archive||[])]){
  if(!row.source||seen.has(readingIdentity(row))||slugs.has(readingPath(row)))continue
  const clustered=groups.some(([,ids])=>ids.includes(row.id))
  const reviewed=series?.includes(row.id)
  const when=storyMoment(data,row),age=when?Math.abs(when.at-anchor)/86400000:Infinity
  let score=reviewed?100:clustered?90:0
  if(!score&&age<=45){
   const signals=readingSignals(data,row)
   const product=source.entities.some((hit,i)=>hit&&i<readingProducts.length&&signals.entities[i])
   const entity=source.entities.some((hit,i)=>hit&&signals.entities[i])
   const theme=source.themes.some((hit,i)=>hit&&signals.themes[i]&&(source.headlineThemes[i]||signals.headlineThemes[i]))
   // Commercial links need a shared headline topic when linked only by a
   // vendor name. A model alias in a pricing story can also be incidental.
   const headlineTheme=source.headlineThemes.some((hit,i)=>hit&&signals.headlineThemes[i])
   const commercial=source.commercial||signals.commercial
   if(product&&theme&&(!commercial||headlineTheme))score=65
   else if(entity&&theme&&(!commercial||headlineTheme))score=55
   else if(age<=21&&!source.commercial&&!signals.commercial&&source.headlineThemes.some((hit,i)=>
    hit&&signals.headlineThemes[i]&&crossEntityThemes.has(readingThemes[i][0])))score=40
  }
  if(score)matches.push({row,when,sameTopic:clustered||!!reviewed,score:score+Math.max(0,10-age/3)})
 }
 const ranked=matches.sort((a,b)=>b.score-a.score||(b.when?.at||0)-(a.when?.at||0))
 const unique=ranked.filter(({row})=>{
  const key=readingIdentity(row),slug=readingPath(row)
  if(seen.has(key)||slugs.has(slug))return false
  seen.add(key);slugs.add(slug);return true
 })
 const issues=(data.editions||[]).filter(issue=>issue.items?.some(item=>issueTarget(item,[x])||readingIdentity(item)===readingIdentity(x))).slice(0,2)
 return {key:groups[0]?.[0],matches:unique.slice(0,3),issues}
}
function trailCaption(data,x,other,en){
 const m=storyMoment(data,x),n=other.when
 if(!n)return en?'Related':'相关'
 const day=n.date.slice(0,10)
 const same=!other.sameTopic||!m||day===m.date.slice(0,10)
 return (same?(en?'Related':'相关'):n.at>m.at?(en?'Later':'后续'):(en?'Earlier':'此前'))+' · '+day
}

// Shared by the app and the HTML reader. The caller escapes source and path.
function readerActions(item,en,escape,jump='',permalink=true){
 let link=''
 if(item.source){
  const href=item.primarySource||item.url
  try{
   const u=new URL(href)
   const label=item.kind==='community'?(en?'Thread':'讨论帖'):(en?'Original':'原文')
   if(u.protocol==='https:'&&!u.username&&!u.password)
    link='<a class="original" rel="noopener noreferrer" target="_blank" href="'+escape(href)+'">'+label+' ↗</a>'
  }catch{}
 }
 const path=(en?'/en/':'/zh/')+escape(readingPath(item))
 const copy='<button data-copy="'+path+'" aria-live="polite" title="'+(en?'Copy link':'复制链接')+'">'+(en?'Copy link':'复制链接')+'</button>'
 const label=en?'Share':'分享'
 const share='<button data-share="'+path+'" aria-label="'+label+'" title="'+label+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 16V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/></svg><span>'+label+'</span></button>'
 return '<div class="reader-tools">'+link+jump+(permalink?copy+share:'')+'</div>'
}

// A briefing may cite the same GitHub URL for a news story and a guide.
// A missing guide must not silently redirect to a different type of article.
function issueTarget(entry,items){
 const reviewed=items.find(x=>x.pmEditorial&&x.url===entry.url)
 if(reviewed)return reviewed
 const type=x=>x.source?'news':x.stars==null?'model':'project'
 const want=['model','project'].includes(entry.kind)?entry.kind:'news'
 const rows=items.filter(x=>x.url&&type(x)===want)
 const exact=rows.find(x=>x.url===entry.url)
 if(exact||!entry.url||entry.url.includes('?'))return exact
 const norm=s=>s.replace(/\/$/,'')
 return rows.find(x=>norm(x.url)===norm(entry.url))
}

// r4 retains B02 as a source comparison and selects B06 for the same event.
const excludedNewsDuplicate={
 id:'google-says-its-adding-guardrails-to-prevent-gemini-from-weakening-cryptography',
 url:'https://techcrunch.com/2026/12/27/google-says-its-adding-guardrails-to-prevent-gemini-from-weakening-cryptography/',
 source:'TechCrunch',
 selected:'dedicated-cryptanalysis-safeguards-for-gemini'
}
function excludedNews(item){
 return item.id===excludedNewsDuplicate.id||item.url?.replace(/\/$/,'')===excludedNewsDuplicate.url.slice(0,-1)
}
function publicNewsSnapshot(data){
 const translations={...data.translations}
 for(const url of Object.keys(translations))if(excludedNews({url}))delete translations[url]
 return {...data,news:data.news.filter(x=>!excludedNews(x)),archive:(data.archive||[]).filter(x=>!excludedNews(x)),translations}
}
function previousExportBillCoverage(item){
 // B01 provides context for the later A06 coverage of the same bill.
 return item.id==='trump-warns-republicans-that-chip-export-bill-would-make-attack-on-taiwan-inevitable'
}
const regional=new Set(['qwen-work-referral-credit','kimi-prize-expiry','bailian-token-plan-intro','trae-lite-transition','hunyuan-workbuddy-token-plan','ark-bot-api-sunset','tencent-adp-chat-retirement','tc260-office-label-drafts','model-studio-december-cutoff','ling-ming-december-retirements','nda-training-data','china-token-volume-november','tiansheng-one'])
const watch=new Set(['deepseek-image-search','dec25-qwen','ling-33-flash','ubtech-production-milestone','kling-45-draft','dec25-shrimp','export-controls-response','worldflow-motion'])
const offers=new Set(['codex-plus-dec27','google-student-dec31','ultrafast-62-rates','monthly-plus-pro-credits','business-winback-credits','business-plugin-credits','skydive-trial-clock','business-fast-weekly'])

function headlineTime(data,item){
 const date=item.time||item.date
 const parsed=typeof date==='string'&&/^\d{4}-\d{2}-\d{2}(?:T|$)/.test(date)?Date.parse(date):NaN
 const at=storyMoment(data,item)?.at??parsed
 return Number.isFinite(at)&&(item.standalone||at<=Date.parse(data.asof))?at:-Infinity
}
const reviewedMorningSources=new Set([
 'asia-pacific-ends-2026-on-high-cyber-alert',
 'dedicated-cryptanalysis-safeguards-for-gemini',
 'its-official-im-a-widget-guy-now-anthropic-claude'
])
function reviewedHeadline(data,item){
 return !!(item.standalone||item.dawn||item.night||item.morning||item.afternoon||item.evening||item.noon||reviewedMorningSources.has(item.id)||
  (editedTranslation(data.translations?.[item.url],item)&&(data.translations[item.url].sections?.length||data.translations[item.url].hasSections)))
}
function homepageNews(data){
 const recent=x=>reviewedHeadline(data,x)&&headlineTime(data,x)>Date.parse(data.asof)-7*86400000
 return data.news.filter(x=>!previousExportBillCoverage(x)).sort((a,b)=>
  Number(recent(b))-Number(recent(a))||headlineTime(data,b)-headlineTime(data,a))
}
function homepageCovers(data){
 const links=new Set(),art=new Set(),picks=[]
 for(const item of homepageNews(data)){
  if((item.kind==='community'&&!item.standalone)||regional.has(item.id)||offers.has(item.id))continue
  const url=(item.original||item.url).replace(/\/$/,'')
  const image=coverPath(item)
  const copy=data.translations?.[item.url]
  const edited=(editedTranslation(copy,item)&&(copy.sections?.length||copy.hasSections))||(item.focus&&item.deck)
  if(!edited||!image||image.startsWith('/art/print/')||links.has(url)||art.has(image))continue
  links.add(url)
  art.add(image)
  picks.push(item)
  if(picks.length===5)break
 }
 return picks
}

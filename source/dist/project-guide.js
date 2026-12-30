// Reviewed content shared by the interactive and standalone readers.
function projectGuide(x,en){
 if(x.url!=='https://github.com/NVIDIA/NOCA')return null
 const t=(zh,eng)=>en?eng:zh
 return {
  pitch:t('让 AI 在测试电脑上操作软件，回看它在哪一步做错了。','Watch an AI operate a test desktop and trace where it went wrong.'),
  intro:t('NVIDIA 的 NOCA 是一套实验工具。你用一句话交代任务，AI 在独立的测试电脑上操作浏览器、桌面软件和终端。你能检查它交出的文件，也能回看它做了哪些操作、在哪一步请求了授权。','NVIDIA’s NOCA is an experimental toolkit. Give an AI agent a task in plain language and it operates a browser, desktop apps and a terminal on a separate test machine. You can inspect the output, actions and requests for approval.'),
  take:[
   t('Aitown 解读 · 什么情况下值得试？','Aitown analysis · Who should try it?'),
   t('如果你的团队每次改版都要重录产品演示，值得挑一段反复出错的流程试试。比如成片漏了一页，回看记录就能查出 AI 是点错了菜单，还是被弹窗挡住了。只想偶尔录一次屏，手动录制很可能比搭建测试环境更快。','Teams that re-record product demos after each release could start with a sequence that often goes wrong. If a page is missing, the action log can help distinguish a wrong click from a dialog that blocked the next step. For a one-off recording, doing it by hand will likely beat setting up a test environment.')
  ],
  links:[
   ['https://nvidia-noca.docs.buildwithfern.com/noca/docs/quickstart',t('上手指南','Quick start')],
   [x.url+'/blob/main/examples/demos/README.md',t('官方案例与素材','Official demos and files')]
  ],
  sections:[
   [t('NOCA 具体做什么','What NOCA does'),t('以制作演示动图为例。你可以规定要展示哪些页面、最后交付什么格式，把安装录屏软件、切换页面、导出文件等步骤交给智能体。NOCA 还允许你分别更换负责规划和执行的模型。让不同模型从同一个桌面开始做同一件事，就能比较谁更容易漏步骤、谁更常需要人接手。','For a walkthrough, specify which pages to show and what file to deliver. The agent can install a recorder, navigate and export the file. NOCA also lets you change the planning and execution models separately. Repeating the task from the same desktop state helps reveal which setup skips steps or needs more intervention.')],
   [t('官方案例 01 · 把七页仪表盘录成动图','Official demo 01 · Record a dashboard'),t('NVIDIA 要求智能体把一个七页网站的操作过程录成小于 1 MiB 的 GIF。智能体在测试机安装录屏工具，逐页点击并导出动图。这一次运行约发起 80 次模型请求。','NVIDIA asked the agent to capture a seven-page site in a GIF under 1 MiB. It installed a recorder, navigated the pages and exported the animation. NVIDIA recorded about 80 model requests in this run.')],
   [t('官方案例 02 · 给新照片套用参考色调','Official demo 02 · Match a photo’s color grade'),t('NVIDIA 提供了一张原片、一张调色后的成片和一张待处理的新照片。智能体先比较前两张图，再操作修图软件 GIMP，把相似的色调应用到第三张。NVIDIA 记录的这次运行约发起 30 次模型请求。','The agent compared an original photo with its edited version, then used the image editor GIMP to apply a similar look to a third photo. NVIDIA recorded about 30 model requests for this run.')],
   [t('官方案例 03 · 补齐心率监测电路板','Official demo 03 · Repair a board design'),t('在电路设计软件 KiCad 里，智能体把缺少的芯片补进原理图，接好线路，再到电路板上放置器件并完成布线。NVIDIA 记录的这次运行约耗时 2.6 小时。','In KiCad the agent added a missing chip to the schematic, connected it, placed it on the board and routed the traces. NVIDIA reports about 2.6 hours for this run.')],
   [t('Aitown 分析 · 哪些工作适合先交给 AI？','Aitown analysis · Which tasks should go first?'),t('先挑结果容易核对、做错了能重来的任务。动图有没有录全七页、文件是否超限，拿到成品就能查。照片的色调是否合意，需要人对着样片判断。电路板即使完成布线，也要工程师核对引脚和设计规则。三个案例都交出了文件，留给人的复核工作量却相差很大。','Start where the result is easy to check and mistakes are reversible. Count the pages in the GIF and check its size. A photo needs a person to judge the match. A routed board still needs an engineer to verify pin connections and design rules. Each demo produced a file, but the review effort differs sharply.')],
   [t('怎么用 · 从观察桌面开始','Getting started · Observe the desktop'),t('先在命令行里配置模型服务，准备一台测试虚拟机。把运行智能体的隔离环境 OpenShell 与测试机连接。第一次只让它描述屏幕上有哪些窗口，对照实际桌面检查回答和操作日志。确认无误后，再用官方案例提供的文件和任务要求试跑，检查授权请求和输出文件。','Configure a model endpoint and prepare a test VM through the command line. Connect the agent’s OpenShell sandbox to the VM. Ask the agent to describe the visible windows. Compare its answer and log with the desktop before running a demo with the supplied files and instructions. Review approvals and output files.')],
   [t('应用方向 · 团队可以怎么试','Potential applications'),t('产品团队可以在每次改版后重新录制功能演示，检查帮助文档是否过时。测试团队可以让不同模型走同一条注册流程，比较它们在哪一步停下。运营团队可以用虚构订单测试跨系统录入，观察助手能否识别缺失信息并及时交给人处理。','Product teams could refresh walkthroughs after a redesign. QA teams could compare how models navigate the same signup flow. Operations teams could use synthetic orders to test whether an agent notices missing data and asks for help.')],
  ],
  exampleTitle:t('应用示例 · 模拟退货审核（编辑设计）','Example use · Proposed returns test'),
  evaluation:[
   t('怎样判断它真的省了时间？','How much time does it actually save?'),
   t('同一批任务，人工和 AI 各做一遍。把环境准备、人工接手、检查和返工的时间都记下来，另列模型费用。只比较通过同一套验收标准的结果。假如 AI 填表快了十分钟，却要多花十五分钟核对，团队反而多用了五分钟。','Run the same batch manually and with AI. Track setup, intervention, review and rework, and record model costs separately. Compare only results that meet the same standard. Saving ten minutes on data entry but adding fifteen minutes of review costs the team five extra minutes.')
  ]
 }
}

const fieldNotes={
 'google/GNM':[
 ['适合谁','需要从照片或视频得到可编辑头部网格的视觉团队。已有三维模型、只想调表情时，可先试形状参数。','Who it helps','Vision teams that need editable head meshes from images or video. Start with shape controls if you already have geometry.'],
 ['先分清生成与估计','GNM Shape 用参数描述几何形态，头部模型可分别调整眼球、牙齿和舌头等部位。Head Prediction 从普通 RGB 图像或单目视频估计网格。前者能生成已知答案的样本，后者能接受这些样本做对照。','Generation and estimation','GNM Shape provides controls for parts including eyes, teeth and tongue. Head Prediction estimates a mesh from RGB images or monocular footage. Use the first to generate examples with known geometry and the second to test recovery.'],
 ['固定表情，只改视角','用同一张合成脸渲染正面、侧转、回正三帧。保留原始网格和相机参数，分别导出预测结果，叠加眼角和嘴角的位置。再固定视角只改表情，区分姿态误差和表情误差。','Change one variable','Render a synthetic face looking forward, turning and returning. Save the mesh and camera settings. Overlay predicted eye and mouth corners on each frame. Then hold the camera still and vary expression to isolate expression errors.'],
 ['回正后还一致吗？','比较首尾帧的关键点偏差，再看遮挡侧轮廓。正面贴合但转头时跳变的结果，可能够做静态预览，却会增加动画逐帧修正的成本。','Does it return to the same face?','Check landmark drift between the first and last frames and inspect the occluded contour. A good still with jumps during rotation may require expensive frame corrections in animation.']],
 'deepseek-ai/3FS':[
 ['先确认瓶颈','适合已有高速网络、多个训练节点共享数据的基础设施团队。先量 GPU 等待下一批数据的时间。如果解码占了大头，优先排查预处理。','Find the bottleneck','For infrastructure teams sharing data over fast networks. Time how long GPUs wait for batches. Investigate preprocessing first if decoding dominates.'],
 ['数据从哪里来','3FS 把多台机器上的 SSD 组织成共享文件系统，经 RDMA 网络服务训练和推理。多个节点可以并行读取样本，写入检查点又会争用带宽。仓库展示的 240 节点生产集群有特定硬件条件。','The data path','3FS pools SSDs across machines over RDMA for training and inference. Parallel sample reads may contend with checkpoint writes. The repository’s production example uses a specific 240-node configuration.'],
 ['回放训练中的忙时段','记录样本编号、大小、读取顺序和检查点写入时刻。在现有存储与测试集群按相同并发回放，先测纯读取，再叠加写入。将冷缓存与热缓存分表，标清网络规格。','Replay a busy interval','Record sample IDs, sizes, read order and checkpoint timestamps. Replay at equal concurrency on both systems, first reads alone and then mixed traffic. Separate cold and warm caches and document network capacity.'],
 ['别让均值掩盖慢节点','把每秒样本数、最慢 1% 请求的延迟和 GPU 等待时间画在同一时间轴。若带宽上升但写入期间仍有节点掉队，比较整轮训练耗时，再决定是否值得承担网络和运维开销。','Look for stragglers','Plot samples per second, tail latency and GPU stalls together. If bandwidth rises while some workers still stall during writes, compare epoch times before taking on network and operations costs.']],
 'alibaba/open-code-review':[
 ['适合谁','维护跨文件改动、需要在合并前核实审查意见的团队。先保留人工批准，观察工具能否指出可复查的证据。','Who it helps','Teams reviewing changes across files. Keep human approval in place while checking whether findings carry verifiable evidence.'],
 ['1.15.0 改了哪一步','审查器搜索代码三轮后会重新评估证据。版本说明没有把三轮设为硬上限。CI 和示例也改用 Debian Trixie 上的 Node 24，以满足 Git 版本要求。升级时先区分环境失败和审查结论。','What changed in 1.15.0','The reviewer reassesses evidence after three search rounds. The release does not specify a three-round cap. CI and examples use Node 24 on Debian Trixie for Git compatibility. Separate setup failures from review results.'],
 ['用历史改动做盲测','选一批已经合并的改动，包含字段改名、调用方遗漏与纯格式调整。隐藏原审查意见，在同一基线和模型配置下分别运行新旧版，把意见、引用位置、耗时逐条配对。','Blind replay','Select merged changes covering renamed fields, missed callers and formatting alone. Hide previous comments. Run both versions against the same base and model settings. Pair findings with cited lines and elapsed time.'],
 ['证据能否支持结论？','请维护者独立标注真实遗漏、误报和重复意见。若意见少了，先看已知问题是否仍能找到，再比较每次合并的人工核查时间。','Does the evidence hold up?','Have maintainers label omissions, false alarms and duplicates. If comments decline, check that known issues still surface before comparing review minutes per merge.']]
}
function fieldGuide(x,en,base){
 const rows=fieldNotes[x.title]
 if(!rows){
  const trial=pilotNotes[x.title]
  if(!trial)return null
  return {intro:(en?base.en:base.intro)||x.desc,sections:[[en?'How it works':'工作原理',en?base.bodyEn:base.body]],
   evaluation:[en?'Aitown · Suggested trial':'Aitown · 试验建议',trial[Number(en)]]}
 }
 const parts=rows.map(r=>en?r.slice(2):r.slice(0,2))
 return {intro:en?base.en:base.intro,take:parts[0],sections:parts.slice(1,-1),evaluation:parts.at(-1),
 links:x.title==='alibaba/open-code-review'?[[x.url+'/releases/tag/v1.15.0',en?'Release 1.15.0':'1.15.0 版本说明']]:[]}
}

const pilotNotes={
 'openai/whisper':['先让两位校对者独立标注产品名称和数字。用同一段录音逐项核对，分别记录漏字、错字和修订时间。','Have two reviewers mark product names and figures independently. Compare errors, omissions and editing time on the same recording.'],
 'yushui2022/Moltskin-Browser':['先做文档评审，列明数据保留、软件更新和问题响应中缺少的说明。未取得充分证据时保留待核结论。','Start with a documentation review. List missing information on retention, software updates and incident response, and leave unverified claims open.'],
 "yushu-ing/MacOverseas":["把语音识别、模型处理、草稿保存分开核对。若无法确认文本发给哪家服务，就不要使用敏感材料。","Review speech recognition, model processing and draft storage separately. Keep sensitive material out if the recipient of the transcript is unclear."],
 "google/or-tools":["把同一批订单交给两种路线方案。先逐个核对交货时间窗与车辆容量，再比较行驶里程。","Compare two routes for the same orders. Check every delivery window and vehicle capacity before comparing total distance."],
 "anthropics/claude-code-action":["保留一条通过、一条失败和一条跳过的记录，核对三种情况在后续工作流中能否区分。","Keep one successful run, one failed run and one skipped run. Check that the next step distinguishes all three."],
 "future-agi/future-agi":["把两轮评审中结论相反的样本单列，回查评分标准是否改变，再解释平均分差异。","Set aside cases whose verdict changed between runs. Check for changes in the rubric before interpreting the mean score."],
 "sergebulaev/linkedin-skills":["把帖子里的数字、人名和引语逐条连回笔记。缺少原始记录的内容留给作者确认。","Trace every figure, name and quotation to the source notes. Flag unsupported claims for the author to check."],
 "meta/astryx":["只用键盘完成一次表单填写，再换深色主题重试，检查焦点和错误提示是否仍然清晰。","Complete a form using only the keyboard and repeat in dark mode. Check focus visibility and error messages in both themes."],
 "RxinnotRstar/Rxinns-video-museum":["取一条已改名的条目，检查目录、预览和原始资料的链接是否仍指向同一段内容。","Choose a renamed entry and check that the index, preview and original link still point to the same clip."],
 "opendatalab/MinerU":["抽查带脚注的跨页表格，逐格比对单位、负号和合计值。记录错列位置，避免只统计识别字数。","Sample a table with footnotes over a page break. Compare units, minus signs and totals cell by cell, recording shifted columns separately."],
 "agegr/pi-web":["在测试目录完成一次小改动，断开再连接后分别核对会话记录、任务状态和实际文件。","Make a small change in a test folder. Reconnect and compare the session history, task status and files on disk."],

 "NVlabs/nanolize": [
  "把其中一个镜头的相机位置改动一次，核对其他镜头能否直接复用，再统计重渲染时间。",
  "Change one camera position and measure the time needed to re-render. Check whether unrelated shots can be reused."
 ],
 "Thysrael/Horizon": [
  "对照原始来源的时间戳，统计更正出现到进入两个版本简报的时间差。",
  "Record how long a correction takes to reach each language edition after the publisher posts it."
 ],
 "google-gemini/demolab": [
  "让一名没有看过演示的人完成同一任务，记录需要口头提示的位置和次数。",
  "Ask someone unfamiliar with the demo to complete the task. Count prompts and note where they were needed."
 ],
 "mlflow/mlflow": [
  "随机选一条异常回答，检查复核者能否只凭已保存的版本和输入复现它。",
  "Pick an unexpected answer and check whether a reviewer can reproduce it from the recorded versions and inputs."
 ],
 "Gamer92000/echo-dot-assist": [
  "把识别错的房间、唤醒词漏识别和指令超时分别计数，避免用一个成功率掩盖故障来源。",
  "Count wrong-room actions, missed wake words and timeouts separately so the cause of failure stays visible."
 ],
 "ccch1mneyyy/dsh-TUI": [
  "按相同输入回放两种窗口宽度下的输出，逐项比较截断行数和选中文本。",
  "Replay identical input at both widths. Compare the number of clipped lines and the text selected."
 ],
 "pydantic/monty": [
  "除正常输入外加入缺列样本，检查错误位置是否具体到原行，便于人工更正。",
  "Include a row with a missing column. Check whether the error identifies the source row for a human correction."
 ],
 "armanlife/arman-vpn-client": [
  "检查文档能否清楚区分客户端维护者与服务提供方各自负责的故障类型。",
  "Check whether the documentation identifies which issues belong to the client maintainer and which to the service provider."
 ],
 "thesysdev/openui": [
  "在输入中删除一个必需字段，核对两个视图能否都显示缺失提示，避免误填零。",
  "Remove a required field. Verify that both views report a missing value instead of inserting a zero."
 ],
 "BerriAI/litellm": [
  "把本地记录的请求逐条对回模拟服务的账单，列出重复条目和无法匹配的请求。",
  "Match the gateway log against the mock provider invoice and flag duplicate or unmatched requests."
 ],
 "0x0funky/agent-sprite-forge": [
  "按实际播放速度连续看三轮，记录脚底滑动和道具闪烁出现在哪些帧。",
  "Watch three loops at playback speed and note frames where feet slide or props flicker."
 ],
 "pingdotgg/t3code": [
  "在一端切换分支后检查另一端是否及时提示旧任务的上下文已经变化。",
  "Switch branches on one device and check how clearly the other flags the stale task context."
 ]
,
 "flohoeller/affectui":["模拟两位审批人同时打开同一张卡片。第一人拒绝后，第二人的旧页面仍可能显示批准按钮。核对服务端只接受一次有效决定，并让两个页面都能解释最后的状态。","Open one card for two reviewers. After one declines, the other may still see an approval button. Check that the server accepts just one valid decision and both views explain the final state."],
 "opensetlabs/openset-llm":["固定同一组工单，把上下文从一段扩到整份维修记录。分别记录首字延迟、峰值内存和错分工单。若长记录触发换页，先比较截取关键段落后的结果，再决定是否换更大的模型。","Run the same tickets first with one paragraph and then with the full repair history. Record time to first token, peak memory and classification errors. If long histories trigger paging, compare a short excerpt before moving to a larger model."],
 "kalil0321/reverse-api-engineer":["用自有接口的模拟响应生成类型声明，检查空值和分页字段是否与契约一致。只用虚构数据。","Compare types against a mock API you own. Check nullable and pagination fields against the contract using synthetic data."],
 "google/skills":["选一项 Google 产品配置任务，对照官方样例核查生成文件。记下多申请的权限和失效参数。","Compare one product configuration with an official Google example. Flag extra permissions and obsolete options."],
 "sickn33/agentic-awesome-skills":["给三个候选技能同一份杂乱的变更记录，统计遗漏版本和额外工具请求，只保留表现稳定的一项。","Give three skills the same untidy changelog. Count missed versions and unnecessary tool requests before keeping one."],
 "HKUDS/Vibe-Trading":["冻结历史行情的截止日，让助手写研究备忘录。逐条检查是否引用了截止日之后才公布的数据。","Freeze market history at a cutoff. Audit a research memo for evidence that became available only later."],
 "NVIDIA/garak":["只复核已有合规评估报告，抽样核对风险标签和人工结论。把误报与缺失上下文分开记录。","Review existing compliance reports against human labels. Separate false positives from cases missing context."],
 "google-research/harness2":["固定模型和费用上限，给两组助手不同版式的周报。另留一套全新版式，比较迁移后的漏项。","Fix the model and budget. Hold out a new report layout and compare missing fields after workflow adaptation."],
 "openhackai/OpenHack":["用脱敏历史报告核对资产归属、整改人和复核日期。缺少授权记录的条目交由负责人澄清。","Audit redacted reports for asset owners, remediation leads and review dates. Escalate missing authorization records."],
 "MengTo/Skills":["用已有品牌色重做注册页，逐项比对按钮状态、字体层级和移动端间距，计算需要手工调整的组件数。","Redesign signup with existing brand colors. Count manual corrections to button states, type hierarchy and mobile spacing."],
 "1jehuang/jcode":["把两个互不依赖的界面改动分给不同助手。合并后跑原测试，比较冲突数和等待合并的时间。","Assign two independent UI changes to separate agents. Run existing tests after merging and measure conflicts and queue time."],
 "twbs/bootstrap":["做一张带长地址的订单表，缩到 320 像素再放大文字。检查操作列能否通过键盘到达。","Use long addresses in an order table at 320 pixels and enlarge text. Check keyboard access to row actions."],
 "nextlevelbuilder/ui-ux-pro-max-skill":["同一结账页生成两套方案，保留真实长度的错误提示，观察用户能否找到出错字段并完成纠正。","Compare two checkout designs with full error messages. Observe whether users can locate and correct the failing field."],
 "fastrepl/anarlog":["用获准的双人录音核对纪要中的负责人和日期，同时确认录音、转写与模型请求各自保存在哪里。","Check owners and dates against a consented two-person recording. Trace storage for audio, transcripts and model requests."],
 "earendil-works/pi":["用相同工具定义切换两个模型端点，比较返回参数、错误处理和中断后的恢复记录。","Switch endpoints with one tool definition. Compare returned arguments, error handling and recovery logs."],
 "Jakubantalik/transitions.dev":["在列表展开时连续点击收起，检查焦点位置、跳帧和减少动态效果设置下的最终状态。","Reverse a list expansion mid-transition. Check focus, dropped frames and the final reduced-motion state."],
 "vitejs/vite":["用同一项目记录冷启动、修改一个组件后的刷新耗时和生产包大小。区分首次依赖处理与日常编辑。","Measure cold start, a single component refresh and production bundle size. Separate first-time dependency work from edits."],
 "Leonxlnx/cinetic":["按同一时间表导出横竖两个版本，逐帧检查切镜时字幕是否越界、节拍点是否漂移。","Render landscape and portrait versions on one timeline. Inspect caption bounds and beat alignment at cuts."],
 "hacksider/Deep-Live-Cam":["只用授权的合成素材，检查转头和遮挡时的边缘抖动。导出前核验合成标识是否清晰可见。","Use authorized synthetic material. Inspect edges during turns and occlusion and verify visible synthetic-media labeling."],
 "affaan-m/ECC":["同一维护任务分别启用和停用工作流规则，比较测试通过率、上下文长度和额外确认次数。","Repeat a maintenance task with workflow rules on and off. Compare test results, context size and confirmation requests."],
 "NousResearch/hermes-agent":["在测试会话里指定一种日期格式，再更改偏好。开启新会话，检查旧偏好是否仍干扰输出。","Set a date format and then replace it. Start a new session to check whether the obsolete preference persists."],
 "firecrawl/firecrawl":["用获准的文档站抽查十页，核对标题、代码块与来源地址，记录导航栏被误收为正文的次数。","Sample ten authorized documentation pages. Verify headings, code blocks and URLs and count navigation text in the body."],
 "DietrichGebert/ponytail":["用一个日期格式问题比较两种修复。先跑闰年和空值测试，再比改动行数与新增依赖。","Compare two date fixes. Run leap-year and null tests before comparing changed lines and new dependencies."],
 "ollama/ollama":["同一台电脑连续运行短问答和长文摘要，分别记下首次加载时间、后续首字延迟和峰值内存。","Run short questions and long summaries locally. Log initial loading, subsequent first-token latency and peak memory."],
 "Significant-Gravitas/AutoGPT":["把虚构订单整理成待办表，在缺少地址时中断。恢复后检查有无重复任务和未经确认的动作。","Pause a mock order workflow at a missing address. Resume and check for duplicate tasks and unapproved actions."],
 "f/prompts.chat":["用三份长度不同的简报测试同一提示词，核对日期、数字和缺失字段是否保持空白。","Try one prompt on three briefs of different lengths. Verify dates and numbers and ensure absent values stay blank."],
 "huggingface/transformers":["固定检查点和分词器版本，比较单条与批量预测，记录填充方式对标签和吞吐的影响。","Pin checkpoint and tokenizer versions. Compare individual and batch predictions for padding effects on labels and throughput."],
 "Graphify-Labs/graphify":["先手画一条订单调用链，再对照生成的图。分别标出漏掉的动态依赖和仅凭名称猜出的连接。","Trace one order flow by hand. Mark missing dynamic dependencies and speculative name-based edges in the graph."],
 "langgenius/dify":["导入两版退货政策，让流程回答跨版本问题。核对引用日期，并检查缺少购买日期时能否追问。","Load two return policies. Check citation dates and whether the workflow requests a missing purchase date."],
 "open-webui/open-webui":["用两个测试账户分别保存会话和附件，切换模型后检查历史隔离、附件可见范围和删除结果。","Save chats and files in two test accounts. Switch models and verify isolation, file visibility and deletion."],
 "langchain-ai/langchain":["让一个模拟天气工具先超时再返回结果，检查调用记录是否重复、答案是否保留原始单位。","Simulate a weather timeout followed by success. Check duplicate calls and preservation of measurement units."],
 "harry0703/MoneyPrinterTurbo":["用一段自写旁白生成短片，逐句对齐字幕与画面，统计需要更换的素材，并核对使用许可。","Produce a short from original narration. Align captions to shots, count replacements and check asset licenses."],
 "JuliusBrussee/caveman":["压缩一份安装说明，请新人按压缩版操作。记录省下的字数和因条件缺失增加的追问。","Shorten an installation guide and have a newcomer follow it. Count words saved and extra clarification requests."],
 "TauricResearch/TradingAgents":["只用历史财报比较不同角色的论据，合并重复引用，检查看似独立的结论是否都依赖同一数据。","Compare role arguments on historical filings. Deduplicate citations to see whether independent-looking claims share one source."],
 "browser-use/browser-use":["在本地模拟商店查找缺货商品，记录浏览器停在哪一步，确认不会误选相似规格或提交订单。","Look up an unavailable item in a local mock shop. Check where navigation stops and rule out substitutions or purchases."],
 "paperclipai/paperclip":["把模拟发布任务分派给撰稿和校对角色，检查预算耗尽时的停点、负责人和未完成清单。","Assign a mock release to writing and review roles. Inspect ownership and unfinished work when the budget runs out."],
 "tt-a1i/archify":["将设计说明与实际模块一起制图，随机点开五条关系，核实每条边能否追到文件或原文。","Diagram a design and implementation together. Sample five edges and trace each to a file or written requirement."],
 "rasbt/LLMs-from-scratch":["用很小的词表手算一次注意力权重，对照章节代码的张量维度和行和，再增加一个填充位置。","Compute attention by hand on a tiny vocabulary. Compare tensor shapes and row sums, then add a padding position."],
 "Ebony-Vinyl/dsh-our-free-model":["先核对服务主体、模型来源与计费条款。无法确认数据去向时，不输入任何私人文件或凭据。","Verify the operator, model provenance and billing terms. Withhold private files and credentials if data handling is unclear."],
 "vllm-project/vllm":["固定输入输出长度并逐步增加并发，画出吞吐和第 95 百分位首字延迟，找到交互开始变慢的拐点。","Hold sequence lengths fixed and increase concurrency. Plot throughput against p95 first-token latency to locate saturation."],
 "OpenHands/OpenHands":["在一次性副本里重放已解决的工单，隐藏原补丁。比较回归测试、修改范围和审阅耗时。","Replay a resolved ticket in a disposable copy with the patch hidden. Compare regression results, patch scope and review time."],
 "rtk-ai/rtk":["压缩一次失败构建的日志，核对首个错误、文件名和行号。若要重跑才能定位问题，计入额外成本。","Compress a failed build log. Verify the first error, filename and line number and include any rerun cost."],
 "datawhalechina/hello-agents":["学完工具调用后换一个单位换算题，画出每轮输入、选择和终止条件，找出重复调用的原因。","After studying tool use, trace inputs, choices and stopping conditions on a new unit conversion exercise. Explain repeated calls."],
 "unclecode/crawl4ai":["用自有分页样本站导出 Markdown，对照页面清单统计漏页、重复段落和表格错列。","Export a paginated fixture site to Markdown. Compare against its manifest for missing pages, duplicates and shifted columns."],
 "bytedance/deer-flow":["用三份互相矛盾的产品说明生成研究报告，把每项结论连回段落，统计未注明的冲突。","Generate a report from three conflicting briefs. Trace claims to paragraphs and count undisclosed disagreements."],
 "mlabonne/llm-course":["沿路线选一节课，合上笔记独立重建示例。换一份数据检查能否解释误差变化。","Rebuild one lesson without notes. Switch datasets and explain the change in error."],
 "unslothai/unsloth":["在同一显卡上用小型授权数据集比较微调前后结果，同时记录显存、训练耗时和留出集表现。","Compare a small licensed dataset before and after tuning on one GPU. Log memory, training time and held-out performance."],
 "rohitg00/ai-engineering-from-scratch":["从空目录重建课程应用，用固定问题集跑通输入到评估，记录课件没有写明的环境假设。","Rebuild a course app from scratch. Run a fixed set through evaluation and document unstated environment assumptions."],
 "blader/humanizer":["改写带引文和保留意见的短文，逐句比对数字、出处和语气强弱，避免把可能写成确定。","Revise a qualified passage with citations. Compare figures, attribution and certainty to prevent stronger claims."],
 "ccch1mneyyy/dsh-Go":["用虚构项目比对不同客户端显示的模型名、请求去向和用量记录。来源不清时不要连接真实账户。","Compare model labels, destinations and usage logs across clients on dummy work. Avoid real accounts if provenance is unclear."],
 "BaaRai/ARTEX":["只用已脱敏的旧审计资料检查报告权限、审批记录与保留期限，确认敏感附件没有进入共享视图。","Use redacted audit records to inspect permissions, approvals and retention. Verify sensitive attachments stay outside shared views."],
 "walidboulanouar/freefall":["在模拟桌面同时打开两个同名窗口，口述整理要求。观察助手会先澄清还是改错窗口。","Open two identically titled mock windows. Give a spoken instruction and check whether ambiguity triggers clarification."],
 "KKKKhazix/AIHOT":["给同一事件准备初稿、转载和更正，检查日报能否合并重复项、保留首发链接并更新结论。","Feed an original, a repost and a correction into a digest. Check deduplication, attribution and revision handling."],
 "wangzan101/Mika":["在测试手机上离线整理虚构日程，记录哪些步骤仍需联网，以及锁屏后任务是否安全暂停。","Organize mock events offline on a test phone. Record network dependencies and pause behavior on screen lock."],
 "mdiri-ai/SoduWork":["将一份需求拆给两个助手，中途修改验收条件。检查最终交付是否采用新版要求并留下负责人记录。","Split a brief between two agents and revise acceptance criteria midway. Check the final version and ownership trail."],
 "microsoft/TokenEconomizer":["给一组同难度维护任务设相同通过标准，分别计算成功任务的平均费用，纳入重试和返工。","Apply one acceptance standard to comparable maintenance jobs. Include retries and rework in cost per successful job."],
 "alesha-pro/llm.asm":["先在隔离模拟环境核对启动条件和内存需求。保存启动日志，遇到硬件差异时停止，不改日用电脑固件。","Review boot and memory requirements in isolation. Save logs and stop at hardware mismatches without changing daily-use firmware."],
 "HKUDS/Game-Anything":["把水资源分配做成两轮选择题，改变降雨量后请学习者解释结果，区分理解规律与记住选项。","Use two rounds of water allocation choices. Change rainfall and ask learners to explain outcomes to test transfer."],
 "51bodila/all-uncensored-ai":["先核查权重来源、许可和设备容量，用普通摘要任务观察离线可用性和内存占用。","Check weight provenance, licenses and storage. Use ordinary summarization to measure offline availability and memory."],
 "n8n-io/nod":["在空白工作区交代一项跨天提醒，修改截止日后核对待办和日志，确保旧提醒不会再次出现。","Reschedule a next-day reminder in a clean workspace. Inspect the queue and logs for obsolete duplicates."],
 "QingYunA/answer-me-with-html":["把一张含长列名和空值的表转为 HTML，断网打开并用键盘浏览，检查数字与空值标记。","Render a table with long headings and nulls. Open offline and check values and missing-data labels by keyboard."],
 "jiwoochris/artex-global":["用一份删去客户信息的双语审计摘要对照不同语言的风险等级、受影响范围和审批人。","Compare severity, scope and approvers across languages in a redacted bilingual audit summary."],
 "onehumanbeing/esp32-iphone-agent":["在专用测试机上用空白便签确认输入延迟与重复按键，检查断连后是否停止操作。","Use an empty note on a dedicated device to measure input lag and duplicate keys. Verify actions stop on disconnect."],
 "AienTech/dossier":["拿虚构履历匹配两则招聘启事，把生成简历逐项追溯到原经历，标出凭空增加的技能。","Match a fictional résumé to two job posts. Trace each new claim to the original and flag invented skills."],
 "modelflare-ai/AnyModelBot":["让桌面助手在沙盒目录整理同名文件，先看计划，再核查冲突处理和撤销记录。","Organize identically named files in a sandbox. Inspect the plan, conflict handling and undo history."],
 "pierridotite/mobile-agent-testers":["在应用测试版放入一处已知导航死路，核对不同测试角色能否给出一致、可复现的操作路径。","Seed a dead end in a staging app. Compare tester personas for consistent, reproducible navigation traces."],
 "mw00/project-maya":["记录权重加载、内存换入和连续回答的耗时，区分勉强能启动与足以交互的配置。","Time weight loading, memory transfers and consecutive answers. Distinguish a successful launch from usable interaction."],
 "nanaism/yomiyasu":["以日语客服邮件做前后对照，请母语读者检查敬语、承诺范围和日期是否漂移。","Have native readers compare Japanese support emails for honorifics, promises and dates after revision."],
 "sybil-solutions/inference-optimisation-skill":["固定模型和问题集，每次只改一个服务参数。保留基线，剔除答案退化或内存溢出的结果。","Change one serving parameter at a time on fixed prompts. Retain a baseline and reject quality regressions or memory failures."],
 "N1nEmAn/sapper-v2":["仅审阅既有安全报告，确认每项整改有负责人、复核证据和截止时间，统计仍未闭环的条目。","Review existing security reports for remediation owners, verification evidence and deadlines. Count unresolved entries."],
 "simplexai-labs/PolyStrata":["同一台电脑逐步延长输入，分别记录系统内存、显存与每秒输出，检查长对话何时明显变慢。","Lengthen inputs on one PC. Log RAM, VRAM and output rate to locate slowdowns in long conversations."],
 "codeWithNitish01/OpenUltron":["用背景噪声不同的三段口令测试唤醒，统计误触发和回应延迟，并检查静音时是否停止采集。","Test three noise levels for false wakes and response delays. Verify capture stops when muted."],
 "JosssphZhou/poki":["在测试手机的模拟日历里移动一场会议，核对时区、重复事件和是否出现意外邀请。","Move a meeting in a mock phone calendar. Inspect time zones, recurring events and unintended invitations."],
 "Sandflow-ai/sand3d":["用参数生成带孔支架，只改孔径再导出。测量包围盒、孔位和网格封闭性，排除其他尺寸漂移。","Generate a bracket and change only its bore. Inspect bounds, hole position and mesh closure for unintended changes."],
 "erkamyaman/sleepytoken":["用测试任务队列设定夜间预算与停止时间，次日核对实际费用、重复任务和可直接采用的结果数。","Set a nightly budget and deadline on a test queue. Reconcile costs, duplicate jobs and usable outputs the next day."],
 "agentes-chat/agentes-chat":["建立公开和私有测试频道，移除一位成员后核对搜索结果、历史附件和助手引用的可见范围。","Create public and private test channels. Remove a member and check search, attachment and assistant citation visibility."],
 "mankidev/antialgorithm":["同一设计题分别生成常规方案和替代方案，匿名评分可行性与差异度，排除只是换了措辞的答案。","Blind-rate ordinary and alternative designs for feasibility and diversity. Discard cosmetic rewrites."],
 "hanzohanzhe/Grandet":["固定模型版本和输入输出比例，核对报价单位、缓存折扣及失败重试费用，再比较每千次成功请求成本。","Fix model version and token mix. Reconcile billing units, cache discounts and retries before comparing cost per thousand successes."]
}

// An unreviewed ranking entry can provide source metadata without implying editorial testing.
function listingGuide(x,en){
 const t=(zh,eng)=>en?eng:zh
 const headline=t("GitHub 榜单快照","GitHub listing snapshot")
 if(x.listingOnly){
  const evaluation=[t("采用前核对","Before adoption"),t(x.example+" "+x.caution,x.exampleEn+" "+x.cautionEn)]
  return {intro:t(x.intro,x.en),sections:[[headline,t(x.body,x.bodyEn)]],evaluation,complete:true,illustration:t("编辑概念图","Editorial concept image")}
 }
 const intro=t(x.title+" 收录于 GitHub 榜单快照。",x.title+" appears in the GitHub ranking snapshot.")
 const stars=x.stars.toLocaleString(en?"en-US":"zh-CN")
 const summary=t("快照累计 "+stars+" 星。项目用途和限制以仓库说明为准。","The snapshot records "+stars+" stars. Consult the repository for its scope and limitations.")
 const evaluation=[t("采用前核对","Before adoption"),t("核对许可证、维护状态、依赖及数据访问权限。本站未验证项目性能。","Check its license, maintenance status, dependencies and data permissions. Aitown has not verified its performance.")]
 return {intro,sections:[[headline,summary]],evaluation,complete:true,illustration:t("编辑概念图","Editorial concept image")}
}

// Selected guides live outside the feed rankings. Keep the earlier project background below each update.
function reviewedGuide(x,en,base,edition){
 const r=edition?.[x.url]
 if(!r){
  const guide=base?.listingOnly?listingGuide(base,en):projectGuide(x,en)||fieldGuide(x,en,base||{})||(!Object.keys(base||{}).length&&Number.isFinite(x.stars)?listingGuide(x,en):null)
  if(guide&&/^\/art\/news\/(?:night-1226|midday-1227)-/.test(coverPath(x)))return {...guide,illustration:en?'Editorial illustration':'配图为编辑概念图'}
  return guide
 }
 if(r.morning||r.afternoon||r.night||r.dawn){
  const parts=r.parts[+en],prior=r.selected?null:fieldGuide(x,en,base||{})
  const links=r.links.map(([url,cn,eng])=>[url,en?eng:cn])
  const intro=en?r.en:r.intro, take=[r.headlines[+en],r.credit[+en]]
  const illustration=en?'Editorial illustration':'配图为编辑概念图'
  const snapshot=r.dawn||r.night||r.afternoon?r.snapshot[+en]:r.selected?(en?'Repository figures as of December 27, 10:49 Beijing time.':'仓库数据取自北京时间 12 月 27 日 10:49 左右。'):(en?'At 12:08 Beijing time on December 27, MinerU ranked 14th with 86,454 stars, up 71 that day. The article preserves the 10:49 reading.':'12 月 27 日北京时间 12:08，MinerU 位列日榜第 14，共 86,454 星，当日新增 71 星。正文保留 10:49 的读数。')
  if(prior)return {...prior,intro,take,illustration,snapshot,sections:[...parts,...(prior.take?[prior.take]:[]),...prior.sections],links:[...links,...(prior.links||[])]}
  return {intro,take,illustration,snapshot,sections:parts.slice(0,-1),evaluation:parts.at(-1),complete:true,links}
 }
 const prior=r.selected?null:fieldGuide(x,en,base||{})
 const sections=[...r.parts[+en]]
 const links=r.links.map(([url,cn,eng])=>[url,en?eng:cn])
 const take=[r.headlines[+en],en?r.en:r.intro]
 if(prior){
  if(prior.take)sections.push(prior.take)
  sections.push(...prior.sections)
  const illustration=en?'Editorial illustration':'配图为编辑概念图'
  return {...prior,illustration,snapshot:r.snapshot?.[+en],sections,links:[...links,...(prior.links||[])],take,intro:prior.intro}
 }
 const facts=en?'Aitown selection · December 26, 2026. Repository figures reflect the evening snapshot. Illustration by the editors.':'Aitown 选编于 2026 年 12 月 26 日。仓库数据为当晚快照，配图为编辑概念图。'
 return {sections:sections.slice(0,-1),links,intro:take[1],take:[take[0],facts],complete:true,evaluation:sections.at(-1)}
}

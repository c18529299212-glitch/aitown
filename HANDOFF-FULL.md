# Aitown 完整接管手册 · Muse

核对日期为 2026-12-31，北京时间。站点为 https://aitown.work/，交付仓为 c18529299212-glitch/aitown。本文以最新现场排程、可读的 Actions 配置及原机源码为据。旧 [HANDOFF.md](HANDOFF.md) 中关于排程启用状态的描述已过时。

## 工作入口与接管顺序

1. 在独立 GitHub 克隆进入仓根 `cd "$REPO"`，确认 `git status --short`、`git fetch origin main`、`git log -1 origin/main`。公开副本中 `source/dist` 是构建输入，根 `build/` 和 `source/build/` 是生成物。源码中的旧静态数据、脚本及原机生产回执分别记录不同阶段。
2. 原 Mac 工作目录记为 `$OPS_ROOT`，其下有 `PLANS.md`、`ORCA_HANDOFF.md`、`Signalist/`。本文用变量代替个人目录。原机先查这些说明及适用项目规则，再对照调度器、队列和审核回执。原机 `Signalist/global-1227`、`Signalist/.sites-checkout` 是各自独立的 Git 检出。旧 Sites 导出、日期快照、根 HTML/CSV 不可代替发布输入。
3. 先交接 GitHub 在途部署、现网 Worker 版本、上一版及资源映射，再补采编和额度连续性。由网站负责人认领，先查同班工作与审核收据，再逐项接管。排程恢复、生产操作及费用按 CJ 当次授权。看稿、独立审核通过、合入和部署分别有各自的回执。
4. 公开仓包含采编程序及公开快照，原机队列、运行提示、生产凭证、搜索报表、独立额度检出、图片制作原件、原机后台与第三方采集环境需要维护人安全交接。缺项先登记。禁止复制真实配置、浏览器资料、运行日志或数据库进公开仓。

## 排程清单

以下固定钟点为 `Asia/Shanghai`（UTC+8）。Orca 使用原维护 Mac、本地宿主，桌面心跳使用同一 Mac 和原线程。Orca 的 `nextRunAt` 可在暂停时保留。核验用 `orca automations list`、`orca automations show <任务>` 和 `orca automations runs --id <任务> --limit 5`，在本机按任务名称找回标识。桌面配置只读检查 `~/.codex/automations/*/automation.toml` 的状态与规则。公开文档中的命令参数为占位符。

| 调度器 / 任务 | 时间和查实状态 | 工作位置、驱动、输入输出与去重 |
|---|---|---|
| Orca · Aitown · Horizon 采集与双语早晚报 | 08:00、14:00、20:00，`0 8,14,20 * * *`，已禁用。历史显示 12/30 三班已完成 | 原机 `$OPS_ROOT`，Codex 采编。读取 PLANS 和 newsroom 说明，运行 `python3 Signalist/newsroom/run.py --scheduled`，核对返回班次的 manifest、候选、短名单、失败源与早晚稿证据。早晚核源、维护事件台账、交独立内审；午班只留候选。共用班次锁、事件去重和审核流程。只产待审档和中文回执 |
| Orca · Aitown · 每日 Google 与 Bing 收录及 SEO 监测 | 09:00，每日，已禁用。说明记录 180 分钟补跑窗，12/30 有完成记录 | 原机 `$OPS_ROOT`，Copilot 只读监测并回报网站负责人。执行 `python3 Signalist/seo-monitor/check.py`，再经已验证站点的 Google Search Console 和 Bing Webmaster Tools 查报表。写 `Signalist/seo-monitor/local/YYYY-MM-DD.md`，同日按时间追加并只发一份简报，任务提示要求查既有成果，未发现跨进程锁。失败继续其余核查，未知写未知，发现量、提交回执和收录量分列。无例行提交 |
| Orca · 核对午班补采交接 | 一次性 2026-12-29 14:22，已禁用，历史无运行记录 | 原 Mac 网站群会话，按提示读原机午班目录与采编回执，核候选数、短名单、失败源和晚班衔接；已有完成记录则静默，缺回执追同一工作，只记增量结论。无另起采集或独立锁 |
| Codex 桌面 · AI Town 热点与 GitHub 采编交接 | 08:00、14:00、20:00；`FREQ=DAILY;BYHOUR=8,14,20;BYMINUTE=0`，现场 `PAUSED` | 原机项目根及既有线程。旧提示有补采和投递内容，以后置只读规则为准。由同一 `run.py --scheduled` 读取已完成班次，无队列即停，锁与 Orca 共用。旧 `events.json`、原稿和本机 `receipts.log` 供核重，禁止复发 |
| Codex 桌面 · Signalist · 每 2 小时巡检额度重置公告与管理层预告 | `FREQ=HOURLY;INTERVAL=2`，相对心跳，未核到固定整点，现场 `PAUSED` | 原机项目根巡检，在 `Signalist/.sites-checkout` 校验本轮结果。读取官方原帖、上次成功覆盖、缺口及独立 `dist/reset-news.json`，更新双语稳定事件和逐帖回执。原帖指纹去重、更新前比对原文件并原子替换，无变化不写。与新闻班次锁无关 |
| GitHub Actions · Deploy aitown reader | 远端仍有效，main push 或手动 `workflow_dispatch`，无定时规则 | GitHub `ubuntu-latest`，仓根；由当前提交构建并部署 Worker。工作流并发与验收见下节 |
| 旧 ChatGPT Sites 云端更新 | 历史为每天 08:00、14:00、20:00。原账户失去管理角色，旧计划现状及执行节点不可核 | 历史旧私站、旧 R2 和旧云计划，程序命令、去重和现有写入权限未交接。由获授权的原账户维护人确认，切勿把它作为当前公开站调度或补建 |

本机用户 crontab 无条目，已检查可读 cron 目录和常见 LaunchAgents／LaunchDaemons，未找到项目配置；当前 GitHub 发布工作流和 Worker 模板均无 cron。没有证据证明存在有效的榜单、价格、配图独立定时任务。仍需以授权控制台核实未交接的云端配置及其他机器。公开采编程序本身没有定时器。定时完成状态不能证明每个来源和编辑步骤都成功。

## 新闻、日报、榜单与配图

### 采集和分班

- 原机生产班次从 `$OPS_ROOT` 执行 `python3 Signalist/newsroom/run.py --scheduled --slot 08`，午间、晚间分别用 `14`、`20`。现有 Orca 提示未加 `--slot`，正常定点由脚本推断。调度任务停用期间保留现状。新接管人若获准恢复，先核北京日期及计划班次。提前最多 10 分钟会等待整点，显式班次最迟在下个班界前完成；自动推断在 07:50、13:50、19:50 预留给下一班，午夜到 07:50 前拒绝。
- `run.py` 持有 `newsroom/local/queue/.lock` 文件锁并把描述符传给 Node。进程结束时释放。同班成功目录原子提交，第二方核清单并得到 `ALREADY_STAGED`，只代表已暂存。排队跨班只准读原班成功结果。首次失败可由同班等待者重试，保留 pending/failed 证据，损坏目录不覆盖，两地副本各自锁定，不能并行跑生产。
- `capture.mjs` 通过 `global-1227/worker/collect.mjs` 采主源，用相邻的固定 Horizon 检出获取 GitHub、Google News、HN、Reddit 线索。原机只写本地班次与隔离目录。公开仓对应目录为 `source`，入口为 `python3 -B newsroom/run.py ...`；参见 [采编源码](newsroom/run.py) 和 [Horizon 适配器](source/overseas/collect.py)。依赖 Python 3.12、Node 24、系统 curl、Git 和经核实的 Horizon 提交及虚拟环境。仓根隔离准备可用 `python3.12 -m venv .horizon-env-1227` 和 `.horizon-env-1227/bin/python -m pip install -r source/overseas/requirements.txt`。Horizon 检出位于相邻 `horizon-upstream-1227`，按适配器中的固定版本校对，不能擅自升级。
- 检查班次目录 `YYYY-MM-DD-HH` 的 `manifest.json`、`capture.json`、`shortlist.json`、`candidates.json`。asof 是 UTC，核对当班来源成功数和抓取时间。旧行和失败源不能充新，Horizon 失败可保留主来源结果并标缺口。Reddit 曾遇 404/429；报告具体缺口，不补写成功。去重按原文、仓库全名和实质事件，允许有一手证据的更正和范围变动。官网博客、更新日志、帮助中心、API 迁移说明及 GitHub Releases 优先，聚合标题只供发现。
- 08 写早报；14 核源和准备候选，不立新一期；20 合入同日午班仍有效候选并核重，排除早班原选、已封早稿和最近一期同链接。无午间结果可独立晚采，注明原因。早晚 `draft.json` 和 `evidence.json` 逐条核对应；英文先写，中文自然改写，校对标题、来源、署名、发布日期、地域、版本、指标、局限和站内链接。旧内容不换链接。原机按真实事件及提早 7 天、1 天节点维护 `Signalist/editorial-inbox/events.json`，缺失来源不推进水位。
- 只读原稿接续先用 `python3 -B Signalist/newsroom/manuscripts.py status YYYY-MM-DD-HH`。以下子命令用同一脚本：`claim 班次`，在 `local/manuscripts/班次/work-rN/` 保存 articles.md、briefing.json、sources.json、art/index.json、review.md，再用 `submit 班次 --version N` 封存。按完整提交指纹 H，由独立审阅人执行 `ack 班次 --version N --submission H`，及 `decide 班次 --version N --submission H --report REPORT_JSON`。裁决 JSON 的 decision 对 articles、briefing、art 各填 pass 或 revise，附 notes。退改用 `claim 班次 --submission H` 另立版本；已有认领、缺真实身份、校验失败时找网站负责人，勿冒签、清锁或覆写历史。公开克隆虽有脚本，但无真实会话身份、原稿和证据。
- 隔离回放入口为 `python3 -B newsroom/run.py --test HANDOFF --replay --slot 08`，依赖时间差小于五分钟的同批旧站与 Horizon 快照；缺素材时只做单测或静态检查。去掉 `--replay` 会联网实际采集。集成旧稿检查常依赖相邻历史目录。真实队列、媒体采集、发布及预览不属于交接文档核验。

### 榜单、价格和额度

| 项目 | 实际入口及人工验收 |
|---|---|
| GitHub 热点 | `source/github-history.mjs` 由采集调用，按快照与历史样本核 star、仓库及观测时刻。保留基线与采样口径，无可比历史显示今日榜。热点 `source/pulse-history.mjs` 和 `source/dist/pulse.js` 消费历史和当前热度 |
| 模型与媒体榜 | `source/worker/arena.mjs` 读 OpenRouter 模型目录，核模型标识以及每百万输入／输出 token 美元单位；`source/dist/arena-data.js` 是回退快照。隔离源码目录下 `node collect-media.mjs` 会联网重写六类 Hugging Face 趋势。核对采样时间、模型类目、榜位及失败回退。人工评分由 `dist/ratings.js`、`dist/media-ratings.js` 维护 |
| 订阅价格 | 原机及公开副本各自的源码目录维护 `dist/plans.js`，`dist/plan-ui.js`、`dist/costs.js` 消费数据。逐项查厂商官网定价／帮助中心，记录来源 URL、查验时间、币种、地区、税费、月付或年付、层级、用量和资格。地区或登录后报价无法验证则标缺口。用 `node subscriptions-test.mjs` 检查结构和展示，再核中英文同价、周期和来源。目录 API 价格不能直接当作订阅费 |
| 额度巡检 | 先逐来源回查上次成功点并重叠至少 24 小时，核原时区、北京时、计划、地区、启动与到账。浏览器两次读不到已知公开原帖，原机项目根执行 `node Signalist/quota-patrol/x-source.mjs Signalist/reports/quota-patrol-local "$X_POST_URL"`。官方嵌入仅证明该帖，不证明账号、回复或引用列表全覆盖。把观察与缺口写入本轮 JSON，`node Signalist/quota-patrol/discovery.mjs OBS.json > COVERAGE.json` 整理；原机额度检出用 `node reset-feed.mjs --patrol-settle OBS.json` 检查。退出 2 代表覆盖／心跳警告，成功帖可逐项复用。公告与观测分开；同事件保持 ID，未证实过期可归档并保留。校验 `node reset-feed.mjs TEMP.json` 后比较原文件、原子替换并按解析数据核 3100 热读；公开仓只使用先前发布快照 |
| 额度观测日历 | 隔离源码目录中 `node reset-tracker-refresh.mjs` 读公开观测目录及分站，更新 `dist/reset-tracker-history.json`。核时区、本地日历和夏令时。运行 `node reset-calendar-test.mjs`；不要用第三方观测替代厂商正式公告 |

原机确需独立人工全站更新时，先保存上一批 `build/audit/previous.js` 和 `previous-media.js`，使用新的工作目录和审计目录。在原机独立采编源码目录执行 `node integration/refresh.mjs --manual` 或 `bash overseas/discover.sh --manual` 前先读入口；前者写 current/pending，后者重写 Horizon 审计文件，不能在同一生产班次重跑，也不能拿旧捕获时间充新。按批次模块编辑，由 `digest.mjs` 合入；校对原稿、前台数据、编号及截图三方一致。

配图由制作人逐篇按证据写提示，检查已有原图并去重，按现有流程调用内置 ImageGen，使用已获准额度；每篇新闻和每个仓库独立生图，参照既有写实科技封面。原机历史原图、提示和总览见 `Signalist/afternoon-art-1227/{source,prompts.json,contact.jpg}` 与 `Signalist/global-art-1227/`。原机隔离的 global-1227 型目录里，`node overseas/images.mjs` 是该历史批次的衍生图／映射入口，固定相邻输入及 Codex 缓存里的 sharp，不能直接作为任意新批次工具。公开仓缺该转换入口及原图。发表图放 `dist/art/news/`，双语路径和替代文字在 `dist/paths.js`，审阅记录在独立版次 `art/index.json`，记录原图、证据、映射和作者或授权。检查移动端裁切、主体比例、字样、同图去重和站内读取，缺图或误配先退改。已发布图的文件哈希可能因脱敏清理元数据而与原始文件不同。

## GitHub Actions、验收与回滚

最新工作流是 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)。Node 24 在仓根执行 `node build.mjs`，生成 `build/off.mjs`、`build/d1.mjs`、`build/images/` 与 `build/images.json`。Actions 以仓库 Secret 对 [reader.template.jsonc](reader.template.jsonc) 替换 D1 占位符生成生产配置，用 cloudflare/wrangler-action v3 和 Wrangler 4.177.0 执行 `deploy --config reader.production.jsonc`。现有 YAML 没有路径过滤，没有 `--no-bundle`，也未嵌入原机时效、独立审稿、生产验收或 IndexNow 门禁。根目录曾有原机手动发布方式，须区分两条发布路径。

并发组为 `deploy-aitown`，`cancel-in-progress: false` 保留正在运行的同组任务，新来的同组运行仍可能替换待处理任务。任何文档直推前先确认没有会受影响的运行，并检查工作流最新触发；文档提交带 `[skip ci]`，不要手动重跑部署。跳过指令不能阻止 workflow_dispatch 或外部配置的独立触发。不要根据提交 SHA 推断公网已更新。

1. **部署前**。使用 `gh run list -R c18529299212-glitch/aitown --workflow deploy.yml --branch main` 核在途与结论。核验目标 SHA、当天班次、审批、额度最新源和版本快照。以拥有权限的工作副本持有构建，按需在仓根用 `pnpm install --frozen-lockfile`、`node build.mjs`、`shasum -a 256 build/d1.mjs`。核对当前及上一版，配置以模板为准，生成的 `reader.production.jsonc` 留本机。可用 `./node_modules/.bin/wrangler deploy --dry-run --no-bundle --config reader.production.jsonc --outdir build/dry-run`，本机手动 dry-run 与 Actions 实际打包命令有所不同。原机服务和最新额度源齐全时，`node freshness-production.mjs build/d1.mjs` 必须退出 0 且 issues 为空。3488 依赖缺失、跨班、候选不符或新额度未合并时停止发布。
2. **核验**。用 `gh run view RUN --log-failed` 定位失败步骤，用 `gh run view RUN --json headSha,status,conclusion,url` 确认结果。授权环境中运行 `./node_modules/.bin/wrangler deployments status --config reader.production.jsonc`，核 Worker 名、正式域、当前版本和流量。检查根页、/en/、/zh/、两语订阅与额度、新闻和广告／关于入口、静态资源及图片、RSS、sitemap、robots、只读 API、隐私、自访排除和私有路由。站内相对路径、canonical、hreflang 和 CSP 一并核对。资产目录和哈希有差异时先确认提交和构建。生产查看采用排除自访的访问入口，避免发送测试读者事件。
3. **故障**。Build 失败优先复现 Node 24 和对应提交，查素材、路径大小写及依赖锁。配置生成失败检查三个 Secrets 的名称和有效授权，禁止回显值。部署失败查账户、Worker、D1 绑定、Assets、域名及 Wrangler 日志。超时或失败可能发生在实际切流之后，先查部署状态，未经确认不重跑。若 GitHub 排队或同组取消，检查所需 SHA 是否仍有正确运行，避免重新排队部署过时的提交。公网内容异常记录状态码、缓存、版本和资源差异。不要改 DNS 修复内容问题。
4. **回滚**。在获准的本机仓根、安全配置正确且上一版本已核实后，执行 `./node_modules/.bin/wrangler rollback "$PREVIOUS_VERSION" --config reader.production.jsonc`，再查 deployments status，重做主要路由及绑定检查。回滚 Worker 版本不会恢复 Git main，也不会恢复 D1 数据，下一次 GitHub 发布可能覆盖回滚。不要用强推恢复。若要修 main，按独立授权正常提交修复。
5. **D1 和通知边界**。生产 `aitown-reader` 绑定 `READERSHIP` 到 `aitown-readership`，图片走 `ASSETS`，worker 优先且 workers.dev、预览 URL 关闭。在源 `source/readership/` 有 0001、0002 SQL，供结构核对和独立临时库。Actions 没有建库、迁移、备份或清空步骤。回滚前核验绑定兼容，生产 SQL 另经批准，统计日报里不同日 UV 不相加。原机 `Signalist/indexnow/` 另有发布后批量通知。旧部署目录的 `node verify-production.mjs` 可能带自动通知钩子，勿当成只读验证，核正式版本、部署流量、时效及 sitemap 与双语页同源后，按本机指纹和 pending 去重；Actions 不调用，通知失败单独追踪，不以重发站点解决。

## 外部服务和变量

只列用途和配置位置。标为生产必需的 Secrets 位于 GitHub 仓库 Settings → Secrets and variables → Actions，名字经只读列表核对。实际值、数据库标识、任务与会话标识、授权和报表由具备权限的维护人保存。

| 变量 / 绑定 | 必选性、用途与位置 |
|---|---|
| `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`、`D1_DATABASE_ID` | Actions 生产必需。依次用于 Wrangler 鉴权、账户选择和替换 D1 模板。手工 Wrangler 另用授权环境和本机模板配置 |
| `ASSETS`、`READERSHIP` | 正式读者配置必需，分别为静态资产和 D1 统计绑定；无统计构建用 off 包做隔离对照 |
| `PUBLIC_READ_ONLY`、`SITE_ORIGIN`、`SEARCH_INDEXING`、`INCLUDE_HOME`、`ANALYTICS_ENABLED` | 读者入口及 Worker 模块内部配置，分别控制只读、规范站点源、索引、首页和统计。按构建方式设置，通常无需配置额外 Secrets |
| `AITOWN_RESET_SOURCE` | 时效入口可选的本机额度文件路径，缺省 `local/reset-news.json`。时效核验必须能读到最新批准的数据 |
| `CODEX_THREAD_ID`、`AITOWN_LEGACY_THREAD`、`AITOWN_LOCKED` | 前两者分别为真实运行身份与公开副本识别遗留线程的本地配置，正式认领／审核依赖真实身份，公开默认关闭旧线程匹配。原机有旧线程兼容识别。锁标志由 run.py 设置，不能手工绕过 |
| `GITHUB_TOKEN`、`GIT_OPTIONAL_LOCKS`、`LANG`、`PATH` | 公开 Horizon 适配器清除可选 GitHub 凭据，采集子进程固定基础系统环境。Git 和 gh 的正常只读认证与 Actions 内容权限单独管理 |
| `PORT`、`HOME`、`WRANGLER_SEND_METRICS`、`WRANGLER_HIDE_BANNER` | 本机预览端口可选；原机 sharp、虚拟环境和 Wrangler 凭据依赖正确执行环境。后两者是可选 CLI 遥测、横幅设置，原机发布后工具使用 |
| `MAIL_ENABLED`、`MAIL_FROM`、`MAIL_ORIGIN`、`RESEND_API_KEY` | 旧邮件功能的开关、发件身份、链接来源和 Resend 鉴权。现行只读路径无需提供，启用独立评审 |
| `SPONSOR_ENABLED`、`SPONSOR_URL`、`SPONSOR_LABEL`、`SPONSOR_LABEL_EN`、`AFFILIATE_ENABLED`、`AFFILIATE_URL`、`AFFILIATE_LABEL`、`AFFILIATE_LABEL_EN` | 可选赞助、推广开关及多语言链接配置，见 `source/dist/growth.js` 的界面标签，服务端入口见 `source/worker/growth.mjs`。这些变量名在界面有提示，未发现当前公开源码直接读取这些值。接管时核实实际接线，避免公开含私密追踪参数 |
| `BUCKET`、`TRAFFIC`、`TRAFFIC_KEY` | 旧存储与流量路径，见 `source/worker/{site,growth,mailing,traffic}.mjs`，现行 Actions 无需提供 |
| `WR`、`PREVIOUS_VERSION` | 本文及旧交接示例的本机 shell 变量，前者指 Wrangler 路径，后者临时填已核实的版本。均不是仓库 Secret |

- GitHub（仓库、Actions、Trending、API、raw 文件）、Hacker News 及 Algolia、官网与媒体 RSS/博客、Horizon 的 Google News 和 Reddit 模块用于发现。主源清单查 `source/worker/collect.mjs`。公开采集无需供应商 API 密钥，遇限流保留缺口。
- OpenRouter 模型目录、Hugging Face 趋势与公开模型元数据、厂商官网价格、X 官方嵌入、si-resets.com 及相关额度观测分站各有独立口径。对应入口见上节，均应按真实可读来源验收。
- Cloudflare Worker、Assets、D1 与既有域名，Google Search Console、Bing Webmaster Tools、IndexNow、旧 ChatGPT Sites／R2、旧 Resend 分别使用各自管理权限。站长报表必须由获授权账号读取，IndexNow 验证材料留原机。域名和 DNS 不随仓库管理。
- Orca、Codex 桌面、与采编交接的编辑模型及图像工具运行在维护环境。现有模型额度不足时先保存进度与锁状态再由项目负责人处理；收费路径必须逐次确认。报告只含汇总，不导出登录信息或私人回执。

## 已知缺口与接管验收

- 原机独立额度源和公开快照存在同 ID 不同时间、原帖、状态及文案。逐条对照实际官方证据，不按条数覆盖文件。当前暂停的四项周期任务及一次性复核应在移交后由负责人按授权决定是否接续。
- 独立克隆缺运行账本、稿件签收、Horizon 环境、原机锐化转换依赖、SEO 登录态、IndexNow 指纹、生产回退配置和旧相邻构建。某些历史断言固定时间、数量及索引基线。先解决依赖及输入差异，再评估版本；pnpm 离线缓存可能缺 Wrangler 的 devtools-protocol 依赖。
- 公开仓上线触发与原机时效门禁目前分离。接管先核 GitHub 运行和真实线上状态，保留最后正常版本及 D1 边界，再逐班核稿和额度。后续变现需先梳理现有广告／关于入口、赞助位和隐私披露。会员、支付、邮件和追踪配置另立授权。
- 本文依据 GitHub 配置与运行元数据、原机 PLANS／交接、两类调度器及可读脚本做离线路径和参数对照。没有运行真实采编、额度巡检、预览、迁移、发布或回滚。现网当前版本、原 Sites 排程、控制台外部集成和生产授权由接管人在具备权限后核实。

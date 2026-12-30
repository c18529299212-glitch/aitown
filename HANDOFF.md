# Aitown 开发交接 · 2026-12-31

目标是继续开发 aitown.work 双语读者站，评估变现。本仓是独立交付版，仅保留审核后的源码、公开快照和构建输入。以下命令以本仓根目录为工作目录。原机器的目录和提交只用来说明来源，旧历史、账号配置、数据库和任务记录没有随仓迁移。

## 版本与边界

- 最近可核实的本地生产回执位于 `Signalist/home-freshness-audit-1229/evidence/reset-1230-0132/REPORT.md`。北京时间 2026-12-30 01:37 上线，01:39 复核，Cloudflare Worker 版本 `9ecfbdb5-addc-4dab-9ec9-4ecc5dd80e55` 占 100%。正式 build/d1.mjs 的 SHA-256 已复算为 `3d1b7397ed901c2f6fcbe5e45b036b626bf904eddc344cb0b61076c91e668a1e`。这是回执时状态，本次未联网核对现网。
- 根仓 main 在 4840299，跟踪运维工具和旧说明。回执记录的网站基线 d315e86 在当前 global-1227 仓不能直接解析。以正式目录和摘要为准。根目录 aitown.html、aitown.csv、旧 Sites 导出及其他日期副本均不能替代正式源。
- `Signalist/global-1227` 是独立开发仓，codex/global-1227 在 b090d14。本仓合入了未提交的 collect.mjs、integration/refresh.mjs、overseas 下的 discover.sh 和新增 route-newsroom.mjs，涉及旧任务分流。不要拿整仓覆盖正式站。
- `Signalist/.sites-checkout` 是独立额度源，codex/lan-release 在 907bc5c，dist/reset-news.json 另有工作区修改。两份数据各 26 条，openai-tibo-christmas-2026-round-5 的时间、URL、文案和状态不同，先复核原帖再合并。本仓只保留已发布的那份公告。

## 快速开始

使用 Node.js 24（本次验证 24.24.0，原环境 24.22.3）、pnpm 11.25.0。原生 HTML、CSS、JavaScript ES modules 和 Node 脚本，无前端框架。读者站预览、测试和构建都能只用 Node 离线完成。克隆后进入含 package.json 的仓库根目录。默认端口 3689，访问 http://127.0.0.1:3689/ ，用 Ctrl+C 停止。

```sh
node -v
node build.mjs
node release-checks/freshness.test.mjs
cd source
node reset-feed.mjs
node reset-calendar-test.mjs
node subscriptions-test.mjs
node readership-exclusion-test.mjs ../build/d1.mjs
node reader-build.mjs --no-analytics
node reader-test.mjs
node preview-local.mjs
```

等价的常用入口为仓根 `pnpm build`、`pnpm test`、`pnpm dev`。预览占用时在 source 下用 `PORT=43819 node preview-local.mjs` 并替换检查命令中的端口。检查双语切换、移动端、旧链接、图片和隐私开关。

```sh
for route in / /zh/ /en/ /zh/usage-resets/ /en/usage-resets/ /api/status /feed-en.xml /sitemap.xml; do
  curl -fsS -o /dev/null -w "%{http_code} $route\n" "http://127.0.0.1:3689$route"
done
```

## 目录

| 位置 | 用途 |
|---|---|
| source/dist | 手写 index.html、app.js、style.css、专题脚本和公开数据，art 下 1443 张图。此处是输入，不能清空。真正输出在 build 下 |
| source/worker、reader-entry.txt | 请求处理、安全策略、抓取、编辑、SEO、统计和读者路由。读者版限制写入 |
| source/digest.mjs、pm1229、standalone-1229、早晚各批 edition.mjs、polish | 稿件合并、双语修订和图注。publication-dates.mjs 与 worker/publications.json 维护发布日期 |
| source/build.mjs、reader-build.mjs、reader-assets.mjs | 校验快照、嵌入文件、裁剪后台、资源指纹和读者包 |
| 根目录 build.mjs、package.json、pnpm-lock.yaml | 正式拆图、无统计和 D1 两种 Worker、Wrangler 4.177.0 与 jose 依赖 |
| newsroom、quota-patrol、release-checks | 采编、额度巡检和时效门禁。SEO、IndexNow、本机只读报表、生产回执和私有后台由原维护人管理，不在此仓 |
| source/readership | D1 SQL。空库结构按 0001_schema.sql、0002_hourly.sql 顺序核对，仅供独立测试库，禁止直接迁移生产库 |

构建已移除旧 Sites 配置复制和留存清理步骤。source/pulse-history.json 补入正式站公开的前一期排名作为比较基线，避免依赖旧发布目录。图片保留编码像素，清除了 JPEG、PNG 的相机和编辑元数据，图片文件哈希可能与原站不同。不要把 build 或 source/build 提交到 Git。

## 生产构建和回退手册

以下只供获授权维护人操作。发布 CLI 需要在仓根执行依赖安装。锁文件固定 Wrangler 4.177.0。离线缓存缺 devtools-protocol 时安装会失败，需使用可信的完整缓存或获准联网安装，读者构建无需安装。配置模板复制后仅在本机填写实际 D1 标识，禁止提交。原生产账号、远端配置和数据库未提供。

```sh
pnpm install --frozen-lockfile
cp -n reader.template.jsonc reader.production.jsonc
# 在本机编辑 reader.production.jsonc 后继续
WR=./node_modules/.bin/wrangler
node build.mjs
shasum -a 256 build/d1.mjs
"$WR" deploy --dry-run --no-bundle --config reader.production.jsonc --outdir build/dry-run
node freshness-production.mjs build/d1.mjs
```

最后一步依赖维护机 3488 采编快照、独立额度源（本地 local/reset-news.json 或 AITOWN_RESET_SOURCE 指定）及 release-checks。离线副本缺少时标记待核，不跳过门禁。验证图片清单、双语路由、原稿审核、统计排除和当天班次后才可进行远程操作。生产配置为 aitown-reader，兼容日期 2026-03-01，入口 build/d1.mjs，ASSETS 绑定 build/images，Worker 优先，READERSHIP 绑定 aitown-readership D1。workers.dev 和预览 URL 关闭，沿用既有自定义域名 aitown.work，别改 DNS。build/off.mjs 用于无统计验证。

以下三步分别授权执行，禁止整段连续粘贴。先在仓根查询现状并记录当时上一版，核实摘要、账号、费用和域名。若版本变化则停下重审。

1. 查询用 `"$WR" deployments status --config reader.production.jsonc`。
2. 确认发布才用 `"$WR" deploy --config reader.production.jsonc --no-bundle`。复核版本分流、根页、双语静态页、脚本指纹、图片、RSS、地图和只读接口。IndexNow 另行核对 pending 与去重，失败不重复部署。
3. 故障回退用 `"$WR" rollback "$PREVIOUS_VERSION" --config reader.production.jsonc`，PREVIOUS_VERSION 由维护人设为已核实的上一版。12 月 30 日回执中的旧版为 9f19fe4e-4060-48c2-8a13-d38d9e69b9ae，仅供追溯。核对资源及绑定兼容，回退不恢复 D1 数据。

## 内容、价格和时间

- 新闻经 source/worker/collect.mjs 汇集官网 RSS、GitHub 等 23 源。overseas/collect.py 使用固定 Horizon 上游 adff6117df6539c257cfd2233d6a3477e657a52d，从 GitHub、Hacker News、Google News、Reddit 补充发现。可选采集需要 Python 3.12、Git、curl 和已核实的 https://github.com/Thysrael/Horizon.git 对应版本，置于仓根 horizon-upstream-1227，保持 src 干净。在仓根执行 `python3.12 -m venv .horizon-env-1227` 和 `.horizon-env-1227/bin/python -m pip install -r source/overseas/requirements.txt` 可准备可选依赖。
- newsroom/run.py 取锁分班，capture.mjs、desk.mjs、overseas/rank.mjs 整理候选，newsroom/local/queue 留本地，manuscripts.py 管版本和独立审核。获准联网测试才从根目录执行 `python3 -B newsroom/run.py --test trial --slot 08`。稿件双语核源、配图及审核后再合入对应批次。collect.mjs 会重写 dist/data.js，勿在正式快照上运行。github-history.mjs 与 githubChanges 核对历史样本，缺基线展示今日榜，不能虚构 24 小时增量。pulse-history.mjs 和 dist/pulse.js 计算热点。
- worker/arena.mjs 取 OpenRouter 模型目录，换算每百万 token 美元报价，collect.mjs 合入快照。dist/arena-data.js 为回退输入。source 下 `node collect-media.mjs` 会联网改写六类 Hugging Face 趋势。dist/ratings.js、media-ratings.js 及 plans.js 人工维护，套餐按各厂商官网复核地区、币种、计费周期、限额及日期，plan-ui.js、costs.js 展示。自动采编不保证目录价格、人工榜单同步。
- quota-patrol 的 x-source.mjs、discovery.mjs、settle.mjs 辅助核对官方原帖和覆盖缺口，人工复核后维护独立额度源。仓根执行 `cmp source/dist/reset-news.json local/reset-news.json` 查差异。reset-feed.mjs 仅验格式。reset-tracker-refresh.mjs 从 si-resets.com 目录及分站更新 dist/reset-tracker-history.json，第三方观测与官方公告分开。reset-calendar.js 按太平洋当地日历处理夏令时，保留原时区与北京时间，发帖时间、预告和完成时刻不可混用。
- 排程均在仓外。Orca 的 `orca automations list` 显示 Horizon 每日 08、14、20 时整，Google/Bing SEO 每日 09 时，均启用，北京时间 Asia/Shanghai。维护机 ~/.codex/automations/*/automation.toml 另有 ACTIVE 旧采编心跳，同三班，原线程仅回读已完成结果，以及 ACTIVE 额度心跳每 2 小时一次，规则没有固定整点。勿重复创建。未在正式配置发现 Worker Cron。触发不代表采集或发布成功。

## 环境与变现待办

仅列变量名和用途，凭据由维护人在本地安全配置。ASSETS、READERSHIP 是资源绑定。PUBLIC_READ_ONLY、SITE_ORIGIN、SEARCH_INDEXING、INCLUDE_HOME、ANALYTICS_ENABLED 在读者入口控制只读、来源、索引、首页和统计。CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID 用于可选 CLI 鉴权和账号选择，WRANGLER_SEND_METRICS 控制遥测。PORT 控制预览端口，AITOWN_RESET_SOURCE 指向独立巡检文件，AITOWN_LEGACY_THREAD 与 CODEX_THREAD_ID 用于识别旧任务，移植时先确认身份再启用排程，AITOWN_LOCKED 由采编入口设置，禁止伪造。GITHUB_TOKEN 在公开发现阶段清除。MAIL_ENABLED、MAIL_FROM、MAIL_ORIGIN、RESEND_API_KEY 是旧邮件组件开关、发件身份、链接来源和服务鉴权。BUCKET、TRAFFIC、TRAFFIC_KEY 属旧存储或流量路径，当前读者版无需提供。

下列代码路径相对于 source。SPONSOR_ENABLED、SPONSOR_URL、SPONSOR_LABEL、SPONSOR_LABEL_EN 控制赞助位，AFFILIATE_ENABLED、AFFILIATE_URL、AFFILIATE_LABEL、AFFILIATE_LABEL_EN 控制联盟位。

1. 先查 dist/growth.js、worker/growth.mjs、reader-build.mjs 和 reader-entry.txt。读者构建剥离管理功能，原有 slots 不保证前台生效。确认赞助位的双语标签、外链披露、内容独立性和移动端布局。
2. dist/plans.js 与 plan-ui.js 是第三方产品比较。本站付费会员还需单独设计身份、支付、退款、授权、服务端验签和幂等。不要将密钥写入 dist 或把后台写接口开放到读者域名。
3. dist/visits.js、worker/readership.mjs 统计曝光、点击和阅读。保留退出、自访排除与机器人过滤。日 UV 不可跨日相加。邮件组件 worker/mailing.mjs、dist/mailing.js 尚未作为正式订阅服务启用，先处理同意、退订与隐私。
4. 发布前解决额度差异、旧采编身份依赖、外盘图像路径、历史筛选断言与旧版本依赖。核对第三方图片和文本的商业使用权。任何收费接入、外部上传、生产变更均需另行授权。

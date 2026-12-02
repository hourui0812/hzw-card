# GRAND LINE · 伟大航路

海贼王主题的免费抽卡与收藏游戏，参考 [1 in 100 Billion](https://100bcards.com/) 的开包与收藏体验。

## 开始游戏

```sh
npm install
npm run dev
```

打开终端显示的本地地址。打包：`npm run build`；预览成品：`npm run preview`。

## Vercel 发布

导入 GitHub 仓库，框架选择 Vite，安装命令 `npm ci`，构建命令 `npm run build`，输出目录 `dist`；无需环境变量。项目通过 `.npmrc` 和锁定文件使用公共 npm 源，可在公司网络以外安装依赖。

若旧部署日志出现 `ENOTFOUND npm.corp.kuaishou.com`，请部署最新提交；手动重新部署时关闭使用旧构建缓存。不同域名的浏览器收藏进度独立保存。

## 玩法

- 383 位角色、495 张时期与形态卡牌、18 个主题卡池，覆盖 15 个篇章与番外。
- 单抽 100 贝里；十连 900 贝里，第十张至少 SR。
- 第 50 抽传奇保底，获得 SSR/UR 重置进度；跨卡池累计。
- 12,800 初始贝里、每日 1,000 贝里补给、十项航海成就。
- 3D 卡包、逐张翻面、稀有卡光效和 Web Audio 音效。
- 按篇章、势力、稀有度筛选，按战力与剧情排序；48 张分页、同角色成长时间线、时期战力对照、心愿收藏和招募历史。
- 浏览器本地自动保存，无需账号；清理浏览器数据会清除进度。
- 支持手机、键盘：空格推进开包；Escape 跳过 / 关闭；F 切换全屏。

## 验证

`scripts/smoke.mjs` 使用 Playwright 验证抽卡完整流程、保底边界、卡池限制、持久化、筛选、收藏、奖励、日志和移动端布局。运行前安装 Playwright Chromium，或用 `CHROME_PATH` 指定浏览器。测试截图和报告位于 `output/smoke/`。

## 素材

界面、排版、悬赏令结构与动效为本项目实现。角色插画版权属于原作者及相关权利人；使用公开的 ONE PIECE CARD GAME 图片，来源逐项记录于 `public/art/sources.json`。`scripts/download-art.py` 可重新获取并处理素材（需要 Python Pillow）。本项目为同人娱乐作品，无充值或真实交易。

## 公司内网发布

- 固定地址：https://hzw-card.frontend-cloud.corp.kuaishou.com
- 平台项目：`hzw-card`，由 `.static-site-deploy.json` 记录关联。
- 默认白名单访问，权限在公司平台管理。当前卡面特效版：`34c55076`；演出版：`6bfc23d4`；扩充版：`f9ccaf0c`；历史首版：`fa3e56f6`。
- 更新发布：先运行 `npm run build`，再使用 `@codeflicker/frontend-cloud-cli` 的 `deploy --dir dist`。
- 认证使用快手内部 `appwrite-cf`，请勿使用官方 `appwrite` CLI。


## 扩充素材与卡牌维护

- `content/characters.tsv`：主角以外的配角、海军、村民、各势力角色与能力说明。
- `content/forms.tsv`：同角色的时期、形态、剧情阶段战力与插画源卡编号。
- `content/legacy-cards.json`：原版 24 张卡牌的兼容记录。
- `scripts/build-catalogue.py`：将人工整理条目与公开卡牌索引匹配，生成 `src/catalogue.json`。
- `scripts/collect-art.py`：下载、验证并压缩素材，记录来源；原始图片缓存于 `.cache/art-originals/`。
- `content/asset-manifest.json`：每张图的来源 URL、源卡编号、角色和时期。
- `content/catalogue-report.json` / `content/asset-report.json`：卡牌分布和素材完整性。
- `scripts/check-catalogue.mjs`：全卡牌、旧存档标识、18 卡池概率、108,000 次抽样与保底检查。
- `scripts/expansion-smoke.mjs`：卡池预览、图鉴分页、成长对照、旧存档和手机布局检查。

战力和四维属性为本游戏设定，并非官方战力数值；悬赏不作为战力的直接换算依据。时期会影响卡牌的能力、战力、稀有度与所在篇章。未确认的阶段悬赏留作未知，不用后期悬赏倒填早期卡牌。


## 命运的回响 · 抽卡演出

三维海面、悬赏封印与指南针之门；启航、共鸣、破封与揭晓阶段。N / R / SR / SSR / UR 分别使用钢银、蓝色讯号、紫色共鸣、金色传说和日蚀神话主题，各有独立节奏、粒子与合成音效。

演出右上角可调整镜头运动、柔和光效和简洁演出，支持随时跳过。自动遵循减少动态效果偏好，无法使用 WebGL 时回退到轻量画面。真实卡牌在招募时即自动入藏，跳过演出不会丢失卡牌或重复扣费。

开发环境提供免费五档及十连试映：[本地演出试映](http://localhost:5173/#summon-screening)，不修改抽卡记录和收藏。试映面板不出现在发布版。

`scripts/cinema-check.mjs` 验证五种稀有度、翻牌朝向、连续十连、跳过取消、音效/演出偏好、移动端、减少动态效果与 WebGL 降级。截图和结果保存在 `output/cinema/`。

## 稀有卡动态卡面

SSR 持续金色流光、边框辉光与星芒；UR 持续彩虹镭射、星尘和环绕光点。翻牌、抽卡结果、已收藏图鉴及详情共用同一卡面效果；已有收藏刷新即生效。未收藏的锁定图鉴卡不播放特效，支持减少动态效果偏好。

`scripts/card-effects-check.mjs` 检查持续动画、单抽与十连结果、图鉴与详情、存档兼容、手机布局及减少动态效果。

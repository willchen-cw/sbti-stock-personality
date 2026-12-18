# 股格研究所

[开始测试](https://willchen-cw.github.io/sbti-stock-personality/)　·　[人格图鉴](https://willchen-cw.github.io/sbti-stock-personality/#gallery)

48 道炒股情境题分为 24 对。每轮按固定场景顺序从每对中随机抽一道，再独立打乱每题选项。点击开始直接进入答题，选项高亮后自动前进。最后一题点「查看结果」进入盘后结算。可用 1–4 选择、Enter 前进、Esc 退出。答题卡可跳题和补答。自评可选，只用于结果对比。答卷、历史报告和收藏保存在当前浏览器。

## 本地体验

运行静态文件服务器以便生成带二维码的海报。

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

然后访问 <http://localhost:8080>。

## GitHub Pages

将代码推送至 GitHub 后，在仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **Deploy from a branch**，再选择 **main / (root)** 即可发布。

邀请链接进入首页。猫咪和经典公仔的公开链接分别指向 `cards/编号-cat.html` 和 `cards/编号-classic.html`。公开页不访问本机答卷。迁移站点时同步更新 `app.js` 的分享地址，再生成静态分享页。跨域浏览器记录需另行迁移。

## 盘中有猫

首页、图鉴、我的收藏和报告页都可以切换「盘中有猫」和「经典公仔」。默认显示猫咪，选择保存在当前浏览器。两套角色共用人格编号、作答记录和收藏进度。`cats.js` 记录猫的品种、花色、口头禅和动作字幕。进入图鉴后点选任意角色，可预览动作、拖动模型和重播粒子揭晓。直接访问 `cards/014-cat.html#reveal` 可看奶牛猫的出场。

`studio/cats/sculpt.mjs` 定义造型，`pose.mjs` 控制模型和道具动作。网页用 Three.js 实时渲染，毛绒定格图由 `render.cjs` 离线生成。WebGL 不可用时使用透明图片、备用视角和画布粒子。沿用下方 3D 工程的 Node.js、Three.js 和 esbuild，另需 sharp 0.34.5 与 qrcode-generator 1.4.4。重建猫咪素材可在项目根目录运行以下命令。

```sh
node studio/cats/render.cjs
node studio/cats/render.cjs --views
node studio/build.cjs
node tools/cards.cjs --cats
node studio/cats/sheet.cjs
node tools/check.cjs
```

## 题库与角色

- `bank.js` 保存情境、选项、行为标签和分值。原题和配对题的选项按相同决策顺序编写，共用评分键。更改题库编号或计分规则时应同步更新本机数据版本。
- `model.js` 提供组卷、四维归一化评分、九项行为观察、16 个角色与 12 个成就规则。运行 `node tools/check.cjs` 可验证组卷、改答、分类和素材完整性。
- `studio/figures.mjs` 定义 16 个角色，`studio/godot/` 是 Godot 4.5.1 动作工程。`motion.js` 负责镜头与剧情，按需加载 Three.js 构建产物 `art/viewer.js`。每段约 4.3 秒，WebGL 2 不可用时使用静态公仔。图鉴里可以左右拖动模型。
- 安装 `qrcode-generator@1.4.4` 和 `sharp@0.35.6` 后运行 `node tools/cards.cjs` 更新分享页、预览图、二维码及无效链接提示。

## 3D 工程

网页可直接用静态服务器运行。重新构建时，需要 Node.js 22、Three.js 0.180.0、esbuild 0.25.10、Godot 4.5.1。外置依赖目录可以通过 `NODE_PATH` 指定。以下命令在仓库根目录执行，`godot` 代表 Godot 控制台可执行文件。

```sh
node studio/build.cjs --models
godot --headless --path studio/godot --script res://bake.gd
godot --headless --path studio/godot --quit-after 6 -- --verify
node studio/build.cjs
```

1. 生成的 GLB 存放在 `studio/godot/models`。在 Godot 打开 `studio/godot/project.godot`，按 F5 预览，用左右方向键切换角色、空格键重播。
2. 在 `choreography.gd` 中调整动作。`bake.gd` 将 Animation 轨道采样为 `studio/clips.json`。网页按帧间时间插值，叠加眨眼、叶片摆动、物件旋转等细节。每个模型的肩部到手腕连接由两端分别计算。
3. `viewer.mjs` 的 `create(id, resolution)` 返回渲染实例。`frame(4.3)` 为定格，第二个参数可指定水平角度。模型更换时从同一渲染器重新输出 `art/` 静态资源，再运行分享页生成器。

## 盘后揭晓

提交答卷后，`reveal.js` 播放约 4.65 秒的揭晓动画。`studio/particles.mjs` 采样「股」字和角色模型表面，用 Three.js 顶点着色器计算发散、旋转与汇聚。浏览器不支持 WebGL 或加载较慢时，使用定格图的透明度蒙版绘制轻量粒子。系统开启减少动态效果时直接展示报告。

在公开角色页地址后加 `#reveal` 可直接预览，如 [天选韭菜](https://willchen-cw.github.io/sbti-stock-personality/cards/010-classic.html#reveal)。预览不读取答题记录，四维数字仅用于本机结算。

测试仅供娱乐，不构成任何投资建议。

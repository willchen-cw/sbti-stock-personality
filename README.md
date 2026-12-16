# 股格研究所

[开始测试](https://willchen-cw.github.io/sbti-stock-personality/)　·　[人格图鉴](https://willchen-cw.github.io/sbti-stock-personality/#gallery)

48 道炒股情境题分为 24 对。每轮按固定场景顺序从每对中随机抽一道，再独立打乱每题选项。自评只用于结果对比。答卷、历史报告和收藏保存在当前浏览器。2.1 版的用户可按原顺序续答。

## 本地体验

运行静态文件服务器以便生成带二维码的海报。

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

然后访问 <http://localhost:8080>。

## GitHub Pages

将代码推送至 GitHub 后，在仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **Deploy from a branch**，再选择 **main / (root)** 即可发布。

邀请链接进入首页，公开角色链接指向 `cards/编号-classic.html`。公开页仅加载标准图、公开文案和 `motion.js`，不访问本机答卷。迁移站点时同步更新 `app.js` 的分享地址，再生成静态分享页。跨域浏览器记录需另行迁移。

## 题库与角色

- `bank.js` 保存情境、选项、行为标签和分值。原题和配对题的选项按相同决策顺序编写，共用评分键。更改题库编号或计分规则时应同步更新本机数据版本。
- `model.js` 提供组卷、四维归一化评分、九项行为观察、16 个角色与 12 个成就规则。运行 `node tools/check.cjs` 可验证组卷、改答、分类和素材完整性。
- `tools/render.cjs` 是公仔源文件。重新渲染时安装 `three@0.180.0`、`sharp@0.35.6`，运行 `node tools/render.cjs`。设置环境变量 `SHEETS` 为 `art/views` 目录可同时导出三视图。网页运行时无需安装依赖。
- 设置环境变量 `POSES=1` 后运行 `node tools/render.cjs` 生成 16 个动作图集。可附上编号，如 `node tools/render.cjs 10`。`motion.js` 负责镜头、剧情及定格。按需加载该角色的 24 帧图集，单段约 4.3 秒。
- 安装 `qrcode-generator@1.4.4` 和 `sharp@0.35.6` 后运行 `node tools/cards.cjs` 更新分享页、预览图、二维码及无效链接提示。

测试仅供娱乐，不构成任何投资建议。

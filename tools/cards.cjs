// Static, independently previewable share pages. Never include private app state.
const fs = require('node:fs'),
  vm = require('node:vm'),
  qr = require('qrcode-generator'),
  sharp = require('sharp');
const app = fs.readFileSync('app.js', 'utf8');
const { people, site, number, badge } = vm.runInNewContext(
  fs.readFileSync('model.js', 'utf8') +
    '\n' +
    app.slice(app.indexOf('const site'), app.indexOf('const btn')).replace(/const brand = .+;/, '') +
    '\n({people,site,number,badge})',
);
const index = fs.readFileSync('index.html', 'utf8');
const brand = index.match(/<title>([^·]+) ·/)[1].trim();
const note = index.match(/<span>(本测试[^<]+)<\/span/)[1];
const header = `<header><div class="wrap bar"><a class="logo" href="./"><img src="favicon.svg" width="40" alt="">${brand}</a><a href="./#gallery">人格图鉴</a></div></header>`;
const shared = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="icon" href="favicon.svg"><link rel="stylesheet" href="style.css">`;
fs.mkdirSync('cards', { recursive: true });
fs.writeFileSync(
  '404.html',
  `<!doctype html><html lang="zh-CN"><head><base href="${site}">${shared}<title>未找到该角色 · ${brand}</title></head><body>${header}<main class="shell panel"><h1>未找到该角色</h1><a class="textBtn" href="./">返回首页</a></main></body></html>`,
);
async function build() {
  for (const p of people) {
    const key = number(p.id),
      file = key + '-classic.html',
      url = site + 'cards/' + file;
    const q = qr(0, 'M');
    q.addData(url);
    q.make();
    fs.writeFileSync(`cards/${key}.svg`, q.createSvgTag(6, 24));
    const title = `${brand} · ${p.name}｜经典款`;
    const preview = 'art/preview-' + key + '.png';
    const svg = `<svg width="1000" height="560" xmlns="http://www.w3.org/2000/svg">
      <g font-family="Microsoft YaHei" fill="#16294a">
      <text x="54" y="100" font-size="29">${brand}　/　NO.${key}</text>
      <text x="54" y="245" font-size="62" font-weight="bold">${p.name}</text>
      <text x="54" y="320" font-size="23">“${p.quote}”</text>
      <text x="54" y="440" fill="#2254da" font-size="26">测测你的股格　→</text>
      <text x="54" y="518" font-size="18">${note}</text></g></svg>`;
    const toy = await sharp(`art/${p.id}.webp`).resize(493).png().toBuffer();
    await sharp({ create: { width: 1000, height: 560, channels: 3, background: p.tint } })
      .composite([{ input: toy, left: 498, top: 12 }, { input: Buffer.from(svg) }])
      .png({ palette: true })
      .toFile(preview);
    fs.writeFileSync(
      'cards/' + file,
      `<!doctype html>
<html lang="zh-CN"><head><base href="../">${shared}
  <title>${title}</title><meta name="description" content="${p.summary}${note}">
  <meta property="og:title" content="${title}"><meta property="og:image" content="${site + preview}">
  <meta property="og:url" content="${url}"><meta property="og:description" content="${p.summary}${note}">
  <script defer src="motion.js"></script><script defer src="cards/public.js"></script>
</head><body>${header}
<main class="wrap public" data-person="${p.id}">
  <article class="resultHero panel" style="--tint:${p.tint}">
    <div class="resultArt"><button class="touchToy" aria-label="和角色互动"><img src="art/${p.id}.webp" class="toy" alt="${p.name}公仔"></button></div>
    <div class="resultText">
      <small>NO.${key}　·　经典款　/　公开角色卡</small>
      <h1>${p.name}</h1>${badge(p)}<p>${p.summary}</p><strong>“${p.quote}”</strong>
      <div class="row more"><a class="primary" href="./">我也测测</a><button class="textBtn">重新播放</button></div>
    </div>
  </article><p class="note">${note}</p>
</main></body></html>`,
    );
  }
  const items = await Promise.all(
    [7, 12, 10].map(async (id, i) => ({
      input: await sharp(`art/${id}.webp`)
        .resize(i === 2 ? 550 : 421)
        .png()
        .toBuffer(),
      left: [15, 564, 225][i],
      top: [72, 72, 0][i],
    })),
  );
  await sharp({ create: { width: 1000, height: 560, channels: 3, background: '#eef4ff' } })
    .composite(items)
    .png({ palette: true })
    .toFile('art/cover.png');
}
build();

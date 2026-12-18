// Static, independently previewable share pages. Never include private app state.
const fs = require('node:fs'),
  vm = require('node:vm'),
  qr = require('qrcode-generator'),
  sharp = require('sharp');
const app = fs.readFileSync('app.js', 'utf8');
const { people, site, number, badge, catPerson } = vm.runInNewContext(
  fs.readFileSync('model.js', 'utf8') +
    '\n' + fs.readFileSync('cats.js','utf8') +
    '\n' +
    app.slice(app.indexOf('const site'), app.indexOf('const btn')).replace(/const brand = .+;/, '') +
    '\n({people,site,number,badge,catPerson})',
);
const index = fs.readFileSync('index.html', 'utf8');
const brand = index.match(/<title>([^·]+) ·/)[1].trim();
const note = index.match(/<span>(本测试[^<]+)<\/span/)[1];
const header = `<header class="topbar"><div class="topbar-in"><a class="brand" href="./"><span class="brand-mark">股</span><span class="brand-text"><strong>${brand}</strong><small>STOCK PERSONALITY LAB</small></span></a><a class="linkbtn" href="./#gallery">人格图鉴</a></div></header>`;
const shared = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <link rel="icon" href="favicon.svg"><link rel="stylesheet" href="style.css">`;
fs.mkdirSync('cards', { recursive: true });
const onlyCats = process.argv.includes('--cats');
if(!onlyCats) fs.writeFileSync(
  '404.html',
  `<!doctype html><html lang="zh-CN"><head><base href="${site}">${shared}<title>未找到该角色 · ${brand}</title></head><body>${header}<main class="shell panel"><h1>未找到该角色</h1><a class="textBtn" href="./">返回首页</a></main></body></html>`,
);
async function build() {
  for (const p of [...(onlyCats ? [] : people), ...people.map(catPerson)]) {
    const cat = !!p.breed;
    const folder = cat ? 'art/cats/' : 'art/';
    const edition = cat ? `盘中有猫 · ${p.breed}` : '经典款';
    const key = number(p.id),
      file = key + (cat ? '-cat.html' : '-classic.html'),
      url = site + 'cards/' + file;
    const q = qr(0, 'M');
    q.addData(url);
    q.make();
    fs.writeFileSync(`cards/${key}${cat ? '-cat' : ''}.svg`, q.createSvgTag(6, 24));
    const title = `${brand} · ${p.name}｜${edition}`;
    const preview = folder + 'preview-' + key + '.png';
    const svg = `<svg width="1000" height="560" xmlns="http://www.w3.org/2000/svg">
      <g font-family="SimSun,serif" fill="#142c49">
      <text x="54" y="100" font-size="29">${brand}　/　NO.${key}${cat ? '　'+p.breed : ''}</text>
      <text x="54" y="245" font-size="62" font-weight="bold">${p.name}</text>
      <text x="54" y="320" font-size="23">“${p.quote}”</text>
      <text x="54" y="440" fill="#876b36" font-size="26">测测你的股格　→</text>
      <text x="54" y="518" font-size="18">${note}</text></g></svg>`;
    const toy = await sharp(`${folder}${p.id}.webp`).resize(493).png().toBuffer();
    await sharp({ create: { width: 1000, height: 560, channels: 3, background: '#F7F5ED' } })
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
  ${cat ? '<script defer src="cats.js"></script>' : ''}<script defer src="motion.js"></script><script defer src="reveal.js"></script><script defer src="cards/public.js"></script>
</head><body>${header}
<main class="wrap public" data-person="${p.id}" data-code="${p.code}"${cat ? ` data-breed="${p.breed}"` : ''}>
  <article class="resultHero result-hero" style="--tint:${p.tint}">
    <div class="resultArt res-stage"><span class="res-watermark">${key}</span><button class="stage stage-sm touchToy" aria-label="和角色互动"><img src="${folder}${p.id}.webp" class="toy${cat ? ' feline' : ''}" alt="${p.name}${p.breed || '公仔'}"></button><span class="res-badge-pill">${badge(p)}</span></div>
    <div class="resultText res-info">
      <p class="eyebrow"><i class="dot"></i>NO.${key} · ${p.code} · ${edition}</p>
      <h1 class="res-name">${p.name}</h1><p class="res-quote">「${p.quote}」</p><p class="res-concl">${p.summary}</p>
      <div class="res-actions"><a class="btn btn-primary" href="./">我也测测</a><button class="textBtn">重新播放</button></div>
    </div>
  </article><p class="note">${note}</p>
</main></body></html>`,
    );
  }
  if(onlyCats)return;
  const cover =
    Buffer.from(`<svg width="1000" height="560" xmlns="http://www.w3.org/2000/svg"><g font-family="SimSun,serif" fill="#142c49">
    <text x="58" y="104" font-size="30">${brand}</text><text x="54" y="253" font-size="84" font-weight="bold">测测你的</text>
    <rect x="60" y="347" width="174" height="22" rx="10" fill="#e2cea0"/><text x="54" y="365" font-size="84" font-weight="bold">股格</text>
    <text x="58" y="465" font-size="29">24 道情境题 · 16 款人格</text></g></svg>`);
  await sharp({ create: { width: 1000, height: 560, channels: 3, background: '#F7F5ED' } })
    .composite([
      { input: cover },
      { input: await sharp('art/10.webp').resize(520).png().toBuffer(), left: 467, top: 23 },
    ])
    .png({ palette: true })
    .toFile('art/cover.png');
}
build();

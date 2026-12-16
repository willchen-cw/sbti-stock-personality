async function invite(person) {
  const text = person ? `我的股市人格是「${person.name}」。“${person.quote}”` : '24 道情境题，来测测你的股格！';
  const url = person ? `${site}cards/${number(person.id)}-classic.html` : site;
  if (navigator.share) {
    try {
      await navigator.share({ title: brand, text, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(text + ' ' + url);
    toast(person ? '已复制公开角色链接' : '已复制邀请文案和链接');
  } catch {
    popup(
      `<section class="sheet"><h2>${person ? '分享角色卡' : '邀请朋友'}</h2><p>请长按复制</p><textarea readonly rows="6">${text} ${url}</textarea></section>`,
    );
    modal.querySelector('textarea').select();
  }
}
async function poster() {
  const last = currentReport;
  const { person: p } = currentResult;
  try {
    const [toy, qr, logo] = await Promise.all(
      [`./art/${p.id}.webp`, `./cards/${number(p.id)}.svg`, './favicon.svg'].map(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
      }),
    );
    if (last !== currentReport || page !== 'result') return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    const wash = ctx.createLinearGradient(0, 0, 0, 1350);
    wash.addColorStop(0, p.tint);
    wash.addColorStop(0.86, 'white');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1080, 1440);
    function text(label, x, y, size, weight = 600, color = '#13274a', align = 'center') {
      ctx.font = `${weight} ${size}px "PingFang SC","Microsoft YaHei",sans-serif`;
      ctx.textAlign = align;
      ctx.fillStyle = color;
      ctx.fillText(label, x, y, 966);
    }
    ctx.drawImage(logo, 60, 48, 78, 78);
    text(brand, 158, 105, 43, 800, undefined, 'left');
    text(`NO.${number(p.id)}   /   经典款`, 1018, 102, 32, 600, undefined, 'right');
    ctx.fillStyle = '#ffffff9e';
    ctx.beginPath();
    ctx.arc(540, 477, 301, 0, 2 * Math.PI);
    ctx.fill();
    ctx.drawImage(toy, 170, 69, 740, 740);
    text(p.name, 540, 901, 99, 900);
    text(`“${p.quote}”`, 540, 990, 51);
    text(p.badge + '徽章   ·   ' + p.code, 540, 1064, 32, 500, '#465979');
    ctx.fillStyle = '#e0e7ef';
    ctx.fillRect(60, 1117, 960, 2);
    text('测测你的股格', 64, 1230, 55, 800, '#2553db', 'left');
    text('扫码看角色出场，测测你的股格', 65, 1300, 33, 500, undefined, 'left');
    ctx.drawImage(qr, 770, 1129, 246, 246);
    text($('footer span').textContent, 540, 1400, 25, 400, '#53657e');
    const url = canvas.toDataURL('image/png');
    popup(
      `<img class="poster" alt="${p.name}分享卡"><div class="download"><a class="primary wide" download="${brand}-${number(p.id)}-${p.name}.png">下载角色卡</a><small>也可以长按图片保存</small></div>`,
    );
    modal.querySelector('img').src = url;
    modal.querySelector('a').href = url;
  } catch {
    toast('图片生成失败，请重新加载后再试');
  }
}

async function invite(person) {
  const text = person ? `我的股市人格是「${person.name}」。“${person.quote}”` : '24 道情境题，来测测你的股格！';
  const url = person ? `${site}cards/${number(person.id)}-${person.breed ? 'cat' : 'classic'}.html` : site;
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
  const p = appearance(currentResult.person);
  try {
    const [toy, qr] = await Promise.all(
      [portraitSrc(p), `./cards/${number(p.id)}${p.breed ? '-cat' : ''}.svg`].map(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image;
      }),
    );
    if (last !== currentReport || page !== 'result' || p.breed !== appearance(currentResult.person).breed) return;
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    const wash = ctx.createLinearGradient(0, 0, 0, 1350);
    wash.addColorStop(0, '#FBF8F2');
    wash.addColorStop(1, '#F0E9DE');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 1080, 1440);
    function text(label, x, y, size, weight = 600, color = '#142c49', align = 'left') {
      ctx.font = `${weight} ${size}px ${getComputedStyle(document.documentElement).getPropertyValue(weight > 500 ? '--serif' : '--sans')}`;
      ctx.textAlign = align;
      ctx.fillStyle = color;
      ctx.fillText(label, x, y, 966);
    }
    function rect(x, y, w, h, r) {
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
      else ctx.rect(x, y, w, h);
    }
    ctx.strokeStyle = '#c6a467';
    ctx.lineWidth = 3;
    rect(25, 25, 1030, 1390, 39);
    ctx.stroke();
    rect(814, 55, 192, 64, 32);
    ctx.stroke();
    text(brand, 70, 103, 45, 700);
    text('人格档案', 910, 98, 31, 500, '#86672f', 'center');
    const surface = ctx.createRadialGradient(540, 385, 90, 540, 410, 570);
    surface.addColorStop(0, '#fffdf3');
    surface.addColorStop(1, '#e8dfbe');
    ctx.fillStyle = surface;
    rect(65, 150, 950, 635, 40);
    ctx.fill();
    ctx.fillStyle = '#58441d25';
    ctx.beginPath();
    ctx.ellipse(540, 739, 188, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(toy, 224, 149, 632, 632);
    text(`NO.${number(p.id)}   ·   ${p.code}   ·   ${edition(p)}`, 69, 856, 35, 700, '#876b36');
    text(p.name, 65, 970, 94, 700);
    text(`「${p.quote}」`, 56, 1046, 40, 400, '#52677D');
    ctx.fillStyle = '#142c4933';
    ctx.fillRect(65, 1097, 950, 2);
    ctx.drawImage(qr, 66, 1122, 220, 220);
    text('扫码测测你的股格', 320, 1214, 43, 700);
    text('24 道情境题 · 约 3 分钟', 320, 1281, 34, 400, '#52677D');
    text($('footer span').textContent, 540, 1383, 27, 400, '#52677d', 'center');
    const url = canvas.toDataURL('image/png');
    popup(
      `<img class="poster" alt="${p.name}分享卡"><div class="modal-bar"><a class="btn btn-primary" download="${brand}-${number(p.id)}-${p.name}.png">保存图片</a>${btn('close', '关闭')}</div><p class="modal-note">1080 × 1440 · 也可以长按图片保存</p>`,
      'poster-dialog',
    );
    modal.querySelector('img').src = url;
    modal.querySelector('a').href = url;
  } catch {
    toast('图片生成失败，请重新加载后再试');
  }
}

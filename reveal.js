// Shared by the private settlement and the public character preview.
// Only the private caller supplies real answer counts and dimension scores.
let cancelReveal;
// A small 2D point set for WebGL-disabled phones and cold starts. Only sample
// opaque pixels, using the very same seal and final portrait shown on screen.
function flatParticles(seal, still) {
  const mask = document.createElement('canvas');
  mask.width = mask.height = 128;
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  function sample(source, side) {
    ctx.clearRect(0, 0, 128, 128);
    ctx.drawImage(source, 0, 0, 128, 128);
    const bytes = ctx.getImageData(0, 0, 128, 128).data;
    const pixels = [];
    for (let i = 0; i < 128 * 128; i++)
      if (bytes[i * 4 + 3] > 128)
        pixels.push([(((i % 128) + 0.5) / 128 - 0.5) * side, ((Math.floor(i / 128) + 0.5) / 128 - 0.5) * side]);
    return () => pixels[Math.floor(Math.random() * pixels.length)];
  }
  const source = sample(seal, 300),
    target = sample(still, 600);
  const points = Array.from({ length: 1900 }, () => [
    ...source(),
    ...target(),
    Math.random() * 6.28,
    60 + Math.random() * 210,
    1 + 2 * Math.random(),
  ]);
  return (c, t) => {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = '#ffd685';
    c.globalAlpha = Math.min(1, (t - 0.3) * 3, (3.6 - t) * 2) * 0.73;
    for (const [x, y, u, v, a, r, w] of points) {
      const release = smooth(0.3 + w * 0.12, 1.4 + w * 0.1, t);
      const gather = smooth(1.52 + a * 0.07, 2.65 + a * 0.08, t);
      const turn = a + t * 2 + r * 0.007;
      const sx = x + (Math.cos(turn) * r - x) * release;
      const sy = y + (Math.sin(turn) * r * 0.72 - y) * release;
      c.fillRect(300 + sx + (u - sx) * gather, 300 + sy + (v - sy) * gather, w, w);
    }
    c.restore();
  };
}
function smooth(a, b, t) {
  const n = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return n * n * (3 - 2 * n);
}
function revealCharacter(person, { scores = [], answered, onFinish } = {}) {
  cancelReveal?.();
  if (noMotion()) return onFinish?.();
  const modal = document.createElement('dialog');
  modal.className = 'reveal';
  modal.setAttribute('aria-label', '股格揭晓');
  const number = String(person.id).padStart(3, '0');
  const summary = scores
    .map(([label, score]) => `<span>${label} <b>${score === null ? '—' : score + '%'}</b></span>`)
    .join('');
  modal.innerHTML = `
    <button class="reveal-skip" autofocus>跳过</button>
    <div class="reveal-inner">
      <p class="reveal-eb">股格研究所 · ${answered ? '盘后结算' : '人格档案'}</p>
      <div class="reveal-stage" aria-hidden="true">
        <canvas></canvas>
        <img class="reveal-still" src="${portraitSrc(person)}" alt="">
      </div>
      <div class="reveal-copy" aria-live="polite">
        <div class="rv-step"><p class="reveal-title">${answered ? '正在汇总本次作答' : '即将揭晓'}</p>
          <p class="reveal-sub">${answered ? `${answered} 道情境题 · 作答已完成` : (person.breed ? '盘中有猫' : '经典款') + ' · NO.' + number}</p></div>
        <div class="rv-step rv-analysis" hidden><p class="reveal-title">${answered ? '四维倾向' : '角色徽章点亮中'}</p>
          <div class="rv-scores">${summary || person.badge + ' · 专属徽章'}</div></div>
        <div class="rv-step rv-name" hidden><span class="rv-no">NO.${number} · ${person.code}${person.breed ? ' · '+person.breed : ''}</span>
          <p class="reveal-title">${person.name}</p><p class="reveal-sub">「${person.quote}」 · ${person.badge}徽章</p></div>
      </div>
    </div>`;
  const canvas = modal.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx || !modal.showModal) return onFinish?.();
  const size = Math.min(
    900,
    Math.round(Math.min(innerWidth, innerHeight * 0.62, 620) * Math.min(devicePixelRatio, 2)),
  );
  canvas.width = canvas.height = size;
  const steps = modal.querySelectorAll('.rv-step');
  const still = modal.querySelector('.reveal-still');
  document.body.append(modal);
  modal.showModal();
  let frame,
    viewer,
    fallback,
    start,
    closed = false;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  function cleanup() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(frame);
    clearTimeout(deadline);
    motionPreference.removeEventListener?.('change', finish);
    window.removeEventListener('pagehide', finish);
    viewer?.dispose();
    modal.close();
    modal.remove();
    cancelReveal = null;
  }
  function finish() {
    if (closed) return;
    cleanup();
    onFinish?.();
  }
  cancelReveal = cleanup;
  const deadline = setTimeout(finish, 7500);
  modal.querySelector('button').onclick = finish;
  modal.oncancel = finish;
  motionPreference.addEventListener?.('change', finish);
  window.addEventListener('pagehide', finish);

  // Warm up the shader once. A late network response must not restart the timeline.
  function prepareViewer() {
    if (closed || navigator.connection?.saveData) return;
    studio()
      .then((lib) => {
        // Once the 2D dissolve starts, finish in 2D. Never swap fields mid-flight.
        if (closed || (start && performance.now() - start > 300)) return;
        const before = performance.now();
        try {
           viewer = lib.create(person.id, Math.min(size, 720), !!person.breed);
          viewer.particles(0);
        } finally {
          // Keep the seal visible during first-use shader compilation.
          start += performance.now() - before;
        }
      })
      .catch(() => {
        viewer?.dispose();
        viewer = null;
      });
  }
  const seal = document.createElement('canvas');
  seal.width = seal.height = 384;
  const logo = seal.getContext('2d');
  logo.fillStyle = logo.strokeStyle = '#f5d494';
  logo.lineWidth = 4;
  logo.beginPath();
  if (logo.roundRect) logo.roundRect(12, 12, 360, 360, 84);
  else logo.rect(12, 12, 360, 360);
  logo.stroke();
  logo.beginPath();
  logo.arc(310, 72, 20, 0, Math.PI * 2);
  logo.fill();
  logo.font = `700 232px ${getComputedStyle(document.documentElement).getPropertyValue('--serif')}`;
  logo.textAlign = 'center';
  logo.textBaseline = 'middle';
  logo.fillText('股', 192, 192);
  still.onerror = finish;
  const chart = [
    0.62, 0.58, 0.49, 0.56, 0.61, 0.52, 0.48, 0.39, 0.42, 0.5, 0.52, 0.44, 0.41, 0.47, 0.38, 0.34, 0.42, 0.37, 0.3,
    0.33, 0.26,
  ];
  function draw(t) {
    ctx.setTransform(size / 600, 0, 0, size / 600, 0, 0);
    ctx.clearRect(0, 0, 600, 600);
    ctx.save();
    ctx.translate(300, 300);
    const storm = smooth(0.35, 1.55, t) * (1 - smooth(2.05, 3.45, t));
    ctx.globalAlpha = 0.38 * storm;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < chart.length - 1; i++) {
      const x = -266 + i * 28,
        y = 520 * (chart[i] - 0.42);
      const h = (chart[i + 1] - chart[i]) * 520;
      ctx.strokeStyle = ctx.fillStyle = h < 0 ? '#ffca72' : '#67c7bf';
      const rise = smooth(0.42 + i * 0.06, 1.1 + i * 0.06, t);
      ctx.fillRect(x - 6, y, 12, h * rise);
      ctx.beginPath();
      ctx.moveTo(x, y + (Math.min(h, 0) - 14) * rise);
      ctx.lineTo(x, y + (Math.max(h, 0) + 21) * rise);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.72 * storm;
    ctx.fillStyle = '#ffdc9e';
    ctx.font = '600 18px monospace';
    ctx.textAlign = 'center';
    scores.forEach(([, v], i) => {
      if (v !== null)
        ctx.fillText(
          v + '%',
          (i % 2 ? 1 : -1) * (198 + 22 * Math.sin(i + t)),
          (i < 2 ? -1 : 1) * 132 - 25 * (t - 1.6),
        );
    });
    // Dust and long exposure arcs also play if WebGL is unavailable.
    ctx.rotate(0.16 * t);
    for (let i = 0; i < 132; i++) {
      const a = i * 2.4 + t * (0.14 + (i % 7) * 0.05);
      const r = 106 + (i % 35) * 4.5 + 22 * storm;
      ctx.globalAlpha = (0.23 + 0.19 * Math.sin(i + t * 3)) * (1 - smooth(3.55, 4.5, t));
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, (i % 4) * 0.48 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.scale(1, 0.75);
    ctx.strokeStyle = '#ffcd80';
    for (let i = 0; i < 15; i++) {
      const a = t * (0.62 + (i % 3) * 0.31) + i * 2.39;
      ctx.globalAlpha = storm * (0.11 + (i % 4) * 0.045);
      ctx.beginPath();
      ctx.arc(0, 0, 142 + i * 8, a, a + 0.26 + (i % 6) * 0.22);
      ctx.stroke();
    }
    ctx.restore();
    if (t < 1.38) {
      ctx.save();
      ctx.globalAlpha = 1 - smooth(0.28, viewer ? 0.9 : 1.35, t);
      ctx.drawImage(seal, 150, 150, 300, 300);
      ctx.restore();
    }
    if (t >= 2.92 && t < (person.breed ? 4.45 : 3.95) && viewer) {
      ctx.save();
      ctx.globalAlpha = smooth(2.92, 3.57, t);
      const yaw = viewer.yaw - 0.22 * (1 - smooth(2.6, 3.68, t));
      const poseTime = person.breed && t>3.29 ? .72+3.1*smooth(3.29,4.29,t) : 4.3;
      ctx.drawImage(viewer.frame(poseTime, yaw), 0, 0, 600, 600);
      ctx.restore();
    }
    if (viewer && t < 3.86) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(viewer.particles(t), 0, 0, 600, 600);
      ctx.restore();
    } else if (!viewer && t > 0.3 && t < 3.6 && still.naturalWidth) {
      fallback ||= flatParticles(seal, still);
      fallback(ctx, t);
    }
    if(person.breed && !viewer){
      const [x,y]=catMotion(person.id,smooth(3.14,4.48,t));
      still.style.translate=`${x/4}% ${y/5}%`;
    }
    still.style.opacity = viewer ? (person.breed ? smooth(4.13,4.44,t) : smooth(3.7, 3.94, t)) : smooth(2.65, 3.44, t);
  }
  function tick(now) {
    if (closed) return;
    if (!start) {
      start = now;
      modal.classList.add('is-on');
      requestAnimationFrame(prepareViewer);
    }
    const t = Math.max(0, now - start) / 1000;
    if (t >= 4.65) return finish();
    const phase = t < 1.04 ? 0 : t < 3.18 ? 1 : 2;
    steps.forEach((el, i) => (el.hidden = i !== phase));
    try {
      draw(t);
    } catch {
      if (!viewer) return finish();
      viewer.dispose();
      viewer = null;
      ctx.reset?.();
    }
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
}

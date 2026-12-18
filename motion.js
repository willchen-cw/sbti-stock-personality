// Godot animation tracks and Three.js geometry load only on demand.
const studio = () => import('./art/viewer.js');
const portraitSrc = (p, view = 0) => {
  const suffix = view ? '-' + ['','front','side','back'][view] : '';
  const folder = p.breed ? 'cats/' : view ? 'views/' : '';
  return `./art/${folder}${p.id}${suffix}.webp`;
};
const stories = [
  ['等开盘信号', '看表，起跑！', 'clock'],
  ['拉开行情图', '补上关键趋势线', 'pencil'],
  ['翻到年报深处', '放大现金流细节', 'glass'],
  ['世界市场开盘', '转一圈，看看周期', 'orbit'],
  ['架起望远镜', '锁定观察区间', 'scope'],
  ['一枚硬币在打转', '先放进口袋', 'coin'],
  ['行情起起伏伏', '浇点水，等新叶', 'grow'],
  ['研报又摞高了', '举手，再问一个问题', 'pages'],
  ['下一波热点来了', '踩上浪板追浪', 'wave'],
  ['快赶上末班车了', '行情拐弯，探头再看', 'chase'],
  ['市场风向变了', '握紧自己的方向旗', 'wind'],
  ['持仓又有波动', '水晶手套，咔哒上锁', 'ice'],
  ['收盘时间到', '拿好奶茶，打卡下班', 'card'],
  ['行情提醒响起', '竖起耳朵听动静', 'bell'],
  ['收起行情提醒', '等一壶茶慢慢泡开', 'tea'],
  ['又发现一只新标的', '把星星贴到清单上', 'stars'],
];
let activeStory;
const noMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!noMotion() && !navigator.connection?.saveData) studio().catch(() => {});
function stopStory() {
  if (!activeStory) return;
  const { dialog, frame, deadline } = activeStory;
  activeStory = null;
  cancelAnimationFrame(frame);
  clearTimeout(deadline);
  dialog.viewer?.dispose();
  dialog.close();
  dialog.remove();
}
function reactToy(button) {
  const image = document.querySelector('.touchToy img');
  if (!image || noMotion() || image.getAnimations?.().length || !image.animate) return;
  image.animate(
    [
      { transform: 'none' },
      { transform: 'translateY(3%) rotate(-4deg) scaleY(.95)' },
      { transform: 'translateY(-3%) rotate(3deg)' },
      { transform: 'none' },
    ],
    { duration: 500 },
  );
  if (button.classList.contains('evidence'))
    button.animate([{ background: '#d6e7ff' }, { background: '#f6f8fc' }], 450);
}
function playStory(p) {
  stopStory();
  if (!p || noMotion()) return;
  const [intro, turn, scene] = p.breed ? [...catCast[p.id-1].slice(2), 'cat'] : stories[p.id - 1];
  const dialog = document.createElement('dialog');
  dialog.className = 'cinema';
  dialog.style.setProperty('--tint', p.tint || '#edf5ff');
  dialog.setAttribute('aria-label', '角色出场');
  dialog.innerHTML = `<div class="sceneTop">NO.${String(p.id).padStart(3, '0')}　/　${p.breed || '经典款'}<button autofocus>跳过 ›</button></div>
    <canvas width="960" height="752"></canvas>
    <div class="caption">${intro}</div><div class="finale"><strong>${p.name}</strong><span>✦ ${p.badge}徽章 ✦</span></div>`;
  const c = dialog.querySelector('canvas').getContext('2d');
  if (!c || !dialog.showModal) return;
  const still = new Image();
  still.src = portraitSrc(p);
  dialog.querySelector('canvas').style.background = `center/contain no-repeat url("${still.src}")`;
  document.body.append(dialog);
  try {
    dialog.showModal();
  } catch {
    dialog.remove();
    return;
  }
  const job = (activeStory = { dialog, deadline: setTimeout(stopStory, 3000) });
  dialog.querySelector('button').onclick = stopStory;
  dialog.oncancel = stopStory;
  const caption = dialog.querySelector('.caption');
  const ready = (img) => (img.decode ? img.decode() : Promise.reject());
  if(!navigator.connection?.saveData) studio().then(lib=>{
    if(activeStory!==job)return;
    try{
      const viewer=lib.create(p.id,Math.min(720, Math.ceil(dialog.clientWidth * devicePixelRatio)),!!p.breed);
      viewer.frame(0);
      dialog.viewer=viewer;
    }catch{
      // Keep the public card and its stage usable without WebGL.
    }
  }).catch(()=>{});
  ready(still)
    .then(() => {
      if (activeStory !== job) return;
      c.canvas.style.background = 'none';
      clearTimeout(job.deadline);
      const start = performance.now();
      const frame = (now) => {
        if (activeStory !== job) return;
        const seconds = (now - start) / 1000;
        if (seconds >= 4.3 || noMotion()) return stopStory();
        try {
          const time = Math.min(1, Math.max(0, (seconds - 0.35) / 2.85));
          paintStory(c, scene, time, seconds, dialog.viewer, still, p.id);
          if (seconds >= 3.15) dialog.classList.add('lit');
          else if (seconds > 1.8 && caption.textContent !== turn) caption.textContent = turn;
          job.frame = requestAnimationFrame(frame);
        } catch {
          stopStory();
        }
      };
      job.frame = requestAnimationFrame(frame);
    })
    .catch(() => {
      if (activeStory === job) stopStory();
    });
}
function paintStory(c, scene, t, s, viewer, still, id) {
  const ink = '#203e78',
    blue = '#346af6',
    gold = '#f4a823',
    mint = '#12a777',
    rose = '#ef6060',
    white = '#fff';
  const arc = (x, y, r, color, stroke = 0) => {
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    if (stroke) {
      c.strokeStyle = color;
      c.lineWidth = stroke;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  };
  const line = (color, w, ...xy) => {
    c.beginPath();
    c.strokeStyle = color;
    c.lineWidth = w;
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.stroke();
  };
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const spark = (x, y, r, color) => {
    line(color, r * 0.23, x - r, y, x + r, y);
    line(color, r * 0.23, x, y - r, x, y + r);
  };
  const pulse = Math.sin(Math.PI * t),
    beat = Math.sin(t * Math.PI * 6),
    a = Math.min(1, t * 1.8),
    b = Math.max(0, (t - 0.5) * 2);
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.clearRect(0, 0, 480, 376);
  c.lineCap = c.lineJoin = 'round';
  c.save();
  const zoom = 1 + 0.055 * Math.exp(-(((t - 0.56) * 10) ** 2));
  c.translate(240, 190);
  c.scale(zoom, zoom);
  c.translate(-240, -190);
  c.globalAlpha = 0.6;
  arc(240, 188, 140, white);
  c.globalAlpha = 0.17;
  for (let i = 0; i < 15; i++) {
    const x = 10 + 32 * i,
      y = 187 + 45 * Math.sin(i * 1.5 + s) + 42 * Math.cos(i * 0.43 + s);
    const color = i % 3 ? blue : mint;
    line(color, 2, x, y - 44, x, y + 44);
    rect(x - 7, y - 25, 14, 50, color);
  }
  c.globalAlpha = 1;
  c.save();
  c.translate(240, 331);
  c.scale(1, 0.13);
  arc(0, 0, 143, '#20396f26');
  arc(0, 0, 137, white, 5);
  c.restore();
  let x = 240,
    y = 0;
  c.globalAlpha = 1 - b;
  const price = (col = blue) => line(col, 5, 20, 240, 99, 127, 152, 208, 293, 103, 350, 155, 450, 58);
  switch (scene) {
    case 'cat':
      for(let j=0;j<6;j++){
        const side = j%2 ? 1 : -1;
        c.save();
        c.translate(240 + side*(164+12*Math.sin(j)), 300-j*43-27*t);
        c.rotate(side*.46);
        c.globalAlpha=.58*smooth(0,.17,t-j*.083)*(1-b);
        arc(0,0,10,white);
        for(let k=-1;k<=1;k++)arc(k*11,-17+Math.abs(k)*5,4.6,white);
        c.restore();
      }
      if(!viewer){
        const [dx,dy]=catMotion(id,t);
        x+=dx;
        y+=dy;
      }
      break;
    case 'clock':
      arc(99, 117, 47, white);
      arc(99, 117, 47, ink, 4);
      line(rose, 4, 99, 86, 99, 117, 99 + 35 * Math.sin(6 * a), 117 - 35 * Math.cos(6 * a));
      x -= 90 * pulse;
      y -= Math.abs(beat) * 19;
      if (a === 1) for (let j = 0; j < 5; j++) line(blue, 3, 42, 200 + j * 21, 102 + b * 143, 200 + j * 21);
      break;
    case 'pencil':
      rect(35, 80, 410, 186, white);
      c.save();
      c.beginPath();
      c.rect(35, 50, 410 * a, 240);
      c.clip();
      price();
      c.restore();
      line(gold, 6, 40, 259, 40 + 374 * b, 259 - 143 * b);
      break;
    case 'glass':
      rect(33, 92, 120, 160, white);
      for (let i = 0; i < 6; i++) rect(45, 109 + i * 21, 82 - i * 3, 6, ink);
      arc(89, 109 + 108 * a, 33, '#bfefff');
      arc(89, 109 + 108 * a, 33, gold, 7);
      line(mint, 6, 69, 126 + 108 * a, 85, 98 + 108 * a, 99, 119 + 108 * a, 111, 105 + 108 * a);
      x -= pulse * 38;
      break;
    case 'orbit':
      for (let j = 0; j < 3; j++) {
        const angle = t * 6 + j * 2.1;
        arc(240 + 171 * Math.cos(angle), 178 + 110 * Math.sin(angle), 18, [blue, gold, mint][j]);
      }
      c.beginPath();
      c.ellipse(240, 178, 171, 110, 0, 0, 7);
      c.strokeStyle = ink;
      c.lineWidth = 1;
      c.stroke();
      break;
    case 'scope':
      price();
      for (const delta of [0, 53]) {
        const focus = 182 + 144 * Math.sin(a * 4.7) + delta;
        arc(focus, 149, 34, '#8dbafa99');
        arc(focus, 149, 34, ink, 4);
        line(ink, 2, focus - 20, 149, focus + 20, 149);
      }
      break;
    case 'coin':
      for (let j = 0; j < 6; j++) {
        const cy = 293 - 17 * j - (1 - Math.min(a * 2, 1)) * j * 41;
        rect(53, cy, 85, 15, gold);
        rect(53, cy, 85, 3, white);
      }
      x += Math.sin(Math.PI * a) * 41;
      break;
    case 'grow':
      price('#b1bde0');
      for (let j = 0; j < 6; j++) arc(342 + j * 12, 67 + ((s * 96 + j * 53) % 150), 4, blue);
      line(mint, 8, 372, 290, 372, 289 - a * 122);
      for (const sign of [-1, 1]) {
        c.beginPath();
        c.ellipse(372 + sign * 19 * a, 287 - a * 129, 28 * a, 12 * a, -sign * 0.6, 0, 7);
        c.fillStyle = mint;
        c.fill();
      }
      break;
    case 'pages':
      for (let j = 0; j < 8; j++) {
        const cy = 282 - j * 16 - (1 - a) * j * 43;
        rect(41 + (j % 2) * 11, cy, 103, 13, j % 2 ? blue : white);
      }
      c.font = 'bold 67px Arial';
      c.fillStyle = ink;
      c.fillText('?', 76, 146 - 32 * a);
      break;
    case 'wave':
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < 45; k++) {
          const wave = 24 * Math.sin(k * 0.24 - s * 5 + j);
          rect(k * 11, 293 + wave + j * 28, 12, 88, j ? '#92e0ef' : blue);
        }
      x += beat * 46;
      y -= Math.abs(beat) * 48;
      break;
    case 'chase':
      x -= pulse * 60;
      y -= Math.abs(beat) * 12;
      line(rose, 7, 18, 240, 109, 147, 174, 199, 310, 125, 382, 53, 382 + 56 * b, 53 + 132 * b);
      line(rose, 7, 367 + 56 * b, 78 + 118 * b, 382 + 56 * b, 53 + 132 * b, 400 + 50 * b, 73 + 93 * b);
      break;
    case 'wind':
      for (let j = 0; j < 11; j++) {
        const z = (j * 53 + s * 202) % 530;
        line(blue, 3, z - 88, 92 + 19 * j, z, 85 + 19 * j);
      }
      x += pulse * 19;
      break;
    case 'ice':
      price();
      for (let j = 0; j < 10; j++) {
        const k = j * 0.63;
        spark(240 + 174 * Math.cos(k), 178 + 122 * Math.sin(k), 15 * a, blue);
      }
      break;
    case 'card':
      rect(50, 122, 112, 112, ink);
      rect(58, 132, 96, 44, white);
      rect(58, 190, 96, 7, blue);
      rect(79, 71 + 99 * a, 52, 75, gold);
      rect(83, 82 + 99 * a, 44, 10, white);
      if (a === 1) line(mint, 9, 71, 165, 93, 191, 142, 126);
      x -= pulse * 52;
      break;
    case 'bell':
      for (let j = 0; j < 4; j++) arc(370, 103, (s * 72 + 18 * j) % 72, rose, 2);
      arc(370, 103, 21, rose);
      line(white, 5, 370, 92, 370, 105);
      arc(370, 114, 3, white);
      y -= Math.abs(beat) * 16;
      break;
    case 'tea':
      rect(60, 145 + 141 * a, 59, 99, ink);
      rect(65, 155 + 141 * a, 49, 72, blue);
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.moveTo(341 + j * 22, 241);
        c.bezierCurveTo(294 + j * 22, 183, 409 + j * 22, 149, 347 + 19 * j, 87 + beat * 13);
        c.strokeStyle = white;
        c.lineWidth = 7;
        c.stroke();
      }
      break;
    case 'stars':
      rect(326, 63, 109, 199, white);
      for (let j = 0; j < 5; j++) {
        rect(369, 83 + j * 36, 53, 6, ink);
        if (j < a * 5) spark(349, 85 + j * 36, 11, gold);
      }
      y -= pulse * 19;
      break;
  }
  c.globalAlpha = Math.min(1, s * 4);
  const size = 339;
  y += Math.max(0, 1 - s * 2) * 54;
  if(scene==='cat' && viewer && s<3.92){
    c.drawImage(viewer.frame(s), x - size / 2, y + 11, size, size);
    c.globalAlpha=smooth(3.55,3.92,s);
    if(s>3.55)c.drawImage(still,x-size/2,y+11,size,size);
  }else c.drawImage(scene!=='cat' && viewer && s < 3.72 ? viewer.frame(s) : still, x - size / 2, y + 11, size, size);
  if (t > 0.48 && t < 0.85) {
    const r = (t - 0.48) / 0.37;
    c.globalAlpha = 1 - r;
    arc(x, 185, 86 + 134 * r, white, 10 * (1 - r));
  }
  c.globalAlpha = 1;
  if (s > 2.8)
    for (let j = 0; j < 10; j++)
      spark(240 + 156 * Math.sin(j * 2.51), 186 + 134 * Math.cos(j * 2.51), 7 + 3 * Math.sin(s * 5 + j), gold);
  c.restore();
}
document.addEventListener(
  'error',
  (event) => {
    const img = event.target;
    if (!img.matches?.('img.toy') || img.hidden) return;
    img.hidden = true;
    const retry = document.createElement('button');
    retry.className = 'missing';
    retry.textContent = `${img.alt} · 重新加载`;
    retry.onclick = (e) => {
      e.stopPropagation();
      retry.remove();
      img.hidden = false;
      img.src = img.src;
    };
    img.after(retry);
  },
  true,
);
window.addEventListener('pagehide', stopStory);

function catMotion(id,t){
  const pulse=Math.sin(Math.PI*t)**2;
  const beat=Math.sin(t*Math.PI*4)*pulse;
  if([1,9,14].includes(id))return [beat*13,-36*pulse];
  if([3,5,8,10,13].includes(id))return [-14*pulse,8*pulse];
  if(id===15)return [0,4*beat];
  return [6*beat,-10*pulse];
}
function turntable(host, person) {
  const poster = host.querySelector('img');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dialog = host.closest('dialog');
  const note = host.querySelector('small');
  const buttons = host.querySelectorAll('[data-view]');
  let viewer,
    frame,
    from,
    pressed,
    rotation = 0,
    view = 0,
    dead = false;
  function cleanup() {
    dead = true;
    cancelAnimationFrame(frame);
    viewer?.dispose();
    viewer = null;
    canvas.remove();
    poster.style.visibility = '';
    note.hidden = true;
    dialog.removeEventListener('close', cleanup);
  }
  function draw() {
    if (!viewer || dead) return;
    try {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(viewer.frame(4.3, rotation), 0, 0);
      poster.style.visibility = 'hidden';
    } catch {
      cleanup();
    }
  }
  host.selectView = (n) => {
    view = n;
    if (!viewer) return;
    const target = [viewer.yaw, 0, Math.PI / 2, Math.PI][n];
    const start = rotation,
      diff = target - start;
    const distance = Math.atan2(Math.sin(diff), Math.cos(diff));
    const begin = performance.now();
    cancelAnimationFrame(frame);
    function ease(now) {
      const t = noMotion() ? 1 : Math.min(1, Math.max(0, (now - begin) / 420));
      rotation = start + distance * t * t * (3 - 2 * t);
      draw();
      if (!dead && t < 1) frame = requestAnimationFrame(ease);
    }
    ease(begin);
  };
  dialog.addEventListener('close', cleanup, { once: true });
  studio()
    .then((lib) => {
      if (dead || !host.isConnected || !dialog.open) return;
      const size = 600;
      viewer = lib.create(person.id, size, !!person.breed);
      canvas.height = canvas.width = size;
      canvas.className = 'turntable';
      canvas.setAttribute('aria-hidden', 'true');
      host.prepend(canvas);
      note.hidden = false;
      rotation = [viewer.yaw, 0, Math.PI / 2, Math.PI][view];
      draw();
    })
    .catch(cleanup);
  canvas.onpointerdown = (e) => {
    cancelAnimationFrame(frame);
    canvas.setPointerCapture(e.pointerId);
    from = e.clientX;
    pressed = rotation;
  };
  canvas.onpointermove = (e) => {
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
    rotation = pressed + ((e.clientX - from) * Math.PI * 2) / canvas.clientWidth;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  };
}

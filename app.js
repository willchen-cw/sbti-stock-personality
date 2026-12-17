const $ = (q) => document.querySelector(q);
const app = $('#app'),
  modal = $('#dialog');
const STORAGE = 'guge-v21';
const site = 'https://willchen-cw.github.io/sbti-stock-personality/';
const brand = $('.logo').textContent.trim();
const number = (n) => String(n).padStart(3, '0');
const paths = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  back: 'M20 12H4m7 7-7-7 7-7',
  next: 'm9 6 6 6-6 6',
  close: 'M6 6l12 12M6 18 18 6',
  check: 'm4 12 5 5L20 6',
  clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2',
  doc: 'M5 4h14v17H5zm4-2v4m6-4v4M9 11h6m-6 5h4',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  chart: 'M4 20V9m8 11V4m8 16v-7',
  trend: 'm3 16 6-7 4 4 8-9m-7 0h7v7',
  shield: 'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6',
  book: 'M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5Q16 3 12 6v14',
  search: 'M10 3a7 7 0 1 0 .01 0M15 15l6 6',
  bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',
  sprout: 'M12 21v-8Q10 5 2 6q0 8 10 7m0 4q1-9 10-9 0 9-10 9',
  save: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  share: 'M12 15V3m-5 5 5-5 5 5M6 10H3v11h18V10h-3',
  repeat: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  bell: 'M4 17q2-3 2-8a6 6 0 0 1 12 0q0 5 2 8zm6 3q2 3 4 0',
  flag: 'M5 22V4q4-2 7 0t7 0v10q-4 2-7 0t-7 0',
  cup: 'M3 6h14v8a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 8h2a3 3 0 0 1 0 6h-2M8 2v1m4-1v1',
  wallet: 'M20 7H4V5l13-3v5M4 7v13h16V7m0 5h-6v4h6',
  tree: 'M12 3a9 9 0 1 0 .01 0M12 7a5 5 0 1 0 .01 0M12 11v2',
  ribbon: 'M6 3h12v18l-6-4-6 4z',
  wave: 'M2 17q6 0 8-7t12-2q-6-1-5 4t5 5M3 21h18',
  lock: 'M4 10h16v11H4zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  ruler: 'M3 3v18h18zm5 11v3h3',
  globe: 'M12 2a10 10 0 1 0 .01 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  drink: 'M5 7h14l-2 14H7zm-2 0h18m-9 0 2-5h3M6 12h12',
};
const icon = (k) => `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const badgeIcon = (p) =>
  [
    'clock',
    'ruler',
    'book',
    'globe',
    'search',
    'wallet',
    'tree',
    'ribbon',
    'wave',
    'sprout',
    'flag',
    'lock',
    'drink',
    'bell',
    'cup',
    'star',
  ][p.id - 1];
const badge = (p) => `<span class="badge">${icon(badgeIcon(p))}${p.badge}徽章</span>`;
const btn = (action, text, cls = 'minor', extra = '') =>
  `<button class="${cls.replace(/^(primary|minor)\b/, (v) => (v === 'primary' ? 'btn btn-primary' : 'btn btn-ghost'))}" data-act="${action}" ${extra}>${text}</button>`;
const pic = (p) => `<img class="toy" src="./art/${p.id}.webp" alt="${p.name}公仔">`;
let toastTimer;
function toast(msg) {
  $('#toast').textContent = msg;
  $('#toast').classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('is-on'), 2600);
}
function popup(html, mode = '') {
  clearTimeout(autoTimer);
  modal.className = mode;
  modal.innerHTML = (mode ? '' : btn('close', icon('close'), 'x', 'aria-label="关闭"')) + html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.addEventListener('click', (event) => {
  if (event.target !== modal) return;
  const rect = modal.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  )
    modal.close();
});
const fresh = () => ({ draft: null, last: null, history: [], owned: [], earned: [], feedback: null });
let data = fresh(),
  memoryOnly = false;
const validReport = (d) => complete(d) && /^\d{4}-\d{2}-\d{2}$/.test(d.date);
const versioned = (d) => ({ bankVersion: '2.1', ruleVersion, ...d });
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE));
  if (saved) {
    if (Array.isArray(saved.owned)) data.owned = saved.owned.filter((i) => people[i - 1]?.id === i);
    if (Array.isArray(saved.earned))
      data.earned = saved.earned.filter((name) => awards.some((a) => a[1] === name));
    if (validReport(saved.last)) data.last = versioned(saved.last);
    if (Array.isArray(saved.history)) data.history = saved.history.filter(validReport).map(versioned);
    if (valid(saved.draft)) data.draft = versioned(saved.draft);
    if ((saved.last && !data.last) || (saved.draft && !data.draft)) toast('答卷版本不兼容，请重新开始测试');
    data.feedback = saved.feedback;
  }
} catch {
  toast('无法读取本机记录，可以重新开始测试');
}
function save() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify(data));
  } catch {
    memoryOnly = true;
    toast('本机存储不可用，关闭后可能无法续答');
  }
}
let page = '',
  autoTimer,
  firstVisit = true,
  reveal = false,
  currentReport = null,
  currentResult = null;
function go(route) {
  clearTimeout(autoTimer);
  modal.close();
  if (location.hash === '#' + route) render();
  else location.hash = route;
}
function cards(list) {
  return `<div class="lineup-grid">${list
    .map(
      (p) => `<button class="lcard character" data-act="profile" data-id="${p.id}" style="--tone:${p.tint}">
    <span class="lcard-art">${pic(p)}</span>
    <span class="lcard-meta"><span class="lcard-no">NO.${number(p.id)}</span>
    <strong>${p.name}</strong><span class="lcard-badge">${p.badge} · ${data.owned.includes(p.id) ? '已点亮' : '待点亮'}</span></span>
    </button>`,
    )
    .join('')}</div>`;
}
function home() {
  const p = people[9];
  const saved = data.draft && count(data.draft) > 0;
  return `<section class="view-home"><div class="wrap">
    <div class="hero"><div class="hero-copy">
      <p class="eyebrow"><span class="dot"></span>收盘后的研究所 · 第 01 期</p>
      <h1 class="hero-title">测测你的<br><span class="hl">股格</span></h1>
      <p class="lede">来自股市的 24 道情境题。看看行情起落的时候，你更常成为哪一种人。</p>
      <ul class="meta"><li>24 道情境题</li><li>约 3 分钟</li><li>免登录 · 记录只存本机</li></ul>
      <div class="cta-row">${btn(data.draft ? 'resume' : 'start', (saved ? '继续测试' : '开始测试') + icon('arrow'), 'primary')}
      ${btn('lineup', '看看 16 款人格')}</div>
      <div class="quick">${saved ? btn('reset', '清空本次作答，重新开始', 'textbtn') : ''}
      ${data.last ? btn('report', '查看上次报告', 'textbtn') : ''}</div>
    </div>
    <div class="hero-stage">
      <button class="stage" data-act="profile" data-id="10" aria-label="查看天选韭菜">${pic(p)}</button>
      <div class="float-chip chip-a"><span class="chip-no">NO.010</span><strong>${p.name}</strong></div>
      <div class="float-chip chip-b"><span class="emblem-dot"></span>${p.badge} · 专属徽章</div>
    </div></div>
    <section class="lineup" id="lineup"><div class="lineup-head"><h2>首期阵容</h2><p>16 款人格 · 精选 4 款</p><a href="#gallery" class="linkbtn">完整图鉴 →</a></div>
    ${cards([10, 7, 12, 3].map((i) => people[i - 1]))}</section>
    </div></section>`;
}
function gallery(mine) {
  const list = mine ? data.owned.map((id) => people[id - 1]) : people;
  return `<section class="wrap collection"><h1>${mine ? '我的收藏' : '股市人格图鉴'}</h1>
    <div class="sectionHead"><p>${mine ? '完成测试后，专属角色卡会自动收藏在这台设备。' : '选择角色，看看它的交易习惯和专属徽章。'}</p>
    <a href="#${mine ? 'gallery' : 'mine'}">${mine ? '查看图鉴' : `本机已获得 ${data.owned.length} / 16`}${icon('next')}</a></div>
    ${mine && data.last ? `<div class="row">${btn('report', '查看上次报告 ' + icon('next'), 'textBtn')}${data.history.length ? btn('history', '历史报告') : ''}</div>` : ''}
    ${list.length ? cards(list) : `<div class="empty panel">${pic(people[9])}<h2>还没有获得角色卡</h2>${btn(data.draft ? 'resume' : 'start', data.draft ? '继续测试' : '开始测试', 'primary')}</div>`}
    ${
      mine
        ? `<article class="panel achievements"><h2>行为成就　${data.earned.length} / ${awards.length}</h2>
    <div class="tokens">${awards.map(([, name]) => `<span class="${data.earned.includes(name) ? 'unlocked' : ''}">${icon(data.earned.includes(name) ? 'star' : 'lock')}${name}</span>`).join('')}</div></article>`
        : ''
    }
    </section>`;
}
function profile(p) {
  popup(`<div class="portrait" style="--tint:${p.tint}">${pic(p)}
    <small hidden>左右拖动 · 360° 查看</small>
    <div class="views">${['展示', '正面', '侧面', '背面'].map((label, i) => btn('rotate', label, '', `data-id="${p.id}" data-view="${i}" aria-pressed="${!i}"`)).join('')}</div></div>
    <div class="bio"><small>NO.${number(p.id)}　·　经典款　·　${data.owned.includes(p.id) ? '本机已获得' : '未获得'}</small>
    <div class="sectionHead"><h2>${p.name}</h2>${badge(p)}</div>
    <b>“${p.quote}”</b><p>${p.description}</p>${traits(p)}
    ${btn('play', icon('repeat') + '重新播放', 'textBtn', `data-id="${p.id}"`)}
    ${btn(data.draft ? 'resume' : 'start', data.draft ? '继续我的测试' : '测测我的股格', 'primary wide')}</div>`);
  if (window.turntable) turntable(modal.querySelector('.portrait'), p);
  if (window.playStory) playStory(p);
}
function traits(p) {
  return `<dl class="profile">${[
    ['优势', p.strength],
    ['常见风险', p.risk],
    ['一条提醒', p.tip],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('')}</dl>`;
}
function setup(d) {
  return `<section class="shell"><a class="back" href="#quiz">${icon('back')} 返回答题</a>
    <div class="panel setup"><span class="kicker">测试前的小猜想</span>
    <h1>你觉得自己是哪种投资者？</h1><p>先选一个最像你的。这个猜想不会影响计分。</p>
    <div class="choices">${ideals
      .map(([name, copy, , symbol], i) =>
        btn(
          'ideal',
          `<span class="square">${icon(symbol)}</span><span><b>${name}</b><small>${copy}</small></span>${icon('check')}`,
          'choice',
          `data-id="${i}" aria-pressed="${d.ideal === i}"`,
        ),
      )
      .join('')}</div>
    ${btn('begin', '继续作答 ' + icon('arrow'), 'primary wide', d.ideal === null ? 'disabled' : '')}</div>
    <p class="note">从 48 道题中抽取 24 道，每题的选项独立打乱。</p></section>`;
}
const count = (d) => d.rows.filter((r) => r.answer !== null).length;
function quiz(d) {
  return `<section class="quiz-wrap">
    <div class="quiz-top"><div class="quiz-bar">
      ${btn('exit', icon('close'), 'strip-x', 'aria-label="退出测试"')}
      <div class="strip-chart d-chart" aria-hidden="true"><div class="bullrun">
        <div class="br-rails">${['#D36B55', '#D9A145', '#4E8F7E', '#5D7FA8'].map((color) => `<span class="br-rail" style="--c:${color}"><i></i></span>`).join('')}</div>
        <img class="br-bull" src="./bull.svg" alt="">
      </div></div>
      <span class="strip-prog" role="status"><b></b><span>/ ${LENGTH}</span></span>
    </div></div>
    <article class="qcard" tabindex="-1"></article>
    <button class="finish-banner" data-act="submit" hidden>
      <span class="fb-ico">${icon('trend')}</span><span class="fb-text">可返回上一题改答案 · 或直接点<b>「查看结果」</b></span>
      <span class="fb-time"></span><span class="fb-go">${icon('arrow')}</span>
    </button>
    <div class="quiz-actions">${btn('prev', '上一题')}
      <div class="quiz-next-wrap"><p class="quiz-hint"></p>
      ${btn('next', `<span></span>${icon('arrow')}`, 'primary', 'disabled')}</div>
    </div>
    <div class="quiz-links">${btn('sheet', icon('grid') + ' 答题卡', 'linkbtn')}<small>${memoryOnly ? '关闭后可能丢失' : '进度自动保存在本机'}</small>
      <a href="#setup" class="linkbtn">自评对比（可选）</a></div>
    <p class="kbd-hint">键盘：<kbd>1</kbd>–<kbd>4</kbd> 选择 · <kbd>Enter</kbd> 下一题</p>
  </section>`;
}
function updateQuestion() {
  const d = data.draft,
    r = d.rows[d.current],
    q = questionFor(d, r.id);
  const card = $('.qcard');
  card.innerHTML = `<p class="q-scene">情境 ${String(d.current + 1).padStart(2, '0')} · ${q.context}</p><h1 class="q-title">${q.text}</h1>
    <div class="opts" role="group" aria-label="选择答案">
    ${r.order
      .map((id, i) =>
        btn(
          'answer',
          `<span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${q.options[id].text}</span>
    <span class="opt-check">${icon('check')}</span>`,
          'opt',
          `data-id="${id}" aria-pressed="${id === r.answer}"`,
        ),
      )
      .join('')}</div>`;
  card.classList.remove('is-swap');
  void card.offsetWidth;
  card.classList.add('is-swap');
  $('.strip-prog b').textContent = d.current + 1;
  $('.strip-prog').setAttribute('aria-label', `第 ${d.current + 1} 题，共 ${LENGTH} 题`);
  $('[data-act=prev]').textContent = d.current ? '上一题' : '返回首页';
  $('[data-act=next] span').textContent = d.current === LENGTH - 1 ? '查看结果' : '下一题';
  updateProgress();
}
function updateProgress() {
  const d = data.draft,
    last = d.current === LENGTH - 1,
    done = last && complete(d);
  $('[data-act=next]').disabled = d.rows[d.current].answer === null;
  const hint = $('.quiz-hint');
  hint.hidden = done;
  hint.textContent = last ? '选好后可查看结果 · 也可以返回改答' : '选好后自动进入下一题 · 可返回上一题改答';
  const banner = $('.finish-banner');
  const show = banner.hidden && done;
  banner.hidden = !done;
  if (show) {
    const sec = Math.max(1, Math.round((Date.now() - d.startedAt) / 1000));
    const elapsed = d.startedAt ? ` · 用时 ${sec >= 60 ? Math.floor(sec / 60) + ' 分 ' : ''}${sec % 60} 秒` : '';
    $('.fb-time').textContent = `已答 ${count(d)} / ${LENGTH}${elapsed}`;
    requestAnimationFrame(() =>
      banner.scrollIntoView({ block: 'nearest', behavior: noMotion() ? 'auto' : 'smooth' }),
    );
  }
  const pct = done ? '100%' : `${((d.current + 0.5) * 100) / LENGTH}%`;
  $('.br-bull').style.left = `clamp(38px,${pct},calc(100% - 35px))`;
  document.querySelectorAll('.br-rail i').forEach((el) => (el.style.width = pct));
}
function exitQuiz() {
  const n = count(data.draft);
  popup(
    `<div class="dialog-card"><span class="dialog-mark">${icon('back')}</span>
    <p class="dialog-eb">退出测试</p><h2 class="dialog-title" id="exitTitle">${n ? `已答 ${n} 题，先退出？` : '先退出本次测试？'}</h2>
    <p class="dialog-text">${n ? `已答的 ${n} 题会先留着，回到首页后点「继续测试」可以接着答。` : '还没有作答。退出后会回到首页，随时可以重新开始。'}</p>
    <p class="dialog-note">${memoryOnly ? '当前浏览器限制保存，关闭页面后可能无法恢复。' : '进度只保存在这台设备上。'}</p>
    <div class="dialog-actions">${btn('close', '继续作答', 'primary')}${btn('leave', '退出到首页')}</div></div>`,
    'exit-dialog',
  );
}
function advance() {
  clearTimeout(autoTimer);
  const d = data.draft;
  if (page !== 'quiz' || !d || modal.open || d.rows[d.current].answer === null) return;
  if (d.current < LENGTH - 1) return jump(d.current + 1);
  const missing = d.rows.findIndex((r) => r.answer === null);
  if (missing < 0) return submit();
  jump(missing);
  toast(`还有题目未作答，已定位到第 ${missing + 1} 题`);
}
function sheet() {
  const d = data.draft;
  const missing = d.rows.flatMap((r, i) => (r.answer === null ? [i + 1] : []));
  popup(`<section class="sheet"><h2>答题卡</h2><p>已答 ${count(d)} / 24　·　点击题号查看或修改</p>
    <div class="slots">${d.rows.map((r, i) => btn('jump', `${i + 1}${r.answer === null ? '' : icon('check')}`, `${r.answer === null ? '' : 'done'} ${i === d.current ? 'current' : ''}`, `data-id="${i}" aria-label="第${i + 1}题，${r.answer === null ? '未答' : '已答'}"`)).join('')}</div>
    <p>${missing.length ? `还有 ${missing.length} 题未答　${missing.join('、')}` : '已全部答完，确认后生成你的股格报告。'}</p>
    ${missing.length ? btn('jump', '去补答', 'primary wide', `data-id="${missing[0] - 1}"`) : btn('submit', '确认提交', 'primary wide')}</section>`);
}
function radar(metrics) {
  if (metrics.some(([, v]) => v === null)) return '<p>本次线索较少，可展开查看各项数据。</p>';
  const pos = (i, r) => [170 + r * Math.sin((i * Math.PI * 2) / 9), 157 - r * Math.cos((i * Math.PI * 2) / 9)];
  const polygon = (f) => `<polygon points="${metrics.map((m, i) => pos(i, f(m)).join(',')).join(' ')}"/>`;
  return `<svg class="radar" viewBox="0 0 340 315" role="img" aria-label="九项行为倾向雷达图">
    <g fill="#f6f9ff" stroke="#d1def8">${[98, 73, 49, 24].map((n) => polygon(() => n)).join('')}
    ${metrics.map((_, i) => `<path d="M170 157L${pos(i, 98)}"/>`).join('')}</g>
    <g stroke="#285be4" stroke-width="2" fill="#477cff44">${polygon(([, p]) => p * 0.98)}</g>
    ${metrics
      .map(([k, p], i) => {
        const [x, y] = pos(i, 131),
          [cx, cy] = pos(i, p * 0.98);
        return `<circle cx="${cx}" cy="${cy}" r="3" fill="#2354de"/><text x="${x}" y="${y}" text-anchor="middle">${k}<tspan x="${x}" dy="16" fill="#2052d7">${p}%</tspan></text>`;
      })
      .join('')}</svg>`;
}
function report() {
  const result = (currentResult ||= evaluateForm(currentReport));
  const { person: p, medals, metrics, comparison, dimensions, evidence } = result;
  const no = number(p.id);
  return `<section class="wrap result-wrap">
    <article class="result-hero">
      <div class="res-stage">
        <span class="res-watermark" aria-hidden="true">${no}</span>
        ${btn('react', pic(p), 'stage stage-sm touchToy', 'aria-label="和角色互动"')}
        <span class="res-badge-pill"><i class="emblem-dot"></i>${p.badge} · 专属徽章</span>
      </div>
      <div class="res-info">
        <p class="eyebrow"><span class="dot"></span>NO.${no} · ${p.code} · 经典款</p>
        <h1 class="res-name">${p.name}</h1><p class="res-quote">「${p.quote}」</p>
        <p class="res-concl">${p.summary}</p>
        <div class="res-actions">${btn('poster', '保存角色卡', 'primary')}${btn('invite', '邀请好友测一测')}</div>
        <div class="more">${btn('share', icon('share') + '分享角色卡', 'textBtn')}${btn('play', icon('repeat') + '播放角色动画', 'textBtn', `data-id="${p.id}"`)}</div>
        <p class="res-note">${currentReport.date} · 这份报告仅保存在本机</p>
      </div>
    </article>
    <section class="panel"><div class="sec-head"><h2>为什么是我</h2><p>根据本次 ${currentReport.rows.length} 次选择</p></div>
      <div class="why-list">${
        evidence
          .map(
            (
              e,
            ) => `<button class="why-row evidence" data-act="react" data-question="${e.id}" data-option="${e.answer}">
        <span class="why-scene"><b>${e.q.context.split('/ ')[1]}</b>情境 ${String(e.index + 1).padStart(2, '0')} · ${e.q.context.split(' /')[0]}</span>
        <span><span class="why-pick">${e.opt.text}</span></span>
        <span class="why-note">${e.why}</span>
        <span class="source-text">${e.q.text}</span>
      </button>`,
          )
          .join('') || '<p>本次线索较少</p>'
      }</div>
      ${comparison ? `<details><summary>自评对比 · ${ideals[currentReport.ideal][0]}</summary><p>${comparison}</p></details>` : ''}
    </section>
    <div class="result-grid">
      <section class="panel"><div class="sec-head"><h2>四维倾向</h2><p>${p.code}</p></div>
      <div class="bars">${dimensions
        .map(({ left, right, percent }, i) => {
          if (percent === null) return `<p>${left} / ${right} · 本次线索较少</p>`;
          const flip = i === 1 || i === 2,
            value = flip ? percent : 100 - percent;
          return `<div class="bar-row"><div class="bar-head"><span><b>${flip ? right : left}</b><i class="pct">${value}%</i></span><span><i class="pct">${100 - value}%</i><b>${flip ? left : right}</b></span></div>
          <div class="bar-track"><i class="bar-fill" data-width="${value}"></i></div></div>`;
        })
        .join('')}</div>
      <p class="panel-note">根据本次作答计算，百分比表示行为倾向，不预测股票涨跌。</p>
      <details><summary>查看九项行为数据</summary>${radar(metrics)}
        ${metrics.map(([k, v]) => `<div class="metric">${k}<strong>${v === null ? '本次线索较少' : v + '%'}</strong></div>`).join('')}</details>
      </section>
      <section class="panel"><div class="sec-head"><h2>行为侧写</h2><p>优势 · 风险 · 提醒</p></div>
        <p class="description">${p.description}</p>${traits(p)}
      </section>
    </div>
    <section class="panel collect">
      <div class="badge-wrap"><div class="badge-emblem">${icon(badgeIcon(p))}</div>
        <div><p class="mini-label">专属徽章</p><p class="badge-name">${p.badge}</p><p class="badge-sub">随角色一同点亮 · 不重复计数</p></div></div>
      <div class="collect-divider"></div>
      <div class="collect-right"><p class="mini-label">本机收藏</p>
        <a href="#mine" class="collect-row"><strong>${data.owned.length}</strong><span>/ 16</span>
          <span class="collect-dots">${people.map((role) => `<i class="${data.owned.includes(role.id) ? 'on' : ''}"></i>`).join('')}</span></a>
        <p class="badge-sub">${medals.length ? '本次成就 · ' + medals.join('、') : '记录只保存在这台设备'}</p>
      </div>
    </section>
    ${currentReport === data.last ? `<section class="feedback"><p>这份报告像你吗？</p><div class="pills">${['像我', '部分像我', '不太像我'].map((t, i) => btn('rate', t, 'pill', `data-id="${i}" aria-pressed="${i === data.feedback}"`)).join('')}</div></section>` : ''}
    <div class="result-foot">${btn('restart', '再测一次')}<a href="#gallery" class="btn btn-ghost">查看其他人格</a></div>
    <p class="disclaimer">${$('footer span').textContent}</p>
  </section>`;
}

function enterReport() {
  app.classList.add('result-enter');
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      document.querySelectorAll('.bar-fill').forEach((el) => (el.style.width = el.dataset.width + '%'));
    }),
  );
}
function settlement() {
  if (noMotion()) return enterReport();
  const { person: p, dimensions } = currentResult;
  const bars = dimensions
    .map(({ percent }, i) => {
      const v = i === 1 || i === 2 ? percent : 100 - percent;
      return `${['研究', '进攻', '短线', '章法'][i]} <b>${percent === null ? '—' : v + '%'}</b>`;
    })
    .join(' · ');
  const dialog = document.createElement('dialog');
  dialog.className = 'reveal is-run';
  dialog.setAttribute('aria-label', '盘后结算');
  dialog.innerHTML = `<button class="reveal-skip" autofocus>跳过</button><div class="reveal-inner" aria-live="polite">
    <p class="reveal-eb">${brand} · 盘后结算</p>
    <div class="rv-step rv-sum"><p class="reveal-title">正在汇总本次作答<span class="dots">…</span></p>
      <div class="reveal-bar"><span></span></div><p class="reveal-sub">核对作答 → 计算四维 → 匹配档案</p></div>
    <div class="rv-step rv-analysis" hidden><p class="reveal-title">结算完毕，先看要点</p><ul class="rv-list">
      <li style="--d:.05s"><span class="rv-k">作答</span><span class="rv-v"><b>${count(currentReport)}</b> / ${LENGTH} 题已作答，无漏答</span></li>
      <li style="--d:.28s"><span class="rv-k">四维倾向</span><span class="rv-v">${bars}</span></li>
      <li style="--d:.52s"><span class="rv-k">匹配</span><span class="rv-v">${p.code}<span class="arrow">→</span>NO.${number(p.id)} <b>${p.name}</b></span></li>
      </ul><p class="reveal-sub">以上均由本次选择实时计算 · 可随时跳过</p></div>
    <div class="rv-step rv-name" hidden><p class="reveal-title"><span class="rv-no">NO.${number(p.id)} · ${p.code}</span>${p.name}</p>
      <p class="reveal-sub">「${p.quote}」 · 专属徽章「${p.badge}」</p></div>
    </div>`;
  document.body.append(dialog);
  dialog.showModal();
  const steps = dialog.querySelectorAll('.rv-step');
  const timers = [1050, 2550, 3950].map((ms, i) =>
    setTimeout(() => {
      steps[i].hidden = true;
      if (steps[i + 1]) steps[i + 1].hidden = false;
      else finish();
    }, ms),
  );
  function finish() {
    timers.forEach(clearTimeout);
    dialog.close();
    dialog.remove();
    if (page === 'result') enterReport();
  }
  dialog.querySelector('button').onclick = finish;
  dialog.oncancel = finish;
  dialog.onclose = () => {
    timers.forEach(clearTimeout);
    dialog.remove();
  };
  requestAnimationFrame(() => dialog.classList.add('is-on'));
}
function render() {
  clearTimeout(autoTimer);
  $('.reveal')?.close();
  app.classList.remove('result-enter');
  if (window.stopStory) stopStory();
  modal.close();
  const d = data.draft;
  page = location.hash.slice(1) || 'home';
  const past = page.match(/^report-(\d+)$/);
  const target = past ? data.history[Number(past[1])] : data.last;
  if (past && target) page = 'result';
  if (currentReport !== target) {
    currentReport = target;
    currentResult = null;
  }
  if ((page === 'quiz' || page === 'setup') && !d) page = data.last ? 'result' : 'home';
  if (page === 'result' && !data.last) page = 'home';
  const screens = {
    home,
    gallery: () => gallery(false),
    mine: () => gallery(true),
    setup: () => setup(d),
    quiz: () => quiz(d),
    result: report,
  };
  if (!Object.prototype.hasOwnProperty.call(screens, page)) page = 'home';
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('active', a.hash === '#' + page));
  app.innerHTML = screens[page]();
  app.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  document.title =
    brand +
    ' · ' +
    {
      home: '测测你的股格',
      gallery: '人格图鉴',
      mine: '我的收藏',
      result: '我的股格报告',
      quiz: '股市人格测试',
      setup: '开始测试',
    }[page];
  if (page === 'home' && firstVisit) app.querySelector('.stage').classList.add('welcome');
  if (page === 'quiz') updateQuestion();
  if (page === 'result') reveal ? settlement() : enterReport();
  firstVisit = false;
  reveal = false;
}
function start() {
  data.draft = newDraft();
  data.draft.startedAt = Date.now();
  save();
  go('quiz');
}
function reset() {
  if (!data.draft) return start();
  popup(`<div class="sheet"><h2>重新开始测试？</h2><p>将清除未完成的答卷，重新抽取 24 道题。上次报告和收藏会保留。</p>
  <div class="row">${btn('close', '取消')}${btn('start', '重新开始', 'primary')}</div></div>`);
}
function select(act, id) {
  const d = data.draft;
  if (act === 'answer') {
    clearTimeout(autoTimer);
    d.rows[d.current].answer = id;
    updateProgress();
    const position = d.current;
    if (position < LENGTH - 1)
      autoTimer = setTimeout(
        () => {
          if (data.draft === d && d.current === position && !document.hidden) advance();
        },
        noMotion() ? 160 : 430,
      );
  } else {
    d.ideal = id;
    $('[data-act="begin"]').disabled = false;
  }
  document
    .querySelectorAll('.choice,.opt')
    .forEach((el) => el.setAttribute('aria-pressed', String(+el.dataset.id === id)));
  save();
}
function jump(id) {
  clearTimeout(autoTimer);
  if (id < 0) return go('home');
  if (id === LENGTH) return sheet();
  modal.close();
  data.draft.current = id;
  save();
  updateQuestion();
  $('.qcard').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function submit() {
  if (!data.draft) return;
  if (!complete(data.draft)) return sheet();
  currentResult = evaluateForm(data.draft);
  const { person, medals } = currentResult;
  const today = new Date();
  if (data.last) data.history.push(data.last);
  data.last = {
    ...data.draft,
    date: [today.getFullYear(), today.getMonth() + 1, today.getDate()]
      .map((n) => String(n).padStart(2, '0'))
      .join('-'),
  };
  data.feedback = null;
  data.draft = null;
  data.owned = [...new Set([...data.owned, person.id])];
  data.earned = [...new Set([...data.earned, ...medals])];
  save();
  modal.close();
  currentReport = data.last;
  reveal = true;
  history.replaceState(null, '', '#result');
  render();
}
function privacy() {
  popup(`<section class="sheet"><h2>本机数据与说明</h2>
    <p>股格研究所是一款娱乐自测。48 道题按情境组成 24 组，每组随机抽 1 道。每次提交后，依据你的选择生成行为报告。</p>
    <p>无需登录。草稿、历次报告、收藏与反馈只保存在当前浏览器，直到你清除数据。更换设备或清理浏览器数据后无法恢复。角色链接只含公开编号和款式。</p>
    <p>本网站使用 GitHub Pages 提供静态资源，访问记录按 <a href="https://docs.github.com/zh/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub 隐私声明</a>处理。调用系统分享时，你可以选择接收人和平台。</p>
    <p>${$('footer span').textContent}</p>${btn('clear', '清除本机记录')}</section>`);
}
document.addEventListener('click', (e) => {
  if (page === 'quiz' && e.target.closest('a')) clearTimeout(autoTimer);
  if (page === 'quiz' && e.target.closest('.topbar a')) {
    e.preventDefault();
    exitQuiz();
    return;
  }
  const button = e.target.closest('[data-act]');
  if (!button) return;
  const { act, id, view } = button.dataset;
  const i = Number(id);
  switch (act) {
    case 'exit':
      exitQuiz();
      break;
    case 'leave':
      go('home');
      toast('进度已保留，可从首页继续测试');
      break;
    case 'lineup':
      if (page === 'quiz') exitQuiz();
      else if (page === 'home') $('#lineup').scrollIntoView({ behavior: noMotion() ? 'auto' : 'smooth' });
      else go('gallery');
      break;
    case 'history':
      popup(
        `<div class="sheet"><h2>本机历史报告</h2>${data.history
          .map((r, k) => btn('past', r.date + '　' + evaluateForm(r).person.name, 'minor wide', `data-id="${k}"`))
          .reverse()
          .join('')}</div>`,
      );
      break;
    case 'past':
      go('report-' + i);
      break;
    case 'play':
      if (window.playStory) playStory(people[i - 1]);
      break;
    case 'react':
      if (button.classList.contains('evidence'))
        button.setAttribute('aria-expanded', button.getAttribute('aria-expanded') !== 'true');
      if (window.reactToy) reactToy(button);
      break;
    case 'share':
      invite(currentResult.person);
      break;
    case 'profile':
      profile(people[i - 1]);
      break;
    case 'rotate':
      modal.querySelector('.portrait').selectView?.(+view);
      modal.querySelector('.toy').src = +view
        ? `./art/views/${i}-${['', 'front', 'side', 'back'][view]}.webp`
        : `./art/${i}.webp`;
      modal.querySelectorAll('.views button').forEach((b) => b.setAttribute('aria-pressed', String(button === b)));
      break;
    case 'close':
      modal.close();
      break;
    case 'restart':
    case 'reset':
      reset();
      break;
    case 'start':
      start();
      break;
    case 'resume':
      {
        const missing = data.draft.rows.findIndex((r) => r.answer === null);
        data.draft.current = missing === -1 ? LENGTH - 1 : missing;
        save();
        go('quiz');
      }
      break;
    case 'ideal':
    case 'answer':
      select(act, i);
      break;
    case 'begin':
      go('quiz');
      break;
    case 'next':
      advance();
      break;
    case 'prev':
      jump(data.draft.current - 1);
      break;
    case 'jump':
      jump(i);
      break;
    case 'sheet':
      sheet();
      break;
    case 'submit':
      submit();
      break;
    case 'report':
      go('result');
      break;
    case 'poster':
      poster();
      break;
    case 'invite':
      invite();
      break;
    case 'privacy':
      privacy();
      break;
    case 'clear':
      popup(
        `<div class="sheet"><h2>确认删除全部记录？</h2><p>清除草稿、报告、收藏和反馈后无法恢复。</p><div class="row">${btn('close', '取消')}${btn('purge', '确认清除', 'primary')}</div></div>`,
      );
      break;
    case 'purge':
      data = fresh();
      go('home');
      try {
        localStorage.removeItem(STORAGE);
      } catch {
        toast('浏览器限制存储，未能清除本机记录');
      }
      break;
    case 'rate':
      data.feedback = i;
      save();
      document
        .querySelectorAll('.pills button')
        .forEach((b) => b.setAttribute('aria-pressed', String(button === b)));
      toast('已记录在本机，谢谢反馈');
      break;
  }
});
document.addEventListener('keydown', (e) => {
  if (page !== 'quiz' || modal.open || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    exitQuiz();
  } else if (e.key === 'Enter' && !e.target.closest('a,button:not(.opt)')) {
    e.preventDefault();
    advance();
  } else if (/^[1-4]$/.test(e.key)) {
    select('answer', data.draft.rows[data.draft.current].order[+e.key - 1]);
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(autoTimer);
});
window.addEventListener('hashchange', render);
render();

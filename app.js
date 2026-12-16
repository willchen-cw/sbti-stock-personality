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
const icon = (k) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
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
  `<button class="${cls}" data-act="${action}" ${extra}>${text}</button>`;
const pic = (p) => `<img class="toy" src="./art/${p.id}.webp" alt="${p.name}公仔">`;
let toastTimer;
function toast(msg) {
  $('#toast').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('#toast').textContent = ''), 3200);
}
function popup(html) {
  modal.innerHTML = `${btn('close', icon('close'), 'x', 'aria-label="关闭"')}${html}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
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
  firstVisit = true,
  reveal = false,
  currentReport = null,
  currentResult = null;
function go(route) {
  modal.close();
  if (location.hash === '#' + route) render();
  else location.hash = route;
}
function cards(list) {
  return `<div class="deck">${list
    .map(
      (p) => `
    <button class="character" data-act="profile" data-id="${p.id}" style="--tint:${p.tint}">
      <span class="serial">NO.${number(p.id)}</span>
      ${data.owned.includes(p.id) ? `<span class="obtained">${icon('check')}已获得</span>` : ''}
      ${pic(p)}
      <span class="cardBase"><strong>${p.name}</strong>${icon('next')}</span>
    </button>`,
    )
    .join('')}</div>`;
}
function home() {
  return `<section class="hero"><div class="wrap heroInner">
    <div class="intro">
      <span class="eyebrow">${icon('trend')} 股市人格趣味测试</span>
      <h1>测测你的<em>股格<svg viewBox="0 0 180 18" aria-hidden="true"><path d="M4 15Q92 -5 175 10" fill="none" stroke="#ffbc37" stroke-width="7" stroke-linecap="round"/></svg></em></h1>
      <p>有人研究公司，有人研究主力，<br>还有人每天研究自己什么时候能回本。</p>
      <div class="info"><span>${icon('doc')}24 道情境题</span><span>${icon('clock')}约 3 分钟</span><span>${icon('grid')}16 种人格</span></div>
      <div class="row">${data.draft ? btn('resume', '继续测试 ' + icon('arrow'), 'primary big') + btn('reset', '重新开始', 'textBtn') : btn('start', '开始测试 ' + icon('arrow'), 'primary big')}
      ${data.last ? btn('report', '上次报告', 'textBtn') : ''}</div>
    </div>
    <div class="stage" aria-label="复利老龟、天选韭菜与钻石手">
      <svg class="graph" viewBox="0 0 690 380" aria-hidden="true">
        <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#84b7ff" stop-opacity=".32"/><stop offset="1" stop-color="#adcaff" stop-opacity="0"/></linearGradient></defs>
        <path fill="url(#fade)" d="M15 266 116 160 165 196 235 119 386 195 472 99 522 135 630 35V378H15Z"/>
        <path d="M15 266 116 160 165 196 235 119 386 195 472 99 522 135 630 35m-51 0h51v51" fill="none" stroke="#95bdf9" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
      </svg>
      <div class="base"></div>
      ${[7, 12, 10].map((id) => `<div class="figure f${id}">${pic(people[id - 1])}</div>`).join('')}
      <i class="coin c1">¥</i><i class="coin c2">¥</i>
      <i class="spark a"></i><i class="spark b"></i><i class="spark c"></i>
    </div></div></section>
    <section class="wrap preview"><div class="sectionHead"><h2>股市人格图鉴</h2><a href="#gallery">查看全部 16 种 ${icon('next')}</a></div>
    ${cards([10, 1, 6, 7, 12].map((id) => people[id - 1]))}</section>`;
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
  return `<dl>${[
    ['优势', p.strength],
    ['风险', p.risk],
    ['提醒', p.tip],
  ]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
    .join('')}</dl>`;
}
function setup(d) {
  return `<section class="shell"><a class="back" href="#home">${icon('back')} 返回首页</a>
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
    ${btn('begin', '进入测试 ' + icon('arrow'), 'primary wide', d.ideal === null ? 'disabled' : '')}</div>
    <p class="note">从 48 道题中抽取 24 道，每题的选项独立打乱。</p></section>`;
}
const count = (d) => d.rows.filter((r) => r.answer !== null).length;
function quiz(d) {
  const r = d.rows[d.current],
    q = questionFor(d, r.id),
    n = count(d);
  return `<section class="shell quiz"><div class="sectionHead">
    <b>第 ${d.current + 1} 题 <small>/ 共 ${LENGTH} 题</small></b>
    ${btn('sheet', icon('grid') + ' 答题卡', 'textBtn')}</div>
    <progress value="${n}" max="${LENGTH}"></progress>
    <article class="panel question"><span class="kicker">${q.context}</span>
    <h1>${q.text}</h1>
    <div class="answers">${r.order
      .map((id, i) =>
        btn(
          'answer',
          `<span class="letter">${'ABCD'[i]}</span>${q.options[id].text}${icon('check')}`,
          'choice',
          `data-id="${id}" aria-pressed="${id === r.answer}"`,
        ),
      )
      .join('')}</div>
    <div class="sectionHead controls">
      ${btn('prev', icon('back') + (d.current ? '上一题' : '返回自评'))}
      ${btn('next', d.current === LENGTH - 1 ? '检查答题卡' : '下一题 ' + icon('arrow'), 'primary')}
    </div></article>
    <p class="note"><span id="done">已答 ${n} 题</span>　·　${memoryOnly ? '仅本次有效，关闭后可能丢失' : '进度自动保存在本机'}</p></section>`;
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
  return `<section class="wrap report">
   <div class="sectionHead"><h2>我的股格报告</h2>${btn('restart', icon('repeat') + ' 再测一次', 'textBtn')}</div>
   <article class="resultHero panel" style="--tint:${p.tint}">
     <div class="resultArt">${btn('react', pic(p), 'touchToy', 'aria-label="和角色互动"')}</div><div class="resultText">
     <small>NO.${number(p.id)}　·　经典款　/　${currentReport.date}</small>
     <div class="row"><h1>${p.name}</h1>${badge(p)}</div><strong>${p.summary}</strong><p>“${p.quote}”</p>
     <div class="row">${btn('poster', icon('save') + '保存角色卡', 'primary')}${btn('share', icon('share') + '分享角色卡')}</div>
     <div class="row more">${btn('play', icon('repeat') + '重新播放', 'textBtn', `data-id="${p.id}"`)}${btn('invite', '邀请朋友测试', 'textBtn')}</div>
     </div>
   </article>
   <p class="note">${$('footer span').textContent}</p>
    <div class="reportGrid"><article class="panel"><h2>为什么是我？</h2><p>${p.description}</p>
      ${evidence.map((e) => `<button class="evidence" data-act="react" data-question="${e.id}" data-option="${e.answer}"><small>第 ${e.index + 1} 题　${e.q.context.split('/ ')[1]}</small><span>${e.q.text}</span><b>“${e.opt.text}”</b><span>${e.why}</span></button>`).join('') || '<p>本次线索较少</p>'}
      <small>题库 ${currentReport.bankVersion} · 评分规则 ${currentReport.ruleVersion}</small>
      <details open><summary>我以为的自己 · ${ideals[currentReport.ideal][0]}</summary><p>本次作答的我 · ${p.name}</p><p>${comparison}</p></details></article>
     <article class="panel"><h2>行为倾向</h2>${radar(metrics)}
     <small>百分比反映这次答题的倾向，与收益和人群排名无关。</small>
     <details><summary>查看九项行为数据</summary>
        ${metrics.map(([k, v]) => `<div class="metric">${k}<strong>${v === null ? '本次线索较少' : v + '%'}</strong></div>`).join('')}
     </details>
     <details><summary>查看四维分类依据 · ${p.code}</summary>
        ${dimensions.map(({ left, right, percent }) => (percent === null ? `<p>${left} / ${right} 本次线索较少</p>` : `<p>${left} ${100 - percent}%　/　${right} ${percent}%${percent === 50 ? '（均衡）' : ''}</p>`)).join('')}
       <small>得分按每侧可得分校准。平分时参考该维度权重最高的情境选择。</small>
     </details></article>
     <article class="panel"><h2>交易习惯小结</h2>${traits(p)}</article>
     <article class="panel"><h2>专属徽章与成就</h2><div class="tokens">${badge(p)}
      ${medals.map((m) => `<span class="unlocked">${icon('star')}${m}</span>`).join('')}</div><p>本机已收藏 ${data.owned.length} / 16 款</p>
     <a class="textBtn" href="#gallery">查看其他人格 ${icon('next')}</a></article>
    </div>${currentReport === data.last ? `<div class="rating"><b>这份报告像你吗？</b>${['像我', '部分像我', '不太像我'].map((t, i) => btn('rate', t, 'minor', `data-id="${i}" aria-pressed="${i === data.feedback}"`)).join('')}</div>` : ''}
  </section>`;
}
function render() {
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
  if (page === 'quiz' && d.ideal === null) page = 'setup';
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
  if (page === 'result' && reveal && window.playStory) playStory(currentResult.person);
  firstVisit = false;
  reveal = false;
}
function start() {
  data.draft = newDraft();
  save();
  go('setup');
}
function reset() {
  if (!data.draft) return start();
  popup(`<div class="sheet"><h2>重新开始测试？</h2><p>将清除未完成的答卷，重新抽取 24 道题。上次报告和收藏会保留。</p>
  <div class="row">${btn('close', '取消')}${btn('start', '重新开始', 'primary')}</div></div>`);
}
function select(act, id) {
  const d = data.draft;
  if (act === 'answer') {
    d.rows[d.current].answer = id;
    $('#done').textContent = `已答 ${count(d)} 题`;
    $('progress').value = count(d);
  } else {
    d.ideal = id;
    $('[data-act="begin"]').disabled = false;
  }
  document
    .querySelectorAll('.choice')
    .forEach((el) => el.setAttribute('aria-pressed', String(+el.dataset.id === id)));
  save();
}
function jump(id) {
  if (id < 0) return go('setup');
  if (id === LENGTH) return sheet();
  data.draft.current = id;
  save();
  render();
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
  const button = e.target.closest('[data-act]');
  if (!button) return;
  const { act, id, view } = button.dataset;
  const i = Number(id);
  switch (act) {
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
      go(data.draft.ideal === null ? 'setup' : 'quiz');
      break;
    case 'ideal':
    case 'answer':
      select(act, i);
      break;
    case 'begin':
      go('quiz');
      break;
    case 'next':
      jump(data.draft.current + 1);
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
        .querySelectorAll('.rating button')
        .forEach((b) => b.setAttribute('aria-pressed', String(button === b)));
      toast('已记录在本机，谢谢反馈');
      break;
  }
});
document.addEventListener('keydown', (e) => {
  if (page === 'quiz' && !modal.open && /^[1-4]$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
    select('answer', data.draft.rows[data.draft.current].order[+e.key - 1]);
  }
});
window.addEventListener('hashchange', render);
render();

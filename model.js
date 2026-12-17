const people = [
  [
    'RASD',
    '趋势猎手',
    '表盘',
    'DCEAFF',
    '一旦信号出现，反应就快过闹钟。',
    '我只等计划里的那一刻。',
    '你偏爱有依据的短线机会，既能迅速行动，也愿意及时退出。',
    '能把复杂信息整理成行动条件',
    '连胜时容易高估判断的把握',
    '把最可能看错的地方也记在计划里。',
  ],
  [
    'RASE',
    '画线大师',
    '三角尺',
    'ECE4FF',
    '图上十条线，心里还有第十一条。',
    '我再画最后一条！',
    '你喜欢从走势里找规律，盘中一个新信号就可能改变原来的判断。',
    '善于识别变化，乐于钻研',
    '临时增加的指标容易互相打架',
    '复盘时标一下哪些线是事先画的。',
  ],
  [
    'RALD',
    '价值捕手',
    '年报',
    'FFF0CF',
    '喜欢把一家公司读成一本连载。',
    '下期财报，准时见。',
    '你重视经营数据，愿意给自己的长期判断较多时间和资金。',
    '研究深入，愿意耐心验证',
    '容易过于集中在熟悉的公司上',
    '列出三条会推翻原判断的新信息。',
  ],
  [
    'RALE',
    '满仓经济学家',
    '经纬线',
    'E0EAF5',
    '从行业周期聊到今晚的菜价。',
    '再给我的逻辑一点时间。',
    '你喜欢把消息串成一个长期故事，遇到波动也会积极寻找解释。',
    '能从宏观变化看到行业联系',
    '容易只收集支持原观点的证据',
    '下次多读一份结论相反的报告。',
  ],
  [
    'RCSD',
    '耐心猎人',
    '镜筒',
    'D6F4EF',
    '等了三个月，出手只要三分钟。',
    '今天没有合适的，就下班。',
    '你习惯观察后再做短期决定，出手前通常想好了边界。',
    '能忍住无计划的尝试',
    '等待完美条件也会消耗精力',
    '给观察清单设个复盘日期。',
  ],
  [
    'RCSE',
    '一毛钱战神',
    '零钱包',
    'FFEDD3',
    '一有浮盈，就想装进口袋。',
    '今天的奶茶有着落了。',
    '你重视资金安全和即时反馈，常在短期波动中改变退出时间。',
    '善于察觉风险',
    '对浮盈变化太敏感，容易频繁操作',
    '记一周交易成本，看看奶茶花在了哪儿。',
  ],
  [
    'RCLD',
    '复利老龟',
    '年轮',
    'DCF3E7',
    '别人追风口，你在等小树长高。',
    '慢慢来，树又不会跑。',
    '你看重长期变化和可验证的信息，更习惯用自己的节奏做决定。',
    '耐心充足，不容易被热点打乱',
    '熟悉的判断也可能过时',
    '给每个长期判断留一个重新检查的日子。',
  ],
  [
    'RCLE',
    '研究型股民',
    '书签',
    'F7E6DC',
    '看完一百份资料，又打开了新标签页。',
    '就差最后一个确认。',
    '你做长期决定前常反复核实资料，一点疑虑也值得多看几页。',
    '愿意从细节中发现问题',
    '可能被越来越多的资料困住',
    '先列出真正影响判断的三个问题。',
  ],
  [
    'FASD',
    '热点冲浪手',
    '浪尖',
    'FFE5CD',
    '浪来了敢冲，浪退了也能收板。',
    '下一道浪再见。',
    '你愿意跟随市场热度，偏爱快速反馈，也有自己的行动节奏。',
    '反应灵活，切换快',
    '容易低估热门方向的拥挤程度',
    '记录一次主动错过的机会和当时的理由。',
  ],
  [
    'FASE',
    '天选韭菜',
    '新芽',
    'E5F6CB',
    '行情一热，最怕自己还没上车。',
    '这次我就看一眼！',
    '你对新机会兴致十足，短期波动容易让你临时改变计划。',
    '行动力强，很快就能注意到新变化',
    '怕错过的心情有时会盖过原来的理由',
    '除了它在涨，我还看到了什么？先写下一句答案。',
  ],
  [
    'FALD',
    '信念派队长',
    '旗帜',
    'FFE1DE',
    '认准了方向，风再大也举着旗。',
    '山顶见，我带了干粮。',
    '你更相信自己对未来的直觉，愿意为一个大方向等待很久。',
    '有主见，也有耐心',
    '容易忽略与信念冲突的变化',
    '把信念拆成几件可以验证的小事。',
  ],
  [
    'FALE',
    '钻石手',
    '晶锁',
    'DDEFFF',
    '本来想做个短线，后来成了股东。',
    '时间久了，都是老朋友。',
    '你愿意承担波动，也可能因为不甘心而悄悄延长持有期限。',
    '遇到波动仍能保留耐心',
    '成本价可能牵着判断走',
    '暂时遮住成本价，再写一次现在的持有理由。',
  ],
  [
    'FCSD',
    '摸鱼小散',
    '吸管杯',
    'D8F3FF',
    '看行情讲效率，收盘准时下班。',
    '我的奶茶还没凉。',
    '你喜欢小范围参与短期变化，也愿意为生活留出空间。',
    '懂得控制参与程度',
    '随手做的小决定容易忘记复盘',
    '下次收盘前用一分钟记一下今天的决定。',
  ],
  [
    'FCSE',
    '惊弓小鹿',
    '铃铛',
    'FFE3EE',
    '手机一响，耳朵先竖起来。',
    '刚才是谁的提醒？',
    '你对风险很敏感，短期价格变化常常牵动你的心情。',
    '谨慎，善于发现异常',
    '频繁确认反而会增加紧张感',
    '把真正需要关注的变化列出来，给提示音也放个假。',
  ],
  [
    'FCLD',
    '佛系股东',
    '茶盏',
    'F7ECD8',
    '行情有涨有跌，茶要趁热喝。',
    '收盘了吗？再泡一杯。',
    '你喜欢轻松参与，短期消息通常不会改变长期节奏。',
    '能给情绪留出空间',
    '间隔太久可能错过重要信息',
    '给重要公告安排一个固定的阅读时间。',
  ],
  [
    'FCLE',
    '自选股观察员',
    '星标',
    'EAE4FF',
    '自选里很果断，实盘前再想想。',
    '这只我很早就收藏了。',
    '你喜欢观察和等待，面对实际波动时又常重新考虑先前的想法。',
    '乐于观察，风险暴露相对克制',
    '容易只记得自己错过的上涨',
    '把看对和看错的记录放在同一页。',
  ],
].map(([code, name, badge, tint, summary, quote, description, strength, risk, tip], i) => ({
  id: i + 1,
  code,
  name,
  badge,
  tint: '#' + tint,
  summary,
  quote,
  description,
  strength,
  risk,
  tip,
}));

const ideals = [
  ['价值投资者', '好公司，拿得住', 'RL', 'book'],
  ['短线高手', '快准狠，不恋战', 'AS', 'bolt'],
  ['趋势交易者', '跟着信号走', 'SD', 'trend'],
  ['稳健理财者', '更看重安全感', 'CD', 'shield'],
  ['潜力股猎人', '别人未见，我已发现', 'RA', 'search'],
  ['纯纯的韭菜', '先给自己点个赞', 'FASE', 'sprout'],
];
const awards = [
  ['chase', '追高战神', 3],
  ['hold', '荣誉股东', 3],
  ['screen', '分时图守夜人', 2],
  ['research', '公告考古学家', 5],
  ['heavy', '重仓体验官', 4],
  ['review', '复盘笔记王', 3],
  ['forum', '股吧观察员', 2],
  ['discipline', '计划执行官', 4],
  ['dip', '抄底永动机', 2],
  ['watch', '空仓观察员', 3],
  ['optimism', '乐观发电机', 3],
  ['stop', '止损执行官', 2],
];
const axes = [
  ['RF', '理性分析', '直觉判断'],
  ['CA', '谨慎防守', '积极进攻'],
  ['LS', '长期持有', '短线交易'],
  ['DE', '纪律执行', '情绪驱动'],
];
const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const bankVersion = '2.2',
  ruleVersion = '2.1';
function newDraft() {
  return {
    bankVersion,
    ruleVersion,
    ideal: null,
    current: 0,
    rows: Array.from({ length: LENGTH }, (_, i) => ({
      id: i + (Math.random() < 0.5 ? 0 : LENGTH),
      order: shuffle([0, 1, 2, 3]),
      answer: null,
    })),
  };
}
function valid(d) {
  return (
    d &&
    [undefined, '2.1', bankVersion].includes(d.bankVersion) &&
    [undefined, ruleVersion].includes(d.ruleVersion) &&
    Array.isArray(d.rows) &&
    d.rows.length === LENGTH &&
    d.rows.every(
      (r) =>
        r &&
        Number.isInteger(r.id) &&
        questions[r.id] &&
        Array.isArray(r.order) &&
        [...r.order].sort().join(',') === '0,1,2,3' &&
        r.order.every(Number.isInteger) &&
        (r.answer === null || r.order.includes(r.answer)),
    ) &&
    new Set(d.rows.map((r) => r.id % LENGTH)).size === LENGTH &&
    Number.isInteger(d.current) &&
    !!d.rows[d.current] &&
    (d.ideal === null || (Number.isInteger(d.ideal) && !!ideals[d.ideal]))
  );
}
function complete(d) {
  return valid(d) && d.rows.every((r) => r.answer !== null);
}

// Normalize each pole by the available points in this form, including when
// calculating a tie break. Never use presentation order to decide a type.
function evaluateForm(d) {
  if (!complete(d)) throw Error('请先完成答题');
  const max = {},
    raw = {},
    tags = {};
  const rows = d.rows
    .map(({ id, answer }, index) => {
      const q = questionFor(d, id),
        opt = q.options[answer];
      for (const key of 'RFCALSDE') {
        max[key] = (max[key] || 0) + Math.max(...q.options.map((o) => o.scores[key] || 0));
        raw[key] = (raw[key] || 0) + (opt.scores[key] || 0);
      }
      opt.tags.forEach((k) => (tags[k] = (tags[k] || 0) + 1));
      return { q, opt, index, id, answer, pair: id % LENGTH };
    })
    .sort((a, b) => a.pair - b.pair);
  const dimensions = axes.map(([keys, left, right]) => {
    const [l, r] = keys,
      a = raw[l] * max[r],
      b = raw[r] * max[l];
    const strongest = rows
      .map(({ opt: { scores: s } }) => (s[l] || 0) - (s[r] || 0))
      .reduce((v, k) => (Math.abs(k) > Math.abs(v) ? k : v), 0);
    const letter = (a - b || strongest) >= 0 ? l : r;
    return { left, right, letter, percent: a + b ? Math.round((100 * b) / (a + b)) : null };
  });
  const code = dimensions.map((x) => x.letter).join('');
  const person = people.find((p) => p.code === code);
  const medals = awards.filter(([k, , min]) => tags[k] >= min).map(([, label]) => label);
  // Each secondary observation is measured only across scenarios that offer it.
  const frequency = (label, keys, slots) => {
    const eligible = rows.filter(({ q, pair }) =>
      slots ? slots.includes(pair + 1) : q.options.some((o) => keys.some((k) => o.tags.includes(k))),
    );
    const hits = eligible.filter(({ opt }) => keys.some((k) => opt.tags.includes(k))).length;
    return [label, eligible.length >= 2 ? Math.round((100 * hits) / eligible.length) : null];
  };
  const [risk, term, mood] = dimensions.slice(1).map((a) => a.percent);
  const metrics = [
    ['风险偏好', risk],
    frequency('追涨倾向', ['chase']),
    frequency('止损纪律', ['stop']),
    frequency('持仓耐心', ['hold', 'discipline', 'research'], [5, 13, 16, 24]),
    frequency('交易频率倾向', ['hotspot', 'trend', 'chase', 'revenge'], [2, 3, 6, 10, 12, 13, 19, 23]),
    frequency('消息依赖', ['rumor', 'forum'], [4, 8, 15, 18]),
    ['情绪波动', mood],
    frequency('独立判断', ['research', 'review', 'discipline'], [1, 3, 4, 8, 11, 15, 18, 22]),
    ['长期倾向', term === null ? null : 100 - term],
  ];
  const traits = {
    R: '核对信息',
    F: '凭直觉判断',
    A: '主动把握机会',
    C: '留出安全空间',
    S: '关注短期变化',
    L: '等待长期表现',
    D: '遵守计划',
    E: '随行情调整',
  };
  const reasons = {
    chase: '行情加速会缩短你的观察时间，你更愿意先参与再观察。',
    heavy: '看好一个机会时，你倾向于把更多资金集中在这次判断上。',
    regret: '之前的价格或错过的机会，会影响你下一步的决定。',
    research: '你愿意为核实信息多花一些时间，再做下一步判断。',
    stop: '你会用提前设定的条件决定何时停下来。',
    small: '你会通过缩小单次投入给后面的调整留出余地。',
    trend: '你会把成交量和价格变化当作行动的确认信号。',
    watch: '面对不确定性，你愿意等一等，即使可能错过这次机会。',
    dip: '价格回落会提高你的参与意愿，你更关注成本的变化。',
    review: '你会回看做决定的过程，也会检查判断依据是否需要修改。',
    discipline: '短期行情发生变化时，你仍倾向于照原先的约定行动。',
    forum: '你会主动参考其他人的解读，用来补充自己的观察。',
    rumor: '熟人或外部消息会影响你的参与时机。',
    screen: '你需要频繁查看行情，及时了解短时间内的变化。',
    hold: '和迅速换方向相比，你更愿意再给原来的选择一些时间。',
    hotspot: '你会关注资金和讨论热度的转移，寻找下一个活跃方向。',
    panic: '价格波动会很快传到你的心情上，影响你愿意承担的风险。',
    optimism: '一段顺利的表现容易让你对接下来的机会更有期待。',
    revenge: '上一笔的结果会影响你对下一次机会的投入意愿。',
  };
  const evidence = rows
    .map((row) => {
      const letters = [...code].filter((k) => row.opt.scores[k]);
      const weight = letters.reduce((total, k) => total + row.opt.scores[k], 0);
      return {
        ...row,
        weight,
        why:
          row.opt.tags.map((k) => reasons[k]).find(Boolean) ||
          `这个选择体现了你倾向于${letters
            .map((k) => traits[k])
            .slice(0, 2)
            .join('、')}。`,
      };
    })
    .filter((e) => e.weight >= 3)
    .sort((a, b) => b.weight - a.weight)
    .filter((e, i, items) => items.findIndex((a) => a.why === e.why) === i)
    .slice(0, 3);
  const expected = [...(ideals[d.ideal]?.[2] || '')];
  const mismatch = expected.find((k) => !code.includes(k));
  const different = dimensions.find((x, i) => axes[i][0].includes(mismatch));
  const comparison = !expected.length
    ? ''
    : mismatch
      ? `你期待自己更能${traits[mismatch]}，这次的选择更倾向于${traits[different.letter]}。`
      : `你很了解自己。${expected.map((k) => traits[k]).join('、')}，在你的选择里都能看出来。`;
  return { person, dimensions, medals, metrics, evidence, comparison };
}

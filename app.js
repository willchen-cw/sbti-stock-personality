const o = (text, scores, tags = []) => ({ text, scores, tags });

const questions = [
  {
    context: "09:47 / 盘中异动",
    text: "你重仓的股票五分钟内从涨 3% 跳水到跌 7%，此时你会？",
    options: [
      o("先查公告和新闻，判断下跌原因再决定", { R: 3, C: 1, D: 1 }, ["research"]),
      o("触发预设止损，按计划直接卖出", { R: 1, C: 2, S: 1, D: 3 }, ["stop"]),
      o("机会难得，趁打折赶紧补仓", { F: 1, A: 3, L: 1, E: 1 }, ["dip", "heavy"]),
      o("关闭软件，只要我不看就没有亏", { F: 2, L: 2, E: 3 }, ["ostrich", "hold"])
    ]
  },
  {
    context: "09:25 / 集合竞价",
    text: "一只你关注很久的股票突然高开 8%，市场情绪火热，你的第一反应是？",
    options: [
      o("重新计算风险收益比，高开太多就放弃", { R: 3, C: 2, D: 1 }, ["research"]),
      o("先买一小笔，确认趋势后再加仓", { R: 1, A: 1, S: 2, D: 2 }, ["trend"]),
      o("再不上车就晚了，直接追进去", { F: 2, A: 3, S: 2, E: 2 }, ["chase", "heavy"]),
      o("看它涨一天，等回调再说", { C: 3, L: 1, D: 1 }, ["watch"])
    ]
  },
  {
    context: "10:32 / 卖飞现场",
    text: "昨天刚卖出的股票，今天一字涨停。你会怎么处理这份痛苦？",
    options: [
      o("交易计划已经完成，和我没关系", { R: 2, C: 1, D: 3 }, ["discipline"]),
      o("复盘卖出逻辑，看看系统是否需要调整", { R: 3, D: 2 }, ["research", "review"]),
      o("等开板赶紧买回来，不能错过第二波", { F: 2, A: 2, S: 3, E: 3 }, ["chase", "regret"]),
      o("从自选股删除，眼不见心不烦", { F: 1, E: 2 }, ["ostrich"])
    ]
  },
  {
    context: "12:18 / 饭局密报",
    text: "朋友神秘地说，一只股票下周“肯定有重大利好”。你会？",
    options: [
      o("先研究公司和消息来源，证据不足不买", { R: 3, C: 2, D: 1 }, ["research"]),
      o("轻仓买一点，当一张消息验证券", { R: 1, A: 1, S: 1, D: 1 }, ["small"]),
      o("兄弟这么多年，他总不能害我", { F: 3, A: 3, E: 2 }, ["rumor", "heavy"]),
      o("等市场走出来再考虑，宁可错过", { C: 3, S: 1, D: 2 }, ["watch", "trend"])
    ]
  },
  {
    context: "14:56 / 解套时刻",
    text: "一只套了你两年的股票，今天终于回到成本价。你会？",
    options: [
      o("立即卖出，老子终于自由了", { F: 1, C: 2, S: 2, E: 2 }, ["break_even"]),
      o("忘掉成本，重新评估它现在值不值得持有", { R: 3, L: 2, D: 2 }, ["research"]),
      o("两年都等了，怎么也得赚点利息再走", { F: 2, L: 3, E: 2 }, ["hold", "break_even"]),
      o("能涨回来说明趋势反转，继续加仓", { F: 1, A: 3, S: 1, E: 1 }, ["dip", "heavy"])
    ]
  },
  {
    context: "周六 / 非交易日",
    text: "周六早上 9:30，你最可能在做什么？",
    options: [
      o("整理数据，认真复盘本周交易", { R: 2, D: 3 }, ["review", "research"]),
      o("研究下周热点，提前寻找最强方向", { A: 2, S: 3, D: 1 }, ["hotspot"]),
      o("习惯性打开软件，然后想起今天不开盘", { F: 1, S: 2, E: 2 }, ["screen"]),
      o("睡觉。周末是账户不会亏钱的两天", { C: 1, L: 2, E: 1 }, ["buddha"])
    ]
  },
  {
    context: "10:06 / 涨停板前",
    text: "你的股票已经涨了 9.7%，离涨停只差一点。你会？",
    options: [
      o("达到目标收益，按计划分批止盈", { R: 2, C: 2, S: 1, D: 3 }, ["discipline"]),
      o("封板强度不错，继续观察明天溢价", { R: 1, A: 1, S: 2, D: 1 }, ["trend"]),
      o("都快涨停了，当然加仓庆祝", { F: 3, A: 3, S: 2, E: 3 }, ["chase", "heavy"]),
      o("卖掉一半，剩下一半交给命运", { C: 2, S: 1, D: 1 }, ["small"])
    ]
  },
  {
    context: "21:40 / 财报之夜",
    text: "持仓公司发布财报：利润增长，但低于市场预期。你首先看什么？",
    options: [
      o("现金流、利润质量和管理层指引", { R: 3, L: 3, D: 1 }, ["research"]),
      o("第二天开盘承接强不强，让市场给答案", { R: 1, S: 3, D: 1 }, ["trend"]),
      o("股吧里大家都怎么解读", { F: 2, E: 2 }, ["forum", "rumor"]),
      o("只看到利润增长，明天应该稳了", { F: 3, A: 1, E: 1 }, ["optimism"])
    ]
  },
  {
    context: "13:15 / 全仓诱惑",
    text: "你遇到一个“这辈子可能只有一次”的机会，仓位怎么安排？",
    options: [
      o("单一标的绝不超过预设仓位上限", { R: 2, C: 3, D: 3 }, ["discipline"]),
      o("先建底仓，逻辑持续验证再逐步增加", { R: 2, A: 1, L: 2, D: 2 }, ["research", "small"]),
      o("机会不等人，梭哈是对认知的尊重", { F: 2, A: 3, E: 2 }, ["heavy"]),
      o("越像机会越可疑，继续空仓观察", { C: 3, L: 1 }, ["watch"])
    ]
  },
  {
    context: "11:28 / 连续亏损",
    text: "你连续三笔交易止损，账户开始变绿。下一步是？",
    options: [
      o("停止交易，复盘系统与市场是否匹配", { R: 3, C: 2, D: 3 }, ["review", "stop"]),
      o("降低仓位，等状态恢复再正常操作", { C: 3, S: 1, D: 2 }, ["small"]),
      o("下一笔加大仓位，赢一次全打回来", { F: 2, A: 3, S: 2, E: 3 }, ["revenge", "heavy"]),
      o("换个赛道，刚才只是方向选错了", { F: 2, A: 1, S: 3, E: 2 }, ["hotspot", "revenge"])
    ]
  },
  {
    context: "15:02 / 收盘之后",
    text: "你通常如何评价一笔赚钱的交易？",
    options: [
      o("看是否严格执行系统，赚钱不等于做对", { R: 3, D: 3 }, ["review", "discipline"]),
      o("看持有时间与资金效率，优化下一笔", { R: 2, S: 2, D: 2 }, ["review"]),
      o("证明我的判断果然没错，准备扩大仓位", { F: 2, A: 3, E: 2 }, ["optimism", "heavy"]),
      o("先截图发群，仪式感不能少", { F: 2, S: 1, E: 2 }, ["forum"])
    ]
  },
  {
    context: "08:50 / 新闻冲击",
    text: "突发重磅政策利好某个板块，你会在开盘前怎么做？",
    options: [
      o("梳理受益链条，判断哪些公司真正受益", { R: 3, L: 1, D: 1 }, ["research"]),
      o("列好观察标的，只参与走势最强的龙头", { R: 1, A: 2, S: 3, D: 2 }, ["hotspot", "trend"]),
      o("集合竞价直接上，新闻不会骗人", { F: 3, A: 3, S: 2, E: 2 }, ["chase", "rumor"]),
      o("一致性太强容易兑现，等分歧出现", { C: 3, S: 2, D: 2 }, ["watch"])
    ]
  },
  {
    context: "13:44 / 持仓横盘",
    text: "你看好的股票横盘三个月，其他热门股天天大涨。你会？",
    options: [
      o("基本面未变，继续按原计划持有", { R: 2, C: 1, L: 3, D: 3 }, ["hold", "discipline"]),
      o("重新评估机会成本，达到条件就换仓", { R: 3, S: 1, D: 2 }, ["review"]),
      o("卖掉追热点，钱不能困在这里", { F: 2, A: 2, S: 3, E: 2 }, ["hotspot", "chase"]),
      o("一卖它肯定就涨，再等等看", { F: 2, L: 3, E: 2 }, ["hold", "regret"])
    ]
  },
  {
    context: "10:18 / 大盘恐慌",
    text: "市场连续暴跌，所有群里都在讨论“这次不一样”。你会？",
    options: [
      o("检查组合风险，按规则调整暴露", { R: 3, C: 2, D: 3 }, ["discipline", "stop"]),
      o("分批买入长期看好的优质资产", { R: 2, A: 1, L: 3, D: 2 }, ["dip"]),
      o("别人恐惧我贪婪，今天直接满仓", { F: 2, A: 3, L: 1, E: 2 }, ["dip", "heavy"]),
      o("清仓保平安，等涨回来再买", { F: 1, C: 3, S: 2, E: 3 }, ["panic", "stop"])
    ]
  },
  {
    context: "22:36 / 股吧热帖",
    text: "有人发长文论证你的持仓即将翻十倍，逻辑听起来很完整。你会？",
    options: [
      o("逐条核实数据，重点找反方证据", { R: 3, C: 2, D: 1 }, ["research"]),
      o("加入自选，等价格走势确认", { R: 1, S: 2, D: 2 }, ["watch", "trend"]),
      o("转发收藏，信仰又充值了", { F: 3, L: 2, E: 2 }, ["forum", "hold"]),
      o("先买再研究，万一真翻十倍呢", { F: 2, A: 3, S: 1, E: 2 }, ["rumor", "heavy"])
    ]
  },
  {
    context: "14:33 / 盈利回撤",
    text: "一笔交易曾经盈利 20%，现在只剩 3%。你的选择是？",
    options: [
      o("触发移动止盈，马上执行退出", { R: 2, C: 2, S: 2, D: 3 }, ["discipline", "stop"]),
      o("回到买入逻辑，决定继续持有或退出", { R: 3, L: 2, D: 1 }, ["research"]),
      o("20% 都见过了，怎么也要等它涨回去", { F: 2, L: 3, E: 3 }, ["regret", "hold"]),
      o("利润垫还在，趁回调加仓做大", { F: 1, A: 3, S: 1, E: 2 }, ["dip", "heavy"])
    ]
  },
  {
    context: "09:58 / 分时波动",
    text: "买入后股价每波动 1%，你通常会？",
    options: [
      o("只在预设价位收到提醒，其余时间不看", { R: 2, L: 2, D: 3 }, ["discipline"]),
      o("观察量价结构，但不随意改计划", { R: 2, S: 3, D: 2 }, ["screen", "trend"]),
      o("不停刷新分时图，寻找主力的蛛丝马迹", { F: 2, S: 3, E: 2 }, ["screen"]),
      o("涨了开心，跌了怀疑人生", { F: 3, S: 1, E: 3 }, ["screen", "panic"])
    ]
  },
  {
    context: "20:05 / 投资讨论",
    text: "别人问你为什么买这只股票，你更可能怎么回答？",
    options: [
      o("用行业、财务和估值三层逻辑解释", { R: 3, L: 2 }, ["research"]),
      o("趋势、量能和入场条件都符合系统", { R: 2, S: 3, D: 2 }, ["trend"]),
      o("盘感告诉我它要启动了，很难解释", { F: 3, A: 2, S: 2 }, ["intuition"]),
      o("群里好几个大佬都说可以", { F: 3, E: 2 }, ["forum", "rumor"])
    ]
  },
  {
    context: "11:03 / 计划之外",
    text: "你原本计划空仓，突然看到一个极其诱人的盘中机会。你会？",
    options: [
      o("计划就是计划，今天不做", { R: 1, C: 2, D: 3 }, ["discipline"]),
      o("快速核对清单，满足条件才小仓试错", { R: 3, C: 1, S: 2, D: 2 }, ["small"]),
      o("机会来了还讲什么计划，先上车", { F: 2, A: 3, S: 3, E: 3 }, ["chase"]),
      o("先截图观察，收盘后再研究", { C: 3, L: 1, D: 1 }, ["watch"])
    ]
  },
  {
    context: "16:20 / 账户新高",
    text: "账户刚创历史新高，你最想做的事情是？",
    options: [
      o("复盘收益来源，排除运气成分", { R: 3, D: 2 }, ["review"]),
      o("降低一点风险，守住胜利果实", { C: 3, D: 2 }, ["small"]),
      o("状态正佳，下一阶段提高仓位", { F: 1, A: 3, S: 1, E: 2 }, ["heavy", "optimism"]),
      o("算算离财富自由还差几个涨停", { F: 3, A: 1, E: 2 }, ["optimism"])
    ]
  },
  {
    context: "10:45 / 两种机会",
    text: "只能二选一：热门题材龙头，还是被低估的冷门公司？",
    options: [
      o("冷门公司，价值终会被市场发现", { R: 2, C: 2, L: 3 }, ["research", "hold"]),
      o("热门龙头，资金在哪里机会就在哪里", { A: 2, S: 3, D: 1 }, ["hotspot", "trend"]),
      o("哪个今天涨得多就选哪个", { F: 3, A: 2, S: 3, E: 2 }, ["chase"]),
      o("都买一点，不替市场做决定", { C: 2, L: 1 }, ["small"])
    ]
  },
  {
    context: "19:30 / 亏损归因",
    text: "一笔交易亏损后，你最常归因于什么？",
    options: [
      o("逻辑、时机或风控，总有一环需要改进", { R: 3, D: 2 }, ["review"]),
      o("这是系统内正常成本，长期看概率", { R: 2, C: 1, L: 2, D: 3 }, ["discipline"]),
      o("主力太狡猾，专门盯着我的几百股", { F: 3, E: 3 }, ["blame"]),
      o("运气不好，下次一定能赚回来", { F: 2, A: 2, E: 2 }, ["revenge", "optimism"])
    ]
  },
  {
    context: "14:01 / 加仓选择",
    text: "通常在什么情况下，你最容易产生加仓冲动？",
    options: [
      o("逻辑被新数据验证，估值仍然合理", { R: 3, L: 2, D: 1 }, ["research"]),
      o("突破关键位置，趋势进一步确认", { R: 1, A: 2, S: 3, D: 2 }, ["trend"]),
      o("大跌之后成本变低，越跌越买", { F: 2, A: 2, L: 2, E: 2 }, ["dip", "hold"]),
      o("突然拉升，怕再也买不到这个价格", { F: 3, A: 3, S: 3, E: 3 }, ["chase", "heavy"])
    ]
  },
  {
    context: "15:00 / 年度总结",
    text: "如果今年收益不理想，你给明年的自己哪句建议？",
    options: [
      o("完善系统，记录每笔交易并严格执行", { R: 3, D: 3 }, ["review", "discipline"]),
      o("少犯错，活下来比跑得快更重要", { C: 3, L: 2, D: 2 }, ["small"]),
      o("胆子再大一点，上次就是仓位太轻", { F: 1, A: 3, S: 1, E: 2 }, ["heavy"]),
      o("坚持住，下一轮牛市一定轮到我", { F: 3, L: 3, E: 2 }, ["hold", "optimism"])
    ]
  }
];

const profiles = {
  RASD: {
    icon: "🐺", title: "华尔街之狼", subtitle: "冷静、果断，而且止损比告别还快",
    quote: "我不是在交易，我只是在执行概率。",
    intro: "你把市场当成一场高强度决策游戏。敢下注，也敢认错；享受速度，却不完全依赖冲动。最大的危险，是连续几次成功后误以为自己已经驯服了市场。",
    skills: [["🎯", "机械止损", "感情可以拖，止损绝不拖。"], ["⚙️", "系统执行", "计划写下来的那一刻，就已经不能讨价还价。"]],
    strength: "决断力与风险意识并存", weakness: "容易在顺风局里过度自信", habitat: "趋势明确、流动性充足的市场", evolution: "股市狙击手"
  },
  RASE: {
    icon: "🧪", title: "走火入魔技术大师", subtitle: "指标看懂了一切，双手破坏了一切",
    quote: "再加一条均线，这个世界就清晰了。",
    intro: "你懂图形、懂周期、懂市场语言，却偶尔输给那只想提前下单的手。分析能力是你的铠甲，情绪波动则会从铠甲缝里悄悄钻进来。",
    skills: [["📐", "万物画线", "任何行情都能找到一条事后完美的趋势线。"], ["🔥", "信号过载", "同时看到八个买点和九个风险。"]],
    strength: "学习能力强，市场敏感度高", weakness: "容易分析过度后冲动交易", habitat: "有清晰结构的震荡与趋势市", evolution: "华尔街之狼"
  },
  RALD: {
    icon: "👑", title: "民间股神", subtitle: "认知够深，仓位够重，耐心也够长",
    quote: "价格只是报价，价值才是答案。",
    intro: "你愿意为了一个高质量判断做大量研究，也愿意给逻辑足够的兑现时间。你真正的对手不是波动，而是把高确信误写成绝对正确。",
    skills: [["🔬", "公司透视", "财报里的一个异常数字都逃不过你的眼睛。"], ["🏔️", "长期定力", "短期噪音很难撼动你的核心判断。"]],
    strength: "研究深度与长期执行力", weakness: "高确信时容易仓位集中", habitat: "基本面驱动的中长期行情", evolution: "复利老龟"
  },
  RALE: {
    icon: "📚", title: "满仓经济学家", subtitle: "能解释全球周期，解释不了今天的亏损",
    quote: "逻辑没错，只是市场暂时没理解。",
    intro: "你善于从宏观、行业与公司层面搭建完整叙事，并愿意长期等待结论。问题在于，漂亮的逻辑有时会变成不愿认错的高级借口。",
    skills: [["🌍", "宏观叙事", "三分钟从美联储讲到楼下菜价。"], ["🧱", "信仰加固", "每次下跌都能为原逻辑再补一层论据。"]],
    strength: "知识面广，善于长期思考", weakness: "容易爱上自己的投资逻辑", habitat: "产业趋势清晰的长周期市场", evolution: "民间股神"
  },
  RCSD: {
    icon: "🎯", title: "股市狙击手", subtitle: "等三个月，只为扣动一次扳机",
    quote: "机会很多，我只做看得懂的那一个。",
    intro: "你不热衷于每一场热闹，更愿意把子弹留给高确定性时刻。规则、仓位和退出方案都很清晰，只是有时会因过度谨慎错过最肥的一段。",
    skills: [["🔭", "耐心埋伏", "别人追涨时，你还在安静等入场价。"], ["🛡️", "风险隔离", "每次出手前先想最坏结果。"]],
    strength: "耐心、纪律与择时能力", weakness: "完美主义可能造成踏空", habitat: "结构清晰的波段行情", evolution: "华尔街之狼"
  },
  RCSE: {
    icon: "🐹", title: "一毛钱战神", subtitle: "赚两个点赶紧跑，卖完开始后悔",
    quote: "落袋为安，虽然袋子有点小。",
    intro: "你重视安全感，也习惯用分析控制风险。但短线波动很容易触发你的保护机制，导致盈利拿不住、亏损又反复纠结。",
    skills: [["🪙", "积少成多", "每一分钱的浮盈都有被保护的权利。"], ["🚪", "光速撤退", "危险还没确认，你已经站在门外。"]],
    strength: "风险意识强，不容易大伤", weakness: "容易过早止盈、频繁交易", habitat: "低波动的震荡市场", evolution: "股市狙击手"
  },
  RCLD: {
    icon: "🐢", title: "复利老龟", subtitle: "别人追逐风口，你在计算十年分红",
    quote: "慢一点没关系，方向对就行。",
    intro: "你相信好资产、合理价格与时间的乘法。市场喧嚣很少改变你的节奏，账户也因此更稳定。你的课题，是分清耐心与迟钝之间那条细线。",
    skills: [["🌳", "时间复利", "用年份而不是分钟衡量一笔投资。"], ["🧘", "噪音屏蔽", "热点轮动很快，你的心率很慢。"]],
    strength: "稳定、耐心、回撤承受力强", weakness: "对变化反应可能不够及时", habitat: "优质资产的长期复利环境", evolution: "民间股神"
  },
  RCLE: {
    icon: "🔍", title: "研究员型股民", subtitle: "研究一百家公司，最后买了一百股",
    quote: "再等等，我还缺最后一个确认信号。",
    intro: "你尊重事实、善于研究，也把风险想得很全面。只是答案越找越多，行动反而越来越难。你不是没有观点，而是每个观点后面都跟着三个但是。",
    skills: [["📑", "资料考古", "公告能追到十年前，仓位还停在试探。"], ["🧯", "风险预演", "买入前已经模拟了十二种黑天鹅。"]],
    strength: "信息处理细致，风险意识全面", weakness: "容易陷入分析瘫痪", habitat: "信息充分、节奏温和的市场", evolution: "复利老龟"
  },
  FASD: {
    icon: "⚡", title: "涨停敢死队", subtitle: "哪里有热点，哪里就有你的身影",
    quote: "龙头只有一个，手慢就没有了。",
    intro: "你的市场嗅觉很灵，敢在机会出现时快速行动，也知道什么时候该走。你享受强势、速度与反馈，但市场最擅长用一次假突破考验这种自信。",
    skills: [["🚀", "热点雷达", "新概念刚出现，你已经看完龙头名单。"], ["🏃", "快速切换", "昨天的信仰不影响今天的新方向。"]],
    strength: "反应快、行动力强、理解情绪", weakness: "容易追在一致性最高的位置", habitat: "活跃的题材与趋势行情", evolution: "华尔街之狼"
  },
  FASE: {
    icon: "🌱", title: "天选韭菜", subtitle: "市场流动性的忠实提供者",
    quote: "别人恐惧我贪婪，别人贪婪我更贪婪。",
    intro: "你对市场有着极其敏锐的感知能力，尤其擅长在一轮行情即将结束时发现它。你相信机会留给有准备的人，所以账户里通常不留现金。",
    skills: [["⛰️", "精准接盘", "总能发现即将见顶的热门股票。"], ["♻️", "无限重生", "每次发工资都能重新燃起希望。"]],
    strength: "行动力强，对新鲜事物敏感", weakness: "把市场热度当理由，把不甘心当逻辑", habitat: "任何有群聊和热搜的地方", evolution: "股市狙击手"
  },
  FALD: {
    icon: "🐂", title: "信仰型赌神", subtitle: "看准一个方向，敢用三年证明自己",
    quote: "不是我错了，是时间还没到。",
    intro: "你有强烈的方向感，也敢为判断承担波动。认准之后很难被噪音动摇，这既可能造就惊人收益，也可能把一次误判变成漫长的信仰保卫战。",
    skills: [["🔥", "信念燃料", "回撤越大，故事讲得越完整。"], ["🐂", "逆风冲锋", "市场越质疑，你越觉得机会来了。"]],
    strength: "信念强、承压能力高", weakness: "容易把坚持和固执混为一谈", habitat: "高成长、高分歧的长周期赛道", evolution: "民间股神"
  },
  FALE: {
    icon: "💎", title: "钻石手", subtitle: "本来想做短线，后来成了公司股东",
    quote: "只要我不卖，亏损就只是一个数字。",
    intro: "你敢买、敢拿，也拥有极强的心理韧性。最初的一次灵感可以支撑很久，只是持仓期限常常由市场被动决定，短线计划也容易自动升级为价值投资。",
    skills: [["💎", "绝不割肉", "账户可以绿，信念必须红。"], ["🕰️", "周期穿越", "不小心就陪公司走过一个产业周期。"]],
    strength: "乐观、耐受波动、敢于下注", weakness: "缺少退出机制，容易被成本绑架", habitat: "最终能涨回来的任何市场", evolution: "复利老龟"
  },
  FCSD: {
    icon: "🐟", title: "摸鱼小散", subtitle: "每天赚个奶茶钱，收盘准时下班",
    quote: "赚多赚少不重要，别影响午休。",
    intro: "你不会把投资变成生活的全部。操作灵活、仓位克制，行情合适就参与，不合适就旁观。你最大的优点是活得轻松，最大的遗憾也可能是参与得太浅。",
    skills: [["🧋", "奶茶套利", "小目标清晰，快乐及时兑现。"], ["🏖️", "生活优先", "收盘以后，K 线没有资格打扰你。"]],
    strength: "心态轻松，仓位通常可控", weakness: "缺乏稳定体系，收益上限有限", habitat: "节奏舒适的结构性行情", evolution: "股市狙击手"
  },
  FCSE: {
    icon: "🦌", title: "惊弓之鸟", subtitle: "涨了不敢买，跌了不敢拿",
    quote: "再确认一下，应该还来得及。",
    intro: "你天然敬畏风险，能敏锐感到市场中的危险。但价格每一次晃动都可能放大这种感觉，让你在机会与风险之间来回横跳。",
    skills: [["🚨", "风险雷达", "黑天鹅还在蛋里，你已经听见翅膀。"], ["👣", "反复横跳", "买入需要勇气，持有需要更多勇气。"]],
    strength: "谨慎、敏锐、不容易重仓冒险", weakness: "容易被短期波动支配", habitat: "低波动、规则明确的市场", evolution: "一毛钱战神"
  },
  FCLD: {
    icon: "🧘", title: "佛系股东", subtitle: "买完卸载软件，偶尔想起来看看",
    quote: "涨跌随缘，公司还在就行。",
    intro: "你很少被短期噪音卷走，更愿意让时间自然展开结果。这份松弛很宝贵，但完全不跟踪持仓，也可能让佛系变成对风险的温柔忽略。",
    skills: [["☁️", "情绪免疫", "大盘暴跌时，你可能还没打开软件。"], ["📵", "物理止痒", "卸载行情软件，从源头消除手痒。"]],
    strength: "情绪稳定，持有体验较好", weakness: "跟踪不足，调整可能太慢", habitat: "经营稳定的长期资产", evolution: "复利老龟"
  },
  FCLE: {
    icon: "👻", title: "自选股股神", subtitle: "自选股个个涨停，实盘账户一片绿",
    quote: "这只我早就看好了，只是没买。",
    intro: "你有不错的观察力，也常能发现潜在机会，但谨慎和情绪共同阻挡了真正的执行。没买的判断尤其准确，买了的每一次波动却都格外清晰。",
    skills: [["🔮", "纸上封神", "没有仓位的时候，判断准确率显著提升。"], ["👀", "全程目送", "从启动看到主升，再看到别人晒收益。"]],
    strength: "观察细致，风险暴露有限", weakness: "犹豫与后悔形成闭环", habitat: "自选股列表与模拟盘", evolution: "研究员型股民"
  }
};

const achievementDefs = [
  { tag: "chase", icon: "🏔️", name: "山顶洞人", desc: "对上涨有不可抗拒的向往" },
  { tag: "hold", icon: "🏛️", name: "荣誉股东", desc: "交易期限具有自动延长功能" },
  { tag: "screen", icon: "📱", name: "分时图守夜人", desc: "心率与股价实时联动" },
  { tag: "research", icon: "📚", name: "公告考古学家", desc: "任何判断都要经过资料认证" },
  { tag: "heavy", icon: "🚛", name: "仓位管理艺术家", desc: "轻仓是对机会的不尊重" },
  { tag: "review", icon: "🧾", name: "事后诸葛亮", desc: "收盘后总能找到标准答案" },
  { tag: "forum", icon: "📣", name: "股吧首席分析师", desc: "群众的声音就是参考资料" },
  { tag: "discipline", icon: "🧊", name: "无情执行机器", desc: "计划面前没有讨价还价" },
  { tag: "dip", icon: "🪣", name: "抄底永动机", desc: "每次下跌都像最后一跌" },
  { tag: "watch", icon: "🕊️", name: "空仓观察员", desc: "看懂了很多，参与了很少" },
  { tag: "optimism", icon: "🌈", name: "回本信念守护者", desc: "明天永远拥有无限可能" },
  { tag: "stop", icon: "✂️", name: "止损外科医生", desc: "下手稳准狠，不留感情" }
];

const dimensions = [
  { left: "R", right: "F", leftLabel: "理性分析", rightLabel: "直觉驱动" },
  { left: "C", right: "A", leftLabel: "谨慎防守", rightLabel: "激进进攻" },
  { left: "L", right: "S", leftLabel: "长线持有", rightLabel: "短线交易" },
  { left: "D", right: "E", leftLabel: "纪律执行", rightLabel: "情绪驱动" }
];

const state = {
  screen: "landing",
  ideal: "",
  current: 0,
  answers: [],
  result: null
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function showScreen(name) {
  state.screen = name;
  $$(".screen").forEach((screen) => screen.classList.toggle("active", screen.dataset.screen === name));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderQuestion() {
  const question = questions[state.current];
  $("#current-number").textContent = String(state.current + 1).padStart(2, "0");
  $("#progress-bar").style.width = `${((state.current + 1) / questions.length) * 100}%`;
  $(".quiz-header [data-action='quiz-back']").style.visibility = state.current ? "visible" : "hidden";
  $("#quiz-stage").innerHTML = `
    <article class="question-card" data-question="${state.current}">
      <span class="question-context">${question.context}</span>
      <h1>${question.text}</h1>
      <div class="answer-list">
        ${question.options.map((option, index) => `
          <button class="answer-option" data-answer="${index}">
            <span class="answer-key">${index + 1}</span>
            <span class="answer-text">${option.text}</span>
            <span class="answer-arrow">›</span>
          </button>
        `).join("")}
      </div>
    </article>
  `;
}

function selectAnswer(optionIndex) {
  if (state.screen !== "quiz") return;
  const option = questions[state.current].options[optionIndex];
  if (!option) return;

  state.answers[state.current] = optionIndex;
  if (state.current < questions.length - 1) {
    state.current += 1;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else {
    runAnalysis();
  }
}

function calculateResult() {
  const scores = { R: 0, F: 0, A: 0, C: 0, S: 0, L: 0, D: 0, E: 0 };
  const tagCounts = {};

  state.answers.forEach((optionIndex, questionIndex) => {
    const option = questions[questionIndex].options[optionIndex];
    Object.entries(option.scores).forEach(([key, value]) => {
      scores[key] += value;
    });
    option.tags.forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });

  const code = [
    scores.R >= scores.F ? "R" : "F",
    scores.A >= scores.C ? "A" : "C",
    scores.S >= scores.L ? "S" : "L",
    scores.D >= scores.E ? "D" : "E"
  ].join("");

  const achievements = achievementDefs
    .map((item) => ({ ...item, count: tagCounts[item.tag] || 0 }))
    .sort((a, b) => b.count - a.count)
    .filter((item, index) => item.count >= 3 || index === 0)
    .slice(0, 3);

  return { scores, code, profile: profiles[code], achievements };
}

function runAnalysis() {
  showScreen("analyzing");
  const messages = [
    ["读取你的追涨倾向...", "🧠", 18],
    ["统计深夜打开行情软件的频率...", "📱", 39],
    ["正在量化你的回本执念...", "📉", 63],
    ["与 88,452 份股民样本交叉比对...", "🧬", 84],
    ["股格画像生成完毕", "✅", 100]
  ];

  messages.forEach(([copy, emoji, progress], index) => {
    window.setTimeout(() => {
      $("#analyzing-copy").textContent = copy;
      $("#scanner-emoji").textContent = emoji;
      $("#analysis-bar").style.width = `${progress}%`;
      const check = $(`[data-check="${Math.min(index, 2)}"]`);
      if (check && index > 0) check.classList.add("done");
    }, 550 + index * 650);
  });

  window.setTimeout(() => {
    state.result = calculateResult();
    renderResult();
    showScreen("result");
  }, 3850);
}

function dimensionData(scores, dimension) {
  const leftScore = scores[dimension.left];
  const rightScore = scores[dimension.right];
  const total = leftScore + rightScore || 1;
  const leftPercent = Math.round((leftScore / total) * 100);
  const rightPercent = 100 - leftPercent;
  const isRight = rightScore > leftScore;
  const dominant = Math.max(leftPercent, rightPercent);
  const width = Math.max(3, Math.abs(rightPercent - leftPercent) / 2);
  const style = isRight
    ? `left:50%;width:${width}%`
    : `left:${50 - width}%;width:${width}%`;
  return { leftPercent, rightPercent, dominant, style, isRight };
}

function realityCopy(ideal, profile) {
  if (ideal === "纯纯的韭菜" && profile.title === "天选韭菜") {
    return "恭喜，你对自己的认知比选股水平更准确。";
  }
  const contrasts = {
    "价值投资者": "你以为时间是价值的朋友，结果它有时只是套牢的见证人。",
    "短线高手": "理想中的快准狠，与实际操作之间还隔着一双不听话的手。",
    "趋势交易者": "你相信顺势而为，但偶尔会把追高误认成尊重趋势。",
    "稳健理财者": "你的理财很稳健，直到市场突然递来一个“绝佳机会”。",
    "潜力股猎人": "你确实擅长发现潜力，尤其是它已经涨上热搜的时候。",
    "纯纯的韭菜": "别低估自己，你的交易人格比“韭菜”这个词复杂多了。"
  };
  return contrasts[ideal] || `你以为自己是${ideal}，市场看到的却是${profile.title}。`;
}

function renderResult() {
  const { scores, code, profile, achievements } = state.result;
  const id = `SBTI-${new Date().getFullYear()}${String(Math.floor(Math.random() * 999999)).padStart(6, "0")}`;
  $("#report-id").textContent = id;

  const dimensionHtml = dimensions.map((dimension) => {
    const data = dimensionData(scores, dimension);
    const winner = data.isRight ? dimension.rightLabel : dimension.leftLabel;
    return `
      <div class="dimension-row">
        <span>${dimension.leftLabel} ${data.leftPercent}%</span>
        <div class="dimension-bar"><i style="${data.style}"></i></div>
        <span>${data.rightPercent}% ${dimension.rightLabel}</span>
        <div class="dimension-score">倾向：${winner} · ${data.dominant}%</div>
      </div>
    `;
  }).join("");

  $("#result-content").innerHTML = `
    <section class="result-hero">
      <div class="result-identity">
        <span class="result-code">${code} / YOUR STOCK PERSONA</span>
        <div class="result-icon">${profile.icon}</div>
        <h1>${profile.title}</h1>
        <p class="result-subtitle">${profile.subtitle}</p>
        <blockquote class="result-quote">“${profile.quote}”</blockquote>
      </div>
      <div class="result-detail">
        <p class="result-intro">${profile.intro}</p>
        <div class="dimension-list">${dimensionHtml}</div>
      </div>
    </section>

    <div class="result-sections">
      <section class="result-panel">
        <div class="panel-heading">
          <div><span>SPECIAL ABILITIES</span><h2>你的股市技能</h2></div>
        </div>
        <div class="skill-list">
          ${profile.skills.map(([icon, name, desc]) => `
            <div class="skill-item">
              <span>${icon}</span>
              <div><strong>${name}</strong><small>${desc}</small></div>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="result-panel">
        <div class="panel-heading">
          <div><span>MARKET DIAGNOSIS</span><h2>交易诊断书</h2></div>
        </div>
        <div class="diagnosis-grid">
          <div class="diagnosis-item"><span>隐藏优势</span><strong>${profile.strength}</strong></div>
          <div class="diagnosis-item"><span>致命弱点</span><strong>${profile.weakness}</strong></div>
          <div class="diagnosis-item"><span>适宜出没</span><strong>${profile.habitat}</strong></div>
          <div class="diagnosis-item"><span>进化方向</span><strong>${profile.evolution}</strong></div>
        </div>
      </section>

      <section class="result-panel full">
        <div class="panel-heading">
          <div><span>HIDDEN ACHIEVEMENTS</span><h2>已解锁隐藏成就</h2></div>
        </div>
        <div class="achievement-list">
          ${achievements.map((item) => `
            <div class="achievement">
              <b>${item.icon}</b>
              <span><strong>${item.name}</strong><small>${item.desc}</small></span>
            </div>
          `).join("")}
        </div>
      </section>

      <section class="result-panel full">
        <div class="panel-heading">
          <div><span>EXPECTATION VS REALITY</span><h2>理想股格与真实股格</h2></div>
        </div>
        <div class="perception">
          <div class="perception-box"><span>你以为的自己</span><strong>${state.ideal}</strong></div>
          <div class="perception-arrow">→</div>
          <div class="perception-box actual"><span>市场看到的你</span><strong>${profile.icon} ${profile.title}</strong></div>
        </div>
        <p class="reality-copy">${realityCopy(state.ideal, profile)}</p>
      </section>
    </div>

    <div class="result-actions">
      <button class="primary-button" data-action="download-card">
        <span>保存股民身份证</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 5-5m-5 5-5-5M5 20h14" /></svg>
      </button>
      <button class="secondary-button" data-action="share-result">分享我的股格</button>
      <button class="secondary-button" data-action="restart">再测一次</button>
    </div>
  `;
}

function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function drawShareCard() {
  const canvas = $("#share-canvas");
  const ctx = canvas.getContext("2d");
  const { scores, code, profile, achievements } = state.result;
  const lime = "#d5ff45";

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const gradient = ctx.createLinearGradient(0, 0, 1080, 1440);
  gradient.addColorStop(0, "#0d2019");
  gradient.addColorStop(0.55, "#07100d");
  gradient.addColorStop(1, "#101a0c");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1080, 1440);

  ctx.strokeStyle = "rgba(213,255,69,.08)";
  ctx.lineWidth = 1;
  for (let x = 40; x < 1080; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 1440); ctx.stroke();
  }
  for (let y = 40; y < 1440; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1080, y); ctx.stroke();
  }

  ctx.fillStyle = lime;
  ctx.font = "700 33px 'DM Mono', monospace";
  ctx.fillText("SBTI", 70, 85);
  ctx.fillStyle = "#83958a";
  ctx.font = "20px 'Noto Sans SC', sans-serif";
  ctx.fillText("全国股民行为鉴定中心", 180, 82);
  ctx.textAlign = "right";
  ctx.font = "17px 'DM Mono', monospace";
  ctx.fillText(code, 1010, 82);
  ctx.textAlign = "left";

  ctx.strokeStyle = "rgba(220,255,230,.18)";
  ctx.beginPath(); ctx.moveTo(70, 115); ctx.lineTo(1010, 115); ctx.stroke();

  ctx.textAlign = "center";
  ctx.font = "120px 'Noto Sans SC', sans-serif";
  ctx.fillText(profile.icon, 540, 310);
  ctx.fillStyle = "#f1f6ef";
  ctx.font = "900 84px 'Noto Sans SC', sans-serif";
  ctx.fillText(profile.title, 540, 415);
  ctx.fillStyle = "#8fa298";
  ctx.font = "25px 'Noto Sans SC', sans-serif";
  ctx.fillText(profile.subtitle, 540, 465);

  roundRect(ctx, 120, 515, 840, 100, 0, "rgba(213,255,69,.055)", "rgba(213,255,69,.3)");
  ctx.fillStyle = "#d9e2dc";
  ctx.font = "24px 'Noto Sans SC', sans-serif";
  ctx.fillText(`“${profile.quote}”`, 540, 574);

  ctx.textAlign = "left";
  ctx.fillStyle = lime;
  ctx.font = "18px 'DM Mono', monospace";
  ctx.fillText("STOCK PERSONALITY MATRIX", 120, 690);

  dimensions.forEach((dimension, index) => {
    const y = 750 + index * 105;
    const data = dimensionData(scores, dimension);
    ctx.fillStyle = "#91a299";
    ctx.font = "20px 'Noto Sans SC', sans-serif";
    ctx.fillText(`${dimension.leftLabel} ${data.leftPercent}%`, 120, y);
    ctx.textAlign = "right";
    ctx.fillText(`${data.rightPercent}% ${dimension.rightLabel}`, 960, y);
    ctx.textAlign = "left";
    ctx.fillStyle = "#1d3026";
    ctx.fillRect(120, y + 24, 840, 10);
    ctx.fillStyle = lime;
    ctx.fillRect(120, y + 24, 840 * (data.leftPercent / 100), 10);
  });

  ctx.fillStyle = "#667a6e";
  ctx.font = "17px 'Noto Sans SC', sans-serif";
  ctx.fillText("隐藏成就", 120, 1185);
  let achievementX = 120;
  achievements.forEach((item) => {
    ctx.font = "21px 'Noto Sans SC', sans-serif";
    const label = `${item.icon}  ${item.name}`;
    const width = ctx.measureText(label).width + 44;
    roundRect(ctx, achievementX, 1210, width, 58, 4, "#10231b", "#31483a");
    ctx.fillStyle = "#dbe4de";
    ctx.fillText(label, achievementX + 22, 1248);
    achievementX += width + 12;
  });

  ctx.strokeStyle = "rgba(220,255,230,.14)";
  ctx.beginPath(); ctx.moveTo(70, 1320); ctx.lineTo(1010, 1320); ctx.stroke();
  ctx.fillStyle = "#71847a";
  ctx.font = "17px 'Noto Sans SC', sans-serif";
  ctx.fillText("24 道灵魂拷问 · 测测你的股格", 70, 1370);
  ctx.textAlign = "right";
  ctx.fillStyle = lime;
  ctx.fillText("市场有风险，测试不负责", 1010, 1370);
  ctx.textAlign = "left";

  return canvas;
}

function downloadCard() {
  const canvas = drawShareCard();
  const link = document.createElement("a");
  link.download = `我的股格-${state.result.profile.title}-${state.result.code}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  showToast("股民身份证已生成");
}

async function shareResult() {
  const { profile, code } = state.result;
  const text = `我的股格是 ${profile.icon}${profile.title}（${code}）：${profile.quote} 你是哪一种？`;
  if (navigator.share) {
    try {
      await navigator.share({ title: "SBTI 股格测试", text, url: window.location.href });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${window.location.href}`);
    showToast("结果文案已复制，发给股友看看");
  } catch {
    showToast("分享失败，请截屏保存结果");
  }
}

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function restart() {
  state.ideal = "";
  state.current = 0;
  state.answers = [];
  state.result = null;
  $$(".ideal-option").forEach((option) => option.classList.remove("selected"));
  $("[data-action='begin-quiz']").disabled = true;
  $("#analysis-bar").style.width = "0";
  $$(".analysis-checks span").forEach((item) => item.classList.remove("done"));
  showScreen("landing");
}

document.addEventListener("click", (event) => {
  const actionTarget = event.target.closest("[data-action]");
  const idealTarget = event.target.closest("[data-ideal]");
  const answerTarget = event.target.closest("[data-answer]");

  if (idealTarget) {
    state.ideal = idealTarget.dataset.ideal;
    $$(".ideal-option").forEach((option) => option.classList.toggle("selected", option === idealTarget));
    $("[data-action='begin-quiz']").disabled = false;
    return;
  }

  if (answerTarget) {
    selectAnswer(Number(answerTarget.dataset.answer));
    return;
  }

  if (!actionTarget) return;
  const action = actionTarget.dataset.action;

  if (action === "start") showScreen("setup");
  if (action === "home" || action === "back-home") showScreen("landing");
  if (action === "begin-quiz" && state.ideal) {
    state.current = 0;
    state.answers = [];
    renderQuestion();
    showScreen("quiz");
  }
  if (action === "quiz-back" && state.current > 0) {
    state.current -= 1;
    state.answers.pop();
    renderQuestion();
  }
  if (action === "restart") restart();
  if (action === "download-card") downloadCard();
  if (action === "share-result") shareResult();
});

document.addEventListener("keydown", (event) => {
  if (state.screen !== "quiz") return;
  const number = Number(event.key);
  if (number >= 1 && number <= 4) selectAnswer(number - 1);
});

function updateClock() {
  $("#header-time").textContent = new Date().toLocaleTimeString("zh-CN", { hour12: false });
}

updateClock();
window.setInterval(updateClock, 1000);

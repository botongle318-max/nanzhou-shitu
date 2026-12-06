/* 《南州仕途》静态数据 —— 虚构地名与人物，制度按公开规则抽象 */
window.NS = window.NS || {};

NS.CLIMATE = {
  qingzheng: { id:'qingzheng', name:'清正', desc:'实绩与程序权重大，请托容易反噬。', color:'#1a7a5a',
    favorMult:0.35, backlash:1.6, perfWeight:1.35, factionWeight:0.5, leverageGain:0.4 },
  renqing:   { id:'renqing', name:'讲人情', desc:'得体往来有用，做过头仍危险。', color:'#b8860b',
    favorMult:0.85, backlash:1.0, perfWeight:1.0, factionWeight:0.9, leverageGain:1.0 },
  paixi:     { id:'paixi', name:'派系林立', desc:'站队比政绩更影响推荐票。', color:'#8b4513',
    favorMult:0.7, backlash:1.1, perfWeight:0.7, factionWeight:1.6, leverageGain:0.9 },
  songchi:   { id:'songchi', name:'风气松弛', desc:'利益交换短期好使，清算来得更狠。', color:'#a0522d',
    favorMult:1.25, backlash:0.7, perfWeight:0.55, factionWeight:1.1, leverageGain:1.7 }
};

NS.POSTS = {
  xianzhang: { id:'xianzhang', name:'青溪县县长', level:3, rank:'县处级正职', bg:'county',
    next:['xianwei'], needTurns:2, scope:'县政府' },
  xianwei:   { id:'xianwei', name:'青溪县委书记', level:3, rank:'县处级正职', bg:'county',
    next:['fushizhang'], needTurns:2, scope:'县委' },
  fushizhang:{ id:'fushizhang', name:'江城副市长', level:4, rank:'厅局级副职', bg:'city',
    next:['shizhang'], needTurns:2, scope:'市政府' },
  shizhang:  { id:'shizhang', name:'江城市长', level:4, rank:'厅局级正职', bg:'city',
    next:['shuji'], needTurns:2, scope:'市政府' },
  shuji:     { id:'shuji', name:'江城市委书记', level:4, rank:'厅局级正职', bg:'city',
    next:['shengwei'], needTurns:2, scope:'市委' }
};

NS.NPCS = {
  zhou: {
    id:'zhou', name:'周砚青', title:'市委书记', img:'assets/npc_zhou.webp',
    bio:'江城市委书记，定全市大势与用人基调。话不多，看人很准。',
    principle:88, renqing:28, greed:12, caution:82,
    faction:'zhongshu', factionName:'省里中枢脉络',
    lines:{
      idle:['先把青溪的事稳住。','数字可以谈，底线不能谈。','组织上要的是能扛事的人。'],
      high:['{名}近来的作风，我看在眼里。','有些关口，我会替你说一句——前提是你自己站得住。'],
      low:['你的班子，最近有点散。','别把人情当成免死金牌。']
    }
  },
  lu: {
    id:'lu', name:'陆衡', title:'县委书记', img:'assets/npc_lu.webp',
    bio:'青溪县委书记，县里一把手。开局是你的搭档，也是张力来源——他管方向和干部，你管政府执行。',
    principle:42, renqing:82, greed:48, caution:38,
    faction:'bendi', factionName:'本地历练一脉',
    lines:{
      idle:['县长，招商那几家，你得亲自盯。','上面要数字，下面要日子，中间就靠咱们。','老方那边，别太硬，也别太软。'],
      high:['有我在县委，{名}尽管往前冲。','下次推荐名单，我心里有数。'],
      low:['政府这边节奏慢了。','别只会做项目，不会做人。']
    }
  },
  shen: {
    id:'shen', name:'沈岚', title:'市纪委书记', img:'assets/npc_shen.webp',
    bio:'市纪委监委负责人。原则极强，请托找她几乎等于自投罗网；但她也是清正时期最重要的背书人。',
    principle:96, renqing:12, greed:5, caution:92,
    faction:'jijian', factionName:'纪检监察条线',
    lines:{
      idle:['作风问题，一查一个准。','程序走完，才叫干净。','别跟我谈“都是为了工作”。'],
      high:['你的廉情，目前没有硬伤。','真正扛得住巡视的人，我尊重。'],
      low:['有人在饭局上提起你。','把柄这东西，不是用来收藏的。']
    }
  },
  he: {
    id:'he', name:'贺铭', title:'常务副县长', img:'assets/npc_he.webp',
    bio:'常务副职，精明、会站队，和你抢镜头。后期可能空降市里，成为仕途上的对手。',
    principle:36, renqing:62, greed:58, caution:52,
    faction:'shengpai', factionName:'某条省里联络线',
    lines:{
      idle:['县长，有些话不便在会上说。','我在省里还有几个熟人。','项目可以让，位置不行。'],
      high:['咱们方向一致，就好说话。','推荐的时候，票可以商量。'],
      low:['各干各的也行。','别以为只有你能往上走。']
    }
  },
  fang: {
    id:'fang', name:'方柏年', title:'市人大代表·企业家', img:'assets/npc_fang.webp',
    bio:'本地龙头企业老板，兼市人大代表。难缠，但能动员项目和部分代表票。走近他等于走近风险。',
    principle:22, renqing:88, greed:74, caution:34,
    faction:'shangjie', factionName:'商界人情网',
    lines:{
      idle:['政府多支持实业，大家都好过。','代表们也要听实话，不是听空话。','有些事，桌面上说不清。'],
      high:['{名}说话，我方某听着。','人大会上，我帮你稳一稳。'],
      low:['生意人最怕朝令夕改。','你要是不认人，我也懒得认。']
    }
  },
  pei: {
    id:'pei', name:'裴知远', title:'市委组织部副部长', img:'assets/npc_pei.webp',
    bio:'管干部程序的人。谨慎、重程序。考察谈话时她的评价分量很重。',
    principle:78, renqing:38, greed:14, caution:86,
    faction:'zuzhi', factionName:'组织工作条线',
    lines:{
      idle:['履历要过得了关。','德能勤绩廉，一项都不能糊。','差额推荐，不是走过场。'],
      high:['你的岗位经历，目前是够的。','考察材料里，我会写实。'],
      low:['任职时间还差一点。','群众口碑这块，要补。']
    }
  }
};

NS.FACTIONS = {
  none:{ name:'未站队', desc:'保持独立，两边不得罪，也得不到派系加成。' },
  zhongshu:{ name:'中枢脉络', desc:'靠近周砚青一侧，清正时加分，派系恶斗时也安全些。' },
  bendi:{ name:'本地一脉', desc:'陆衡等人脉，县里好办事，出市以后边际变小。' },
  shengpai:{ name:'省联线', desc:'贺铭那一侧，升得快也摔得快。' },
  shangjie:{ name:'商界网', desc:'方柏年的人情网，项目与代表票有用，把柄也涨得快。' }
};

NS.PROJECTS = [
  { id:'park', name:'滨江产业园扩容', cost:28, energy:1, tags:['economy'],
    effect:{ economy:12, livelihood:2, environment:-6, stability:-2 },
    desc:'招商落地，经济好看，环保与征地压力上升。' },
  { id:'oldtown', name:'老城棚改二期', cost:24, energy:1, tags:['livelihood'],
    effect:{ livelihood:12, economy:3, stability:4, budget:-8 },
    desc:'民生加分，财政吃紧，推进慢会引发信访。' },
  { id:'eco', name:'青溪河流域整治', cost:22, energy:1, tags:['environment'],
    effect:{ environment:14, economy:-4, livelihood:3, party:2 },
    desc:'环保督察爱看，短期拖累部分企业产值。' },
  { id:'stable', name:'基层矛盾排查专项', cost:12, energy:1, tags:['stability'],
    effect:{ stability:12, livelihood:4, economy:-2 },
    desc:'稳住信访和舆情，对GDP几乎无直接贡献。' },
  { id:'partyedu', name:'干部作风整训', cost:8, energy:1, tags:['party'],
    effect:{ party:10, integrity:4, team:3 },
    desc:'党建与廉政分，对经济无即时刺激。' },
  { id:'transit', name:'城乡公交一体化', cost:18, energy:1, tags:['livelihood','economy'],
    effect:{ livelihood:8, economy:5, budget:-5 },
    desc:'群众有感，也能服务园区通勤。' },
  { id:'agro', name:'特色农业品牌县', cost:14, energy:1, tags:['economy','livelihood'],
    effect:{ economy:7, livelihood:6, environment:2 },
    desc:'稳妥的中庸项目，爆发力一般。' },
  { id:'cut', name:'压减非急项目', cost:0, energy:0, tags:['budget'],
    effect:{ budget:18, economy:-3, livelihood:-2, public:-3 },
    desc:'砍项目腾财力，民意会嘀咕。' }
];

NS.EVENTS = [
  { id:'petition', name:'水库移民上访', weight:10, minTurn:1,
    text:'十余名水库移民到县政府反映补偿尾款。陆衡暗示：别让事情闹到市里。',
    npc:'lu',
    choices:[
      { t:'按政策复核，公开答复', effects:{ stability:6, livelihood:4, public:5, energy:-1 }, tip:'稳妥' },
      { t:'先压下去，承诺年底解决', effects:{ stability:2, leverage:4, public:-4, lu:5 }, tip:'人情+把柄' },
      { t:'请市里协调专项资金', effects:{ trust:3, budget:-6, stability:4 }, tip:'找上级' }
    ]},
  { id:'invest', name:'沿海企业考察团', weight:9, minTurn:1,
    text:'一支考察团看中产业园。方柏年私下说，他可以“撮合”，但希望园区配套倾斜。',
    npc:'fang',
    choices:[
      { t:'走正规招商程序，公开竞价配套', effects:{ economy:6, integrity:3, fang:-4 }, tip:'清正' },
      { t:'请方柏年出面协调，记下这份人情', effects:{ economy:10, fang:12, leverage:6, debtFang:1 }, tip:'请托' },
      { t:'条件太苛刻，婉拒', effects:{ economy:-2, environment:2, fang:-6 }, tip:'放弃' }
    ]},
  { id:'safety', name:'工地脚手架事故', weight:8, minTurn:2,
    text:'园区在建工地发生坠落事故，一人重伤。舆情开始发酵。',
    npc:'shen',
    choices:[
      { t:'停工整顿，彻查并通报', effects:{ stability:4, economy:-5, integrity:5, shen:6, public:3 }, tip:'担当' },
      { t:'先稳舆情，内部从轻处理', effects:{ economy:1, leverage:8, shen:-10, integrity:-6, public:-5 }, tip:'隐患' },
      { t:'让贺铭去前线扛责', effects:{ he:-8, team:-4, stability:2, trust:-2 }, tip:'甩锅' }
    ]},
  { id:'inspect', name:'环保突击抽查', weight:8, minTurn:2,
    text:'市里环保抽查发现沿线小作坊偷排。周砚青要结果，不要借口。',
    npc:'zhou',
    choices:[
      { t:'关停整顿，背上短期经济账', effects:{ environment:10, economy:-6, zhou:6, trust:4 }, tip:'听书记' },
      { t:'选择性关停，保住重点税源', effects:{ environment:3, economy:2, leverage:5, zhou:-4 }, tip:'和稀泥' },
      { t:'把压力压给乡镇', effects:{ team:-6, environment:2, public:-3 }, tip:'推责' }
    ]},
  { id:'rival', name:'贺铭抢功', weight:7, minTurn:2,
    text:'贺铭在市里汇报时，把你主导的棚改说成他统筹的。陆衡看着你，等你表态。',
    npc:'he',
    choices:[
      { t:'会上当场澄清事实', effects:{ he:-10, trust:3, team:2, lu:3 }, tip:'硬刚' },
      { t:'会后私下谈，换他一个人情', effects:{ he:6, leverage:3, team:-1 }, tip:'交易' },
      { t:'装作不在意，做好下一次', effects:{ integrity:2, he:2, trust:-1 }, tip:'忍' }
    ]},
  { id:'banquet', name:'企业家私宴邀请', weight:7, minTurn:3,
    text:'方柏年邀请你参加“小型茶叙”，说几位代表也会来。沈岚的作风提醒还在耳边。',
    npc:'fang',
    choices:[
      { t:'不去，改在办公室谈公事', effects:{ integrity:5, shen:4, fang:-5, public:2 }, tip:'避嫌' },
      { t:'去，只谈项目不谈人事', effects:{ fang:8, economy:3, leverage:5, shen:-3 }, tip:'擦边' },
      { t:'去，并请他帮忙“打点”代表', effects:{ fang:14, leverage:12, integrity:-8, shen:-12 }, tip:'高风险' }
    ]},
  { id:'cadre', name:'乡镇书记人选争议', weight:7, minTurn:3,
    text:'一个乡镇党委书记空缺。陆衡属意自己的人，贺铭推另一人，裴知远提醒你程序。',
    npc:'pei',
    choices:[
      { t:'支持陆衡推荐，换他力挺你', effects:{ lu:10, he:-6, pei:-2, factionBias:'bendi' }, tip:'站队本地' },
      { t:'支持贺铭，换一条省联线', effects:{ he:10, lu:-6, leverage:4, factionBias:'shengpai' }, tip:'站队省联' },
      { t:'坚持差额考察，谁合适用谁', effects:{ pei:8, integrity:4, team:3, lu:-2, he:-2 }, tip:'程序' }
    ]},
  { id:'media', name:'短视频吐槽县政', weight:6, minTurn:2,
    text:'一条吐槽公交和学位的短视频阅读破十万。值班信息要你表态。',
    npc:null,
    choices:[
      { t:'回应关切，限时整改', effects:{ public:8, livelihood:4, energy:-1 }, tip:'回应' },
      { t:'冷处理，等热度过去', effects:{ public:-6, stability:-2 }, tip:'鸵鸟' },
      { t:'找平台协调降温', effects:{ public:-2, leverage:3, integrity:-2 }, tip:'灰区' }
    ]},
  { id:'xunshi', name:'巡视组进驻传闻', weight:5, minTurn:4, once:true,
    text:'省里巡视组可能近期进驻江城。风气要变。沈岚约你谈话：把能说清的事先说清。',
    npc:'shen', special:'tighten',
    choices:[
      { t:'主动说明过往人情往来的风险点', effects:{ shen:8, integrity:6, leverage:-4, trust:3 }, tip:'自查' },
      { t:'按兵不动，材料能圆就圆', effects:{ leverage:2, shen:-4 }, tip:'赌' },
      { t:'向周砚青靠拢，表态支持整肃', effects:{ zhou:8, factionBias:'zhongshu', he:-3 }, tip:'站队清正' }
    ]},
  { id:'flood', name:'汛期险情', weight:6, minTurn:3,
    text:'连夜暴雨，青溪河告急。需要你坐镇还是去市里开会争经费？',
    npc:'zhou',
    choices:[
      { t:'坐镇一线指挥', effects:{ public:8, stability:6, trust:5, economy:-2, energy:-1 }, tip:'担当' },
      { t:'去市里要钱要物资', effects:{ budget:10, trust:3, public:2, lu:3 }, tip:'资源' },
      { t:'让副职顶上，你两边打电话', effects:{ team:-3, stability:2, public:-2 }, tip:'遥控' }
    ]},
  { id:'black', name:'涉黑线索试探', weight:3, minTurn:4, once:true,
    text:'有人暗示：某砂石码头的“地方势力”能帮你压住上访，只要工程分包“照顾”他们。这是高压线。',
    npc:'fang',
    choices:[
      { t:'拒绝，并转交政法线索', effects:{ integrity:10, shen:10, stability:4, fang:-8, trust:6 }, tip:'正确' },
      { t:'假装没听懂，岔开话题', effects:{ integrity:2, leverage:2 }, tip:'回避' },
      { t:'默许“协调”以换稳定', effects:{ stability:6, economy:4, leverage:20, integrity:-20, shen:-20, endFlag:'triad' }, tip:'出局风险' }
    ]},
  { id:'budget', name:'财政吃紧会议', weight:7, minTurn:2,
    text:'县里可用财力告急。教育追加和园区配套撞车。',
    npc:'lu',
    choices:[
      { t:'保民生教育追加', effects:{ livelihood:8, public:6, economy:-3, budget:-8 }, tip:'民生' },
      { t:'保园区配套', effects:{ economy:8, fang:5, public:-4, budget:-8 }, tip:'增长' },
      { t:'两边各砍一刀', effects:{ livelihood:2, economy:2, team:-2, public:-1, budget:-4 }, tip:'平衡' }
    ]},
  { id:'eval', name:'民主测评前夜', weight:5, minTurn:5,
    text:'测评在即。裴知远说口碑一般；贺铭似乎在散话。',
    npc:'pei',
    choices:[
      { t:'走访座谈，听意见不画票', effects:{ public:5, pei:5, team:3 }, tip:'正道' },
      { t:'请陆衡出面“打个招呼”', effects:{ lu:6, leverage:5, pei:-4, team:2 }, tip:'人情' },
      { t:'拿贺铭的把柄反制', effects:{ he:-8, leverage:8, integrity:-5, team:-4 }, tip:'互咬' }
    ]},
  { id:'newboss', name:'周砚青约谈', weight:5, minTurn:6, once:true,
    text:'周砚青单独约谈：市里需要能扛事的人。他问你，更看重实绩，还是“会来事”。',
    npc:'zhou',
    choices:[
      { t:'实绩说话，程序走稳', effects:{ zhou:10, trust:6, integrity:4, climateNudge:'qingzheng' }, tip:'清正' },
      { t:'两手都要，但守住底线', effects:{ zhou:5, trust:3, renqing:2 }, tip:'中庸' },
      { t:'表示懂得“大局和人情”', effects:{ zhou:-2, he:4, leverage:3, climateNudge:'paixi' }, tip:'站队' }
    ]}
];

NS.ENDINGS = {
  shuji: { title:'主政一方', subtitle:'江城市委书记',
    text:'{名}走过推荐、考察、票决与人大程序，站到了江城市委书记的位置。南州的江湖还大，但这一局，赢在了程序与判断之间。' },
  shengwei: { title:'进省委视野', subtitle:'调任省内重要岗位',
    text:'市委书记任上的表现进入省委视野。你离开江城，走向更大的舞台——那是下一局的故事。' },
  promote: { title:'稳步升迁', subtitle:'岗位上了一个台阶',
    text:'你没有走到最高，但每一次窗口都踩在实绩与程序上。仕途仍在延续。' },
  pingdiao: { title:'平调离开', subtitle:'交流任职',
    text:'组织安排你平调至另一地市同类岗位。不算升，也不算贬——有人说这是保护，有人说这是冷藏。' },
  gairen: { title:'改任非领导职务', subtitle:'退居二线',
    text:'你被改任巡视员一类职务。办公桌还在，决策权已不在。' },
  jiangzhi: { title:'降职安排', subtitle:'仕途受挫',
    text:'考核与责任追究落下，你被降职使用。江城的灯火依旧，位置已经换人。' },
  wenze: { title:'问责下台', subtitle:'责任追究',
    text:'事故、舆情或考核红线被触发。组织对你进行问责，你离开了领导岗位。' },
  qingsuan: { title:'把柄清算', subtitle:'风气一变',
    text:'当年好用的人情，在风气收紧后变成材料。巡视与专案交织，{名}被带走调查。一时上去，一朝清算。' },
  triad: { title:'高压线', subtitle:'涉黑涉恶零容忍',
    text:'你碰了不该碰的势力。专案组进驻后，一切升迁与辩解都失去意义。' }
};

NS.TURN_LABELS = [
  '', '第1年·上半年','第1年·下半年','第2年·上半年','第2年·下半年',
  '第3年·上半年','第3年·下半年','第4年·上半年','第4年·下半年',
  '第5年·上半年','第5年·下半年','第6年·上半年','第6年·下半年'
];

NS.WINDOWS = { 3:1, 6:1, 9:1, 12:1 }; // 换届/提拔窗口回合

NS.TASKS = [
  { turn:1, text:'站稳脚跟：经济与稳定不低于警戒，熟悉与陆衡的分工。' },
  { turn:2, text:'交出首份成绩：至少推进两个项目，并处理信访隐患。' },
  { turn:3, text:'窗口期将至：补齐履历观感，准备民主推荐。' },
  { turn:4, text:'新岗位适应：党建与班子协作权重上升。' },
  { turn:5, text:'市里开始点名要人：注意贺铭与方柏年的动作。' },
  { turn:6, text:'升市窗口：推荐—考察—票决—人大，一项都不能砸。' },
  { turn:7, text:'副市级平台：视野从一县扩到全市，指标更难平衡。' },
  { turn:8, text:'风气可能生变：把柄管理比项目更重要。' },
  { turn:9, text:'市长争夺战：人大选举是最后一道关。' },
  { turn:10, text:'主政市政府：对上对下两头烧。' },
  { turn:11, text:'向市委书记冲刺：周砚青的态度决定天花板。' },
  { turn:12, text:'终局窗口：升迁、平调或清算，取决于你一路留下的痕迹。' }
];

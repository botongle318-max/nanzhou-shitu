/* 《南州仕途》核心逻辑 */
(function(){
const SAVE_KEY='nanzhou_shitu_v1';
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;

let S=null; // state
let ui={ toastTimer:null };

function defaultNpcs(){
  const o={};
  for(const id in NS.NPCS){
    const n=NS.NPCS[id];
    o[id]={ trust: id==='lu'?55:id==='zhou'?40:id==='fang'?40:35, debt:0, met:false };
  }
  return o;
}

function newGame(){
  S={
    ver:1,
    turn:1,
    post:'xianzhang',
    name:'顾临川',
    energy:3,
    energyMax:3,
    budget:100,
    ind:{ economy:52, livelihood:50, stability:55, environment:48, party:50 },
    trust:48, public:50, team:52, integrity:72,
    leverage:0,
    climate:'renqing',
    faction:'none',
    resume:[
      { post:'乡镇党委书记', turns:3 },
      { post:'副县长', turns:2 },
      { post:'青溪县县长', turns:0 }
    ],
    postTurns:0,
    npcs:defaultNpcs(),
    flags:{},
    projectsDone:[],
    phase:'brief', // brief | act | window | end
    actStep:'projects', // projects | events | social | ready
    eventsQueue:[],
    eventIndex:0,
    windowStage:null,
    windowData:null,
    tut:'on',
    tutStep:1,
    log:[],
    ending:null,
    seasonActions:0
  };
  return S;
}

function save(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(S)); }catch(e){}
}
function load(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(!raw) return null;
    const d=JSON.parse(raw);
    if(!d||!d.ver) return null;
    S=d;
    // 旧存档无 tut 字段：视为已过开局，不强制拉回教程
    if(S.tut==null){ S.tut='done'; S.tutStep=0; }
    if(S.tut==='on' && S.tutStep===8) S.tutStep=7;
    return S;
  }catch(e){ return null; }
}
function clearSave(){ try{ localStorage.removeItem(SAVE_KEY);}catch(e){} }

function climate(){ return NS.CLIMATE[S.climate]||NS.CLIMATE.renqing; }
function post(){ return NS.POSTS[S.post]; }
function yearLabel(){ return NS.TURN_LABELS[S.turn]||('第'+S.turn+'季'); }
function pname(){ return (S&&S.name)||'顾临川'; }

function inTut(){ return !!(S && S.tut==='on'); }

function hideCoach(){
  const c=$('#coach'); if(c) c.classList.remove('on');
  $$('.tut-hl').forEach(e=>e.classList.remove('tut-hl'));
  $$('.tut-dim').forEach(e=>e.classList.remove('tut-dim'));
  const nav=$('#nav'); if(nav) nav.classList.remove('tut-lock');
  const g=$('#game'); if(g) g.classList.remove('tut-on');
}

function finishTut(how){
  if(S){ S.tut=how||'done'; S.tutStep=0; }
  hideCoach();
  save();
}

function skipTut(){
  NSAudio.click();
  finishTut('skipped');
  closeSheet();
  if(!S) return;
  if(S.phase==='brief') showBrief();
  else if(S.phase==='window') renderWindow();
  else if(S.actStep==='social' || S.phase==='act') renderAct();
  else showBrief();
}

function showCoach(text, opts){
  opts=opts||{};
  const ts=$('#toast'); if(ts) ts.classList.remove('on');
  const c=$('#coach'); if(!c) return;
  c.classList.add('on');
  const g=$('#game'); if(g) g.classList.add('tut-on');
  const tx=$('#coachText'); if(tx) tx.innerHTML=text;
  const btn=$('#coachNext');
  if(btn){
    if(opts.next){
      btn.style.display='block';
      btn.textContent=opts.nextLabel||'下一步';
      btn.onclick=()=>{ NSAudio.click(); opts.next(); };
    } else {
      btn.style.display='none';
      btn.onclick=null;
    }
  }
  const sk=$('#tutSkip'); if(sk) sk.onclick=skipTut;
  $$('.tut-hl').forEach(e=>e.classList.remove('tut-hl'));
  $$('.tut-dim').forEach(e=>e.classList.remove('tut-dim'));
  (opts.dim||[]).forEach(sel=> $$(sel).forEach(e=>e.classList.add('tut-dim')) );
  (opts.hl||[]).forEach(sel=> $$(sel).forEach(e=>{ e.classList.add('tut-hl'); e.classList.remove('tut-dim'); }) );
  const nav=$('#nav');
  if(nav) nav.classList.toggle('tut-lock', opts.lockNav!==false);
  const first=opts.hl && opts.hl.length ? $(opts.hl[0]) : null;
  if(first && first.scrollIntoView){
    setTimeout(()=>first.scrollIntoView({block:'center', behavior:'smooth'}), 40);
  }
}

function runTutorial(){
  if(!inTut()){ hideCoach(); return; }
  const step=S.tutStep||1;
  if(step===1){
    showCoach('先看本季任务和五项指标。<br>经济、民生、稳定、环保、党建会互相打架：保增长可能压到环保，抓整治也可能短期掉经济。', {
      next:()=>{ S.tutStep=2; save(); runTutorial(); },
      hl:['#tutTask','#tutInds']
    });
  } else if(step===2){
    showCoach('看完后，点这里开始做事。', { hl:['#btnStartAct'] });
  } else if(step===3){
    showCoach('花精力和财力，上一个项目。点这个立项。', {
      hl:['#tutProj'],
      dim:['#btnEv','.proj']
    });
  } else if(step===4){
    showCoach('项目已立项。点这里去处理本季事件。', { hl:['#btnEv'], dim:['.proj'] });
  } else if(step===5){
    showCoach('遇到事要做选择。不同选择会影响指标和关系。点一个选项。', { hl:['#main .choice'] });
  } else if(step===6){
    showCoach('再试一次人情往来。点「去人情」。', { hl:['#goRen'], dim:['#goBan','#btnEnd'] });
  } else if(step===7){
    showCoach('陆衡是县委书记，开局是你的搭档。点他，试一次拜访或请托。', {
      hl:['.npc[data-id="lu"]'],
      dim:['.npc','.npclist + .card']
    });
  } else if(step===8){
    showCoach('点「得体拜访」或「提出请托」。结果看当下风气和对方性格，走人情可能积下把柄。', {
      hl:['#sheet .choice[data-a="1"]','#sheet .choice[data-a="2"]'],
      dim:['#sheet .choice[data-a="3"]','#sheet .choice[data-a="0"]']
    });
  } else if(step===9){
    showCoach('换届时要过推荐、考察、票决和人大。没过不一定出局，也可能平调或留任。<br><br>每半年一轮。把事做成、过考察，争取从县长走到市委书记。', {
      nextLabel:'开始上任',
      next:()=>{
        finishTut('done');
        toast('教程结束，本季可以继续做事。','ok');
        showRenqing();
      }
    });
  } else {
    hideCoach();
  }
}

function addLog(msg){ S.log.unshift({t:S.turn, msg}); if(S.log.length>40) S.log.pop(); }

function applyEffects(fx, source){
  if(!fx) return [];
  const notes=[];
  const bump=(key,val,label)=>{
    if(!val) return;
    if(key in S.ind){ S.ind[key]=clamp(S.ind[key]+val); notes.push([label||key,val]); }
    else if(key==='budget'){ S.budget=Math.max(0,S.budget+val); notes.push(['财政',val]); }
    else if(key==='energy'){ S.energy=clamp(S.energy+val,0,S.energyMax); notes.push(['精力',val]); }
    else if(key==='trust'){ S.trust=clamp(S.trust+val); notes.push(['上级信任',val]); }
    else if(key==='public'){ S.public=clamp(S.public+val); notes.push(['民意',val]); }
    else if(key==='team'){ S.team=clamp(S.team+val); notes.push(['班子',val]); }
    else if(key==='integrity'){ S.integrity=clamp(S.integrity+val); notes.push(['廉政',val]); }
    else if(key==='leverage'){ S.leverage=Math.max(0,S.leverage+val); notes.push(['把柄',val]); }
    else if(NS.NPCS[key]){ S.npcs[key].trust=clamp(S.npcs[key].trust+val); notes.push([NS.NPCS[key].name,val]); }
    else if(key==='debtFang'){ S.npcs.fang.debt+=val; }
    else if(key==='factionBias' && typeof val==='string'){ if(S.faction==='none'||chance(0.6)) S.faction=val; notes.push(['站队倾向',0]); }
    else if(key==='climateNudge' && typeof val==='string'){ maybeSetClimate(val, '约谈后风气微调'); }
    else if(key==='endFlag'){ S.flags[val]=true; }
  };
  for(const k in fx) bump(k, fx[k], null);
  // map Chinese tips already in notes via keys — polish labels
  const map={economy:'经济',livelihood:'民生',stability:'稳定',environment:'环保',party:'党建'};
  notes.forEach(n=>{ if(map[n[0]]) n[0]=map[n[0]]; });
  return notes;
}

function maybeSetClimate(id, reason){
  if(!NS.CLIMATE[id]||S.climate===id) return;
  const old=climate().name;
  S.climate=id;
  addLog((reason||'风气变化')+'：'+old+' → '+climate().name);
  toast('风气转为「'+climate().name+'」', 'warn');
  if(id==='qingzheng') NSAudio.playTheme('tense');
  // 清算检定
  if((id==='qingzheng') && S.leverage>=12){
    const risk=Math.min(0.85, 0.15+S.leverage*0.035);
    if(chance(risk)){
      triggerEnding('qingsuan');
    } else {
      toast('旧关系被翻出，惊出一身汗……把柄仍在。','bad');
      S.trust=clamp(S.trust-8);
      S.integrity=clamp(S.integrity-5);
    }
  }
}

function clearFloats(){ const host=$('#floats'); if(host) host.innerHTML=''; }
function toast(msg, kind){
  const el=$('#toast');
  el.textContent=msg;
  el.className='toast on '+(kind||'');
  clearTimeout(ui.toastTimer);
  ui.toastTimer=setTimeout(()=>el.classList.remove('on'), 2200);
}

function floatNotes(notes){
  if(!notes||!notes.length) return;
  const host=$('#floats');
  notes.forEach((n,i)=>{
    const d=document.createElement('div');
    d.className='float '+(n[1]>=0?'up':'down');
    d.textContent=(n[1]>=0?'+':'')+n[1]+' '+n[0];
    d.style.left=(20+Math.random()*60)+'%';
    d.style.animationDelay=(i*0.08)+'s';
    host.appendChild(d);
    setTimeout(()=>d.remove(), 1600);
  });
}

/* ---------- 人情演算：风气 × NPC ---------- */
function favorOutcome(npcId, intensity){
  // intensity: 1 得体往来 / 2 请托 / 3 利益交换（抽象）
  const n=NS.NPCS[npcId];
  const rel=S.npcs[npcId];
  const c=climate();
  const inten=intensity||2;
  let p = 0.35
    + (n.renqing/100)*0.35
    + (rel.trust/100)*0.2
    + (rel.debt*0.04)
    - (n.principle/100)*0.35
    - (n.caution/100)*0.15*(c.backlash);
  p *= c.favorMult;
  if(inten>=3) p += (n.greed/100)*0.25*c.favorMult;
  if(inten===1) p += 0.1;
  p=clamp(p,0.05,0.92);

  const success=chance(p);
  const notes=[];
  let text='';
  let backlash=false;

  if(success){
    const gain= Math.round(4+inten*3 + (100-n.principle)/20);
    rel.trust=clamp(rel.trust+gain);
    rel.debt+= (inten>=2?1:0);
    const lev=Math.round(inten * c.leverageGain * (0.6+n.greed/100));
    if(lev>0){ S.leverage+=lev; notes.push(['把柄',lev]); }
    notes.push([n.name,gain]);
    if(inten>=2 && chance(0.4)) { S.trust=clamp(S.trust+2); notes.push(['上级信任',2]); }
    text= rnd([
      n.name+'点了点头：「'+pname()+'，这事我记下了。」',
      n.name+'看着'+pname()+'，只说：「到时候再说。」',
      '一顿得体的往来之后，气氛松了些。'
    ]);
    if(n.principle>70 && inten>=3){
      // 高原则者即使答应也可能暗留一手
      if(chance(0.35)){
        S.flags['sting_'+npcId]=true;
        text+=' 但你隐约觉得，这份应承并不干净。';
      }
    }
  } else {
    backlash = chance((n.principle/100)*0.5*c.backlash) || (n.principle>85 && inten>=2);
    rel.trust=clamp(rel.trust-(backlash?8:3));
    notes.push([n.name, backlash?-8:-3]);
    if(backlash){
      S.integrity=clamp(S.integrity-4);
      S.trust=clamp(S.trust-3);
      notes.push(['廉政',-4],['上级信任',-3]);
      if(npcId==='shen'||S.climate==='qingzheng'){
        S.leverage+=2; notes.push(['把柄',2]);
      }
      text=rnd([
        n.name+'脸色一沉：「这类事，不要到我这里来。」',
        '对方明确拒绝，并暗示这会被记在印象里。',
        '请托失败——在当下的风气里，这很危险。'
      ]);
    } else {
      text=rnd([
        n.name+'婉拒了：「时机不对。」',
        '话不投机，只好作罢。'
      ]);
    }
  }
  return { success, backlash, text, notes, p };
}

/* ---------- 事件抽取 ---------- */
function pickEvents(count){
  const pool=NS.EVENTS.filter(e=>{
    if(e.minTurn && S.turn<e.minTurn) return false;
    if(e.once && S.flags['ev_'+e.id]) return false;
    return true;
  });
  // weight sample
  const out=[];
  const used={};
  for(let i=0;i<count && pool.length;i++){
    let total=0;
    pool.forEach(e=>{ if(!used[e.id]) total+=e.weight; });
    let r=Math.random()*total, pick=null;
    for(const e of pool){
      if(used[e.id]) continue;
      r-=e.weight; if(r<=0){ pick=e; break; }
    }
    if(!pick) break;
    used[pick.id]=1;
    out.push(pick.id);
  }
  // tutorial force
  if(S.turn===1) out[0]='petition';
  if(S.turn===2 && !out.includes('invest')) out[1]='invest';
  if(inTut()) return out.slice(0,1);
  return out;
}

/* ---------- 回合 ---------- */
function startTurn(){
  S.phase='brief';
  S.energy=S.energyMax;
  S.actStep='projects';
  S.eventIndex=0;
  S.seasonActions=0;
  S.eventsQueue=pickEvents(S.turn<=2?2:3);
  // 被动漂移
  if(S.budget<30){ S.ind.economy=clamp(S.ind.economy-2); S.public=clamp(S.public-1); }
  // 随机风气事件
  if(S.turn===5 && S.climate!=='qingzheng' && chance(0.5)){
    // 传闻
  }
  if(S.turn===8){ maybeSetClimate('qingzheng','巡视组进驻'); }
  else if(S.turn===4 && S.climate==='renqing' && chance(0.35)){ maybeSetClimate('paixi','人事调整牵动派系'); }
  else if(S.turn===7 && S.leverage>=10 && chance(0.4)){ maybeSetClimate('songchi','一段松弛期'); }

  save();
  showBrief();
}

function doProject(pid){
  const p=NS.PROJECTS.find(x=>x.id===pid);
  if(!p) return;
  if(S.energy<p.energy){ toast('精力不足','bad'); NSAudio.bad(); return; }
  if(p.cost>0 && S.budget<p.cost){ toast('财力不足','bad'); NSAudio.bad(); return; }
  S.energy-=p.energy;
  if(p.cost>0) S.budget-=p.cost;
  const notes=applyEffects(p.effect);
  S.projectsDone.push(p.id);
  S.seasonActions++;
  addLog('推进项目：'+p.name);
  NSAudio.ok();
  floatNotes(notes);
  toast(p.name+'已立项','ok');
  if(inTut() && S.tutStep===3){ S.tutStep=4; save(); }
  renderAct();
}

function finishProjects(){
  S.actStep='events';
  if(!S.eventsQueue.length){ S.actStep='social'; }
  renderAct();
}

function currentEvent(){
  const id=S.eventsQueue[S.eventIndex];
  return NS.EVENTS.find(e=>e.id===id);
}

function chooseEvent(ci){
  const ev=currentEvent();
  if(!ev) return;
  const ch=ev.choices[ci];
  S.flags['ev_'+ev.id]=true;
  const notes=applyEffects(ch.effects);
  if(ev.special==='tighten'){ S.flags._xunshi=true; maybeSetClimate('qingzheng','巡视压力'); NSAudio.playTheme('tense'); }
  if(S.flags.triad){ triggerEnding('triad'); return; }
  addLog('事件「'+ev.name+'」：'+ch.t);
  NSAudio.click();
  floatNotes(notes);
  // sting check
  for(const id in S.npcs){
    if(S.flags['sting_'+id] && chance(0.2)){
      S.leverage+=3; S.trust=clamp(S.trust-4);
      toast(NS.NPCS[id].name+'在考察渠道留了一手','warn');
    }
  }
  S.eventIndex++;
  if(inTut() && S.tutStep===5){
    S.tutStep=6;
    S.eventIndex=S.eventsQueue.length;
    S.actStep='social';
    save();
    renderAct();
    return;
  }
  if(S.eventIndex>=S.eventsQueue.length){
    S.actStep='social';
    renderAct();
  } else {
    renderEvent();
  }
  save();
}

function endSeason(){
  if(inTut()){ toast('先跟着教程走完这一步','warn'); return; }
  // 结算本季
  S.postTurns++;
  const cur=S.resume[S.resume.length-1];
  if(cur) cur.turns=(cur.turns||0)+1;

  // 指标软惩罚：过低
  ['economy','livelihood','stability','environment','party'].forEach(k=>{
    if(S.ind[k]<35){ S.trust=clamp(S.trust-3); S.public=clamp(S.public-2); }
  });
  if(S.ind.stability<30){ S.trust=clamp(S.trust-6); addLog('稳定指标告急，上级不满。'); }
  if(S.integrity<40){ S.trust=clamp(S.trust-4); }

  // 年底考核感
  if(S.turn%2===0){
    const avg=(S.ind.economy+S.ind.livelihood+S.ind.stability+S.ind.environment+S.ind.party)/5;
    let grade='称职';
    if(avg>=70 && S.integrity>=60) grade='优秀';
    else if(avg<45 || S.integrity<45) grade='基本称职';
    if(S.ind.stability<28 || S.integrity<35) grade='不称职';
    addLog(pname()+' · '+yearLabel()+'考核等次：'+grade);
    toast('本学期考核：'+grade, grade==='优秀'?'ok':grade==='不称职'?'bad':'');
    if(grade==='优秀') S.trust=clamp(S.trust+5);
    if(grade==='不称职'){ S.trust=clamp(S.trust-10); if(S.trust<25) { triggerEnding('wenze'); return; } }
  }

  // 窗口
  if(NS.WINDOWS[S.turn]){
    beginWindow();
    return;
  }

  S.turn++;
  if(S.turn>12){
    // 终局判定
    finalizeGame();
    return;
  }
  startTurn();
}

/* ---------- 换届窗口 ---------- */
function beginWindow(){
  S.phase='window';
  S.windowStage='intro';
  const next = post().next[0];
  const target = next==='shengwei' ? null : NS.POSTS[next];
  // 计算各关成功率
  const c=climate();
  const perf=(S.ind.economy+S.ind.livelihood+S.ind.stability+S.ind.environment+S.ind.party)/5;
  const npcBoost=(id)=> (S.npcs[id]?.trust||0);

  let rec = 0.25 + (perf/100)*0.35*c.perfWeight + (S.trust/100)*0.25 + (S.public/100)*0.1;
  // 派系
  if(S.faction!=='none'){
    const ally = S.faction==='bendi'?npcBoost('lu'): S.faction==='shengpai'?npcBoost('he'): S.faction==='zhongshu'?npcBoost('zhou'): npcBoost('fang');
    rec += (ally/100)*0.2*c.factionWeight;
    // 站错边惩罚粗略：若派系林立且与周不和
    if(c.id==='paixi' && S.faction==='shengpai' && S.npcs.zhou.trust<40) rec -= 0.15;
  }
  rec += (npcBoost('lu')+npcBoost('zhou')+npcBoost('pei'))/300*0.2;
  rec -= S.leverage*0.008;
  rec=clamp(rec,0.08,0.95);

  let exam = 0.3 + (S.integrity/100)*0.3 + (perf/100)*0.25 + (npcBoost('pei')/100)*0.15 + (npcBoost('shen')/100)*0.1;
  exam -= S.leverage*0.012;
  if(S.flags.triad) exam=0.01;
  exam=clamp(exam,0.05,0.95);

  let vote = 0.28 + (S.trust/100)*0.3 + (perf/100)*0.2*c.perfWeight + (npcBoost('zhou')/100)*0.25*c.factionWeight;
  vote += (S.faction==='zhongshu'?0.08:0);
  vote -= S.leverage*0.01;
  vote=clamp(vote,0.05,0.95);

  let congress = 0.35 + (S.public/100)*0.25 + (npcBoost('fang')/100)*0.2 + (perf/100)*0.15;
  congress -= (S.leverage>15?0.1:0);
  congress=clamp(congress,0.08,0.95);

  S.windowData={
    from:S.post,
    to:next,
    toName: target? target.name : '省内进一步使用',
    rec, exam, vote, congress,
    passed:{},
    result:null
  };
  NSAudio.playTheme('meet');
  renderWindow();
  save();
}

function windowAdvance(choice){
  const w=S.windowData;
  const stage=S.windowStage;
  if(stage==='intro'){
    S.windowStage='recommend';
    renderWindow(); return;
  }
  if(stage==='recommend'){
    // 可选：临场请托
    if(choice==='favor_lu'){
      const r=favorOutcome('lu',2); floatNotes(r.notes); toast(r.text, r.success?'ok':'bad');
      if(r.success) w.rec=clamp(w.rec+0.08);
    }
    if(choice==='favor_he'){
      const r=favorOutcome('he',2); floatNotes(r.notes); toast(r.text, r.success?'ok':'bad');
      if(r.success) w.rec=clamp(w.rec+0.06);
    }
    const ok=chance(w.rec);
    w.passed.rec=ok;
    if(!ok){ w.result='fail_rec'; finishWindow(); return; }
    S.windowStage='exam';
    NSAudio.stamp();
    renderWindow(); return;
  }
  if(stage==='exam'){
    if(choice==='clean'){
      S.integrity=clamp(S.integrity+2);
      w.exam=clamp(w.exam+0.03);
    }
    const ok=chance(w.exam);
    w.passed.exam=ok;
    if(!ok){ w.result='fail_exam'; finishWindow(); return; }
    // sting
    let stung=false;
    for(const id in S.npcs){
      if(S.flags['sting_'+id]){ stung=true; w.exam-=0.1; }
    }
    if(stung && chance(0.4)){ w.result='fail_exam'; addLog('考察中有人如实反映了人情往来。'); finishWindow(); return; }
    S.windowStage='vote';
    NSAudio.stamp();
    renderWindow(); return;
  }
  if(stage==='vote'){
    // 市县党政正职：全会票决抽象
    if(choice==='stand_zhou'){
      const r=favorOutcome('zhou',1); floatNotes(r.notes);
      if(r.success){ w.vote=clamp(w.vote+0.07); S.faction='zhongshu'; }
    }
    const ok=chance(w.vote);
    w.passed.vote=ok;
    if(!ok){ w.result='fail_vote'; finishWindow(); return; }
    S.windowStage='congress';
    NSAudio.stamp();
    renderWindow(); return;
  }
  if(stage==='congress'){
    if(choice==='fang'){
      const r=favorOutcome('fang',2); floatNotes(r.notes);
      if(r.success) w.congress=clamp(w.congress+0.1);
    }
    const ok=chance(w.congress);
    w.passed.congress=ok;
    w.result = ok ? 'success' : 'fail_congress';
    finishWindow();
  }
}

function finishWindow(){
  const w=S.windowData;
  S.windowStage='result';
  if(w.result==='success'){
    // 晋升
    if(w.to==='shengwei'){
      triggerEnding('shengwei'); return;
    }
    const np=NS.POSTS[w.to];
    S.post=w.to;
    S.postTurns=0;
    S.resume.push({ post:np.name, turns:0 });
    S.trust=clamp(S.trust+6);
    S.energyMax = S.post==='xianzhang'?3:4;
    addLog('过关：任职 '+np.name);
    NSAudio.ok();
    // 若已是市委书记且是第12回合
    if(S.post==='shuji' && S.turn>=12){
      renderWindow();
      setTimeout(()=>triggerEnding('shuji'), 800);
      return;
    }
  } else {
    // 失败分流
    NSAudio.bad();
    if(S.leverage>=18 && chance(0.45)){ triggerEnding('qingsuan'); return; }
    if(w.result==='fail_exam' && S.integrity<45){ triggerEnding('wenze'); return; }
    if(w.result==='fail_vote' && S.trust<35){
      // 降职或改任
      if(chance(0.5)){ triggerEnding('jiangzhi'); return; }
      triggerEnding('gairen'); return;
    }
    // 否则平调或留任
    if(w.result==='fail_congress'){
      addLog('人大选举未过，改任或另用。');
      if(chance(0.5)){ triggerEnding('pingdiao'); return; }
    }
    addLog('窗口未过，留任观察。');
    S.trust=clamp(S.trust-5);
  }
  renderWindow();
}

function continueAfterWindow(){
  if(S.ending) return;
  if(S.post==='shuji' && S.turn>=10 && S.windowData?.result==='success'){
    // 还有机会冲省委
    if(S.turn>=12){ triggerEnding('shuji'); return; }
  }
  S.phase='act';
  S.turn++;
  if(S.turn>12){ finalizeGame(); return; }
  startTurn();
}

function finalizeGame(){
  if(S.post==='shuji'){ triggerEnding('shuji'); return; }
  if(S.post==='shizhang' && S.trust>=65 && S.integrity>=60){ triggerEnding('promote'); return; }
  if(S.leverage>=20){ triggerEnding('qingsuan'); return; }
  if(S.trust<30){ triggerEnding('jiangzhi'); return; }
  if(S.integrity<40){ triggerEnding('wenze'); return; }
  triggerEnding('pingdiao');
}

function triggerEnding(id){
  S.ending=id;
  S.phase='end';
  if(id==='qingsuan' && S.leverage<12) S.leverage=Math.max(S.leverage,16);
  save();
  const bad=['wenze','qingsuan','triad','jiangzhi','gairen'];
  NSAudio.playTheme(bad.includes(id)?'end_bad':'end_good');
  showEnding();
}

/* ---------- UI ---------- */
function show(scr){
  clearFloats();
  if(scr!=='#game') hideCoach();
  $$('.scr').forEach(e=>e.classList.remove('on'));
  const el=$(scr); if(el) el.classList.add('on');
}

function showTitle(){
  show('#title');
  NSAudio.playTheme('title');
  let has=false;
  try{ has=!!localStorage.getItem(SAVE_KEY); }catch(e){}
  $('#btnContinue').style.display = has ? 'block':'none';
}

function playMoodMusic(){
  if(!S){ NSAudio.playTheme('title'); return; }
  if(S.phase==='window'){
    const st=S.windowStage;
    if(st==='congress') NSAudio.playTheme('congress');
    else NSAudio.playTheme('meet');
    return;
  }
  if(S.phase==='end'){
    const bad=['wenze','qingsuan','triad','jiangzhi','gairen'];
    NSAudio.playTheme(bad.includes(S.ending)?'end_bad':'end_good');
    return;
  }
  if(S.leverage>=14 || (S.climate==='qingzheng' && S.leverage>=8) || S.flags._xunshi){
    NSAudio.playTheme('tense');
  } else {
    NSAudio.playTheme('daily');
  }
}
function showBrief(){
  show('#game');
  playMoodMusic();
  renderHUD();
  const task=NS.TASKS.find(t=>t.turn===S.turn) || {text:'完成本季治理与人事节奏。'};
  $('#main').innerHTML = `
    <div class="hero" style="background-image:url(${bgForPost()})">
      <div class="hero-cap">
        <div class="pill">${yearLabel()}</div>
        <h2>${post().name}</h2>
        <p>${post().scope} · ${post().rank}</p>
      </div>
    </div>
    <div class="card" id="tutTask">
      <div class="card-h">本季任务</div>
      <p class="body">${task.text}</p>
    </div>
    <div class="card">
      <div class="card-h">风气 · ${climate().name}</div>
      <p class="body">${climate().desc}</p>
      <div class="climate-bar"><i style="background:${climate().color};width:100%"></i></div>
    </div>
    <div class="card dims" id="tutInds">
      ${indRow()}
    </div>
    ${(!inTut() && S.turn<=2)?`<div class="card tip">先花精力上项目，再处理本季事件。人情往来可做可不做，但会留下痕迹。</div>`:''}
    <button class="btn primary" id="btnStartAct">进入本季政务</button>
  `;
  $('#btnStartAct').onclick=()=>{
    if(inTut() && S.tutStep===1){ toast('先看完这一步','warn'); return; }
    if(inTut() && S.tutStep===2){ S.tutStep=3; }
    S.phase='act'; S.actStep='projects'; NSAudio.click(); renderAct(); save();
  };
  setNav('home');
  if(inTut()) runTutorial();
}

function bgForPost(){
  const b=post().bg;
  if(b==='city') return 'assets/bg_city.webp';
  return 'assets/bg_county.webp';
}

function indRow(){
  const items=[
    ['经济',S.ind.economy,'#2a9d8f'],
    ['民生',S.ind.livelihood,'#e9c46a'],
    ['稳定',S.ind.stability,'#f4a261'],
    ['环保',S.ind.environment,'#2a9d8f'],
    ['党建',S.ind.party,'#c44536']
  ];
  return `<div class="inds">${items.map(([n,v,c])=>`
    <div class="ind"><span>${n}</span><b>${v}</b><div class="bar"><i style="width:${v}%;background:${c}"></i></div></div>
  `).join('')}</div>
  <div class="meta">
    <span>信任 ${S.trust}</span><span>民意 ${S.public}</span><span>班子 ${S.team}</span>
    <span>廉政 ${S.integrity}</span><span class="lev">把柄 ${S.leverage}</span>
  </div>`;
}

function renderHUD(){
  $('#hudPost').textContent=post().name;
  $('#hudTurn').textContent=yearLabel();
  $('#hudBud').textContent='财 '+S.budget;
  $('#hudEn').textContent='精力 '+S.energy+'/'+S.energyMax;
  $('#climateTag').textContent=climate().name;
  $('#climateTag').style.background=climate().color;
  const mb=$('#gMusic');
  if(mb) mb.textContent=NSAudio.musicOn?'♪':'♩';
}

function renderAct(){
  show('#game');
  renderHUD();
  setNav('home');
  if(inTut() && S.tutStep>=7){ showRenqing(); return; }
  if(S.actStep==='projects') renderProjects();
  else if(S.actStep==='events') renderEvent();
  else if(S.actStep==='social') renderSocialHint();
  else renderReady();
  if(inTut()) runTutorial();
}

function renderProjects(){
  let firstId=null;
  const list=NS.PROJECTS.map(p=>{
    const can=S.energy>=p.energy && (p.cost===0||S.budget>=p.cost);
    const fid=(!firstId && can)?'tutProj':'';
    if(fid) firstId=p.id;
    return `<button class="proj ${can?'':'off'}" data-id="${p.id}" ${fid?('id="'+fid+'"'):''}>
      <div class="ph"><b>${p.name}</b><span>${p.cost?('财'+p.cost):'回笼'} · 精力${p.energy||0}</span></div>
      <p>${p.desc}</p>
    </button>`;
  }).join('');
  $('#main').innerHTML=`
    <div class="sec-t">分配精力 · 上项目</div>
    <p class="sub">本季精力 ${S.energy}/${S.energyMax} · 财力 ${S.budget}。可选 0–3 个，然后处理事件。</p>
    <div class="plist">${list}</div>
    <button class="btn primary" id="btnEv">去处理事件 →</button>
  `;
  $$('.proj').forEach(b=>b.onclick=()=>{
    if(b.classList.contains('off')) return;
    if(inTut() && S.tutStep===3 && b.id!=='tutProj'){ toast('先点高亮的项目','warn'); return; }
    doProject(b.dataset.id);
  });
  $('#btnEv').onclick=()=>{
    if(inTut() && S.tutStep===3){ toast('先上一个项目','warn'); return; }
    NSAudio.click();
    if(inTut() && S.tutStep===4){ S.tutStep=5; save(); }
    finishProjects();
  };
}

function renderEvent(){
  const ev=currentEvent();
  if(!ev){ S.actStep='social'; renderAct(); return; }
  const npc=ev.npc?NS.NPCS[ev.npc]:null;
  $('#main').innerHTML=`
    <div class="sec-t">事件 ${S.eventIndex+1}/${S.eventsQueue.length}</div>
    <div class="evcard" style="background-image:linear-gradient(180deg,rgba(12,28,36,.25),rgba(12,28,36,.82)),url(${npc?'assets/bg_meeting.webp':'assets/bg_county.webp'})">
      ${npc?`<img class="avatar" src="${npc.img}" alt="">`:''}
      <div class="evname">${ev.name}</div>
      ${npc?`<div class="evnpc">${npc.name} · ${npc.title}</div>`:''}
      <p class="evtext">${ev.text}</p>
    </div>
    <div class="choices">
      ${ev.choices.map((c,i)=>`<button class="choice" data-i="${i}"><span>${c.t}</span><i>${c.tip||''}</i></button>`).join('')}
    </div>
  `;
  $$('.choice').forEach(b=>b.onclick=()=>chooseEvent(+b.dataset.i));
}

function renderSocialHint(){
  $('#main').innerHTML=`
    <div class="sec-t">本季还可做什么</div>
    <div class="card">
      <p class="body">事件已处理完毕。你可以去「人情」拜访请托或站队，去「班子」做人事建议，或直接结束本季。</p>
    </div>
    <div class="rowbtns">
      <button class="btn" id="goRen">去人情</button>
      <button class="btn" id="goBan">去班子</button>
    </div>
    <button class="btn primary" id="btnEnd">结束本季并进入考核/窗口</button>
  `;
  $('#goRen').onclick=()=>{
    if(inTut() && S.tutStep<6){ toast('先跟着教程走','warn'); return; }
    NSAudio.click();
    if(inTut() && S.tutStep===6){ S.tutStep=7; save(); }
    showRenqing();
  };
  $('#goBan').onclick=()=>{
    if(inTut()){ toast('先跟着教程走完这一步','warn'); return; }
    NSAudio.click(); showBanzhi();
  };
  $('#btnEnd').onclick=()=>{
    if(inTut()){ toast('先跟着教程走完这一步','warn'); return; }
    NSAudio.stamp(); endSeason();
  };
}

function renderReady(){ renderSocialHint(); }

function showRenqing(){
  show('#game'); setNav('ren'); renderHUD();
  NSAudio.playTheme('social');
  const c=climate();
  const cards=Object.keys(NS.NPCS).map(id=>{
    const n=NS.NPCS[id]; const r=S.npcs[id];
    return `<div class="npc" data-id="${id}">
      <img src="${n.img}" alt="">
      <div class="ni">
        <b>${n.name}</b><span>${n.title}</span>
        <div class="mini">信任 ${r.trust}${r.debt?(' · 亏欠'+r.debt):''}</div>
        <div class="mini dim">${n.factionName}</div>
      </div>
    </div>`;
  }).join('');
  $('#main').innerHTML=`
    <div class="sec-t">人情与派系</div>
    <div class="card">
      <div class="card-h">当前风气 · ${c.name}</div>
      <p class="body">${c.desc} 结果由「风气 × 对方性格」决定。只抽象为往来、请托、站队与把柄——不教具体输送。</p>
      <p class="body">你的站队：<b>${NS.FACTIONS[S.faction].name}</b> · 把柄 ${S.leverage}</p>
    </div>
    <div class="npclist">${cards}</div>
    <div class="card">
      <div class="card-h">站队</div>
      <div class="rowbtns wrap">
        ${Object.keys(NS.FACTIONS).filter(k=>k!=='none').map(k=>
          `<button class="btn sm ${S.faction===k?'on':''}" data-f="${k}">${NS.FACTIONS[k].name}</button>`
        ).join('')}
        <button class="btn sm" data-f="none">保持独立</button>
      </div>
    </div>
  `;
  $$('.npc').forEach(el=>el.onclick=()=>{
    if(inTut() && S.tutStep===7 && el.dataset.id!=='lu'){ toast('先点陆衡试一次','warn'); return; }
    openNpc(el.dataset.id);
  });
  $$('[data-f]').forEach(b=>b.onclick=()=>{
    if(inTut()){ toast('先跟着教程走完这一步','warn'); return; }
    S.faction=b.dataset.f; NSAudio.click(); toast('站队：'+NS.FACTIONS[S.faction].name); save(); showRenqing();
  });
  if(inTut()) runTutorial();
}

function openNpc(id){
  const n=NS.NPCS[id]; const r=S.npcs[id];
  r.met=true;
  let line = r.trust>=70 ? rnd(n.lines.high) : r.trust<35 ? rnd(n.lines.low) : rnd(n.lines.idle);
  line=String(line).replace(/\{名\}/g, pname());
  $('#sheet').innerHTML=`
    <div class="shd">
      <img src="${n.img}" alt="">
      <div><b>${n.name}</b><p>${n.title}</p></div>
    </div>
    <p class="body">${n.bio}</p>
    <div class="quote">「${line}」</div>
    <div class="traits">
      <span>原则 ${n.principle>=70?'强':n.principle>=40?'中':'弱'}</span>
      <span>重人情 ${n.renqing>=70?'很重':n.renqing>=40?'一般':'淡'}</span>
      <span>贪念 ${n.greed>=60?'重':n.greed>=30?'有': '少'}</span>
      <span>谨慎 ${n.caution>=70?'稳':n.caution>=40?'一般':'冲'}</span>
    </div>
    <div class="choices">
      <button class="choice" data-a="1"><span>得体拜访、聊聊工作</span><i>低风险</i></button>
      <button class="choice" data-a="2"><span>提出请托，请对方关照</span><i>中风险 · 可能积把柄</i></button>
      <button class="choice" data-a="3"><span>暗示利益交换与长远绑定</span><i>高风险 · 抽象博弈</i></button>
      <button class="choice ghost" data-a="0"><span>告辞</span></button>
    </div>
  `;
  openSheet();
  if(inTut() && S.tutStep===7 && id==='lu'){ S.tutStep=8; save(); }
  if(inTut()) runTutorial();
  $$('#sheet .choice').forEach(b=>b.onclick=()=>{
    const a=+b.dataset.a;
    if(!a){
      if(inTut() && S.tutStep===8){ toast('先试一次拜访或请托','warn'); return; }
      closeSheet(); return;
    }
    if(inTut() && S.tutStep===8 && a===3){ toast('教程里先试低风险或请托','warn'); return; }
    if(S.energy<1 && a>=2){ toast('精力不足','bad'); return; }
    if(a>=2) S.energy=Math.max(0,S.energy-1);
    const r=favorOutcome(id,a);
    floatNotes(r.notes);
    toast(r.success?'有所松动':'未谈拢', r.success?'ok':'bad');
    if(r.backlash) NSAudio.bad(); else NSAudio.ok();
    addLog('与'+n.name+'往来（强度'+a+'）');
    $('#sheet .quote').textContent='「'+r.text+'」';
    renderHUD(); save();
    if(inTut() && S.tutStep===8){
      S.tutStep=9; save();
      setTimeout(()=>{ closeSheet(); showRenqing(); runTutorial(); }, 1000);
      return;
    }
    setTimeout(()=>{ closeSheet(); showRenqing(); }, 900);
  });
}

function showBanzhi(){
  show('#game'); setNav('ban'); renderHUD();
  $('#main').innerHTML=`
    <div class="sec-t">班子与人事建议</div>
    <div class="card tip">你管得了下一级建议，管不了自己的进退。人事影响班子协作与派系观感。</div>
    <button class="proj" id="p1"><div class="ph"><b>提拔实干乡镇干部</b></div><p>班子+，陆衡可能不高兴。</p></button>
    <button class="proj" id="p2"><div class="ph"><b>照顾陆衡推荐人选</b></div><p>换人情，程序观感略降。</p></button>
    <button class="proj" id="p3"><div class="ph"><b>按组织程序差额酝酿</b></div><p>裴知远加分，短期无人情收益。</p></button>
    <button class="proj" id="p4"><div class="ph"><b>把贺铭边缘化</b></div><p>减少抢功，结怨。</p></button>
    <p class="sub">每季人事动作建议只做一次关键选择（可跳过）。</p>
    <button class="btn" id="skipBan">暂不调整</button>
  `;
  const act=(fx,msg)=>{ const n=applyEffects(fx); floatNotes(n); toast(msg,'ok'); NSAudio.click(); S.flags['ban_'+S.turn]=true; save(); renderSocialHint(); S.actStep='social'; setNav('home'); };
  if(S.flags['ban_'+S.turn]){ toast('本季已做过人事建议'); }
  $('#p1').onclick=()=>act({team:6,lu:-3,pei:3,integrity:2},'实干导向');
  $('#p2').onclick=()=>act({lu:8,team:2,pei:-3,leverage:3},'照顾推荐');
  $('#p3').onclick=()=>act({pei:8,integrity:3,team:3},'程序优先');
  $('#p4').onclick=()=>act({he:-10,team:-2,trust:2},'边缘化贺铭');
  $('#skipBan').onclick=()=>{ NSAudio.click(); S.actStep='social'; renderAct(); };
}

function showResume(){
  show('#game'); setNav('more'); renderHUD();
  const rows=S.resume.map(r=>`<div class="res"><b>${r.post}</b><span>${r.turns||0} 季</span></div>`).join('');
  $('#main').innerHTML=`
    <div class="sec-t">履历与档案</div>
    <div class="card">
      <div class="card-h">${S.name}</div>
      <p class="body">现任 ${post().name}（${post().rank}）· 任上 ${S.postTurns} 季</p>
      <p class="body">提拔需要下一级经历与任职时间。履历是资源——有时得先轮岗才能再往上。</p>
    </div>
    <div class="card">${rows}</div>
    <div class="card dims">${indRow()}</div>
    <div class="card">
      <div class="card-h">风险</div>
      <p class="body">把柄 ${S.leverage} · 廉政 ${S.integrity} · 风气「${climate().name}」</p>
      <p class="sub">风气收紧时，把柄可能被点燃。</p>
    </div>
    <div class="card">
      <div class="card-h">最近动态</div>
      ${(S.log.slice(0,6).map(l=>`<div class="log">${l.msg}</div>`).join('')||'<p class="sub">暂无</p>')}
    </div>
  `;
}

function showMore(){
  show('#game'); setNav('more'); renderHUD();
  $('#main').innerHTML=`
    <div class="sec-t">系统</div>
    <div class="card">
      <div class="rowbtns">
        <button class="btn" id="mMusic">音乐 ${NSAudio.musicOn?'开':'关'}</button>
        <button class="btn" id="mSfx">音效 ${NSAudio.sfxOn?'开':'关'}</button>
      </div>
    </div>
    <button class="btn" id="mRes">查看履历档案</button>
    <button class="btn" id="mSave">保存进度</button>
    <button class="btn danger" id="mReset">重置并回标题</button>
    <p class="sub center">南州·江城·青溪 —— 虚构设定 · 本地存档</p>
  `;
  $('#mMusic').onclick=()=>{ NSAudio.setMusic(!NSAudio.musicOn); if(NSAudio.musicOn) NSAudio.playTheme('main'); showMore(); };
  $('#mSfx').onclick=()=>{ NSAudio.setSfx(!NSAudio.sfxOn); showMore(); };
  $('#mRes').onclick=()=>showResume();
  $('#mSave').onclick=()=>{ save(); toast('已保存','ok'); NSAudio.ok(); };
  $('#mReset').onclick=()=>{
    if(confirm('确定清空存档？')){ clearSave(); S=null; showTitle(); }
  };
}

function renderWindow(){
  show('#game'); setNav('home'); renderHUD();
  const w=S.windowData;
  const stage=S.windowStage;
  const bg = stage==='congress'||stage==='result' ? 'assets/bg_congress.webp' : 'assets/bg_meeting.webp';

  if(stage==='intro'){
    $('#main').innerHTML=`
      <div class="hero tall" style="background-image:url(${bg})">
        <div class="hero-cap"><div class="pill">窗口期</div><h2>换届与提拔程序</h2>
        <p>目标：${w.toName}</p></div>
      </div>
      <div class="card"><p class="body">程序：民主推荐（差额）→ 组织考察（德能勤绩廉）→ 党委酝酿与全会票决 → 人大选举或任命。失败不一定出局。</p></div>
      <button class="btn primary" id="wgo">开始推荐</button>`;
    $('#wgo').onclick=()=>windowAdvance();
    return;
  }

  const pct=k=>Math.round((w[k]||0)*100)+'%';
  if(stage==='recommend'){
    $('#main').innerHTML=`
      <div class="sec-t">① 民主推荐</div>
      <div class="card"><p class="body">谈话调研与会议推荐。参考人选差额。当前通过把握约 <b>${pct('rec')}</b>。</p></div>
      <div class="choices">
        <button class="choice" data-c="go"><span>按程序接受推荐</span><i>实绩+信任</i></button>
        <button class="choice" data-c="favor_lu"><span>请陆衡在本地打声招呼</span><i>人情</i></button>
        <button class="choice" data-c="favor_he"><span>请贺铭动用省联线</span><i>人情 · 风险</i></button>
      </div>`;
    $$('.choice').forEach(b=>b.onclick=()=>windowAdvance(b.dataset.c==='go'?null:b.dataset.c));
    return;
  }
  if(stage==='exam'){
    $('#main').innerHTML=`
      <div class="sec-t">② 组织考察</div>
      <div class="card"><p class="body">德、能、勤、绩、廉。裴知远与沈岚的印象很重要。把握约 <b>${pct('exam')}</b>。</p>
      <p class="sub">把柄 ${S.leverage} · 廉政 ${S.integrity}</p></div>
      <div class="choices">
        <button class="choice" data-c="clean"><span>主动说明情况，配合谈话</span></button>
        <button class="choice" data-c="go"><span>按材料过堂</span></button>
      </div>`;
    $$('.choice').forEach(b=>b.onclick=()=>windowAdvance(b.dataset.c));
    return;
  }
  if(stage==='vote'){
    $('#main').innerHTML=`
      <div class="sec-t">③ 酝酿与全会票决</div>
      <div class="hero" style="background-image:url(assets/bg_meeting.webp)"><div class="hero-cap"><h2>无记名投票</h2><p>市县党政正职程序关</p></div></div>
      <div class="card"><p class="body">上级党委全会票决。把握约 <b>${pct('vote')}</b>。周砚青的态度权重很高。</p></div>
      <div class="choices">
        <button class="choice" data-c="stand_zhou"><span>会前向周书记表态，靠拢中枢</span><i>站队</i></button>
        <button class="choice" data-c="go"><span>静候票决</span></button>
      </div>`;
    $$('.choice').forEach(b=>b.onclick=()=>windowAdvance(b.dataset.c==='go'?null:b.dataset.c));
    return;
  }
  if(stage==='congress'){
    NSAudio.playTheme('congress');
    $('#main').innerHTML=`
      <div class="sec-t">④ 人大选举 / 任命</div>
      <div class="hero" style="background-image:url(assets/bg_congress.webp)"><div class="hero-cap"><h2>依法选举</h2><p>党委推荐 + 人大行使职权</p></div></div>
      <div class="card"><p class="body">这不是西式拉票演讲。但代表口碑与方柏年一类人物仍会影响气氛。把握约 <b>${pct('congress')}</b>。</p></div>
      <div class="choices">
        <button class="choice" data-c="fang"><span>请方柏年做代表沟通</span><i>人情</i></button>
        <button class="choice" data-c="go"><span>相信组织推荐与工作报告</span></button>
      </div>`;
    $$('.choice').forEach(b=>b.onclick=()=>windowAdvance(b.dataset.c==='go'?null:b.dataset.c));
    return;
  }
  if(stage==='result'){
    const ok=w.result==='success';
    $('#main').innerHTML=`
      <div class="hero tall" style="background-image:url(${bg})">
        <div class="hero-cap">
          <div class="pill">${ok?'通过':'未通过'}</div>
          <h2>${ok?('就任 '+w.toName):'窗口未过'}</h2>
          <p>${ok?'程序走完，任命生效。': explainFail(w.result)}</p>
        </div>
      </div>
      <button class="btn primary" id="wnext">${ok?'继续仕途':'继续'}</button>`;
    $('#wnext').onclick=()=>continueAfterWindow();
  }
}

function explainFail(r){
  return ({
    fail_rec:'民主推荐差额落选，留任或另议。',
    fail_exam:'组织考察未过关，廉政或口碑成了硬伤。',
    fail_vote:'全会票决未达预期，仕途受挫。',
    fail_congress:'人大选举意外未过，组织将另有安排。'
  })[r]||'程序未完成。';
}

function showEnding(){
  show('#end');
  playMoodMusic();
  const e=NS.ENDINGS[S.ending]||NS.ENDINGS.pingdiao;
  $('#end').style.backgroundImage=`linear-gradient(180deg,rgba(8,24,32,.55),rgba(8,24,32,.88)),url(assets/cover.webp)`;
  $('#endTitle').textContent=e.title;
  $('#endSub').textContent=e.subtitle;
  $('#endText').textContent=String(e.text).replace(/\{名\}/g, pname());
  $('#endMeta').textContent=`${pname()} · 最终职务 ${post().name} · 把柄 ${S.leverage} · 风气 ${climate().name}`;
  $('#btnAgain').onclick=()=>{ clearSave(); S=newGame(); showIntro(); };
  $('#btnTitle').onclick=()=>{ showTitle(); };
}

function showIntro(){
  show('#intro');
  NSAudio.playTheme('title');
  const def=S.name||'顾临川';
  $('#intro').innerHTML=`
    <div class="intro-inner">
      <div class="pill">南州 · 江城 · 青溪县</div>
      <h2>走马上任</h2>
      <p>你即将出任青溪县县长。县委书记陆衡管方向和干部，你主持政府工作。上面还有市委书记周砚青。</p>
      <p>升迁靠实绩，也靠人情——但人情会留下把柄。风气一变，昨天的路可能变成今天的材料。</p>
      <label class="namelab" for="pname">你的姓名</label>
      <input id="pname" class="pname" type="text" maxlength="8" value="${def}" placeholder="顾临川" autocomplete="off" enterkeyhint="done">
      <p class="sub">可改成你想要的名字，将出现在履历、对话与结局中。一局约 12 个半年回合。</p>
      <button class="btn primary" id="go">确认并上任</button>
    </div>`;
  const inp=$('#pname');
  inp.focus();
  inp.setSelectionRange(0, inp.value.length);
  const commit=()=>{
    let n=(inp.value||'').trim().replace(/\s+/g,'');
    if(!n) n='顾临川';
    if(n.length>8) n=n.slice(0,8);
    S.name=n;
    save();
    NSAudio.resume();
    NSAudio.ok();
    startTurn();
  };
  $('#go').onclick=commit;
  inp.onkeydown=(e)=>{ if(e.key==='Enter'){ e.preventDefault(); commit(); } };
}

function openSheet(){ $('#shade').classList.add('on'); $('#sheet').classList.add('on'); }
function closeSheet(){ $('#shade').classList.remove('on'); $('#sheet').classList.remove('on'); }

function setNav(key){
  $$('#nav button').forEach(b=>b.classList.toggle('on', b.dataset.nav===key));
}

function bindChrome(){
  const unlock=()=>{ NSAudio.resume(); };
  document.body.addEventListener('touchstart', unlock, {once:true, passive:true});
  document.body.addEventListener('click', unlock, {once:true});

  $('#btnStart').onclick=()=>{
    NSAudio.resume(); NSAudio.click();
    clearSave(); S=newGame(); save(); showIntro();
  };
  $('#btnContinue').onclick=()=>{
    NSAudio.resume(); NSAudio.click();
    if(load()){ 
      if(S.ending){ showEnding(); return; }
      if(inTut() && S.tutStep>=7){ playMoodMusic(); showRenqing(); return; }
      if(S.phase==='window') renderWindow();
      else if(S.phase==='act'){ playMoodMusic(); renderAct(); }
      else showBrief();
    } else showTitle();
  };
  $('#shade').onclick=()=>{
    if(inTut() && (S.tutStep===8||S.tutStep===7)) return;
    closeSheet();
  };
  $$('#nav button').forEach(b=>b.onclick=()=>{
    if(!S||S.phase==='end') return;
    if(inTut()){
      const k0=b.dataset.nav;
      if(k0==='ren' && S.tutStep>=6){ NSAudio.click(); showRenqing(); return; }
      toast('先跟着教程走','warn');
      return;
    }
    NSAudio.click();
    const k=b.dataset.nav;
    if(k==='home'){
      if(S.phase==='brief') showBrief();
      else if(S.phase==='window') renderWindow();
      else { playMoodMusic(); renderAct(); }
    }
    if(k==='ren') showRenqing();
    if(k==='ban'){ playMoodMusic(); showBanzhi(); }
    if(k==='cv'){ playMoodMusic(); showResume(); }
    if(k==='more') showMore();
  });
  const toggleMusic=()=>{
    NSAudio.resume();
    NSAudio.setMusic(!NSAudio.musicOn);
    const icon=NSAudio.musicOn?'♪':'♩';
    const tm=$('#tMusic'); if(tm) tm.textContent=icon;
    const gm=$('#gMusic'); if(gm) gm.textContent=icon;
    if(NSAudio.musicOn){
      if(!S) NSAudio.playTheme('title');
      else if(S.phase==='end') playMoodMusic();
      else if(S.phase==='window') playMoodMusic();
      else playMoodMusic();
    }
  };
  $('#tMusic').onclick=toggleMusic;
  const gm=$('#gMusic'); if(gm) gm.onclick=toggleMusic;
}

// debug helpers for playwright
window.__NS = {
  getState:()=>S,
  newGame:()=>{ S=newGame(); save(); return S; },
  startTurn, endSeason, beginWindow, triggerEnding, favorOutcome,
  set:(k,v)=>{ S[k]=v; save(); },
  setInd:(k,v)=>{ S.ind[k]=v; },
  save, load, clearSave,
  jumpPost:(p)=>{ S.post=p; },
  forceWindow:()=>{ beginWindow(); },
  chooseEvent, doProject,
  applyCheat:(fn)=>{ fn(S); save(); },
  runTutorial, skipTut, finishTut, inTut
};

document.addEventListener('DOMContentLoaded',()=>{
  bindChrome();
  showTitle();
});
})();

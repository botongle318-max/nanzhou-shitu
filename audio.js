/* 《南州仕途》Web Audio：程序化原创 BGM/SFX，无外部版权素材
 * 场景：title / daily / meet / congress / tense / social / end_good / end_bad
 * iOS：须由用户手势调用 resume() 后才出声；右上角开关写入 localStorage
 */
window.NSAudio = (function(){
  let ctx=null, master=null, musicGain=null, sfxGain=null;
  let musicOn=true, sfxOn=true;
  let currentKind=null, targetKind=null;
  let musicTimer=null, padNodes=null;
  let fading=false, fadeTimer=null;
  const MUSIC_KEY='ns_music', SFX_KEY='ns_sfx';

  function ensure(){
    if(ctx) return ctx;
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return null;
    ctx=new AC();
    master=ctx.createGain(); master.gain.value=0.75; master.connect(ctx.destination);
    musicGain=ctx.createGain(); musicGain.gain.value=0.0001; musicGain.connect(master);
    sfxGain=ctx.createGain(); sfxGain.gain.value=0.5; sfxGain.connect(master);
    return ctx;
  }

  function resume(){
    ensure();
    if(ctx && ctx.state==='suspended') ctx.resume();
    // 手势解锁后若已选主题且音乐开，开始播
    if(musicOn && targetKind && (!musicTimer || currentKind!==targetKind)) startLoop(targetKind, true);
  }

  function tone(freq, dur, type, gain, when, dest){
    if(!ctx) return;
    const o=ctx.createOscillator();
    const g=ctx.createGain();
    o.type=type||'sine';
    o.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), when+0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, when+dur);
    o.connect(g); g.connect(dest||sfxGain);
    o.start(when); o.stop(when+dur+0.05);
  }

  function click(){ if(!sfxOn) return; resume(); const t=ctx.currentTime; tone(720,0.045,'triangle',0.18,t); }
  function ok(){ if(!sfxOn) return; resume(); const t=ctx.currentTime; tone(523.25,0.09,'sine',0.2,t); tone(783.99,0.14,'sine',0.16,t+0.08); }
  function bad(){ if(!sfxOn) return; resume(); const t=ctx.currentTime; tone(174,0.2,'sawtooth',0.1,t); tone(130,0.24,'sine',0.12,t+0.06); }
  function stamp(){ if(!sfxOn) return; resume(); const t=ctx.currentTime; tone(246,0.07,'square',0.08,t); tone(392,0.12,'triangle',0.14,t+0.05); }

  /* ---- BGM patterns：五声音阶为主，政务克制 ---- */
  const THEMES = {
    title: { // 标题：缓慢、开阔
      beat: 0.7,
      seq: [196,220,246.94,220, 196,174.61,196,220],
      harmony: [98,110,123.47,110],
      pad: 130.81,
      vol: 0.09
    },
    daily: { // 日常政务：平稳行进
      beat: 0.52,
      seq: [220,246.94,261.63,293.66, 261.63,246.94,220,196],
      harmony: [110,123.47,130.81,146.83],
      pad: 146.83,
      vol: 0.08
    },
    meet: { // 常委会/考察：庄重
      beat: 0.6,
      seq: [174.61,196,220,246.94, 261.63,246.94,220,196],
      harmony: [87.31,98,110,123.47],
      pad: 110,
      vol: 0.085
    },
    congress: { // 人大换届：仪式感
      beat: 0.55,
      seq: [196,233.08,261.63,293.66, 349.23,293.66,261.63,233.08],
      harmony: [98,116.54,130.81,146.83],
      pad: 130.81,
      vol: 0.09
    },
    tense: { // 巡视/把柄危机：低沉压迫
      beat: 0.48,
      seq: [146.83,138.59,130.81,123.47, 130.81,138.59,146.83,155.56],
      harmony: [73.42,69.3,65.41,61.74],
      pad: 82.41,
      vol: 0.1
    },
    social: { // 人情往来：稍暖、仍克制
      beat: 0.58,
      seq: [233.08,261.63,293.66,311.13, 293.66,261.63,233.08,220],
      harmony: [116.54,130.81,146.83,155.56],
      pad: 155.56,
      vol: 0.075
    },
    end_good: { // 升迁：开阔收束
      beat: 0.65,
      seq: [220,261.63,293.66,349.23, 392,349.23,293.66,261.63],
      harmony: [110,130.81,146.83,174.61],
      pad: 174.61,
      vol: 0.1
    },
    end_bad: { // 问责/清算：下行
      beat: 0.7,
      seq: [196,174.61,155.56,146.83, 138.59,130.81,123.47,110],
      harmony: [98,87.31,77.78,73.42],
      pad: 98,
      vol: 0.09
    }
  };

  function killPad(){
    if(!padNodes) return;
    try{
      const now=ctx?ctx.currentTime:0;
      padNodes.forEach(n=>{
        try{
          n.gain.gain.cancelScheduledValues(now);
          n.gain.gain.exponentialRampToValueAtTime(0.0001, now+0.35);
          n.osc.stop(now+0.4);
        }catch(e){}
      });
    }catch(e){}
    padNodes=null;
  }

  function startPad(freq, vol){
    if(!ctx||!musicGain) return;
    killPad();
    const mk=(f,gMul,type)=>{
      const o=ctx.createOscillator();
      const g=ctx.createGain();
      o.type=type;
      o.frequency.value=f;
      g.gain.value=0.0001;
      g.gain.exponentialRampToValueAtTime(vol*gMul, ctx.currentTime+0.6);
      o.connect(g); g.connect(musicGain);
      o.start();
      return {osc:o, gain:g};
    };
    padNodes=[mk(freq,1,'sine'), mk(freq*1.5,0.35,'triangle')];
  }

  function stopLoopHard(){
    if(musicTimer){ clearInterval(musicTimer); musicTimer=null; }
    killPad();
    currentKind=null;
  }

  function fadeMusicTo(value, sec){
    if(!musicGain||!ctx) return;
    const now=ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    const cur=Math.max(0.0001, musicGain.gain.value);
    musicGain.gain.setValueAtTime(cur, now);
    musicGain.gain.exponentialRampToValueAtTime(Math.max(0.0001, value), now+sec);
  }

  function startLoop(kind, immediate){
    const theme=THEMES[kind]||THEMES.daily;
    stopLoopHard();
    currentKind=kind;
    targetKind=kind;
    if(!musicOn||!ctx) return;
    let i=0;
    const beat=theme.beat;
    startPad(theme.pad, theme.vol*0.45);
    fadeMusicTo(1, immediate?0.15:0.8);
    function tick(){
      if(!musicOn||!ctx||currentKind!==kind) return;
      const t=ctx.currentTime;
      const f=theme.seq[i%theme.seq.length];
      const h=theme.harmony[i%theme.harmony.length];
      tone(f, beat*0.9, 'sine', theme.vol, t, musicGain);
      tone(h, beat*0.85, 'triangle', theme.vol*0.45, t+0.02, musicGain);
      if(i%4===0) tone(f*2, beat*0.35, 'sine', theme.vol*0.25, t+0.08, musicGain);
      i++;
    }
    tick();
    musicTimer=setInterval(tick, beat*1000);
  }

  function playTheme(kind){
    const map={ main:'daily', end:'end_good' };
    kind=map[kind]||kind;
    if(!THEMES[kind]) kind='daily';
    targetKind=kind;
    if(!musicOn){ currentKind=null; return; }
    ensure();
    if(!ctx) return;
    // 未解锁：只记目标，等 resume()
    if(ctx.state==='suspended'){ return; }
    if(currentKind===kind && musicTimer && !fading) return;

    if(fadeTimer){ clearTimeout(fadeTimer); fadeTimer=null; fading=false; }

    if(currentKind && musicTimer && currentKind!==kind){
      fading=true;
      fadeMusicTo(0.0001, 0.28);
      fadeTimer=setTimeout(()=>{
        fadeTimer=null; fading=false;
        if(targetKind!==kind || !musicOn) return;
        startLoop(kind, false);
      }, 300);
    } else {
      startLoop(kind, false);
    }
  }

  function stopMusic(){
    targetKind=null;
    if(musicGain&&ctx){
      fadeMusicTo(0.0001, 0.35);
      setTimeout(()=>stopLoopHard(), 380);
    } else stopLoopHard();
  }

  function setMusic(on){
    musicOn=!!on;
    try{ localStorage.setItem(MUSIC_KEY, musicOn?'1':'0'); }catch(e){}
    if(!musicOn) stopMusic();
    else if(targetKind){ const k=targetKind; currentKind=null; playTheme(k); }
  }
  function setSfx(on){
    sfxOn=!!on;
    try{ localStorage.setItem(SFX_KEY, sfxOn?'1':'0'); }catch(e){}
  }

  try{
    musicOn=localStorage.getItem(MUSIC_KEY)!=='0';
    sfxOn=localStorage.getItem(SFX_KEY)!=='0';
  }catch(e){}

  return {
    resume, click, ok, bad, stamp, playTheme, stopMusic, setMusic, setSfx,
    get musicOn(){ return musicOn; },
    get sfxOn(){ return sfxOn; },
    get theme(){ return targetKind||currentKind; },
    get playing(){ return currentKind; },
    THEMES: Object.keys(THEMES)
  };
})();

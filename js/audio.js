/* ===========================================================
   audio.js — アイドルポップBGM／効果音／読み上げ（全部その場で合成）
   =========================================================== */

var Sound = (function () {
  var ctx = null, master = null, bgmGain = null, sfxGain = null;
  var enabled = true, bgmTimer = null, nextT = 0, step = 0, cur = null;

  function init() {
    if (ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
    bgmGain = ctx.createGain(); bgmGain.gain.value = 0.2; bgmGain.connect(master);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.65; sfxGain.connect(master);
  }
  function resume() { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }
  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function tone(o) {
    if (!ctx || !enabled) return;
    var t0 = o.at || ctx.currentTime, dur = o.dur || 0.2;
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'triangle';
    osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t0 + dur);
    var peak = o.vol == null ? 0.5 : o.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + (o.atk || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(o.bus === 'bgm' ? bgmGain : sfxGain);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  function noise(o) {
    if (!ctx || !enabled) return;
    var t0 = o.at || ctx.currentTime, dur = o.dur || 0.12;
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    var fade = o.fade === false;
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (fade ? 1 : (1 - i / len));
    var src = ctx.createBufferSource(); src.buffer = buf;
    var bp = ctx.createBiquadFilter();
    bp.type = o.filter || 'bandpass'; bp.frequency.value = o.f || 3000; bp.Q.value = o.q || 1;
    var g = ctx.createGain();
    g.gain.setValueAtTime(o.vol == null ? 0.3 : o.vol, t0);
    if (o.swell) {
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(o.vol, t0 + dur * 0.35);
      g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    }
    src.connect(bp); bp.connect(g); g.connect(o.bus === 'bgm' ? bgmGain : sfxGain);
    src.start(t0);
  }

  var SFX = {
    tap: function () { tone({ f: 980, f2: 1420, dur: 0.08, type: 'square', vol: 0.2 }); },
    pop: function (i) {
      var b = 620 + (i || 0) * 80;
      tone({ f: b, f2: b * 1.8, dur: 0.12, type: 'sine', vol: 0.42 });
      noise({ f: 5200, dur: 0.05, vol: 0.1 });
    },
    correct: function () {
      var s = [76, 79, 83, 88];
      for (var i = 0; i < s.length; i++) {
        tone({ f: midi(s[i]), dur: 0.26, type: 'triangle', vol: 0.4, at: ctx.currentTime + i * 0.07 });
        tone({ f: midi(s[i] + 12), dur: 0.2, type: 'sine', vol: 0.15, at: ctx.currentTime + i * 0.07 });
      }
      noise({ f: 9000, dur: 0.3, vol: 0.06 });
    },
    wrong: function () {
      tone({ f: 380, f2: 190, dur: 0.28, type: 'sine', vol: 0.36 });
      tone({ f: 250, f2: 130, dur: 0.26, type: 'triangle', vol: 0.18 });
    },
    sparkle: function () {
      var s = [88, 91, 95, 98];
      for (var i = 0; i < s.length; i++)
        tone({ f: midi(s[i]), dur: 0.35, type: 'sine', vol: 0.26, at: ctx.currentTime + i * 0.045 });
      noise({ f: 11000, dur: 0.25, vol: 0.07 });
    },
    bundle: function () {
      tone({ f: 320, f2: 980, dur: 0.32, type: 'sawtooth', vol: 0.2 });
      var s = [79, 84, 91];
      for (var i = 0; i < s.length; i++)
        tone({ f: midi(s[i]), dur: 0.45, type: 'sine', vol: 0.32, at: ctx.currentTime + 0.1 + i * 0.06 });
    },
    combo: function (n) {
      var b = 76 + Math.min(n, 6);
      for (var i = 0; i < 5; i++)
        tone({ f: midi(b + i * 4), dur: 0.28, type: 'triangle', vol: 0.28, at: ctx.currentTime + i * 0.05 });
    },
    /* 歓声（ホワイトノイズを膨らませる） */
    cheer: function (power) {
      var p = power == null ? 1 : power;
      noise({ f: 1100, q: 0.6, dur: 1.6 * p, vol: 0.16 * p, swell: true, fade: false, filter: 'bandpass' });
      noise({ f: 2600, q: 0.5, dur: 1.4 * p, vol: 0.09 * p, swell: true, fade: false });
      for (var i = 0; i < 6 * p; i++)
        tone({ f: 700 + Math.random() * 900, dur: 0.3, type: 'sine', vol: 0.05, at: ctx.currentTime + Math.random() * 1.2 });
    },
    clap: function () {
      for (var i = 0; i < 14; i++)
        noise({ f: 3400 + Math.random() * 2600, q: 1.2, dur: 0.05, vol: 0.09, at: ctx.currentTime + Math.random() * 1.5 });
    },
    fanfare: function () {
      var mel = [[76, 0], [76, .12], [76, .24], [79, .4], [78, .62], [79, .74], [83, .92], [88, 1.25]];
      for (var i = 0; i < mel.length; i++) {
        tone({ f: midi(mel[i][0]), dur: .34, type: 'square', vol: .24, at: ctx.currentTime + mel[i][1] });
        tone({ f: midi(mel[i][0] - 12), dur: .34, type: 'triangle', vol: .2, at: ctx.currentTime + mel[i][1] });
        tone({ f: midi(mel[i][0] + 7), dur: .3, type: 'sine', vol: .12, at: ctx.currentTime + mel[i][1] + .02 });
      }
    },
    unlock: function () {
      var s = [72, 76, 79, 83, 88];
      for (var i = 0; i < s.length; i++)
        tone({ f: midi(s[i]), dur: 0.5, type: 'triangle', vol: 0.28, at: ctx.currentTime + i * 0.075 });
    },
    whoosh: function () { noise({ f: 1400, dur: 0.28, vol: 0.14, filter: 'lowpass' }); }
  };

  function play(n, a) { if (!enabled) return; resume(); if (ctx && SFX[n]) SFX[n](a); }

  /* ---- BGM：アイドルポップ（4つ打ち＋明るいメジャー） ---- */
  var SONGS = [
    { bpm: 122, root: 64, wave: 'triangle',   // タイトル／メニュー
      mel:  [0, 4, 7, 11, 12, 11, 7, 4, 2, 5, 9, 12, 9, 5, 4, 2],
      bass: [-12, null, -12, null, -5, null, -5, null, -8, null, -8, null, -10, null, -10, null],
      drum: [1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 2] },
    { bpm: 116, root: 62, wave: 'triangle',   // おうち：やさしい
      mel:  [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 9, 7, 4, 2, 0, -3],
      bass: [-12, null, -12, null, -7, null, -7, null, -5, null, -5, null, -12, null, -12, null],
      drum: [1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 2] },
    { bpm: 128, root: 67, wave: 'square',     // こうえん：はずむ
      mel:  [0, 7, 4, 7, 12, 9, 7, 4, 5, 9, 12, 14, 12, 9, 7, 5],
      bass: [-12, -12, -5, null, -7, -7, -5, null, -10, -10, -3, null, -12, null, -7, null],
      drum: [1, 3, 2, 3, 1, 3, 2, 1, 1, 3, 2, 3, 1, 2, 1, 2] },
    { bpm: 132, root: 69, wave: 'square',     // がっこう：ポップ
      mel:  [12, 9, 7, 9, 12, 16, 14, 12, 9, 7, 9, 12, 14, 12, 9, 7],
      bass: [-12, -12, null, -12, -7, -7, null, -7, -9, -9, null, -9, -5, -5, -5, -5],
      drum: [1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 3, 1, 2, 2, 2] },
    { bpm: 138, root: 71, wave: 'sawtooth',   // ホール：もりあがる
      mel:  [0, 5, 9, 12, 16, 12, 9, 5, 7, 11, 14, 19, 16, 14, 11, 7],
      bass: [-12, -12, -7, -7, -5, -5, -7, -7, -10, -10, -3, -3, -12, -12, -5, -5],
      drum: [1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 1, 3] },
    { bpm: 142, root: 72, wave: 'square',     // ドリーム：さいこう潮
      mel:  [0, 4, 7, 12, 16, 19, 16, 12, 14, 11, 7, 4, 7, 11, 14, 19],
      bass: [-12, -12, -5, -5, -8, -8, -10, -10, -12, -12, -7, -7, -5, -5, -5, -5],
      drum: [1, 3, 2, 3, 1, 3, 2, 3, 1, 3, 2, 3, 1, 2, 1, 2] }
  ];

  function sched() {
    if (!ctx || !cur) return;
    var spb = 60 / cur.bpm / 2;
    while (nextT < ctx.currentTime + 0.2) {
      var i = step % 16, m = cur.mel[i];
      if (m != null) {
        tone({ f: midi(cur.root + m), dur: spb * 1.7, type: cur.wave, vol: 0.27, at: nextT, bus: 'bgm' });
        tone({ f: midi(cur.root + m + 12), dur: spb * 1.1, type: 'sine', vol: 0.08, at: nextT, bus: 'bgm' });
      }
      var b = cur.bass[i];
      if (b != null) tone({ f: midi(cur.root + b - 12), dur: spb * 1.8, type: 'triangle', vol: 0.32, at: nextT, bus: 'bgm' });
      var d = cur.drum[i];
      if (d === 1) noise({ f: 160, q: 1.4, dur: 0.13, vol: 0.32, at: nextT, bus: 'bgm', filter: 'lowpass' });
      else if (d === 2) noise({ f: 2200, q: 1.1, dur: 0.09, vol: 0.14, at: nextT, bus: 'bgm' });
      else if (d === 3) noise({ f: 9500, dur: 0.04, vol: 0.05, at: nextT, bus: 'bgm' });
      nextT += spb; step++;
    }
  }

  function playBGM(i) {
    resume(); if (!ctx) return;
    var s = SONGS[i % SONGS.length];
    if (cur === s && bgmTimer) return;
    stopBGM();
    cur = s; step = 0; nextT = ctx.currentTime + 0.08;
    bgmGain.gain.cancelScheduledValues(ctx.currentTime);
    bgmGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    bgmGain.gain.exponentialRampToValueAtTime(enabled ? 0.2 : 0.0001, ctx.currentTime + 1.0);
    bgmTimer = setInterval(sched, 60);
  }
  function stopBGM() {
    if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; }
    cur = null;
    if (ctx && bgmGain) {
      bgmGain.gain.cancelScheduledValues(ctx.currentTime);
      bgmGain.gain.setValueAtTime(bgmGain.gain.value, ctx.currentTime);
      bgmGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    }
  }
  function setEnabled(v) { enabled = v; resume(); if (master) master.gain.value = v ? 0.9 : 0; }

  return { resume: resume, play: play, playBGM: playBGM, stopBGM: stopBGM, setEnabled: setEnabled, isEnabled: function () { return enabled; } };
})();

/* ---------- 読み上げ ---------- */
var Speak = (function () {
  var on = true, voice = null;
  function pick() {
    if (!window.speechSynthesis) return;
    var vs = window.speechSynthesis.getVoices();
    for (var i = 0; i < vs.length; i++) {
      if (vs[i].lang && vs[i].lang.indexOf('ja') === 0) {
        var n = (vs[i].name || '').toLowerCase();
        if (n.indexOf('kyoko') >= 0 || n.indexOf('o-ren') >= 0) { voice = vs[i]; break; }
        if (!voice) voice = vs[i];
      }
    }
  }
  if (window.speechSynthesis) { pick(); window.speechSynthesis.onvoiceschanged = pick; }

  var K = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  function kana(n) {
    if (n === 0) return 'ぜろ';
    if (n < 10) return K[n];
    if (n < 20) return 'じゅう' + K[n - 10];
    return K[Math.floor(n / 10)] + 'じゅう' + K[n % 10];
  }
  function say(t, o) {
    if (!on || !window.speechSynthesis) return;
    o = o || {};
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(t);
      u.lang = 'ja-JP'; if (voice) u.voice = voice;
      u.rate = o.rate || 0.94; u.pitch = o.pitch || 1.4;
      window.speechSynthesis.speak(u);
    } catch (e) { }
  }
  return {
    say: say, kana: kana,
    question: function (a, b) { say(kana(a) + '　たす　' + kana(b) + '　は？'); },
    setEnabled: function (v) { on = v; if (!v && window.speechSynthesis) window.speechSynthesis.cancel(); },
    isEnabled: function () { return on; }
  };
})();

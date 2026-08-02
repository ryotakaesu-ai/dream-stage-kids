/* ===========================================================
   game.js — 画面遷移・レッスン・ライブ演出・きせかえ
   =========================================================== */

var SAVE_KEY = 'dreamStageKids_v1';
var G = {
  look: { hair: 0, hairColor: 0, eye: 0, costume: 0, acc: 0 },
  name: 'ひめ',
  created: false,
  unlocked: 0,
  sparkle: 0,
  best: {},              // stageKey -> 星の数(0-3)
  costumes: [0],
  accs: [0],
  soundOn: true,
  voiceOn: true
};

function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { } }
function load() {
  try {
    var s = localStorage.getItem(SAVE_KEY); if (!s) return;
    var d = JSON.parse(s);
    for (var k in d) if (d.hasOwnProperty(k)) G[k] = d[k];
  } catch (e) { }
}

function $(id) { return document.getElementById(id); }
function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
function centerOf(n) { var r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

/* ---------------- パーティクル ---------------- */
var Fx = (function () {
  var cv, cx, parts = [], running = false, W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function init() { cv = $('fx'); cx = cv.getContext('2d'); resize(); window.addEventListener('resize', resize); }
  function loop() {
    if (!parts.length) { running = false; cx.clearRect(0, 0, W, H); return; }
    running = true; cx.clearRect(0, 0, W, H);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += p.g; p.vx *= .995; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      if (p.life <= 0 || p.y > H + 80) { parts.splice(i, 1); continue; }
      cx.save(); cx.globalAlpha = Math.min(1, p.life / 26);
      cx.translate(p.x, p.y); cx.rotate(p.rot);
      if (p.emoji) { cx.font = p.size + 'px serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(p.emoji, 0, 0); }
      else { cx.fillStyle = p.color; cx.beginPath(); cx.ellipse(0, 0, p.size, p.size * p.sq, 0, 0, Math.PI * 2); cx.fill(); }
      cx.restore();
    }
    requestAnimationFrame(loop);
  }
  function push(p) { parts.push(p); if (!running) requestAnimationFrame(loop); }
  var COLORS = ['#ff6fa8', '#ffd45e', '#a8dcff', '#c9a0ff', '#ffffff', '#ffb0d2'];
  function burst(x, y, n, o) {
    o = o || {};
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = (o.speed || 7) * (.35 + Math.random());
      push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 3),
        g: o.g == null ? .28 : o.g, rot: Math.random() * 6, vr: (Math.random() - .5) * .4,
        size: o.size ? o.size * (.6 + Math.random() * .8) : 6 + Math.random() * 7,
        sq: .5 + Math.random() * .7, color: COLORS[Math.floor(Math.random() * COLORS.length)],
        emoji: o.emojis ? o.emojis[Math.floor(Math.random() * o.emojis.length)] : null,
        life: o.life || (60 + Math.random() * 45)
      });
    }
  }
  function burstAt(node, n, o) { if (node) { var c = centerOf(node); burst(c.x, c.y, n, o); } }
  function rain(ms, emojis) {
    var t0 = Date.now();
    (function tick() {
      if (Date.now() - t0 > ms) return;
      for (var i = 0; i < 3; i++) push({
        x: Math.random() * W, y: -30, vx: (Math.random() - .5) * 2.2, vy: 1.4 + Math.random() * 2.2,
        g: .035, rot: Math.random() * 6, vr: (Math.random() - .5) * .22,
        size: emojis ? 18 + Math.random() * 18 : 5 + Math.random() * 7, sq: .5 + Math.random() * .7,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        emoji: emojis ? emojis[Math.floor(Math.random() * emojis.length)] : null, life: 400
      });
      setTimeout(tick, 60);
    })();
  }
  return { init: init, burst: burst, burstAt: burstAt, rain: rain };
})();

/* ---------------- 画面 ---------------- */
var curScreen = 'title';
function show(n) {
  var a = document.querySelectorAll('.screen');
  for (var i = 0; i < a.length; i++) a[i].classList.remove('active');
  var s = $('screen-' + n); if (s) s.classList.add('active');
  curScreen = n;
}

var DECOS = {
  'th-title': ['✨', '💗', '⭐', '🎀', '🎤'],
  'th-home': ['🏠', '💗', '🧸', '✨', '🍰'],
  'th-park': ['🌳', '🌸', '🦋', '✨', '🎈'],
  'th-school': ['🎒', '⭐', '🎵', '✨', '🎀'],
  'th-hall': ['🎪', '💜', '🎵', '✨', '🌟'],
  'th-dream': ['🌟', '💫', '✨', '🎤', '👑']
};
function setBG(theme) {
  $('bg').className = 'bg ' + theme;
  var d = $('bgDeco'); d.innerHTML = '';
  var list = DECOS[theme] || DECOS['th-title'];
  for (var i = 0; i < 14; i++) {
    var f = el('div', 'float', list[i % list.length]);
    f.style.left = (Math.random() * 94) + '%';
    f.style.top = (i % 2 === 0 ? Math.random() * 26 : 74 + Math.random() * 22) + '%';
    f.style.fontSize = (16 + Math.random() * 26) + 'px';
    f.style.opacity = (.3 + Math.random() * .35).toFixed(2);
    f.style.animationDuration = (5 + Math.random() * 7).toFixed(1) + 's';
    f.style.animationDelay = (-Math.random() * 8).toFixed(1) + 's';
    d.appendChild(f);
  }
}

function putIdol(container, look, cls) {
  container.innerHTML = idolSVG(look || G.look, cls || '');
  return container.querySelector('.idol');
}

/* ===========================================================
   タイトル
   =========================================================== */
function initTitle() {
  setBG('th-title');
  var w = $('titleIdol');
  var d = putIdol(w, G.look, 'dance');
  setIdolExp(d, 'happy');
}

/* ===========================================================
   アイドルをつくる
   =========================================================== */
var NAMES = ['ひめ', 'さくら', 'ゆめ', 'りん', 'あおい', 'みお', 'こと', 'なぎ'];

function renderCreate() {
  var pv = $('createPreview');
  var d = putIdol(pv, G.look);
  setIdolExp(d, 'happy');

  function refresh() {
    var dd = putIdol(pv, G.look);
    setIdolExp(dd, 'happy');
    idolAct(dd, 'spin', 800);
    save();
  }

  var hs = $('swHair'); hs.innerHTML = '';
  HAIR_STYLES.forEach(function (s, i) {
    var b = el('button', 'sw' + (G.look.hair === i ? ' sel' : ''), s.n);
    b.onclick = function () { G.look.hair = i; Sound.play('tap'); renderCreate(); };
    hs.appendChild(b);
  });

  var hc = $('swHairColor'); hc.innerHTML = '';
  HAIR_COLORS.forEach(function (c, i) {
    var b = el('button', 'sw color' + (G.look.hairColor === i ? ' sel' : ''));
    b.style.background = c.c;
    b.title = c.n;
    b.onclick = function () { G.look.hairColor = i; Sound.play('tap'); renderCreate(); };
    hc.appendChild(b);
  });

  var ec = $('swEye'); ec.innerHTML = '';
  EYE_COLORS.forEach(function (c, i) {
    var b = el('button', 'sw color' + (G.look.eye === i ? ' sel' : ''));
    b.style.background = c.c; b.title = c.n;
    b.onclick = function () { G.look.eye = i; Sound.play('tap'); renderCreate(); };
    ec.appendChild(b);
  });

  var nm = $('swName'); nm.innerHTML = '';
  NAMES.forEach(function (n) {
    var b = el('button', 'sw' + (G.name === n ? ' sel' : ''), n);
    b.onclick = function () {
      G.name = n; Sound.play('tap'); Speak.say(n + 'ちゃん！'); renderCreate();
    };
    nm.appendChild(b);
  });
  refresh;
}

/* ===========================================================
   マップ
   =========================================================== */
function gotoMap() {
  setBG('th-title');
  renderMap();
  show('map');
  Sound.playBGM(0);
}
function renderMap() {
  $('mapSparkle').textContent = G.sparkle;
  var w = $('mapList'); w.innerHTML = '';
  STAGES.forEach(function (st, i) {
    var locked = i > G.unlocked;
    var n = el('div', 'map-node' + (locked ? ' locked' : '') + (i === G.unlocked ? ' cur' : ''));
    var best = G.best[st.key] || 0, stars = '';
    for (var k = 0; k < 3; k++) stars += (k < best ? '★' : '☆');
    n.innerHTML = '<div class="map-emoji">' + (locked ? '🔒' : st.venue) + '</div>' +
      '<div class="map-info"><div class="map-name">' + st.name + '</div>' +
      '<div class="map-sub">' + (locked ? 'まだ いけない' : st.sub + '　/　' + st.audLabel) + '</div></div>' +
      '<div class="map-rank">' + (locked ? '' : stars) + '</div>';
    if (!locked) n.onclick = function () { Sound.play('tap'); Sound.play('whoosh'); startStage(i); };
    w.appendChild(n);
  });
}

/* ===========================================================
   ものがたり
   =========================================================== */
var sQ = [], sI = 0, sDone = null, sTyping = false, sTimer = null;

function playStory(lines, onDone) {
  sQ = lines.slice(); sI = 0; sDone = onDone;
  show('story');
  nextLine();
}
function nextLine() {
  if (sTyping) { clearInterval(sTimer); sTyping = false; $('storyText').textContent = $('storyText')._full || ''; return; }
  if (sI >= sQ.length) { var f = sDone; sDone = null; if (f) f(); return; }
  var line = sQ[sI++];
  var c = CAST[line.who] || CAST.me;
  $('storyName').textContent = (line.who === 'me' ? G.name : c.n);
  $('storyName').style.background = c.color;

  var art = $('storyArt');
  if (line.who === 'me' || !c.img) {
    var d = putIdol(art, G.look);
    setIdolExp(d, 'happy');
  } else {
    art.innerHTML = '<img src="' + c.img + '" alt="' + c.n + '">';
  }
  Sound.play('tap');
  Speak.say(line.t, { rate: .96 });
  typeText(line.t);
}
function typeText(t) {
  var box = $('storyText'); box.textContent = ''; box._full = t; sTyping = true;
  var i = 0; clearInterval(sTimer);
  sTimer = setInterval(function () {
    box.textContent = t.slice(0, ++i);
    if (i >= t.length) { clearInterval(sTimer); sTyping = false; }
  }, 40);
}

/* ===========================================================
   レッスン
   =========================================================== */
var P = { stage: 0, qs: [], qi: 0, ok: 0, combo: 0, wrong: 0, filled: false, locked: false, ones: 0, tens: 0 };

function startStage(i) {
  var st = STAGES[i];
  P.stage = i; P.qs = makeLesson(i); P.qi = 0; P.ok = 0; P.combo = 0;
  setBG(st.theme);
  Sound.playBGM(i + 1);
  playStory(st.story, function () {
    show('lesson');
    buildLessonIdol();
    updateGauge();
    nextQuestion();
  });
}

function buildLessonIdol() {
  var s = $('idolStage');
  var old = s.querySelector('.idol'); if (old) old.remove();
  var tmp = el('div'); tmp.innerHTML = idolSVG(G.look);
  s.insertBefore(tmp.firstChild, $('speech'));
}
function lessonIdol() { return $('idolStage').querySelector('.idol'); }

function updateGauge() {
  var pct = Math.round(P.ok / QPS * 100);
  $('lgFill').style.width = pct + '%';
  $('lgTxt').textContent = '✨ ' + P.ok + ' / ' + QPS;
}

function speech(t, ms) {
  var s = $('speech'); s.textContent = t; s.classList.add('show');
  clearTimeout(s._t); s._t = setTimeout(function () { s.classList.remove('show'); }, ms || 1600);
}

function nextQuestion() {
  if (P.qi >= P.qs.length) { startLive(); return; }
  var q = P.qs[P.qi];
  P.wrong = 0; P.filled = false; P.locked = false;

  $('numA').textContent = q.a;
  $('numB').textContent = q.b;
  var nq = $('numQ'); nq.textContent = '?'; nq.classList.remove('done');
  var card = $('qcard'); card.classList.remove('correct', 'wrong');
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';

  renderFrames(q.a, q.b);
  renderChoices(q);
  setIdolExp(lessonIdol(), 'idle');
  setTimeout(function () { Speak.question(q.a, q.b); }, 250);
  armIdle(q);
}

var idleTimer = null;
function armIdle(q) {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(function () {
    if (curScreen !== 'lesson' || P.locked || P.qs[P.qi] !== q) return;
    speech('ゆっくりで いいよ', 2200);
    setIdolExp(lessonIdol(), 'think');
    setTimeout(function () { setIdolExp(lessonIdol(), 'idle'); }, 1800);
    Speak.question(q.a, q.b);
    var f = $('frames'); f.classList.add('nudge');
    setTimeout(function () { f.classList.remove('nudge'); }, 1300);
    armIdle(q);
  }, 14000);
}

/* ---- 10のへや ---- */
function renderFrames(a, b) {
  var f = $('frames'); f.innerHTML = '';
  P.tens = Math.floor(a / 10); P.ones = a % 10;

  var tw = el('div', 'tens-wrap');
  tw.style.display = 'flex'; tw.style.gap = '4px';
  for (var t = 0; t < P.tens; t++) tw.appendChild(makeBundle());
  f.appendChild(tw);

  var fr = el('div', 'frame10');
  for (var i = 0; i < 10; i++) fr.appendChild(el('div', 'cell' + (i < P.ones ? ' on' : '')));
  f.appendChild(fr);
  f.appendChild(el('div', 'fr-plus', '＋'));

  var pool = el('div', 'plus-pool');
  for (var j = 0; j < b; j++) pool.appendChild(el('div', 'cell pending'));
  f.appendChild(pool);
}
function makeBundle() {
  var b = el('div', 'bundle'), g = el('div', 'bd-grid');
  for (var i = 0; i < 10; i++) g.appendChild(el('div', 'bd-dot'));
  b.appendChild(g); b.appendChild(el('div', 'bd-label', '10'));
  return b;
}
function animateAdd(b, done) {
  var f = $('frames'), i = 0;
  function stepOne() {
    if (i >= b) { P.filled = true; if (done) done(); return; }
    var dot = f.querySelector('.plus-pool .cell.pending');
    if (dot) { dot.classList.remove('pending'); dot.classList.add('used'); }
    var cells = f.querySelectorAll('.frame10 .cell'), cell = cells[P.ones];
    if (cell) { cell.classList.add('on', 'new'); Fx.burstAt(cell, 6, { size: 4, speed: 3, up: 1, life: 30 }); }
    Sound.play('pop', i);
    P.ones++; i++;
    if (P.ones === 10) {
      setTimeout(function () {
        var fr = f.querySelector('.frame10');
        fr.classList.add('full');
        Sound.play('bundle');
        Fx.burstAt(fr, 26, { emojis: ['✨', '⭐'], size: 15, speed: 6 });
        speech('10の かたまり！');
        setIdolExp(lessonIdol(), 'wow');
        setTimeout(function () {
          f.querySelector('.tens-wrap').appendChild(makeBundle());
          var cs = fr.querySelectorAll('.cell');
          for (var k = 0; k < cs.length; k++) cs[k].classList.remove('on', 'new');
          fr.classList.remove('full');
          P.ones = 0; P.tens++;
          setIdolExp(lessonIdol(), 'idle');
          setTimeout(stepOne, 300);
        }, 700);
      }, 200);
    } else setTimeout(stepOne, 320);
  }
  stepOne();
}

/* ---- せんたくし ---- */
var CHEERS = ['やったー！', 'できた！', 'キラキラ ゲット！', 'うれしい！', 'つぎ いこう！'];
var MISSES = ['あれ？', 'うーん…', 'もういちど！', 'おしい！'];

function renderChoices(q) {
  var box = $('choices'); box.innerHTML = '';
  box.classList.remove('lock');
  box.classList.toggle('four', q.choices.length === 4);
  q.choices.forEach(function (v) {
    var b = el('button', 'choice', v);
    b.onclick = function () { onChoice(v, b, q); };
    box.appendChild(b);
  });
}

function onChoice(v, btn, q) {
  if (P.locked) return;
  Sound.resume();
  clearTimeout(idleTimer);
  if (v !== q.ans) armIdle(q);

  if (v === q.ans) {
    P.locked = true;
    $('choices').classList.add('lock');
    btn.classList.add('yes');
    var o = $('choices').querySelectorAll('.choice');
    for (var i = 0; i < o.length; i++) if (o[i] !== btn) o[i].classList.add('dim');

    Sound.play('correct');
    $('qcard').classList.add('correct');
    var nq = $('numQ'); nq.textContent = q.ans; nq.classList.add('done');

    var d = lessonIdol();
    setIdolExp(d, 'happy'); idolAct(d, 'cheer', 1200);
    var line = CHEERS[Math.floor(Math.random() * CHEERS.length)];
    speech(line, 1700);
    Speak.say(Speak.kana(q.ans) + '！ ' + line, { rate: 1 });
    Fx.burstAt(btn, 34, { emojis: ['💗', '⭐', '✨', '🎵'], size: 18, speed: 8 });

    var after = function () {
      P.ok++;
      G.sparkle += (P.wrong === 0 ? 3 : (P.wrong === 1 ? 2 : 1));
      save();
      updateGauge();
      Sound.play('sparkle');
      Fx.burstAt($('lgFill'), 14, { emojis: ['✨'], size: 14, speed: 5 });
      if (P.wrong === 0) P.combo++; else P.combo = 0;
      if (P.combo >= 3) showCombo(P.combo);
      P.qi++;
      setTimeout(nextQuestion, P.combo >= 3 ? 1500 : 900);
    };
    if (P.filled) setTimeout(after, 700);
    else setTimeout(function () { animateAdd(q.b, after); }, 470);

  } else {
    P.wrong++; P.combo = 0;
    $('app').classList.remove('rainbow');
    btn.classList.add('no');
    setTimeout(function () { btn.classList.remove('no'); btn.classList.add('dim'); }, 450);
    Sound.play('wrong');
    $('qcard').classList.add('wrong');
    setTimeout(function () { $('qcard').classList.remove('wrong'); }, 450);

    var dd = lessonIdol();
    setIdolExp(dd, P.wrong >= 2 ? 'think' : 'sad');
    idolAct(dd, 'shake', 500);
    var ml = MISSES[Math.floor(Math.random() * MISSES.length)];
    speech(ml, 1500);
    Speak.say(ml, { rate: .95 });
    setTimeout(function () { setIdolExp(lessonIdol(), 'idle'); }, 1400);

    if (P.wrong === 2 && !P.filled) {
      P.locked = true;
      $('choices').classList.add('lock');
      setTimeout(function () {
        speech('いっしょに かぞえよう！', 2000);
        Speak.say('いっしょに かぞえよう');
        animateAdd(q.b, function () {
          P.locked = false;
          $('choices').classList.remove('lock');
          setIdolExp(lessonIdol(), 'idle');
          Speak.say('こたえは いくつかな？');
        });
      }, 900);
    }
  }
}

function showCombo(n) {
  var b = $('comboBanner');
  var L = { 3: '3れんぞく！ かわいい！', 4: '4れんぞく！ すごい！', 5: '5れんぞく！ てんさい！' };
  b.textContent = L[n] || (n + 'れんぞく！！ スター！');
  b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
  Sound.play('combo', n);
  Speak.say(n + 'れんぞく！', { rate: 1.1, pitch: 1.6 });
  Fx.burst(window.innerWidth / 2, window.innerHeight * .2, 50, { emojis: ['💗', '⭐', '✨', '🎵', '🌈'], size: 22, speed: 11 });
  $('app').classList.add('rainbow');
  clearTimeout(showCombo._t);
  showCombo._t = setTimeout(function () { $('app').classList.remove('rainbow'); }, 4000);
}

/* ===========================================================
   ライブ本番
   =========================================================== */
var PEN_COLORS = ['#ff6fa8', '#ffd45e', '#8fd8ff', '#c9a0ff', '#8fffcf', '#ffffff'];

function startLive() {
  var st = STAGES[P.stage];
  Sound.stopBGM();
  show('live');
  $('liveTitle').textContent = st.venue + ' ' + st.name;
  $('liveScore').textContent = '';

  var d = putIdol($('liveIdol'), G.look, 'dance');
  setIdolExp(d, 'sing');

  /* 観客（正解数で人数が変わる） */
  var ratio = P.ok / QPS;
  var n = Math.max(8, Math.round(14 + ratio * 46));
  var crowd = $('crowd'); crowd.innerHTML = '';
  for (var i = 0; i < n; i++) {
    var x = Math.random() * 100;
    var hh = 26 + Math.random() * 46;
    var head = el('div', 'head-sil');
    head.style.left = x + '%';
    head.style.width = (16 + Math.random() * 14) + 'px';
    head.style.height = (18 + Math.random() * 16) + 'px';
    crowd.appendChild(head);
    var p = el('div', 'pen');
    p.style.left = (x + 1.5) + '%';
    p.style.height = hh + 'px';
    p.style.background = PEN_COLORS[Math.floor(Math.random() * PEN_COLORS.length)];
    p.style.boxShadow = '0 0 12px ' + p.style.background;
    p.style.animationDelay = (-Math.random() * 1.1).toFixed(2) + 's';
    p.style.animationDuration = (0.9 + Math.random() * .5).toFixed(2) + 's';
    crowd.appendChild(p);
  }

  Sound.playBGM(P.stage + 1);
  Sound.play('cheer', .6 + ratio * .6);
  Speak.say(G.name + 'ちゃんの ライブ、スタート！', { rate: 1 });
  Fx.rain(4200, ['💗', '✨', '⭐', '🎵']);

  /* スコアを カウントアップ */
  var target = Math.round(50 + ratio * 50);
  var cur = 0;
  var t = setInterval(function () {
    cur += Math.max(1, Math.round(target / 22));
    if (cur >= target) { cur = target; clearInterval(t); }
    $('liveScore').textContent = cur;
  }, 70);

  setTimeout(function () { idolAct(d, 'spin', 800); Sound.play('sparkle'); }, 2200);
  setTimeout(function () { Sound.play('clap'); Sound.play('cheer', .5 + ratio * .7); }, 3600);
  setTimeout(finishLive, 5600);
}

function rankOf(ok) {
  if (ok >= QPS) return { stars: 3, label: 'PERFECT !', word: 'かんぺき！ でんせつの ステージ！' };
  if (ok >= QPS - 1) return { stars: 2, label: 'GREAT !', word: 'だいせいこう！ おきゃくさん 大よろこび！' };
  if (ok >= QPS - 2) return { stars: 1, label: 'GOOD !', word: 'よく がんばりました！' };
  return { stars: 1, label: 'NICE !', word: 'ステージ せいこう！ つぎは もっと いけるよ！' };
}

function finishLive() {
  var st = STAGES[P.stage];
  var r = rankOf(P.ok);
  Sound.stopBGM();
  Sound.play('fanfare');
  $('app').classList.remove('rainbow');

  if (!G.best[st.key] || r.stars > G.best[st.key]) G.best[st.key] = r.stars;

  /* ごほうび：衣装＋かざり を かいほう */
  var ci = Math.min(P.stage + 1, COSTUMES.length - 1);
  var ai = Math.min(P.stage + 1, ACCS.length - 1);
  var got = [];
  if (G.costumes.indexOf(ci) < 0) { G.costumes.push(ci); got.push({ ico: '👗', n: COSTUMES[ci].n, t: 'あたらしい いしょう！' }); }
  if (G.accs.indexOf(ai) < 0) { G.accs.push(ai); got.push({ ico: '🎀', n: ACCS[ai].n, t: 'あたらしい かざり！' }); }
  var last = P.stage >= STAGES.length - 1;
  if (P.stage === G.unlocked && G.unlocked < STAGES.length - 1) { G.unlocked++; Sound.play('unlock'); }
  save();

  $('rewardTitle').textContent = r.word;
  $('rankBadge').innerHTML = '★'.repeat(r.stars) + '<br><span style="font-size:.42em">' + r.label + '</span>';

  var box = $('rewardBox');
  if (got.length) {
    box.style.display = '';
    box.innerHTML = got.map(function (g) {
      return '<div class="rw-item"><div class="rw-ico">' + g.ico + '</div>' +
             '<div class="rw-txt">' + g.t + '<small>' + g.n + '</small></div></div>';
    }).join('');
  } else box.style.display = 'none';

  var d = putIdol($('rewardIdol'), G.look, 'dance');
  setIdolExp(d, 'happy');

  $('btnNext').textContent = last ? 'エンディング ▶' : 'つぎへ ▶';

  show('reward');
  Fx.rain(3600, ['🎉', '💗', '✨', '⭐', '🎊']);
  setTimeout(function () { Speak.say(r.word); }, 400);
  setTimeout(function () { Speak.say(st.outro.t, { rate: .95 }); }, 3000);
}

/* ===========================================================
   きせかえ
   =========================================================== */
var closetTab = 'costume';
var TABS = [
  { id: 'costume', n: '👗 いしょう' },
  { id: 'acc', n: '🎀 かざり' },
  { id: 'hair', n: '💇 かみがた' },
  { id: 'hairColor', n: '🎨 かみいろ' },
  { id: 'eye', n: '👁 めのいろ' }
];

function openCloset() {
  Sound.play('tap');
  renderCloset();
  show('closet');
}
function renderCloset() {
  var pv = $('closetPreview');
  var d = putIdol(pv, G.look);
  setIdolExp(d, 'happy');

  var tw = $('closetTabs'); tw.innerHTML = '';
  TABS.forEach(function (t) {
    var b = el('button', 'tab' + (closetTab === t.id ? ' on' : ''), t.n);
    b.onclick = function () { closetTab = t.id; Sound.play('tap'); renderCloset(); };
    tw.appendChild(b);
  });

  var g = $('closetGrid'); g.innerHTML = '';
  function pick(i, locked) {
    if (locked) { Sound.play('wrong'); return; }
    G.look[closetTab === 'costume' ? 'costume' : closetTab] = i;
    save(); Sound.play('sparkle');
    renderCloset();
    var dd = pv.querySelector('.idol');
    idolAct(dd, 'spin', 800);
    Fx.burstAt(pv, 20, { emojis: ['✨', '💗'], size: 16, speed: 5 });
  }

  if (closetTab === 'costume') {
    COSTUMES.forEach(function (c, i) {
      var lock = G.costumes.indexOf(i) < 0;
      var b = el('button', 'sw' + (G.look.costume === i ? ' sel' : '') + (lock ? ' lock' : ''), (lock ? '🔒 ' : '') + c.n);
      b.onclick = function () { pick(i, lock); };
      g.appendChild(b);
    });
  } else if (closetTab === 'acc') {
    ACCS.forEach(function (a, i) {
      var lock = G.accs.indexOf(i) < 0;
      var b = el('button', 'sw' + (G.look.acc === i ? ' sel' : '') + (lock ? ' lock' : ''), (lock ? '🔒 ' : '') + a.n);
      b.onclick = function () { pick(i, lock); };
      g.appendChild(b);
    });
  } else if (closetTab === 'hair') {
    HAIR_STYLES.forEach(function (s, i) {
      var b = el('button', 'sw' + (G.look.hair === i ? ' sel' : ''), s.n);
      b.onclick = function () { pick(i, false); };
      g.appendChild(b);
    });
  } else if (closetTab === 'hairColor') {
    HAIR_COLORS.forEach(function (c, i) {
      var b = el('button', 'sw color' + (G.look.hairColor === i ? ' sel' : ''));
      b.style.background = c.c;
      b.onclick = function () { pick(i, false); };
      g.appendChild(b);
    });
  } else {
    EYE_COLORS.forEach(function (c, i) {
      var b = el('button', 'sw color' + (G.look.eye === i ? ' sel' : ''));
      b.style.background = c.c;
      b.onclick = function () { pick(i, false); };
      g.appendChild(b);
    });
  }
}

/* ===========================================================
   エンディング
   =========================================================== */
function showEnding() {
  setBG('th-dream');
  var d = putIdol($('endIdol'), G.look, 'dance');
  setIdolExp(d, 'happy');
  $('endText').innerHTML =
    G.name + 'ちゃんは、ドリームステージで うたいました。<br>' +
    'ペンライトの うみが、ぜんぶ ' + G.name + 'ちゃんの いろに なりました。<br><br>' +
    'あつめた キラキラ　✨ <b>' + G.sparkle + '</b><br>' +
    'これで、あなたも ほんものの アイドルです。';
  show('end');
  Sound.playBGM(5);
  Sound.play('fanfare');
  Fx.rain(6000, ['🌟', '💗', '✨', '👑', '🎊']);
  setTimeout(function () { Speak.say('おめでとう！ ' + G.name + 'ちゃんは ほんものの アイドルに なりました！'); }, 600);
}

/* ===========================================================
   起動
   =========================================================== */
function boot() {
  load();
  Fx.init();
  initTitle();
  startIdolBlink(document);

  Sound.setEnabled(G.soundOn);
  Speak.setEnabled(G.voiceOn);
  $('btnSound').classList.toggle('off', !G.soundOn);
  $('btnVoice').classList.toggle('off', !G.voiceOn);

  $('btnStart').onclick = function () {
    Sound.resume(); Sound.play('tap'); Sound.playBGM(0);
    Speak.say('きらきら アイドル ドリームステージ！');
    if (G.created) { gotoMap(); }
    else { renderCreate(); show('create'); }
  };

  $('btnCreateOK').onclick = function () {
    G.created = true; save();
    Sound.play('sparkle');
    Speak.say(G.name + 'ちゃん、デビューだよ！');
    Fx.burst(window.innerWidth / 2, window.innerHeight / 2, 50, { emojis: ['✨', '💗', '⭐'], size: 20, speed: 9 });
    setTimeout(gotoMap, 600);
  };

  var gotos = document.querySelectorAll('[data-goto]');
  for (var i = 0; i < gotos.length; i++) (function (b) {
    b.onclick = function () {
      Sound.play('tap');
      var to = b.getAttribute('data-goto');
      if (to === 'map') { gotoMap(); return; }
      if (to === 'title') { setBG('th-title'); Sound.playBGM(0); }
      show(to);
    };
  })(gotos[i]);

  $('btnClosetTop').onclick = openCloset;
  $('btnClosetMap').onclick = openCloset;
  $('btnCloset2').onclick = openCloset;
  $('btnClosetBack').onclick = function () {
    Sound.play('tap');
    if (G.created) gotoMap(); else { renderCreate(); show('create'); }
  };

  $('btnSound').onclick = function () {
    G.soundOn = !G.soundOn; save();
    Sound.setEnabled(G.soundOn);
    $('btnSound').classList.toggle('off', !G.soundOn);
    if (G.soundOn) { Sound.playBGM(0); Sound.play('tap'); }
  };
  $('btnVoice').onclick = function () {
    G.voiceOn = !G.voiceOn; save();
    Speak.setEnabled(G.voiceOn);
    $('btnVoice').classList.toggle('off', !G.voiceOn);
    Sound.play('tap');
    if (G.voiceOn) Speak.say('よみあげ おん');
  };
  $('btnReset').onclick = function () {
    if (confirm('さいしょから やりなおす？（いしょうも きえます）')) {
      try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
      location.reload();
    }
  };

  $('btnSpeak').onclick = function (e) {
    e.stopPropagation();
    var q = P.qs[P.qi];
    if (q) { Sound.play('tap'); Speak.question(q.a, q.b); }
  };

  $('screen-story').onclick = function () { nextLine(); };

  $('btnAgain').onclick = function () { Sound.play('tap'); startStage(P.stage); };
  $('btnNext').onclick = function () {
    Sound.play('tap');
    if (P.stage >= STAGES.length - 1) showEnding();
    else startStage(P.stage + 1);
  };
  $('btnEndBack').onclick = function () { Sound.play('tap'); gotoMap(); };

  document.addEventListener('pointerdown', function once() {
    Sound.resume();
    document.removeEventListener('pointerdown', once);
  });
}
document.addEventListener('DOMContentLoaded', boot);

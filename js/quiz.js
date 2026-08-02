/* ===========================================================
   quiz.js — ステージ／ものがたり／けいさん問題
   =========================================================== */

var QPS = 6;   // 1ステージのレッスン問題数

/* 登場キャラ（立ち絵は img/ の生成イラスト） */
var CAST = {
  me:     { n: 'あなた',  img: null,             color: '#ff5f9e' },
  hikari: { n: 'ひかり',  img: 'img/hikari.jpg', color: '#3fa9a0', role: 'マネージャー' },
  stella: { n: 'ステラ',  img: 'img/stella.jpg', color: '#9b6ce0', role: 'せんぱいアイドル' },
  momo:   { n: 'モモ',    img: 'img/momo.jpg',   color: '#f2683c', role: 'なかま' }
};

var STAGES = [
  {
    key: 'home', name: 'おうち ライブ', venue: '🏠', theme: 'th-home',
    sub: 'たす1〜たす4', audience: 3, audLabel: 'かぞく 3にん',
    story: [
      { who: 'hikari', t: 'あなた、アイドルに なりたいんだって？　わたしが マネージャーの ひかりよ！' },
      { who: 'momo',   t: 'わたしは モモ！　いっしょに アイドル めざそうね！' },
      { who: 'hikari', t: 'まずは レッスン。けいさんが せいかいすると キラキラが たまるの。それが うたの ちからに なるのよ！' }
    ],
    outro: { who: 'momo', t: 'すごーい！　おうちの みんな 大よろこびだよ！' },
    reward: 'デビューいしょう'
  },
  {
    key: 'park', name: 'こうえんの ミニライブ', venue: '🌳', theme: 'th-park',
    sub: 'くりあがりに ちょうせん', audience: 20, audLabel: 'おきゃくさん 20にん',
    story: [
      { who: 'momo',   t: 'こうえんに ステージが できてる！　でも ちょっと きんちょうする…' },
      { who: 'hikari', t: 'だいじょうぶ。きょうは 10より 大きい かずが でてくるわ。' },
      { who: 'hikari', t: '10の へやが いっぱいに なったら、キラキラが ひとつの 大きな ★に かわるの。よく みててね！' }
    ],
    outro: { who: 'hikari', t: 'くりあがり、できたじゃない！　おきゃくさんも ふえてきたわよ。' },
    reward: 'スターふく'
  },
  {
    key: 'school', name: 'がっこうの たいいくかん', venue: '🏫', theme: 'th-school',
    sub: '2けたの たしざん', audience: 100, audLabel: 'おきゃくさん 100にん',
    story: [
      { who: 'momo',   t: 'うわあ、ひろい！　みんな こっち みてる！' },
      { who: 'stella', t: 'ふうん…　あなたが うわさの 新人ね。わたしは ステラ。' },
      { who: 'stella', t: 'いい ステージを みせて。まってるわ。' }
    ],
    outro: { who: 'stella', t: 'わるく ないわね。…つぎは もっと 大きい ぶたいで あいましょう。' },
    reward: 'ドリームドレス'
  },
  {
    key: 'hall', name: 'おおきな ホール', venue: '🎪', theme: 'th-hall',
    sub: '2けた＋くりあがり', audience: 1000, audLabel: 'おきゃくさん 1000にん',
    story: [
      { who: 'hikari', t: 'ついに ホールよ。ペンライトが うみみたい…' },
      { who: 'momo',   t: 'ちょっと こわい。でも、ここまで きたんだもん！' },
      { who: 'hikari', t: 'いちばん むずかしい レッスンよ。でも あなたなら できる。' }
    ],
    outro: { who: 'momo', t: 'みんなの ペンライト、ぜんぶ あなたの いろに なったよ！' },
    reward: 'きらめきステージ'
  },
  {
    key: 'dream', name: 'ドリーム ステージ', venue: '🌟', theme: 'th-dream',
    sub: 'さいごの ステージ', audience: 50000, audLabel: 'まんいん！',
    story: [
      { who: 'stella', t: 'ここが ドリームステージ。アイドルの ゆめの ばしょよ。' },
      { who: 'hikari', t: 'ここまで よく がんばったわね。もう りっぱな アイドルよ。' },
      { who: 'stella', t: 'さあ、いっしょに うたいましょう。せかいじゅうに とどくように！' }
    ],
    outro: { who: 'stella', t: 'さいこうの ステージだったわ。あなたは もう、ほんものの スターね。' },
    reward: 'ゆめのおうかん'
  }
];

/* ---------- 問題づくり ---------- */
function _rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

function _one(lv) {
  var a, b;
  switch (lv) {
    case 0: b = _rnd(1, 4); a = _rnd(3, 10 - b); break;                    // 1けた・くりあがりなし
    case 1: b = _rnd(2, 4); a = _rnd(10 - b, 9); break;                    // 1けた・くりあがりあり
    case 2: b = _rnd(1, 4); a = 10 + _rnd(0, 9 - b); break;                // 2けた・くりあがりなし
    case 3: b = _rnd(1, 4); a = 10 + _rnd(10 - b, 9); break;               // 2けた・くりあがりあり
    default: b = _rnd(1, 4); a = _rnd(3, 19); break;                       // ミックス
  }
  return { a: a, b: b, ans: a + b };
}

function _choices(a, b, ans, n) {
  var pool = [], out = [];
  function add(v) { if (v !== ans && v >= 1 && v <= 30 && pool.indexOf(v) < 0) pool.push(v); }
  add(a);              // たすのを わすれた
  add(ans - 1); add(ans + 1);
  if (ans >= 20) add(ans - 10);   // くりあがり わすれ
  add(ans - 2); add(ans + 2); add(ans + 10);

  for (var i = pool.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t;
  }
  var near = Math.random() < .5 ? ans - 1 : ans + 1;
  if (near >= 1) out.push(near);
  for (var k = 0; k < pool.length && out.length < n; k++) if (out.indexOf(pool[k]) < 0) out.push(pool[k]);
  var f = ans + 3;
  while (out.length < n) { if (f !== ans && out.indexOf(f) < 0) out.push(f); f++; }
  return out.slice(0, n);
}

function makeLesson(lv) {
  var n = QPS, cc = lv >= 3 ? 4 : 3, list = [], seen = {}, guard = 0;
  while (list.length < n && guard < 400) {
    guard++;
    var q = _one(lv), key = q.a + '+' + q.b;
    if (seen[key]) continue;
    seen[key] = 1;
    var ch = _choices(q.a, q.b, q.ans, cc - 1);
    ch.push(q.ans);
    for (var i = ch.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = ch[i]; ch[i] = ch[j]; ch[j] = t;
    }
    q.choices = ch;
    q.carry = (q.a % 10) + q.b >= 10;
    list.push(q);
  }
  list.sort(function (x, y) { return (x.carry ? 1 : 0) - (y.carry ? 1 : 0); });
  return list;
}

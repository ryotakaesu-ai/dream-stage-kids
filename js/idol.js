/* ===========================================================
   idol.js — 主人公アイドルの SVG アバター（着せ替え対応）
   髪型 × 髪色 × 瞳の色 × 衣装 × かざり を組み合わせて描く
   =========================================================== */

var SKIN = '#ffe0cf', SKIN_D = '#f0bfa8', LINE = '#5b3a52';

var HAIR_COLORS = [
  { n: 'ピンク', c: '#ff96be', d: '#e26a97', l: '#ffc0d8' },
  { n: 'きんいろ', c: '#ffd473', d: '#e0a838', l: '#ffe9ae' },
  { n: 'ちゃいろ', c: '#b07a52', d: '#8a5b3a', l: '#cfa079' },
  { n: 'くろ', c: '#584a6e', d: '#3a2f4d', l: '#7d6e96' },
  { n: 'みずいろ', c: '#8fdcf5', d: '#57b2d6', l: '#c3eefb' },
  { n: 'むらさき', c: '#c6a0f2', d: '#9b74cc', l: '#e0caf9' }
];

var EYE_COLORS = [
  { n: 'ピンク', c: '#ff6f9f', d: '#c93f74' },
  { n: 'そら', c: '#4aa8ff', d: '#2a72c9' },
  { n: 'みどり', c: '#3fc98a', d: '#229a63' },
  { n: 'こはく', c: '#e59a3c', d: '#b06f1c' },
  { n: 'むらさき', c: '#a678ef', d: '#7b4cc4' }
];

var HAIR_STYLES = [
  { id: 'twin', n: 'ツインテール' },
  { id: 'long', n: 'ロング' },
  { id: 'bob', n: 'ボブ' },
  { id: 'pony', n: 'ポニーテール' }
];

/* 衣装：ステージクリアで増える */
var COSTUMES = [
  { n: 'れんしゅうぎ', top: '#ff9ec2', top2: '#ffd0e2', skirt: '#7ec8f0', skirt2: '#b9e4f8', trim: '#fff', sleeve: 'short', frill: false, star: true },
  { n: 'デビューいしょう', top: '#ffffff', top2: '#ffe3ef', skirt: '#ff86b4', skirt2: '#ffb8d4', trim: '#ffd76e', sleeve: 'puff', frill: true, star: false },
  { n: 'スターふく', top: '#efe4ff', top2: '#ffffff', skirt: '#a982f0', skirt2: '#c9adf7', trim: '#ffd76e', sleeve: 'puff', frill: true, star: true },
  { n: 'ドリームドレス', top: '#cdeaff', top2: '#ffffff', skirt: '#6aa8f5', skirt2: '#a5cffb', trim: '#ffffff', sleeve: 'long', frill: true, star: true, wing: true },
  { n: 'きらめきステージ', top: '#fff3c9', top2: '#ffffff', skirt: '#ffc44d', skirt2: '#ffe3a0', trim: '#ff7fb0', sleeve: 'puff', frill: true, star: true, wing: true, glow: true },
  { n: 'ゆめのおうかん', top: '#ffe9f6', top2: '#ffffff', skirt: '#ff7ec0', skirt2: '#ffc2e2', trim: '#ffd76e', sleeve: 'puff', frill: true, star: true, wing: true, glow: true }
];

/* かざり（頭のアクセ） */
var ACCS = [
  { n: 'なし', id: 'none' },
  { n: 'リボン', id: 'ribbon' },
  { n: 'ほしのピン', id: 'star' },
  { n: 'ティアラ', id: 'tiara' },
  { n: 'ハート', id: 'heart' },
  { n: 'ねこみみ', id: 'cat' }
];

var DEFAULT_LOOK = { hair: 0, hairColor: 0, eye: 0, costume: 0, acc: 0 };

var _idolUid = 0;

/* ---------- パーツ ---------- */

function _hairBack(h, st) {
  var back = '<ellipse class="hair-back" cx="120" cy="112" rx="78" ry="84" fill="' + h.c + '"/>';
  if (st === 'long') {
    back += '<path class="hair-side" d="M46 116 C34 190 36 262 46 286 L82 286 C68 246 66 168 72 118 Z" fill="' + h.d + '"/>' +
            '<path class="hair-side" d="M194 116 C206 190 204 262 194 286 L158 286 C172 246 174 168 168 118 Z" fill="' + h.d + '"/>';
  } else if (st === 'twin') {
    back += '<g class="tail tail-l">' +
      '<path d="M64 80 C24 70 0 112 4 158 C8 202 24 240 44 256 C34 216 26 166 36 130 C43 104 52 88 64 80 Z" fill="' + h.c + '"/>' +
      '<path d="M28 122 C16 152 16 196 28 226" fill="none" stroke="' + h.l + '" stroke-width="8" stroke-linecap="round" opacity=".6"/>' +
      '<circle cx="60" cy="88" r="10" fill="#ff5f9e"/><circle cx="57" cy="85" r="3.4" fill="#fff" opacity=".8"/>' +
      '</g>' +
      '<g class="tail tail-r">' +
      '<path d="M176 80 C216 70 240 112 236 158 C232 202 216 240 196 256 C206 216 214 166 204 130 C197 104 188 88 176 80 Z" fill="' + h.c + '"/>' +
      '<path d="M212 122 C224 152 224 196 212 226" fill="none" stroke="' + h.l + '" stroke-width="8" stroke-linecap="round" opacity=".6"/>' +
      '<circle cx="180" cy="88" r="10" fill="#ff5f9e"/><circle cx="177" cy="85" r="3.4" fill="#fff" opacity=".8"/>' +
      '</g>';
  } else if (st === 'pony') {
    back += '<g class="tail tail-r">' +
      '<path d="M172 66 C222 56 250 108 240 168 C232 218 210 250 188 262 C204 220 212 150 196 112 C189 94 181 78 172 66 Z" fill="' + h.c + '"/>' +
      '<path d="M214 106 C230 146 228 202 212 234" fill="none" stroke="' + h.l + '" stroke-width="9" stroke-linecap="round" opacity=".55"/>' +
      '<circle cx="176" cy="76" r="11" fill="#ff5f9e"/><circle cx="172" cy="72" r="3.6" fill="#fff" opacity=".8"/>' +
      '</g>';
  }
  return back;
}

function _hairFront(h, st) {
  // 前髪（おでこを覆う。毛先がとがった今風のシルエット）
  var bang = '<path class="bang" d="M52 108 C52 44 84 26 120 26 C156 26 188 44 188 108 ' +
    'C182 88 172 70 158 60 C152 84 130 96 110 92 C94 88 82 76 76 62 C64 74 56 88 52 108 Z" fill="' + h.d + '"/>' +
    '<path d="M74 46 C92 36 118 34 136 40" fill="none" stroke="' + h.l + '" stroke-width="6" stroke-linecap="round" opacity=".55"/>';
  if (st === 'bob') {
    bang += '<path d="M44 112 C44 158 56 184 72 192 L64 120 Z" fill="' + h.d + '"/>' +
            '<path d="M196 112 C196 158 184 184 168 192 L176 120 Z" fill="' + h.d + '"/>';
  } else {
    bang += '<path d="M48 106 C44 146 50 176 60 192 L74 186 C64 162 60 132 62 108 Z" fill="' + h.c + '"/>' +
            '<path d="M192 106 C196 146 190 176 180 192 L166 186 C176 162 180 132 178 108 Z" fill="' + h.c + '"/>';
  }
  return bang;
}

function _accSVG(id, h) {
  switch (id) {
    case 'ribbon':
      return '<g class="acc">' +
        '<path d="M150 44 L128 30 L128 60 Z" fill="#ff5f9e"/>' +
        '<path d="M154 44 L178 28 L178 60 Z" fill="#ff5f9e"/>' +
        '<circle cx="152" cy="44" r="9" fill="#ff86b8"/>' +
        '<circle cx="149" cy="41" r="3" fill="#fff" opacity=".8"/></g>';
    case 'star':
      return '<g class="acc"><path d="M158 26 L165 42 L182 44 L169 55 L173 72 L158 63 L143 72 L147 55 L134 44 L151 42 Z" fill="#ffd351" stroke="#e8a91d" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="153" cy="40" r="3.5" fill="#fff" opacity=".85"/></g>';
    case 'tiara':
      return '<g class="acc"><path d="M84 40 L100 20 L112 34 L120 14 L128 34 L140 20 L156 40 Z" fill="#ffd351" stroke="#e8a91d" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="120" cy="30" r="5" fill="#ff6f9f"/><circle cx="100" cy="34" r="3.5" fill="#7ec8f0"/><circle cx="140" cy="34" r="3.5" fill="#7ec8f0"/></g>';
    case 'heart':
      return '<g class="acc"><path d="M156 66 C138 52 142 30 156 32 C162 33 164 38 164 40 C164 38 166 33 172 32 C186 30 190 52 172 66 C168 70 160 70 156 66 Z" fill="#ff5f9e" stroke="#d63d7c" stroke-width="2.5"/>' +
        '<circle cx="158" cy="42" r="3" fill="#fff" opacity=".8"/></g>';
    case 'cat':
      return '<g class="acc"><path d="M62 46 L58 4 L100 32 Z" fill="' + h.d + '" stroke="' + h.d + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M70 36 L68 16 L88 30 Z" fill="#ff9ec2"/>' +
        '<path d="M178 46 L182 4 L140 32 Z" fill="' + h.d + '" stroke="' + h.d + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M170 36 L172 16 L152 30 Z" fill="#ff9ec2"/></g>';
  }
  return '';
}

function _costumeSVG(c, uid) {
  var s = '';

  // はね
  if (c.wing) {
    s += '<g class="wings">' +
      '<path d="M92 200 C50 176 24 190 18 216 C40 208 56 214 62 224 C40 226 26 240 26 258 C50 240 76 240 96 244 Z" fill="#ffffff" opacity=".85"/>' +
      '<path d="M148 200 C190 176 216 190 222 216 C200 208 184 214 178 224 C200 226 214 240 214 258 C190 240 164 240 144 244 Z" fill="#ffffff" opacity=".85"/>' +
      '</g>';
  }

  // スカート
  s += '<path class="skirt" d="M74 236 L166 236 L184 296 L56 296 Z" fill="' + c.skirt + '"/>';
  s += '<path d="M120 236 L120 296" stroke="' + c.skirt2 + '" stroke-width="6" opacity=".7"/>' +
       '<path d="M98 236 L86 296" stroke="' + c.skirt2 + '" stroke-width="5" opacity=".55"/>' +
       '<path d="M142 236 L154 296" stroke="' + c.skirt2 + '" stroke-width="5" opacity=".55"/>';

  // フリル
  if (c.frill) {
    var fr = '';
    for (var x = 62; x <= 178; x += 13) fr += '<circle cx="' + x + '" cy="296" r="9" fill="' + c.skirt2 + '"/>';
    s += '<g class="frill">' + fr + '</g>';
  }

  // トップス
  s += '<path class="top" d="M84 182 L156 182 L164 242 L76 242 Z" fill="' + c.top + '"/>';
  s += '<path d="M84 182 L156 182 L158 196 L82 196 Z" fill="' + c.top2 + '"/>';
  // ベルト
  s += '<path d="M76 232 L164 232 L165 244 L75 244 Z" fill="' + c.trim + '"/>';
  // えり
  s += '<path d="M104 178 L120 200 L136 178 L128 174 L120 186 L112 174 Z" fill="' + c.trim + '"/>';

  if (c.star) {
    s += '<path d="M120 210 L124 220 L135 221 L127 228 L129 239 L120 233 L111 239 L113 228 L105 221 L116 220 Z" fill="' + c.trim + '" stroke="rgba(0,0,0,.08)" stroke-width="1"/>';
  }
  return s;
}

function _sleeves(c) {
  if (c.sleeve === 'puff') {
    return '<ellipse cx="82" cy="196" rx="20" ry="18" fill="' + c.top2 + '"/>' +
           '<ellipse cx="158" cy="196" rx="20" ry="18" fill="' + c.top2 + '"/>';
  }
  if (c.sleeve === 'long') {
    return '<path d="M86 190 C68 210 60 238 60 254" fill="none" stroke="' + c.top2 + '" stroke-width="22" stroke-linecap="round"/>' +
           '<path d="M154 190 C172 210 180 238 180 254" fill="none" stroke="' + c.top2 + '" stroke-width="22" stroke-linecap="round"/>';
  }
  return '<ellipse cx="84" cy="192" rx="15" ry="13" fill="' + c.top2 + '"/>' +
         '<ellipse cx="156" cy="192" rx="15" ry="13" fill="' + c.top2 + '"/>';
}

/* ---------- 本体 ---------- */
function idolSVG(look, extraClass) {
  look = look || DEFAULT_LOOK;
  var h = HAIR_COLORS[look.hairColor % HAIR_COLORS.length];
  var e = EYE_COLORS[look.eye % EYE_COLORS.length];
  var st = HAIR_STYLES[look.hair % HAIR_STYLES.length].id;
  var c = COSTUMES[Math.min(look.costume, COSTUMES.length - 1)];
  var acc = ACCS[look.acc % ACCS.length].id;
  var uid = 'id' + (++_idolUid);

  function eye(cx) {
    return '<g class="eye">' +
      '<ellipse class="e-white" cx="' + cx + '" cy="119" rx="16" ry="20" fill="#fffdfd"/>' +
      '<ellipse class="e-iris" cx="' + cx + '" cy="121" rx="13.5" ry="17" fill="' + e.c + '"/>' +
      '<ellipse cx="' + cx + '" cy="128" rx="9" ry="6" fill="' + e.d + '" opacity=".55"/>' +
      '<ellipse class="pupil" cx="' + cx + '" cy="122" rx="7" ry="10" fill="#33203f"/>' +
      '<circle cx="' + (cx - 5) + '" cy="113" r="6.2" fill="#fff"/>' +
      '<circle cx="' + (cx + 5.5) + '" cy="128" r="3.2" fill="#fff" opacity=".85"/>' +
      '<path d="M' + (cx - 17) + ' 108 Q' + cx + ' 92 ' + (cx + 17) + ' 108" fill="none" stroke="' + LINE + '" stroke-width="6.5" stroke-linecap="round"/>' +
      '</g>';
  }

  return '' +
'<svg class="idol ' + (extraClass || '') + '" data-exp="idle" viewBox="0 0 240 380" xmlns="http://www.w3.org/2000/svg">' +
  '<g class="idol-all">' +

    /* うしろ髪 */
    _hairBack(h, st) +

    /* あし */
    '<g class="legs">' +
      '<path d="M104 288 L102 340" stroke="' + SKIN + '" stroke-width="17" stroke-linecap="round"/>' +
      '<path d="M136 288 L138 340" stroke="' + SKIN + '" stroke-width="17" stroke-linecap="round"/>' +
      '<ellipse cx="100" cy="350" rx="17" ry="11" fill="' + c.trim + '"/>' +
      '<ellipse cx="140" cy="350" rx="17" ry="11" fill="' + c.trim + '"/>' +
    '</g>' +

    /* いしょう */
    _costumeSVG(c, uid) +

    /* うで */
    '<g class="arm arm-l">' +
      '<path d="M86 194 C70 214 64 238 64 252" fill="none" stroke="' + SKIN + '" stroke-width="15" stroke-linecap="round"/>' +
      '<circle cx="64" cy="254" r="11" fill="' + SKIN + '"/>' +
    '</g>' +
    '<g class="arm arm-r">' +
      '<path d="M154 194 C170 214 176 238 176 252" fill="none" stroke="' + SKIN + '" stroke-width="15" stroke-linecap="round"/>' +
      '<circle cx="176" cy="254" r="11" fill="' + SKIN + '"/>' +
      '<g class="mic"><rect x="170" y="222" width="12" height="34" rx="6" fill="#7a6f8c"/>' +
      '<circle cx="176" cy="220" r="12" fill="#d9d3e4"/><circle cx="173" cy="217" r="4" fill="#fff" opacity=".8"/></g>' +
    '</g>' +

    /* くび */
    '<rect x="109" y="166" width="22" height="24" rx="10" fill="' + SKIN_D + '"/>' +

    /* あたま */
    '<g class="head">' +
      '<ellipse cx="60" cy="120" rx="9" ry="13" fill="' + SKIN + '"/>' +
      '<ellipse cx="180" cy="120" rx="9" ry="13" fill="' + SKIN + '"/>' +
      '<path class="face" d="M60 108 C60 56 82 40 120 40 C158 40 180 56 180 108 C180 152 158 180 120 180 C82 180 60 152 60 108 Z" fill="' + SKIN + '" stroke="#eeae97" stroke-width="2"/>' +

      /* まゆ */
      '<path class="brow" d="M82 96 Q96 87 110 93" fill="none" stroke="' + h.d + '" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path class="brow" d="M130 93 Q144 87 158 96" fill="none" stroke="' + h.d + '" stroke-width="4.5" stroke-linecap="round"/>' +

      /* め */
      '<g class="eyes">' + eye(96) + eye(144) +
        '<path class="eye-happy" d="M80 122 q16 -20 32 0" fill="none" stroke="' + LINE + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path class="eye-happy" d="M128 122 q16 -20 32 0" fill="none" stroke="' + LINE + '" stroke-width="7" stroke-linecap="round"/>' +
        '<path class="eye-half" d="M80 116 q16 12 32 0" fill="none" stroke="' + LINE + '" stroke-width="6.5" stroke-linecap="round"/>' +
        '<path class="eye-half" d="M128 116 q16 12 32 0" fill="none" stroke="' + LINE + '" stroke-width="6.5" stroke-linecap="round"/>' +
      '</g>' +

      /* ほっぺ */
      '<ellipse class="blush" cx="76" cy="142" rx="13" ry="7.5" fill="#ff8fb0" opacity=".55"/>' +
      '<ellipse class="blush" cx="164" cy="142" rx="13" ry="7.5" fill="#ff8fb0" opacity=".55"/>' +

      /* はな・くち */
      '<path d="M117 137 q4 5 6 0" fill="none" stroke="' + SKIN_D + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path class="m-smile" d="M110 154 Q120 163 130 154" fill="none" stroke="#c05a76" stroke-width="4" stroke-linecap="round"/>' +
      '<g class="m-open"><path d="M106 150 Q120 144 134 150 Q131 172 120 172 Q109 172 106 150 Z" fill="#b8465e"/>' +
        '<ellipse cx="120" cy="167" rx="8" ry="5" fill="#ff92ac"/></g>' +
      '<ellipse class="m-o" cx="120" cy="157" rx="8" ry="10" fill="#b8465e"/>' +
      '<path class="m-wave" d="M108 155 q6 -8 12 0 t12 0" fill="none" stroke="#c05a76" stroke-width="4" stroke-linecap="round"/>' +

      /* まえ髪 */
      _hairFront(h, st) +

      /* かざり */
      _accSVG(acc, h) +
    '</g>' +
  '</g>' +
'</svg>';
}

/* ---------- 表情・アクション ---------- */
function setIdolExp(el, exp) { if (el) el.setAttribute('data-exp', exp); }
function idolAct(el, cls, ms) {
  if (!el) return;
  el.classList.add(cls);
  setTimeout(function () { el.classList.remove(cls); }, ms || 1200);
}
function startIdolBlink(root) {
  function loop() {
    var list = (root || document).querySelectorAll('.idol');
    for (var i = 0; i < list.length; i++) {
      if (Math.random() < 0.6) {
        (function (d) {
          d.classList.add('blink');
          setTimeout(function () { d.classList.remove('blink'); }, 120);
        })(list[i]);
      }
    }
    setTimeout(loop, 1800 + Math.random() * 2800);
  }
  setTimeout(loop, 1000);
}

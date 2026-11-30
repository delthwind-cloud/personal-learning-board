/* 四位負責人：原創 Q 版動漫角色，用 SVG 即時繪製。全部是固定字串，沒有外部資料。 */
(function () {
  'use strict';

  var LINE = '#16072B';

  function backHair(c) {
    var h = c.hair;
    if (c.style === 'twin') {
      return '<path d="M30 44 Q-2 56 8 108 Q24 102 32 72Z" fill="' + c.hair2 + '"/>' +
             '<path d="M90 44 Q122 56 112 108 Q96 102 88 72Z" fill="' + c.hair2 + '"/>' +
             '<path d="M27 58 Q24 14 60 12 Q96 14 93 58Z" fill="' + h + '"/>';
    }
    if (c.style === 'hood') {
      return '<path d="M20 72 Q10 12 60 8 Q110 12 100 72 Q98 100 80 98 H40 Q22 100 20 72Z" fill="' + c.hood + '" stroke="' + c.trim + '" stroke-width="2.4" stroke-linejoin="round"/>';
    }
    return '<path d="M27 58 Q22 14 60 12 Q98 14 93 58 L95 86 Q92 96 80 92 L80 66 L40 66 L40 92 Q28 96 25 86Z" fill="' + h + '"/>';
  }

  function body(c) {
    var o = c.outfit, t = c.trim;
    return '<path d="M32 92 Q18 102 22 117" stroke="' + o + '" stroke-width="10" stroke-linecap="round" fill="none"/>' +
           '<path d="M88 92 Q102 102 98 117" stroke="' + o + '" stroke-width="10" stroke-linecap="round" fill="none"/>' +
           '<circle cx="22" cy="118" r="5.2" fill="' + c.skin + '"/><circle cx="98" cy="118" r="5.2" fill="' + c.skin + '"/>' +
           '<rect x="40" y="122" width="15" height="13" rx="4" fill="#0B0620" stroke="' + t + '" stroke-width="2"/>' +
           '<rect x="65" y="122" width="15" height="13" rx="4" fill="#0B0620" stroke="' + t + '" stroke-width="2"/>' +
           '<path d="M34 86 Q60 98 86 86 L93 125 H27Z" fill="' + o + '"/>' +
           '<path d="M44 90 L60 108 L76 90" fill="none" stroke="' + t + '" stroke-width="3" stroke-linejoin="round"/>' +
           '<path d="M27 118 H93" stroke="' + t + '" stroke-width="2.6"/>';
  }

  function eyes(c) {
    if (c.sleep) {
      return '<path d="M38 59 Q46 66 54 59" fill="none" stroke="' + LINE + '" stroke-width="2.8" stroke-linecap="round"/>' +
             '<path d="M66 59 Q74 66 82 59" fill="none" stroke="' + LINE + '" stroke-width="2.8" stroke-linecap="round"/>';
    }
    function eye(cx, hl) {
      return '<ellipse cx="' + cx + '" cy="58" rx="8.6" ry="11" fill="#fff"/>' +
             '<ellipse cx="' + cx + '" cy="59.5" rx="6.9" ry="9.6" fill="' + c.eye + '"/>' +
             '<ellipse cx="' + cx + '" cy="60.5" rx="3.4" ry="6" fill="#1B0B3A"/>' +
             '<circle cx="' + (cx - hl) + '" cy="54.5" r="2.9" fill="#fff"/><circle cx="' + (cx + hl) + '" cy="64.5" r="1.5" fill="#fff"/>' +
             '<path d="M' + (cx - 10) + ' 55 Q' + cx + ' 44 ' + (cx + 10) + ' 54" fill="none" stroke="' + LINE + '" stroke-width="2.8" stroke-linecap="round"/>';
    }
    return eye(46, 2.5) + eye(74, -2.5);
  }

  function mouth(c) {
    return c.sleep
      ? '<ellipse cx="60" cy="74" rx="2.4" ry="2.8" fill="#C0587A"/>'
      : '<path d="M54 72 Q60 79 66 72" fill="none" stroke="#8A2D4F" stroke-width="2.2" stroke-linecap="round"/>';
  }

  function bangs(c) {
    var h = c.style === 'hood' ? c.hair : c.hair;
    return '<path d="M29 52 Q28 18 60 16 Q92 18 91 52 Q84 36 74 36 Q70 45 62 34 Q56 45 50 36 Q38 38 29 52Z" fill="' + h + '"/>' +
           '<path d="M29 52 Q27 68 33 80 Q34 64 39 55Z" fill="' + h + '"/>' +
           '<path d="M91 52 Q93 68 87 80 Q86 64 81 55Z" fill="' + h + '"/>' +
           '<path d="M42 27 Q60 19 78 27" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/>';
  }

  function accessory(c) {
    var t = c.trim;
    if (c.acc === 'visor') {
      return '<rect x="33" y="47" width="54" height="22" rx="11" fill="#22E6F2" fill-opacity=".2" stroke="#22E6F2" stroke-width="2"/>' +
             '<path d="M40 52 H52" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>';
    }
    if (c.acc === 'goggles') {
      return '<path d="M28 28 H92" stroke="' + t + '" stroke-width="3"/>' +
             '<circle cx="44" cy="27" r="8.5" fill="#0B0620" fill-opacity=".6" stroke="' + t + '" stroke-width="3.2"/>' +
             '<circle cx="76" cy="27" r="8.5" fill="#0B0620" fill-opacity=".6" stroke="' + t + '" stroke-width="3.2"/>' +
             '<path d="M40 24 Q44 21 48 24" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>' +
             '<path d="M72 24 Q76 21 80 24" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>';
    }
    if (c.acc === 'headset') {
      return '<path d="M29 52 Q28 14 60 12 Q92 14 91 52" fill="none" stroke="' + t + '" stroke-width="4" stroke-linecap="round"/>' +
             '<rect x="20" y="47" width="12" height="22" rx="5.5" fill="' + c.outfit + '" stroke="' + t + '" stroke-width="2.6"/>' +
             '<rect x="88" y="47" width="12" height="22" rx="5.5" fill="' + c.outfit + '" stroke="' + t + '" stroke-width="2.6"/>' +
             '<path d="M26 69 Q27 84 46 82" fill="none" stroke="' + t + '" stroke-width="2.6" stroke-linecap="round"/>' +
             '<circle cx="48" cy="82" r="3.6" fill="' + t + '"/>';
    }
    return '';
  }

  function prop(c) {
    var t = c.trim;
    if (c.prop === 'book') {
      return '<g transform="translate(90 86)"><path d="M0 7 L25 0 L29 24 L4 31Z" fill="#22E6F2" fill-opacity=".28" stroke="#22E6F2" stroke-width="2.2" stroke-linejoin="round"/>' +
             '<path d="M7 13 L23 9 M8 18 L24 14 M9 23 L19 20" stroke="#22E6F2" stroke-width="1.8" stroke-linecap="round"/></g>' +
             '<path fill="#FFE14A" d="M110 74 L112 80 L118 82 L112 84 L110 90 L108 84 L102 82 L108 80Z"/>';
    }
    if (c.prop === 'bulb') {
      return '<g transform="translate(5 76)"><circle cx="15" cy="13" r="10" fill="#FFE14A" stroke="' + LINE + '" stroke-width="2"/>' +
             '<rect x="10.5" y="22" width="9" height="6" rx="2" fill="#8F80D6" stroke="' + LINE + '" stroke-width="1.6"/>' +
             '<path d="M15 -4 V-9 M2 2 L-2 -2 M28 2 L32 -2" stroke="#FFE14A" stroke-width="2.2" stroke-linecap="round"/></g>';
    }
    if (c.prop === 'clip') {
      return '<g transform="translate(86 86)"><rect x="0" y="0" width="30" height="34" rx="3" fill="#22E6F2" fill-opacity=".22" stroke="#22E6F2" stroke-width="2.2"/>' +
             '<path d="M6 9 l3 3 l5 -6" stroke="#FFE14A" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
             '<path d="M17 9 H25 M7 19 H25 M7 26 H20" stroke="#22E6F2" stroke-width="1.8" stroke-linecap="round"/></g>';
    }
    return '';
  }

  function zzz() {
    return '<text x="90" y="30" font-size="16" font-weight="900" fill="#8F80D6" font-family="sans-serif">z</text>' +
           '<text x="102" y="16" font-size="12" font-weight="900" fill="#8F80D6" font-family="sans-serif">z</text>';
  }

  function draw(c) {
    var face = '<ellipse cx="60" cy="54" rx="31" ry="28" fill="' + c.skin + '"/>' +
               '<ellipse cx="36" cy="68" rx="6" ry="3.6" fill="#FF8FB8" fill-opacity=".6"/>' +
               '<ellipse cx="84" cy="68" rx="6" ry="3.6" fill="#FF8FB8" fill-opacity=".6"/>';
    return '<svg class="chara" viewBox="0 0 120 140" aria-hidden="true" focusable="false">' +
      backHair(c) + body(c) + face + eyes(c) + mouth(c) + bangs(c) + accessory(c) + prop(c) + (c.sleep ? zzz() : '') +
      '</svg>';
  }

  window.Chara = {
    cast: {
      zhiyi: { name: '知依', role: '每日一學負責人', glow: '#22E6F2', tag: '#FFE14A',
               style: 'bob', hair: '#19C5D6', skin: '#FFE3D3', eye: '#FF2E93', outfit: '#241466', trim: '#22E6F2', acc: 'visor', prop: 'book' },
      lingzi: { name: '靈子', role: '每日三想法負責人', glow: '#FF2E93', tag: '#FF2E93',
                style: 'twin', hair: '#FF4FA7', hair2: '#D91F7A', skin: '#FFE3D3', eye: '#22E6F2', outfit: '#2A1860', trim: '#FFE14A', acc: 'goggles', prop: 'bulb' },
      xiaoji: { name: '小記', role: 'AI 待辦追蹤負責人', glow: '#8F80D6', tag: '#8F80D6',
                style: 'bob', hair: '#CFE9FF', skin: '#FFE3D3', eye: '#FFE14A', outfit: '#1B1048', trim: '#CFE9FF', acc: 'headset', prop: 'clip', sleep: true },
      weiyang: { name: '未央', role: '第三個看板負責人', glow: '#8F80D6', tag: '#8F80D6',
                 style: 'hood', hood: '#3A2A80', hair: '#9A8CE0', skin: '#FFE3D3', eye: '#22E6F2', outfit: '#2B1A6B', trim: '#8F80D6', acc: '', prop: '', sleep: true }
    },
    draw: function (key) { return draw(window.Chara.cast[key]); }
  };
})();

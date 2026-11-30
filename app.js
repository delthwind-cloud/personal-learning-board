(function () {
  'use strict';

  var TZ = 'Asia/Taipei';
  var STORE_KEY = 'plb.wanted.v1';

  var $ = function (id) { return document.getElementById(id); };

  function h(tag, attrs, kids) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'class') node.className = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (kid) {
      if (kid) node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
    });
    return node;
  }

  // 手繪風小圖示（原創，內容皆為固定字串，沒有外部資料）
  var S = 'fill="none" stroke="#23405A" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    learn: '<svg viewBox="0 0 64 64" aria-hidden="true"><path ' + S + ' fill="#FFFDF3" d="M8 40 Q20 34 32 40 Q44 34 56 40 V54 Q44 48 32 54 Q20 48 8 54Z"/><path ' + S + ' d="M32 40 V54"/><path ' + S + ' d="M32 40 V26"/><path ' + S + ' fill="#7BC47F" d="M32 28 Q22 26 20 16 Q30 16 32 28Z"/><path ' + S + ' fill="#9AD68C" d="M32 26 Q42 24 45 14 Q35 13 32 26Z"/></svg>',
    work: '<svg viewBox="0 0 64 64" aria-hidden="true"><path ' + S + ' fill="#F3D9A4" d="M24 58 L28 28 H36 L40 58Z"/><path ' + S + ' fill="#C9503E" d="M26 28 L32 19 L38 28Z"/><path ' + S + ' fill="#8B5E3C" d="M29 58 V48 Q32 44 35 48 V58"/><g transform="translate(32 24)"><path ' + S + ' fill="#FFFDF3" d="M0 0 L-3 -19 L4 -19Z"/><path ' + S + ' fill="#FFFDF3" d="M0 0 L3 19 L-4 19Z"/><path ' + S + ' fill="#FFFDF3" d="M0 0 L19 -3 L19 4Z"/><path ' + S + ' fill="#FFFDF3" d="M0 0 L-19 3 L-19 -4Z"/><circle r="3" fill="#C9503E" stroke="#23405A" stroke-width="2"/></g></svg>',
    life: '<svg viewBox="0 0 64 64" aria-hidden="true"><path ' + S + ' fill="none" d="M16 36 Q32 6 48 36"/><path ' + S + ' fill="#E6B66E" d="M10 36 H54 L48 57 H16Z"/><path ' + S + ' d="M22 36 L25 57 M32 36 V57 M42 36 L39 57"/><circle cx="23" cy="29" r="5" fill="#F29CB0" stroke="#23405A" stroke-width="2"/><circle cx="33" cy="24" r="5" fill="#F6D55C" stroke="#23405A" stroke-width="2"/><circle cx="43" cy="30" r="5" fill="#fff" stroke="#23405A" stroke-width="2"/></svg>',
    seed: '<svg viewBox="0 0 64 64" aria-hidden="true"><path ' + S + ' fill="#B58B5E" d="M8 54 Q32 34 56 54Z"/><ellipse ' + S + ' fill="#E0BE76" cx="32" cy="45" rx="4.5" ry="6"/><path ' + S + ' d="M44 22 h8 l-8 8 h8"/><path ' + S + ' d="M30 14 h6 l-6 6 h6"/></svg>',
    sun: '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="6" fill="#F6C945" stroke="#23405A" stroke-width="1.8"/><path stroke="#23405A" stroke-width="1.8" stroke-linecap="round" d="M14 2.5v3M14 22.5v3M2.5 14h3M22.5 14h3M5.9 5.9l2.1 2.1M20 20l2.1 2.1M5.9 22.1L8 20M20 8l2.1-2.1"/></svg>',
    cloud: '<svg viewBox="0 0 28 28" aria-hidden="true"><path fill="#fff" stroke="#23405A" stroke-width="1.8" stroke-linejoin="round" d="M8 21 Q3 21 3 16.5 Q3 12.5 7.5 12 Q9 6.5 15 7 Q20 7.5 20.5 12 Q25 12.5 25 16.5 Q25 21 20 21Z"/></svg>',
    rain: '<svg viewBox="0 0 28 28" aria-hidden="true"><path fill="#E4EEF5" stroke="#23405A" stroke-width="1.8" stroke-linejoin="round" d="M8 17 Q3 17 3 12.5 Q3 8.5 7.5 8 Q9 3 15 3.5 Q20 4 20.5 8 Q25 8.5 25 12.5 Q25 17 20 17Z"/><path stroke="#1F5B86" stroke-width="1.8" stroke-linecap="round" d="M9 20.5l-1 3M14 20.5l-1 3M19 20.5l-1 3"/></svg>'
  };

  function icon(key) {
    var wrap = document.createElement('span');
    wrap.innerHTML = ICONS[key];
    return wrap.firstChild;
  }

  function sticker(key, cls) {
    return h('span', { class: 'sticker ' + cls, 'aria-hidden': 'true' }, [icon(key)]);
  }

  var SCOPE = { '公事': { icon: 'work', cls: 'work' }, '私事': { icon: 'life', cls: 'life' } };

  function taipeiParts(date) {
    var parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'
    }).formatToParts(date || new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { ymd: o.year + '-' + o.month + '-' + o.day, hour: parseInt(o.hour, 10) };
  }

  function addDays(ymd, n) {
    var d = new Date(ymd + 'T12:00:00+08:00');
    d.setUTCDate(d.getUTCDate() + n);
    return taipeiParts(d).ymd;
  }

  function longDate(ymd) {
    var d = new Date(ymd + 'T12:00:00+08:00');
    return new Intl.DateTimeFormat('zh-TW', {
      timeZone: TZ, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
    }).format(d);
  }

  // ---- 待煉清單（localStorage，失敗時退回記憶體） ----
  var memoryStore = [];
  function loadWanted() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return memoryStore; }
  }
  function saveWanted(list) {
    memoryStore = list;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* 只留在記憶體 */ }
  }
  function ideaKey(date, idx) { return date + '#' + idx; }

  var dates = [];
  var current = null;
  var cache = {};

  function getJSON(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  }

  function showMessage(text) {
    var m = $('message');
    m.textContent = text;
    m.hidden = false;
  }

  function setLamp() {
    var now = taipeiParts();
    var latest = dates[0];
    var state, text;
    if (latest === now.ymd) {
      state = 'ok'; text = '今天的內容已更新';
    } else if (latest === addDays(now.ymd, -1) && now.hour < 9) {
      state = 'wait'; text = '今天的內容預計早上 7 點後更新';
    } else {
      state = 'late'; text = '最新內容是 ' + latest + '，今天的還沒產生';
    }
    $('lamp').setAttribute('data-state', state);
    $('lampText').textContent = text;
    var li = $('lampIcon');
    li.textContent = '';
    li.appendChild(icon(state === 'ok' ? 'sun' : state === 'wait' ? 'cloud' : 'rain'));
  }

  function renderNav() {
    var sel = $('dateSelect');
    sel.textContent = '';
    dates.forEach(function (d) { sel.appendChild(h('option', { value: d, text: d })); });
    sel.value = current;
    var i = dates.indexOf(current);
    $('prevBtn').disabled = i >= dates.length - 1;
    $('nextBtn').disabled = i <= 0;
  }

  function renderSlots() {
    var host = $('slots');
    host.textContent = '';
    [
      { name: '第三個看板', text: '想到一半忘記了，內容待補。想起來時直接告訴 Claude。' },
      { name: 'AI 待辦追蹤', text: '每天整理前一天用 AI 後還沒做完的事，每週再彙整一次，之後串到部門工作事項登記。' }
    ].forEach(function (s) {
      host.appendChild(h('article', { class: 'slot' }, [
        sticker('seed', 'seed'),
        h('div', {}, [h('h3', { text: s.name }), h('p', { text: s.text })])
      ]));
    });
  }

  function renderLearn(l) {
    var body = [
      h('div', { class: 'card-top' }, [
        sticker('learn', 'learn'),
        h('div', { class: 'chips' }, [
          h('span', { class: 'chip', text: '每日一學' }),
          l.category ? h('span', { class: 'chip plain', text: l.category }) : null
        ])
      ]),
      h('h2', { class: 'heading', text: l.title })
    ];
    (l.body || []).forEach(function (p) { body.push(h('p', { text: p })); });
    if (l.useAt && l.useAt.length) {
      body.push(h('h4', { text: '用在你的工作上' }));
      body.push(h('ul', {}, l.useAt.map(function (t) { return h('li', { text: t }); })));
    }
    if (l.note) body.push(h('p', { class: 'note', text: l.note }));
    if (l.tryIt) {
      body.push(h('div', { class: 'try' }, [h('h4', { text: '今天試一下' }), h('p', { text: l.tryIt })]));
    }
    var host = $('learn');
    host.textContent = '';
    host.appendChild(h('article', { class: 'card' }, body));
  }

  function renderIdeas(date, ideas) {
    var wanted = loadWanted();
    var host = $('ideas');
    host.textContent = '';
    (ideas || []).forEach(function (it, idx) {
      var key = ideaKey(date, idx);
      var on = wanted.some(function (w) { return w.key === key; });
      var btn = h('button', { type: 'button', class: 'want', 'aria-pressed': on ? 'true' : 'false', text: on ? '已加入想做' : '想做' });
      btn.addEventListener('click', function () { toggleWanted(date, idx, it); });
      var sc = SCOPE[it.scope] || SCOPE['公事'];
      host.appendChild(h('article', { class: 'card idea' }, [
        h('div', { class: 'card-top' }, [
          sticker(sc.icon, sc.cls),
          h('div', { class: 'chips' }, [
            h('span', { class: 'chip ' + sc.cls, text: it.scope }),
            h('span', { class: 'chip plain', text: it.form })
          ])
        ]),
        h('h3', { class: 'heading', text: it.title }),
        h('dl', {}, [
          h('dt', { text: '為什麼值得做' }), h('dd', { text: it.why }),
          h('dt', { text: '第一步' }), h('dd', { text: it.firstStep })
        ]),
        h('div', { class: 'idea-foot' }, [
          h('span', { class: 'effort', text: it.effort ? '預估 ' + it.effort : '' }),
          btn
        ])
      ]));
    });
  }

  function renderIdeasFromCache() {
    if (cache[current]) renderIdeas(current, cache[current].ideas);
  }

  function toggleWanted(date, idx, it) {
    var list = loadWanted();
    var key = ideaKey(date, idx);
    var pos = -1;
    list.forEach(function (w, i) { if (w.key === key) pos = i; });
    if (pos >= 0) list.splice(pos, 1);
    else list.push({ key: key, date: date, title: it.title, scope: it.scope, form: it.form, firstStep: it.firstStep });
    saveWanted(list);
    renderIdeasFromCache();
    renderTray();
  }

  function renderTray() {
    var list = loadWanted();
    $('trayCount').textContent = String(list.length);
    var ul = $('trayList');
    ul.textContent = '';
    list.forEach(function (w) {
      var rm = h('button', { type: 'button', text: '移除', 'aria-label': '移除：' + w.title });
      rm.addEventListener('click', function () {
        saveWanted(loadWanted().filter(function (x) { return x.key !== w.key; }));
        renderIdeasFromCache();
        renderTray();
      });
      ul.appendChild(h('li', {}, [
        h('div', { class: 't' }, [
          h('div', { text: w.title }),
          h('div', { class: 'meta', text: w.scope + '・' + w.form + '　' + w.date })
        ]),
        rm
      ]));
    });
    $('trayHint').hidden = list.length > 0;
    $('copyBtn').disabled = list.length === 0;
  }

  function copyTray() {
    var list = loadWanted();
    var lines = ['## 想做的想法（來自學習看板）'];
    list.forEach(function (w) {
      lines.push('- [' + w.scope + '・' + w.form + '] ' + w.title + '（' + w.date + '）— 第一步：' + w.firstStep);
    });
    var text = lines.join('\n');
    var btn = $('copyBtn');
    var done = function () { btn.textContent = '已複製'; setTimeout(function () { btn.textContent = '複製成清單文字'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { window.prompt('請手動複製：', text); });
    } else {
      window.prompt('請手動複製：', text);
    }
  }

  function show(date) {
    current = date;
    if (location.hash.slice(1) !== date) history.replaceState(null, '', '#' + date);
    $('dateLabel').textContent = longDate(date);
    renderNav();
    var go = function (data) {
      cache[date] = data;
      renderLearn(data.learn);
      renderIdeas(date, data.ideas);
      $('board').hidden = false;
      $('message').hidden = true;
    };
    if (cache[date]) return go(cache[date]);
    getJSON('content/' + date + '.json').then(go).catch(function () {
      $('board').hidden = true;
      showMessage('讀不到 ' + date + ' 的內容檔（content/' + date + '.json）。請確認檔案存在，或重新整理再試一次。');
    });
  }

  function init() {
    $('prevBtn').addEventListener('click', function () { var i = dates.indexOf(current); if (i < dates.length - 1) show(dates[i + 1]); });
    $('nextBtn').addEventListener('click', function () { var i = dates.indexOf(current); if (i > 0) show(dates[i - 1]); });
    $('dateSelect').addEventListener('change', function (e) { show(e.target.value); });
    $('copyBtn').addEventListener('click', copyTray);
    window.addEventListener('hashchange', function () {
      var d = location.hash.slice(1);
      if (dates.indexOf(d) >= 0 && d !== current) show(d);
    });
    renderSlots();
    renderTray();

    getJSON('content/index.json').then(function (idx) {
      dates = (idx.dates || []).slice().sort().reverse();
      if (!dates.length) throw new Error('empty');
      setLamp();
      var want = location.hash.slice(1);
      show(dates.indexOf(want) >= 0 ? want : dates[0]);
    }).catch(function () {
      $('lamp').setAttribute('data-state', 'error');
      $('lampText').textContent = '讀不到內容';
      $('lampIcon').appendChild(icon('rain'));
      showMessage('讀不到內容清單（content/index.json）。請確認檔案存在，或重新整理再試一次。');
    });
  }

  init();
})();

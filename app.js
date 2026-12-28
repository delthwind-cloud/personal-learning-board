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
  var S = 'fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  var ICONS = {
    learn: '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + ' stroke="#FFE14A"><path d="M22 10v6M32 10v6M42 10v6M22 48v6M32 48v6M42 48v6M10 22h6M10 32h6M10 42h6M48 22h6M48 32h6M48 42h6"/><rect x="16" y="16" width="32" height="32" rx="5" fill="#2B1A6B"/></g><path fill="#FFE14A" d="M32 22 L35 29 L42 32 L35 35 L32 42 L29 35 L22 32 L29 29Z"/></svg>',
    work: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="18" fill="none" stroke="#22E6F2" stroke-width="8" stroke-dasharray="7.1 7.1"/><circle cx="32" cy="32" r="14" fill="#2B1A6B" stroke="#22E6F2" stroke-width="2.4"/><circle cx="32" cy="32" r="5.5" fill="none" stroke="#FF2E93" stroke-width="2.4"/></svg>',
    life: '<svg viewBox="0 0 64 64" aria-hidden="true"><g ' + S + '><path stroke="#22E6F2" d="M24 18c-3-3 3-5 0-9M33 18c-3-3 3-5 0-9M42 18c-3-3 3-5 0-9"/><path stroke="#FFE14A" d="M14 34c4-4 8 4 12 0s8 4 12 0 8 4 12 0"/><path stroke="#FF2E93" fill="#2B1A6B" d="M10 36H54Q52 55 32 57Q12 55 10 36Z"/><path stroke="#EDE8FF" d="M38 30 L54 8M44 31 L58 12"/></g></svg>',
    seed: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="16" width="32" height="32" rx="5" fill="none" stroke="#8F80D6" stroke-width="2.4" stroke-dasharray="5 5"/><circle cx="25" cy="32" r="2.6" fill="#8F80D6"/><circle cx="32" cy="32" r="2.6" fill="#8F80D6"/><circle cx="39" cy="32" r="2.6" fill="#8F80D6"/></svg>',
    sig3: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#22E6F2"><rect x="3" y="14" width="4" height="7"/><rect x="10" y="9" width="4" height="12"/><rect x="17" y="3" width="4" height="18"/></g></svg>',
    sig2: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="14" width="4" height="7" fill="#FFE14A"/><rect x="10" y="9" width="4" height="12" fill="#FFE14A"/><rect x="17" y="3" width="4" height="18" fill="none" stroke="#FFE14A" stroke-width="1.6"/></svg>',
    sig1: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="14" width="4" height="7" fill="#FF2E93"/><rect x="10" y="9" width="4" height="12" fill="none" stroke="#FF2E93" stroke-width="1.6"/><rect x="17" y="3" width="4" height="18" fill="none" stroke="#FF2E93" stroke-width="1.6"/></svg>'
  };

  function icon(key) {
    var wrap = document.createElement('span');
    wrap.innerHTML = ICONS[key];
    return wrap.firstChild;
  }

  function sticker(key, cls) {
    return h('span', { class: 'sticker ' + cls, 'aria-hidden': 'true' }, [icon(key)]);
  }

  // 負責人：原創 Q 版角色（chars.js）＋對話框
  function crewNode(key, text, title) {
    var c = window.Chara.cast[key];
    var wrap = document.createElement('span');
    wrap.innerHTML = window.Chara.draw(key);
    var txt = [];
    if (title) txt.push(h('h3', { text: title }));
    txt.push(h('div', { class: 'who' }, [h('span', { class: 'nametag', text: c.name }), h('span', { class: 'role', text: c.role })]));
    txt.push(h('p', { class: 'bubble', text: text }));
    return h('div', { class: 'crew', style: '--glow:' + c.glow + ';--tag:' + c.tag }, [wrap.firstChild, h('div', { class: 'crew-txt' }, txt)]);
  }

  function setCrew(hostId, key, text) {
    var host = $(hostId);
    host.textContent = '';
    host.appendChild(crewNode(key, text));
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
  var learnDates = [];
  var ideasDates = [];
  var aiDates = [];
  var view = { learnDate: null, ideasDate: null, aiDate: null };
  var current = null;
  var cache = {};

  // 找出不晚於 date 的最近一個日期（list 由新到舊）
  function nearest(list, date) {
    for (var i = 0; i < list.length; i++) { if (list[i] <= date) return list[i]; }
    return null;
  }
  function loadDay(d) {
    if (cache[d]) return Promise.resolve(cache[d]);
    return getJSON('content/' + d + '.json').then(function (data) { cache[d] = data; return data; });
  }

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

  // 排程日（週日=0）：週一、三、五更新小知識；週一同時更新想法
  var RUN_DAYS = [1, 3, 5];
  function weekday(ymd) { return new Date(ymd + 'T12:00:00+08:00').getUTCDay(); }
  function lastRunDay(ymd) {
    var d = ymd;
    for (var i = 0; i < 7; i++) {
      if (RUN_DAYS.indexOf(weekday(d)) >= 0) return d;
      d = addDays(d, -1);
    }
    return ymd;
  }
  function md(ymd) { return ymd.slice(5).replace('-', '/'); }

  function setLamp() {
    var now = taipeiParts();
    var latest = dates[0];
    var expected = lastRunDay(now.ymd);
    var state, text;
    if (latest >= expected) {
      state = 'ok'; text = '內容是最新的（' + md(latest) + '）';
    } else if (expected === now.ymd && now.hour < 9) {
      state = 'wait'; text = '今天的內容預計早上 7 點後更新';
    } else {
      state = 'late'; text = '最新內容是 ' + md(latest) + '，' + md(expected) + ' 的還沒產生';
    }
    $('lamp').setAttribute('data-state', state);
    $('lampText').textContent = text;
    var li = $('lampIcon');
    li.textContent = '';
    li.appendChild(icon(state === 'ok' ? 'sig3' : state === 'wait' ? 'sig2' : 'sig1'));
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
      { key: 'xiaoji', title: 'AI 待辦追蹤', say: '我負責整理前一天用 AI 沒做完的事。現在還在準備中。' }
    ].forEach(function (s) {
      host.appendChild(h('article', { class: 'slot' }, [crewNode(s.key, s.say, s.title)]));
    });
  }

  function renderLearn(l, learnDate) {
    var body = [
      h('div', { class: 'card-top' }, [
        sticker('learn', 'learn'),
        h('div', { class: 'chips' }, [
          h('span', { class: 'chip', text: '小知識' }),
          l.category ? h('span', { class: 'chip plain', text: l.category }) : null
        ])
      ]),
      h('h2', { class: 'heading', text: l.title })
    ];
    if (l.summary) body.push(h('p', { class: 'sum', text: l.summary }));

    var main = (l.body || []).map(function (p) { return h('p', { text: p }); });
    if (l.pitfalls && l.pitfalls.length) {
      main.push(h('h4', { text: '常見的誤區' }));
      main.push(h('ul', {}, l.pitfalls.map(function (t) { return h('li', { text: t }); })));
    }

    var side = [];
    if (l.howTo && l.howTo.length) {
      side.push(h('h4', { text: '怎麼用，一步一步來' }));
      side.push(h('ol', { class: 'howto' }, l.howTo.map(function (t) { return h('li', { text: t }); })));
    }
    var exBlock = null;
    if (l.example) {
      var ex = [h('h4', { text: l.example.title || '舉個例子' })];
      if (l.example.text) ex.push(h('p', { text: l.example.text }));
      if (l.example.rows && l.example.rows.length) {
        var head = l.example.rows[0];
        var rows = l.example.rows.slice(1);
        ex.push(h('div', { class: 'tbl-wrap' }, [h('table', {}, [
          h('thead', {}, [h('tr', {}, head.map(function (c) { return h('th', { text: String(c) }); }))]),
          h('tbody', {}, rows.map(function (r) { return h('tr', {}, r.map(function (c) { return h('td', { text: String(c) }); })); }))
        ])]));
      }
      if (l.example.after) ex.push(h('p', { text: l.example.after }));
      exBlock = h('div', { class: 'example' }, ex);
    }
    body.push(h('div', { class: 'learn-cols' }, [h('div', { class: 'learn-main' }, main), h('div', { class: 'learn-side' }, side)]));
    if (exBlock) body.push(exBlock);

    var foot = [];
    if (l.useAt && l.useAt.length) {
      foot.push(h('h4', { text: '用在你的工作與生活上' }));
      foot.push(h('div', { class: 'uses' }, l.useAt.map(function (t) {
        var i = t.indexOf('：');
        return h('div', { class: 'use' }, i > 0 && i < 8
          ? [h('b', { text: t.slice(0, i) }), h('span', { text: t.slice(i + 1) })]
          : [h('span', { text: t })]);
      })));
    }
    if (l.tryIt) {
      foot.push(h('div', { class: 'try' }, [h('h4', { text: '馬上試一下' }), h('p', { text: l.tryIt })]));
    }
    if (l.note) foot.push(h('p', { class: 'note', text: l.note }));
    if (l.further && l.further.length) {
      foot.push(h('p', { class: 'note', text: '想再深入可以查：' + l.further.join('、') }));
    }
    if (foot.length) body.push(h('div', { class: 'learn-foot' }, foot));
    var same = learnDate === current;
    setCrew('crewLearn', 'zhiyi', same
      ? (l.category ? '這次聊「' + l.category + '」，看完試一下。' : '小知識送到囉。')
      : '這則是 ' + md(learnDate) + ' 的小知識，下一則還沒到。');
    var host = $('learn');
    host.textContent = '';
    host.appendChild(h('article', { class: 'card learn' }, [h('div', { class: 'card-in' }, body)]));
  }

  function renderIdeas(date, ideas) {
    var wanted = loadWanted();
    var host = $('ideas');
    host.textContent = '';
    function card(it, idx) {
      var key = ideaKey(date, idx);
      var on = wanted.some(function (w) { return w.key === key; });
      var btn = h('button', { type: 'button', class: 'want', 'aria-pressed': on ? 'true' : 'false', text: on ? '已加入想做' : '想做' });
      btn.addEventListener('click', function () { toggleWanted(date, idx, it); });
      var sc = SCOPE[it.scope] || SCOPE['公事'];
      return h('article', { class: 'card idea ' + sc.cls }, [h('div', { class: 'card-in' }, [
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
      ])]);
    }
    var groups = [['公事', 'work'], ['私事', 'life']];
    groups.forEach(function (g) {
      var items = [];
      (ideas || []).forEach(function (it, idx) {
        var sc = SCOPE[it.scope] ? it.scope : '公事';
        if (sc === g[0]) items.push({ it: it, idx: idx });
      });
      if (!items.length) return;
      host.appendChild(h('h3', { class: 'group ' + g[1], text: g[0] + '　' + items.length + ' 個' }));
      items.forEach(function (x) { host.appendChild(card(x.it, x.idx)); });
    });
    var n = wanted.filter(function (w) { return w.date === date; }).length;
    var total = (ideas || []).length;
    setCrew('crewIdeas', 'lingzi', n
      ? '已收進 ' + n + ' 個，繼續挑吧。'
      : '這週的 ' + total + ' 個點子（' + md(date) + ' 送來的），有感覺的就按「想做」。');
  }


  // ---- AI 週報：每週一則新聞＋一則撇步（content/ai/YYYY-MM-DD.json） ----
  function safeUrl(u) {
    try {
      var x = new URL(String(u));
      return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : null;
    } catch (e) { return null; }
  }
  function loadAi(d) {
    var k = 'ai:' + d;
    if (cache[k]) return Promise.resolve(cache[k]);
    return getJSON('content/ai/' + d + '.json').then(function (data) { cache[k] = data; return data; });
  }
  function copyText(text, btn, label) {
    var done = function () { btn.textContent = '已複製'; setTimeout(function () { btn.textContent = label; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { window.prompt('請手動複製：', text); });
    } else {
      window.prompt('請手動複製：', text);
    }
  }
  function linkBtn(url, label) {
    var u = safeUrl(url);
    if (!u) return null;
    return h('a', { class: 'out', href: u, target: '_blank', rel: 'noopener noreferrer', text: label + ' ↗' });
  }
  function copyBtn(text) {
    if (!text) return null;
    var label = '複製 LINE 貼文';
    var b = h('button', { type: 'button', class: 'want', text: label });
    b.addEventListener('click', function () { copyText(text, b, label); });
    return b;
  }
  var TIP_KIND = { '影片': '看影片', '部落格': '看文章', '官方文件': '看文件' };
  function renderAi(date, a) {
    var host = $('ai');
    host.textContent = '';
    var cards = [];
    var n = a.news;
    if (n) {
      var nb = [
        h('div', { class: 'card-top' }, [
          sticker('learn', 'news'),
          h('div', { class: 'chips' }, [
            h('span', { class: 'chip work', text: 'AI 新聞' }),
            n.source ? h('span', { class: 'chip plain', text: n.source }) : null
          ])
        ]),
        h('h3', { class: 'heading', text: n.title })
      ];
      if (n.sourceDate) nb.push(h('p', { class: 'note', text: '發佈日期：' + n.sourceDate }));
      if (n.summary) nb.push(h('p', { text: n.summary }));
      if (n.whyItMatters) { nb.push(h('h4', { text: '為什麼值得知道' })); nb.push(h('p', { text: n.whyItMatters })); }
      nb.push(h('div', { class: 'idea-foot' }, [linkBtn(n.url, '閱讀原文'), copyBtn(n.lineText)]));
      cards.push(h('article', { class: 'card ai-card news' }, [h('div', { class: 'card-in' }, nb)]));
    }
    var t = a.tip;
    if (t) {
      var tb = [
        h('div', { class: 'card-top' }, [
          sticker('work', 'tip'),
          h('div', { class: 'chips' }, [
            h('span', { class: 'chip', text: '撇步・小秘訣' }),
            t.kind ? h('span', { class: 'chip plain', text: t.kind }) : null,
            t.source ? h('span', { class: 'chip plain', text: t.source }) : null
          ])
        ]),
        h('h3', { class: 'heading', text: t.title })
      ];
      if (t.summary) tb.push(h('p', { text: t.summary }));
      if (t.steps && t.steps.length) {
        tb.push(h('h4', { text: '照著做' }));
        tb.push(h('ol', { class: 'howto' }, t.steps.map(function (x) { return h('li', { text: x }); })));
      }
      if (t.tryIt) tb.push(h('div', { class: 'try' }, [h('h4', { text: '馬上試一下' }), h('p', { text: t.tryIt })]));
      var links = [linkBtn(t.url, TIP_KIND[t.kind] || '前往連結')];
      (t.moreLinks || []).forEach(function (m) { links.push(linkBtn(m.url, m.label || '延伸閱讀')); });
      links.push(copyBtn(t.lineText));
      tb.push(h('div', { class: 'idea-foot' }, links));
      cards.push(h('article', { class: 'card ai-card tip' }, [h('div', { class: 'card-in' }, tb)]));
    }
    cards.forEach(function (c) { host.appendChild(c); });
    setCrew('crewAi', 'weiyang', '這是 ' + md(date) + ' 的 AI 週報：一則新聞、一則撇步，連結都在卡片上。');
  }
  function renderAiEmpty() {
    $('ai').textContent = '';
    setCrew('crewAi', 'weiyang', 'AI 週報每週一送來：一則 AI 新聞、一則撇步或小秘訣，都附連結。第一則還沒到，再等等。');
  }

  function renderIdeasFromCache() {
    if (view.ideasDate && cache[view.ideasDate]) renderIdeas(view.ideasDate, cache[view.ideasDate].ideas);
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
    $('trayCountTop').textContent = String(list.length);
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
    var ld = nearest(learnDates, date);
    var id = nearest(ideasDates, date);
    var ad = nearest(aiDates, date);
    var jobs = [ld ? loadDay(ld) : Promise.resolve(null), id ? loadDay(id) : Promise.resolve(null),
      ad ? loadAi(ad).catch(function () { return null; }) : Promise.resolve(null)];
    Promise.all(jobs).then(function (r) {
      if (current !== date) return;
      view.learnDate = ld;
      view.ideasDate = id;
      view.aiDate = ad;
      if (r[2] && (r[2].news || r[2].tip)) renderAi(ad, r[2]); else renderAiEmpty();
      if (r[0] && r[0].learn) renderLearn(r[0].learn, ld);
      else { $('learn').textContent = ''; $('crewLearn').textContent = ''; }
      if (r[1] && r[1].ideas) renderIdeas(id, r[1].ideas);
      else { $('ideas').textContent = ''; $('crewIdeas').textContent = ''; }
      $('board').hidden = false;
      $('message').hidden = true;
    }).catch(function () {
      $('board').hidden = true;
      showMessage('讀不到 ' + date + ' 附近的內容檔（content/）。請確認檔案存在，或重新整理再試一次。');
    });
  }

  function init() {
    $('prevBtn').addEventListener('click', function () { var i = dates.indexOf(current); if (i < dates.length - 1) show(dates[i + 1]); });
    $('nextBtn').addEventListener('click', function () { var i = dates.indexOf(current); if (i > 0) show(dates[i - 1]); });
    $('dateSelect').addEventListener('change', function (e) { show(e.target.value); });
    $('copyBtn').addEventListener('click', copyTray);
    $('toTray').addEventListener('click', function () { $('trayHead').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    window.addEventListener('hashchange', function () {
      var d = location.hash.slice(1);
      if (dates.indexOf(d) >= 0 && d !== current) show(d);
    });
    renderSlots();
    renderTray();

    getJSON('content/ai/index.json').then(function (x) {
      aiDates = (x.dates || []).slice().sort().reverse();
    }, function () { aiDates = []; }).then(function () { return getJSON('content/index.json'); }).then(function (idx) {
      dates = (idx.dates || []).slice().sort().reverse();
      if (!dates.length) throw new Error('empty');
      learnDates = (idx.learn || idx.dates || []).slice().sort().reverse();
      ideasDates = (idx.ideas || idx.dates || []).slice().sort().reverse();
      setLamp();
      var want = location.hash.slice(1);
      show(dates.indexOf(want) >= 0 ? want : dates[0]);
    }).catch(function () {
      $('lamp').setAttribute('data-state', 'error');
      $('lampText').textContent = '讀不到內容';
      $('lampIcon').appendChild(icon('sig1'));
      showMessage('讀不到內容清單（content/index.json）。請確認檔案存在，或重新整理再試一次。');
    });
  }

  init();
})();

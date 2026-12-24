/* ==========================================================================
   高中全科学情物料库 — 前端逻辑（无依赖，纯静态）
   ========================================================================== */
(() => {
  'use strict';

  const DATA = (window.MATERIALS || []).slice();
  const BY_ID = new Map(DATA.map(d => [d.id, d]));
  const SUBJECTS = ['语文', '数学', '英语', '物理', '化学', '生物', '历史', '地理', '政治'];
  const GRADES = ['初升高', '高一', '高二', '高三'];

  /* ------------------------------------------------------------ icons */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    plan: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    exam: '<path d="M4 20V11M10 20V4M16 20v-7M21 20H3"/>',
    paper: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h4"/>',
    score: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/>',
    advice: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.1V16h5v-.1c0-.8.4-1.5 1.1-2.1A6 6 0 0 0 12 3z"/>',
    script: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
    star: '<path d="M12 17.3 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9L12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5z"/>',
    download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    left: '<path d="m15 6-6 6 6 6"/>', right: '<path d="m9 6 6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    fitw: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 10h18M9 4v16"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    back: '<path d="M19 12H5m5-5-5 5 5 5"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    route: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H17a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h8.5"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    empty: '<path d="M4 7h16l-1.5 12a2 2 0 0 1-2 1.8h-9a2 2 0 0 1-2-1.8z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
  };
  const ico = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ------------------------------------------------------------ taxonomy */
  const MODULES = [
    { key: 'plan', name: '学科规划', icon: 'plan', desc: '九大学科的知识点梳理、各阶段分值占比、三年规划、年级重要性、试卷结构与提分攻略海报，适合给家长做整体规划讲解。' },
    { key: 'exam', name: '高考考情', icon: 'exam', desc: '2025 / 2026 年数学、语文、英语各卷别逐题考点与难度，含适用省份与考情长图。' },
    { key: 'paper', name: '试卷拆解', icon: 'paper', desc: '高考数学真题逐题拆解：一二三级考点、知识点所属学期、题目点评与试卷总评。' },
    { key: 'score', name: '分值分析', icon: 'score', desc: '2025 高考语文、数学各卷别模块分值、高一 / 高二 / 高三知识分值占比与学情分析。' },
    { key: 'advice', name: '学情分析与建议', icon: 'advice', desc: '按学科 × 模块整理的常考题型分值、典型学情问题与对应解决方案。' },
    { key: 'script', name: '分数段话术', icon: 'script', desc: '按学科 × 分数段 × 年级整理的家长沟通话术，可一键复制直接使用。' },
  ];
  const MOD = Object.fromEntries(MODULES.map(m => [m.key, m]));
  const CAT_DESC = {
    '知识点梳理与分值占比': '初高知识量对比、高一 / 高二知识在高考中的重要性与难度对比，附各学科 PDF 原文档。',
    '各阶段分值占比': '各学科学业规划总览，以及高一、高二知识点与分值难度解读长图。',
    '各阶段连贯性 & 重要性': '数理化各阶段知识衔接、函数等核心模块重要性、冲刺 90 / 120 / 140 分规划等多样式海报。',
    '各学科三年规划': '每个学科两种版式：三年学习规划金字塔 + 三年六阶段进阶路线图。',
    '分年级学科学情': '高一年级的重要性、高二的重要性、高三复习规划，覆盖九大学科。',
    '高考试卷结构与分值': '各学科「532 原则」、分值分布与 2026 年试卷结构。',
    '提分攻略': '各学科客观题 / 主观题分层提分攻略。',
    '2026 高考考情': '2026 年数学五卷、语文与英语新高考一 / 二卷考情。',
    '2025 高考考情': '2025 年数学、语文五卷与英语三卷考情。',
    '2026 数学试卷拆解': '新高考一卷、二卷、北京、天津、上海卷逐题拆解。',
    '2025 数学试卷拆解': '新高考一卷、二卷逐题拆解。',
    '2025 真题分值分布': '语文、数学真题分值分布 PDF（石墨文档）。',
    '2025 试卷模块 & 分值分析': '整体卷型分值 + 各卷别真题标注图与学情分析。',
  };
  const CATS = {};
  for (const d of DATA) {
    (CATS[d.module] = CATS[d.module] || []);
    if (!CATS[d.module].includes(d.cat)) CATS[d.module].push(d.cat);
  }
  const subjIdx = s => { const i = SUBJECTS.indexOf(s); return i < 0 ? 99 : i; };
  const sc = s => `--sc: var(--c-${s || '数学'})`;

  /* ------------------------------------------------------------ helpers */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function track(name, props = {}) {
    if (!window.posthog || typeof window.posthog.capture !== 'function') return;
    window.posthog.capture(name, { site: 'xueqingwuliaoku.pages.dev', ...props });
  }
  function itemProps(d, idx) {
    return { material_id: d.id, material_title: d.title, module: d.module, module_name: MOD[d.module]?.name || d.module, category: d.cat, subject: d.subject || null, image_index: Number.isInteger(idx) ? idx : undefined };
  }
  const stripTags = h => String(h || '').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const thumbUrl = f => `media/thumb/${f}.webp`;
  const fullUrl = f => `media/full/${f}.jpg`;
  const fullTitle = d => d.title + (d.variant ? `（${d.variant}）` : '');
  const store = {
    get(k, def) { try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
  };
  let favs = new Set(store.get('xq-fav', []));
  let recents = store.get('xq-recent', []).filter(id => BY_ID.has(id));

  function fullText(d) {
    const parts = [];
    if (d.text) parts.push(d.text);
    (d.fields || []).forEach(f => parts.push(`【${f.k}】\n${f.v}`));
    (d.sections || []).forEach(s => {
      if (s.heading) parts.push(`【${s.heading}】`);
      if (s.text) parts.push(s.text);
      if (s.html) parts.push(tableToText(s.html));
    });
    return parts.join('\n\n').trim();
  }
  function tableToText(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    return $$('tr', div).map(tr => $$('td,th', tr).map(c => c.textContent.trim()).filter(Boolean).join('\t')).filter(Boolean).join('\n');
  }

  /* ------------------------------------------------------------ search index */
  const KEYWORDS = [...SUBJECTS, ...GRADES, '新高考一卷', '新高考二卷', '北京卷', '天津卷', '上海卷', '2025', '2026', '客观题', '主观题'];
  for (const d of DATA) {
    const sect = (d.sections || []).map(s => (s.heading || '') + ' ' + (s.text || '') + ' ' + stripTags(s.html)).join(' ');
    const fields = (d.fields || []).map(f => f.k + ' ' + f.v).join(' ');
    d._title = (d.title + (d.variant || '')).replace(/\s+/g, '').toLowerCase();
    d._meta = [d.subject, d.cat, MOD[d.module].name, d.band, d.paper, d.year, (d.grade || []).join(' '), d.sub].join('|').replace(/\s+/g, '').toLowerCase();
    d._body = ((d.text || '') + '|' + fields + '|' + sect).replace(/\s+/g, '').toLowerCase();
  }
  function tokenize(q) {
    const out = [];
    String(q || '').toLowerCase().split(/[\s,，、;；·|/]+/).filter(Boolean).forEach(piece => {
      let rest = piece;
      KEYWORDS.forEach(k => {
        if (rest.includes(k.toLowerCase()) && rest !== k.toLowerCase()) {
          out.push(k.toLowerCase());
          rest = rest.split(k.toLowerCase()).join(' ');
        }
      });
      rest.split(/\s+/).filter(Boolean).forEach(r => out.push(r));
    });
    return [...new Set(out)];
  }
  function searchScore(d, toks) {
    let score = 0;
    for (const t of toks) {
      const inT = d._title.includes(t), inM = d._meta.includes(t), inB = d._body.includes(t);
      if (!inT && !inM && !inB) return 0;
      score += (inT ? 12 : 0) + (inM ? 5 : 0) + (inB ? 1 : 0);
    }
    return score;
  }
  function highlight(text, toks) {
    let h = esc(text);
    if (!toks || !toks.length) return h;
    const sorted = toks.map(esc).filter(Boolean).sort((a, b) => b.length - a.length);
    const re = new RegExp('(' + sorted.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi');
    return h.replace(re, '<mark>$1</mark>');
  }
  function snippet(d, toks, len = 120) {
    const src = (d.text || (d.fields || []).map(f => f.v).join('  ') || (d.sections || []).map(s => s.text || stripTags(s.html)).join('  ') || '').replace(/\s+/g, ' ').trim();
    if (!src) return '';
    if (!toks || !toks.length) return src.slice(0, len);
    const low = src.toLowerCase();
    let at = -1;
    for (const t of toks) { const i = low.indexOf(t); if (i >= 0 && (at < 0 || i < at)) at = i; }
    if (at < 0) return src.slice(0, len);
    const start = Math.max(0, at - 30);
    return (start > 0 ? '…' : '') + src.slice(start, start + len);
  }

  /* ------------------------------------------------------------ routing */
  // #/ | #/m/<mod> | #/fav | #/search ; query: cat, s, g, y, q, i
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const p = new URLSearchParams(qs || '');
    const seg = path.split('/').filter(Boolean);
    const r = { view: 'home', mod: null, cat: p.get('cat') || '', s: p.get('s') || '', g: p.get('g') || '', y: p.get('y') || '', b: p.get('b') || '', q: p.get('q') || '', i: p.get('i') || '' };
    if (seg[0] === 'm' && MOD[seg[1]]) { r.view = 'module'; r.mod = seg[1]; }
    else if (seg[0] === 'fav') r.view = 'fav';
    else if (seg[0] === 'search') r.view = 'search';
    return r;
  }
  function buildHash(r) {
    const path = r.view === 'module' ? `/m/${r.mod}` : r.view === 'fav' ? '/fav' : r.view === 'search' ? '/search' : '/';
    const p = new URLSearchParams();
    ['cat', 's', 'b', 'g', 'y', 'q', 'i'].forEach(k => { if (r[k]) p.set(k, r[k]); });
    const qs = p.toString();
    return '#' + path + (qs ? '?' + qs : '');
  }
  let route = parseHash();
  let lastBrowse = { view: 'home' };
  function go(patch, { replace = false } = {}) {
    const next = { ...route, ...patch };
    const h = buildHash(next);
    if (h === location.hash) { render(); return; }
    if (replace) history.replaceState(null, '', h); else history.pushState(null, '', h);
    onRoute();
  }

  /* ------------------------------------------------------------ filtering */
  function itemsFor(r, ignore = '') {
    let list;
    if (r.view === 'module') list = DATA.filter(d => d.module === r.mod);
    else if (r.view === 'fav') list = DATA.filter(d => favs.has(d.id));
    else list = DATA.slice();
    if (r.cat && ignore !== 'cat') list = list.filter(d => d.cat === r.cat);
    if (r.s && ignore !== 's') list = list.filter(d => d.subject === r.s);
    if (r.g && ignore !== 'g') list = list.filter(d => (d.grade || []).includes(r.g));
    if (r.y && ignore !== 'y') list = list.filter(d => d.year === r.y);
    if (r.b && ignore !== 'b') list = list.filter(d => d.band === r.b);
    if (r.q && ignore !== 'q') {
      const toks = tokenize(r.q);
      list = list.map(d => [d, searchScore(d, toks)]).filter(x => x[1] > 0)
        .sort((a, b) => b[1] - a[1] || DATA.indexOf(a[0]) - DATA.indexOf(b[0])).map(x => x[0]);
    }
    return list;
  }
  let currentList = [];

  /* ------------------------------------------------------------ sidebar */
  function renderSidebar() {
    const counts = {};
    DATA.forEach(d => { counts[d.module] = (counts[d.module] || 0) + 1; });
    const catCount = {};
    DATA.forEach(d => { const k = d.module + '|' + d.cat; catCount[k] = (catCount[k] || 0) + 1; });
    let h = `<nav class="nav-group">
      <a class="nav-item ${route.view === 'home' ? 'active' : ''}" href="#/"><span class="ico">${ico('home')}</span>总览<span class="count">${DATA.length}</span></a>
    </nav>
    <div class="nav-label">物料分类</div><nav class="nav-group">`;
    for (const m of MODULES) {
      const active = route.view === 'module' && route.mod === m.key;
      h += `<a class="nav-item ${active ? 'active' : ''}" href="${buildHash({ view: 'module', mod: m.key })}"><span class="ico">${ico(m.icon)}</span>${m.name}<span class="count">${counts[m.key] || 0}</span></a>`;
      if (active && CATS[m.key].length > 1) {
        h += '<div class="nav-sub">' + CATS[m.key].map(c =>
          `<a class="${route.cat === c ? 'active' : ''}" href="${buildHash({ view: 'module', mod: m.key, cat: route.cat === c ? '' : c, s: route.s })}"><span>${esc(c)}</span><span>${catCount[m.key + '|' + c]}</span></a>`).join('') + '</div>';
      }
    }
    h += `</nav><div class="nav-label">我的</div><nav class="nav-group">
      <a class="nav-item ${route.view === 'fav' ? 'active' : ''}" href="#/fav"><span class="ico">${ico('star')}</span>我的收藏<span class="count">${favs.size}</span></a>
    </nav>
    <div class="side-foot"><b>使用小贴士</b><br>按 <b>/</b> 快速搜索；图片支持滚轮缩放、拖拽查看，可一键<b>复制到微信</b>或下载原图；话术支持一键复制。</div>`;
    $('#sidebar').innerHTML = h;
    $('#favCount').textContent = favs.size;
  }

  /* ------------------------------------------------------------ cards */
  function favBtn(d) {
    const on = favs.has(d.id);
    return `<button class="icon-btn ${on ? 'fav-on' : ''}" data-act="fav" data-id="${d.id}" title="${on ? '取消收藏' : '收藏'}" aria-label="收藏">${ico('star')}</button>`;
  }
  function tagsHtml(d, { subject = true } = {}) {
    let t = '';
    if (subject && d.subject) t += `<span class="tag subj" style="${sc(d.subject)}">${esc(d.subject)}</span>`;
    if (d.band) t += `<span class="tag band">${esc(d.band)}</span>`;
    if (d.year && d.module !== 'score') t += `<span class="tag">${esc(d.year)}</span>`;
    (d.grade || []).forEach(g => { if (!(d.module === 'exam' || d.module === 'paper' || d.module === 'score')) t += `<span class="tag">${esc(g)}</span>`; });
    if (d.variant) t += `<span class="tag variant">${esc(d.variant)}</span>`;
    return t ? `<div class="tags">${t}</div>` : '';
  }
  function cardHtml(d, toks) {
    const title = highlight(d.title, toks);
    if (d.kind === 'script' || d.kind === 'advice') return textCardHtml(d, toks);
    if (d.kind === 'pdf') {
      return `<article class="card" data-open="${d.id}" style="${sc(d.subject)}" tabindex="0">
        <div class="doc-tile"><div class="sheet"><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="ext">PDF</span>
          <div class="card-acts">${favBtn(d)}<a class="icon-btn" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" data-act="ext" title="打开石墨文档">${ico('ext')}</a></div></div>
        <div class="card-body"><h3 class="card-title">${title}</h3><p class="card-sub">石墨文档 · 需使用有权限的账号登录查看</p>${tagsHtml(d)}</div></article>`;
    }
    const imgs = d.images || [];
    let media;
    if (imgs.length) {
      const badge = d.kind === 'table'
        ? `<span class="badge">${ico('table')}${d.sections && d.sections.some(s => s.html) ? '表格 + 长图' : '图文分析'}</span>`
        : '';
      const multi = imgs.length > 1 ? `<span class="badge multi">${ico('image')}${imgs.length}</span>` : '';
      media = `<div class="thumb">${badge}${multi && !badge ? multi : ''}<img loading="lazy" decoding="async" src="${thumbUrl(imgs[0].f)}" alt="${esc(d.title)}" onload="this.classList.add('ok')">
        <div class="card-acts">${favBtn(d)}${d.kind === 'image' ? `<button class="icon-btn" data-act="dl" data-id="${d.id}" title="下载原图">${ico('download')}</button>` : ''}</div></div>`;
    } else {
      media = `<div class="table-tile">${'<div class="tr"><i></i><i></i><i></i><i></i></div>'.repeat(10)}<div class="card-acts">${favBtn(d)}</div></div>`;
    }
    const sub = d.kind === 'image' ? esc(d.cat) : highlight(d.sub || '', toks);
    return `<article class="card" data-open="${d.id}" style="${sc(d.subject)}" tabindex="0">${media}
      <div class="card-body"><h3 class="card-title">${title}</h3>${sub ? `<p class="card-sub">${sub}</p>` : ''}${tagsHtml(d)}</div></article>`;
  }
  function textCardHtml(d, toks) {
    const isScript = d.kind === 'script';
    let body;
    if (isScript) {
      body = `<div class="excerpt">${highlight(toks && toks.length ? snippet(d, toks, 220) : d.text.replace(/\n\s*\n+/g, '\n').slice(0, 260), toks)}</div>`;
    } else {
      const ana = d.fields.find(f => f.k === '学情分析'), sol = d.fields.find(f => f.k === '解决方案');
      body = `<div class="fields">
        <div class="field"><h5>学情分析</h5><p>${highlight(ana ? ana.v : '', toks)}</p></div>
        <div class="field"><h5>解决方案</h5><p>${highlight(sol ? sol.v : '', toks)}</p></div></div>`;
    }
    const sub = isScript ? esc(d.sub || '') : `常考：${esc((d.sub || '').replace(/\s+/g, ' '))}`;
    return `<article class="card text-card" style="${sc(d.subject)}">
      <div class="card-body">
        <div class="tc-head"><span class="tc-icon">${ico(isScript ? 'script' : 'advice')}</span>
          <div><h3 class="card-title">${highlight(d.title, toks)}</h3><p class="card-sub">${sub}</p></div></div>
        ${tagsHtml(d)}
        ${body}
        <div class="card-foot">
          <button class="btn sm primary" data-act="copy" data-id="${d.id}">${ico('copy')}复制${isScript ? '话术' : '全文'}</button>
          <button class="btn sm" data-open="${d.id}">${ico('arrow')}展开阅读</button>
          <span class="spacer"></span>${favBtn(d)}
        </div>
      </div></article>`;
  }

  /* ------------------------------------------------------------ list rendering */
  function groupBy(list, keyFn) {
    const m = new Map();
    list.forEach(d => { const k = keyFn(d); if (!m.has(k)) m.set(k, []); m.get(k).push(d); });
    return m;
  }
  function renderGroups(list, toks, { byCat = true, mod = null } = {}) {
    const wide = l => l.every(d => d.kind === 'script' || d.kind === 'advice');
    const subGroups = (items) => {
      const bySubj = groupBy(items.slice().sort((a, b) => subjIdx(a.subject) - subjIdx(b.subject)), d => d.subject || '综合');
      if (bySubj.size <= 1 || items.length <= 6) return `<div class="grid ${wide(items) ? 'wide' : ''}">${items.map(d => cardHtml(d, toks)).join('')}</div>`;
      let h = '';
      bySubj.forEach((arr, s) => {
        h += `<div class="subgroup"><div class="subgroup-head" style="${sc(s)}"><span class="bar"></span>${esc(s)}<small>${arr.length}</small></div>
          <div class="grid ${wide(arr) ? 'wide' : ''}">${arr.map(d => cardHtml(d, toks)).join('')}</div></div>`;
      });
      return h;
    };
    if (!byCat) return subGroups(list);
    const cats = groupBy(list, d => (mod ? '' : MOD[d.module].name + ' · ') + d.cat);
    let h = '';
    cats.forEach((arr, c) => {
      const cat = arr[0].cat;
      h += `<section class="group"><div class="group-head"><h2 class="group-title">${esc(c)}</h2><span class="group-meta">${arr.length} 份</span></div>
        ${CAT_DESC[cat] && mod ? `<p class="group-desc">${esc(CAT_DESC[cat])}</p>` : ''}${subGroups(arr)}</section>`;
    });
    return h;
  }

  function filtersHtml(r, base) {
    const subjCounts = {};
    itemsFor(r, 's').forEach(d => { subjCounts[d.subject] = (subjCounts[d.subject] || 0) + 1; });
    const pool = r.view === 'module' ? DATA.filter(d => d.module === r.mod) : r.view === 'fav' ? DATA.filter(d => favs.has(d.id)) : DATA;
    const subjects = SUBJECTS.filter(s => pool.some(d => d.subject === s));
    const allSubjCount = itemsFor(r, 's').length;
    let h = `<div class="f-row"><span class="f-label">学科</span><div class="chips">
      <button class="chip ${!r.s ? 'on' : ''}" data-f="s" data-v="">全部 <small>${allSubjCount}</small></button>
      ${subjects.map(s => `<button class="chip ${r.s === s ? 'on' : ''}" data-f="s" data-v="${s}" style="${sc(s)}" ${!subjCounts[s] && r.s !== s ? 'disabled' : ''}><span class="dot"></span>${s} <small>${subjCounts[s] || 0}</small></button>`).join('')}
    </div></div>`;
    const row2 = [];
    if (r.view === 'module' && CATS[r.mod].length > 1) {
      const catCounts = {};
      itemsFor(r, 'cat').forEach(d => { catCounts[d.cat] = (catCounts[d.cat] || 0) + 1; });
      h += `<div class="f-row"><span class="f-label">分类</span><div class="chips">${['', ...CATS[r.mod]].map(c => `<button class="chip ${r.cat === c ? 'on' : ''}" data-f="cat" data-v="${esc(c)}" ${c && !catCounts[c] && r.cat !== c ? 'disabled' : ''}>${c ? esc(c) : '全部'} <small>${c ? (catCounts[c] || 0) : itemsFor(r, 'cat').length}</small></button>`).join('')}</div></div>`;
    }
    if (r.view === 'module' && r.mod === 'script' && r.s) {
      const bands = [...new Set(itemsFor(r, 'b').map(d => d.band).filter(Boolean))];
      h += `<div class="f-row"><span class="f-label">分数</span><div class="chips">${['', ...bands].map(b => `<button class="chip ${r.b === b ? 'on' : ''}" data-f="b" data-v="${esc(b)}">${b ? esc(b) : '全部分数段'}</button>`).join('')}</div></div>`;
    }
    const grades = GRADES.filter(g => pool.some(d => (d.grade || []).includes(g)));
    if (grades.length > 1 && !(r.view === 'module' && ['exam', 'paper', 'score'].includes(r.mod))) {
      row2.push(`<span class="f-label">年级</span><div class="seg">${['', ...grades].map(g => `<button class="${r.g === g ? 'on' : ''}" data-f="g" data-v="${g}">${g || '全部'}</button>`).join('')}</div>`);
    }
    const years = [...new Set(pool.map(d => d.year).filter(Boolean))].sort().reverse();
    if (years.length > 1 && r.view === 'module') {
      row2.push(`<span class="f-label">年份</span><div class="seg">${['', ...years].map(y => `<button class="${r.y === y ? 'on' : ''}" data-f="y" data-v="${y}">${y || '全部'}</button>`).join('')}</div>`);
    }
    const active = r.s || r.g || r.y || r.cat || r.b;
    if (row2.length || active) {
      h += `<div class="f-row">${row2.join('<span style="width:10px"></span>')}${active ? `<button class="f-reset" data-f="reset">${ico('reset')}清除筛选</button>` : ''}</div>`;
    }
    return `<div class="filters" id="filters">${h}</div>`;
  }

  function emptyHtml(title, text, btn = '') {
    return `<div class="empty"><div class="em-ico">${ico('empty')}</div><h3>${title}</h3><p>${text}</p>${btn}</div>`;
  }

  /* ------------------------------------------------------------ pages */
  function renderHome() {
    const n = k => DATA.filter(k).length;
    const imgCount = new Set(DATA.flatMap(d => (d.images || []).map(i => i.f))).size;
    const scenes = [
      { q: '家长问：孩子考 XX 分，怎么办？', t: '按分数段直接用话术', p: '学科 × 分数段 × 年级，塑危、分析、建议一应俱全，一键复制发给家长。', icon: 'script', to: { view: 'module', mod: 'script' } },
      { q: '家长问：高考到底怎么考？', t: '讲清高考考情与试卷结构', p: '2025 / 2026 各卷别逐题考点、难度与适用省份，配合「532 原则」试卷结构海报。', icon: 'exam', to: { view: 'module', mod: 'exam' } },
      { q: '想帮孩子做长期规划', t: '各学科三年规划', p: '金字塔规划 + 三年六阶段路线图，冲刺 90 / 120 / 140 分的分层规划方案。', icon: 'route', to: { view: 'module', mod: 'plan', cat: '各学科三年规划' } },
      { q: '强调「现在」就要抓紧', t: '高一 / 高二的重要性', p: '知识点数量与分值占比、各年级知识在高考中的重要性，用数据营造紧迫感。', icon: 'clock', to: { view: 'module', mod: 'plan', cat: '分年级学科学情' } },
      { q: '孩子哪块薄弱？', t: '模块化学情诊断', p: '按学科模块列出常考题型分值、典型问题与解决方案，快速定位薄弱点。', icon: 'target', to: { view: 'module', mod: 'advice' } },
      { q: '展示专业度', t: '真题拆解与分值分析', p: '高考数学逐题考点、知识点所属学期与点评，语文数学各卷分值占比。', icon: 'layers', to: { view: 'module', mod: 'paper' } },
    ];
    const hot = ['数学 高一', '冲刺90分', '新高考一卷', '三年规划', '60分以下', '函数', '提分攻略', '塑危话术'];

    // matrix
    let mx = `<table class="matrix"><thead><tr><th>模块 \\ 学科</th>${SUBJECTS.map(s => `<th style="${sc(s)}"><span class="dot"></span>${s}</th>`).join('')}<th>合计</th></tr></thead><tbody>`;
    const max = Math.max(...MODULES.flatMap(m => SUBJECTS.map(s => n(d => d.module === m.key && d.subject === s))));
    for (const m of MODULES) {
      const row = SUBJECTS.map(s => {
        const c = n(d => d.module === m.key && d.subject === s);
        const heat = c ? Math.round(8 + (c / max) * 34) : 0;
        return `<td style="${sc(s)}"><a class="${c ? '' : 'zero'}" style="--h:${heat}" href="${buildHash({ view: 'module', mod: m.key, s })}" title="${m.name} · ${s}">${c || '—'}</a></td>`;
      }).join('');
      const tot = n(d => d.module === m.key);
      mx += `<tr><th>${m.name}<small>${esc(CATS[m.key].length)} 个分类</small></th>${row}<td class="total"><a style="--h:6" href="${buildHash({ view: 'module', mod: m.key })}">${tot}</a></td></tr>`;
    }
    mx += '</tbody></table>';

    const recentItems = recents.map(id => BY_ID.get(id)).filter(Boolean).slice(0, 10);
    const latest = DATA.filter(d => d.module === 'exam' && d.year === '2026');

    $('#main').innerHTML = `
      <section class="hero">
        <div class="hero-inner">
          <div>
            <div class="hero-eyebrow">HIGH SCHOOL · LEARNING INSIGHT LIBRARY</div>
            <h1>高中全科学情物料库<br><em>想用的物料，三秒找到。</em></h1>
            <p>覆盖九大学科的知识规划、高考考情、真题拆解、学情诊断与沟通话术。支持按学科、年级、分数段筛选，一键预览、复制、下载。</p>
            <form class="hero-search" id="heroSearch">
              ${ico('search')}<input id="heroQ" type="search" autocomplete="off" placeholder="试试搜「数学 高一」「新高考一卷」「60分以下」">
              <button class="btn accent" type="submit">搜索</button>
            </form>
            <div class="hot"><span>热门：</span>${hot.map(k => `<button data-hot="${esc(k)}">${esc(k)}</button>`).join('')}</div>
          </div>
          <div class="hero-stats">
            <div class="stat"><b>${DATA.length}<small>份</small></b><span>物料总数</span></div>
            <div class="stat"><b>${imgCount}<small>张</small></b><span>高清海报 / 长图</span></div>
            <div class="stat"><b>${n(d => d.kind === 'script') + n(d => d.kind === 'advice')}<small>条</small></b><span>话术与学情建议</span></div>
            <div class="stat"><b>9<small>科</small></b><span>语数英 · 物化生 · 史地政</span></div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-head"><div><h2>按沟通场景找物料</h2><p>从家长最常问的问题出发，直达对应物料。</p></div></div>
        <div class="scenes">${scenes.map((s, i) => `
          <a class="scene" href="${buildHash(s.to)}">
            <span class="num">0${i + 1}</span>
            <span class="scene-ico">${ico(s.icon)}</span>
            <span class="q">${esc(s.q)}</span>
            <h3>${esc(s.t)}</h3><p>${esc(s.p)}</p>
            <span class="go">立即查看 ${ico('arrow')}</span>
          </a>`).join('')}</div>
      </section>

      <section class="section">
        <div class="section-head"><div><h2>学科 × 模块 速查</h2><p>点击任意数字，直达该学科下的对应物料。</p></div></div>
        <div class="matrix-wrap">${mx}</div>
      </section>

      ${recentItems.length ? `<section class="section">
        <div class="section-head"><div><h2>最近查看</h2><p>你最近打开过的物料。</p></div></div>
        <div class="strip">${recentItems.map(d => cardHtml(d)).join('')}</div></section>` : ''}

      <section class="section">
        <div class="section-head"><div><h2>2026 高考考情速览</h2><p>最新一年的各卷别考情，讲解高考形势的首选物料。</p></div>
          <a href="${buildHash({ view: 'module', mod: 'exam', y: '2026' })}">查看全部 ${ico('arrow')}</a></div>
        <div class="strip">${latest.map(d => cardHtml(d)).join('')}</div>
      </section>`;
    currentList = [...recentItems, ...latest];

    $('#heroSearch').addEventListener('submit', e => { e.preventDefault(); doSearch($('#heroQ').value); });
    $$('[data-hot]').forEach(b => b.addEventListener('click', () => doSearch(b.dataset.hot)));
  }

  function renderList() {
    const r = route;
    const toks = r.q ? tokenize(r.q) : [];
    const list = itemsFor(r);
    currentList = list;
    let title, desc, crumbs = '';
    if (r.view === 'module') {
      const m = MOD[r.mod];
      title = r.cat || m.name;
      desc = r.cat ? (CAT_DESC[r.cat] || m.desc) : m.desc;
      crumbs = `<div class="crumbs"><a href="#/">总览</a><span>/</span>${r.cat ? `<a href="${buildHash({ view: 'module', mod: r.mod })}">${m.name}</a><span>/</span><span>${esc(r.cat)}</span>` : `<span>${m.name}</span>`}</div>`;
    } else if (r.view === 'fav') {
      title = '我的收藏'; desc = '收藏保存在当前浏览器中，换设备后需要重新收藏。';
      crumbs = `<div class="crumbs"><a href="#/">总览</a><span>/</span><span>我的收藏</span></div>`;
    } else {
      title = `“${r.q}” 的搜索结果`; desc = '在全部物料的标题、分类、话术正文与表格内容中检索。多个关键词用空格分隔。';
      crumbs = `<div class="crumbs"><a href="#/">总览</a><span>/</span><span>搜索</span></div>`;
    }
    let body;
    if (!list.length) {
      body = r.view === 'fav' && !favs.size
        ? emptyHtml('还没有收藏', '在任意物料上点击 ☆ 即可收藏，常用物料随时取用。', `<a class="btn primary" href="#/">去逛逛</a>`)
        : emptyHtml('没有找到匹配的物料', '换个关键词试试，或清除部分筛选条件。', `<button class="btn primary" data-f="reset">清除筛选</button>`);
    } else if (r.view === 'search') {
      const mods = groupBy(list, d => d.module);
      body = `<div class="result-tabs">${[...mods.keys()].map(k => `<a class="chip" href="#sec-${k}">${MOD[k].name} <small>${mods.get(k).length}</small></a>`).join('')}</div>`;
      mods.forEach((arr, k) => {
        body += `<section class="group" id="sec-${k}"><div class="group-head"><h2 class="group-title">${MOD[k].name}</h2><span class="group-meta">${arr.length} 份</span></div>
          <div class="grid ${arr.every(d => d.kind === 'script' || d.kind === 'advice') ? 'wide' : ''}">${arr.slice(0, 60).map(d => cardHtml(d, toks)).join('')}</div>
          ${arr.length > 60 ? `<p class="group-desc" style="margin-top:14px">仅显示前 60 条，请添加关键词或筛选以缩小范围。</p>` : ''}</section>`;
      });
    } else if (r.view === 'fav') {
      body = renderGroups(list, toks, { byCat: true });
    } else {
      body = renderGroups(list, toks, { byCat: !r.cat, mod: r.mod });
    }
    $('#main').innerHTML = `
      <div class="page-head"><div>${crumbs}<h1 class="page-title">${esc(title)}</h1><p class="page-desc">${esc(desc)}</p></div>
        <div class="page-stat"><b>${list.length}</b><span>份物料</span></div></div>
      ${filtersHtml(r)}
      ${body}`;
  }

  /* ------------------------------------------------------------ render */
  function render() {
    renderSidebar();
    if (route.view === 'home') renderHome(); else renderList();
    const q = route.view === 'search' ? route.q : '';
    if (document.activeElement !== $('#q')) $('#q').value = q;
    $('#searchBox').classList.toggle('has-q', !!$('#q').value);
    observeFilters();
  }
  let lastKey = '';
  function onRoute() {
    const prev = route;
    route = parseHash();
    if (route.view !== 'search') lastBrowse = { view: route.view, mod: route.mod, cat: route.cat, s: route.s, g: route.g, y: route.y, b: route.b };
    const key = buildHash({ ...route, i: '' });
    if (key !== lastKey) {
      lastKey = key;
      render();
      track('$pageview', { page_type: route.view, module: route.mod || undefined, module_name: MOD[route.mod]?.name, category: route.cat || undefined, subject: route.s || undefined, search_query: route.view === 'search' ? route.q : undefined, route: key });
      if (prev.view !== route.view || prev.mod !== route.mod || prev.q !== route.q && route.view !== 'search') window.scrollTo({ top: 0 });
      closeSidebar();
    }
    if (route.i && BY_ID.has(route.i)) openViewer(BY_ID.get(route.i)); else if (viewerOpen) closeViewer(true);
  }

  function doSearch(q) {
    q = (q || '').trim();
    if (!q) { go({ ...lastBrowse, q: '', i: '' }); return; }
    if (route.view !== 'search' || route.q !== q) track('search_submitted', { search_query: q, search_length: q.length });
    const base = route.view === 'search' ? route : { view: 'search', s: '', g: '', y: '', cat: '', b: '', mod: null };
    go({ ...base, view: 'search', q, i: '' }, { replace: route.view === 'search' });
  }

  let io;
  function observeFilters() {
    const f = $('#filters');
    if (io) io.disconnect();
    if (!f || !('IntersectionObserver' in window)) return;
    const sentinel = document.createElement('div');
    sentinel.style.height = '1px';
    f.before(sentinel);
    io = new IntersectionObserver(([e]) => f.classList.toggle('stuck', !e.isIntersecting), { rootMargin: `-${parseInt(getComputedStyle(document.documentElement).getPropertyValue('--topbar')) + 2}px 0px 0px 0px` });
    io.observe(sentinel);
  }

  /* ------------------------------------------------------------ actions */
  function toast(msg, icon = 'check') {
    const t = $('#toast');
    t.innerHTML = ico(icon) + `<span>${esc(msg)}</span>`;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { /* ignore */ }
      ta.remove(); return ok;
    }
  }
  function toggleFav(id) {
    if (favs.has(id)) { favs.delete(id); toast('已取消收藏', 'star'); } else { favs.add(id); toast('已加入收藏'); }
    const fd = BY_ID.get(id);
    if (fd) track(favs.has(id) ? 'material_favorited' : 'material_unfavorited', { ...itemProps(fd), favorites_total: favs.size });
    store.set('xq-fav', [...favs]);
    $$(`[data-act="fav"][data-id="${id}"]`).forEach(b => { b.classList.toggle('fav-on', favs.has(id)); b.title = favs.has(id) ? '取消收藏' : '收藏'; });
    $$(`[data-act="vfav"]`).forEach(b => updateVFav(b, id));
    renderSidebar();
    if (route.view === 'fav' && !viewerOpen) renderList();
  }
  function fileName(d, idx = 0) {
    const n = (d.images || []).length > 1 ? `-${idx + 1}` : '';
    return `${d.subject ? d.subject + '-' : ''}${fullTitle(d)}${n}.jpg`.replace(/[\\/:*?"<>|\s]+/g, '_');
  }
  function download(d, idx = 0) {
    const img = (d.images || [])[idx];
    if (!img) return;
    const a = document.createElement('a');
    a.href = fullUrl(img.f); a.download = fileName(d, idx);
    document.body.appendChild(a); a.click(); a.remove();
    track('original_image_downloaded', itemProps(d, idx));
    toast('开始下载原图');
  }
  async function copyImage(d, idx = 0) {
    const img = (d.images || [])[idx];
    if (!img) return;
    if (!navigator.clipboard || !window.ClipboardItem) { toast('当前浏览器不支持复制图片，请使用下载', 'close'); return; }
    toast('正在准备图片…', 'clock');
    try {
      const blobPromise = (async () => {
        const res = await fetch(fullUrl(img.f));
        const bmp = await createImageBitmap(await res.blob());
        const scale = Math.min(1, 3000 / Math.max(bmp.width, bmp.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(bmp.width * scale); cv.height = Math.round(bmp.height * scale);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        return await new Promise(r => cv.toBlob(r, 'image/png'));
      })();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
      track('image_copied', itemProps(d, idx));
      toast('图片已复制，可直接粘贴到微信');
    } catch (e) {
      toast('复制失败，请改用下载', 'close');
    }
  }
  function itemLink(d) {
    return location.href.split('#')[0] + buildHash({ view: 'module', mod: d.module, i: d.id });
  }
  function pushRecent(id) {
    recents = [id, ...recents.filter(x => x !== id)].slice(0, 16);
    store.set('xq-recent', recents);
  }

  /* ------------------------------------------------------------ viewer */
  let viewerOpen = false;
  let V = null; // { d, mode, idx, list }
  const viewer = $('#viewer');

  function openItem(id) {
    const d = BY_ID.get(id);
    if (!d) return;
    if (d.kind === 'pdf') { track('pdf_opened', itemProps(d)); window.open(d.url, '_blank', 'noopener,noreferrer'); return; }
    go({ i: id });
  }
  const initialItem = parseHash().i || '';
  let firstViewTracked = false;
  function openViewer(d) {
    const list = currentList.length && currentList.includes(d) ? currentList : DATA.filter(x => x.module === d.module);
    const mode = d.kind === 'image' ? 'image' : 'read';
    if (viewerOpen && V && V.d === d) return;
    V = { d, mode, idx: 0, list, back: false };
    viewerOpen = true;
    viewer.classList.add('open');
    viewer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    pushRecent(d.id);
    track('material_viewed', { ...itemProps(d), view_mode: mode, via_shared_link: !firstViewTracked && !!initialItem });
    firstViewTracked = true;
    drawViewer();
  }
  function closeViewer(fromRoute = false) {
    viewerOpen = false; V = null;
    viewer.classList.remove('open');
    viewer.setAttribute('aria-hidden', 'true');
    viewer.innerHTML = '';
    document.body.classList.remove('locked');
    if (!fromRoute && route.i) go({ i: '' }, { replace: true });
  }
  function updateVFav(b, id) {
    if (!V || V.d.id !== id) return;
    const on = favs.has(id);
    b.classList.toggle('fav-on', on);
    b.innerHTML = ico('star') + (on ? '已收藏' : '收藏');
  }
  function navTargets() {
    const imgs = V.list.filter(x => x.kind === V.d.kind || (V.mode === 'read' && x.kind !== 'pdf'));
    const i = imgs.indexOf(V.d);
    return { prev: imgs[i - 1], next: imgs[i + 1] };
  }

  function drawViewer() {
    const d = V.d;
    if (V.mode === 'image') drawImageMode(d); else drawReadMode(d);
  }

  function relatedOf(d) {
    let rel = DATA.filter(x => x !== d && x.kind === 'image' && x.cat === d.cat && x.subject === d.subject);
    if (rel.length < 3) rel = rel.concat(DATA.filter(x => x !== d && x.kind === 'image' && x.subject === d.subject && x.module === d.module && !rel.includes(x)));
    return rel.slice(0, 9);
  }

  function drawImageMode(d) {
    const imgs = d.images || [];
    const img = imgs[V.idx] || imgs[0];
    const { prev, next } = V.back ? {} : navTargets();
    const rel = V.back ? [] : relatedOf(d);
    const meta = [['学科', d.subject], ['模块', MOD[d.module].name], ['分类', d.cat], ['适用年级', (d.grade || []).join(' / ') || '全学段'], ['原图尺寸', img.w ? `${img.w} × ${img.h}` : '']]
      .filter(x => x[1]);
    viewer.innerHTML = `
      <div class="v-shell" style="${sc(d.subject)}">
        <div class="v-stage" id="stage">
          ${imgs.length > 1 ? `<div class="v-gal">${imgs.map((g, i) => `<button class="${i === V.idx ? 'on' : ''}" data-gi="${i}" aria-label="第${i + 1}张"><img src="${thumbUrl(g.f)}" alt=""></button>`).join('')}</div>` : ''}
          <div class="v-loading" id="vload"><div><div class="spinner"></div>加载高清原图…</div></div>
          <img class="v-img" id="vimg" alt="${esc(fullTitle(d))}" draggable="false">
          <button class="v-nav prev" data-vnav="prev" ${prev || (imgs.length > 1 && V.idx > 0) ? '' : 'disabled'} aria-label="上一张">${ico('left')}</button>
          <button class="v-nav next" data-vnav="next" ${next || (imgs.length > 1 && V.idx < imgs.length - 1) ? '' : 'disabled'} aria-label="下一张">${ico('right')}</button>
          <div class="v-tools">
            <button data-z="out" title="缩小">${ico('minus')}</button><span class="zoom" id="vzoom">100%</span><button data-z="in" title="放大">${ico('plus')}</button>
            <span class="sep"></span><button data-z="fit" title="适应窗口">${ico('fit')}</button><button data-z="fitw" title="适应宽度">${ico('fitw')}</button>
          </div>
        </div>
        <aside class="v-side">
          <div class="v-head">
            <button class="v-close" data-vclose aria-label="关闭">${ico('close')}</button>
            <div class="v-cat">${MOD[d.module].name} / ${esc(d.cat)}</div>
            <h2 class="v-title">${esc(d.title)}</h2>
            ${tagsHtml(d)}
          </div>
          <div class="v-body">
            ${V.back ? `<button class="btn lg" style="width:100%;margin-bottom:10px" data-vback>${ico('back')}返回详情</button>` : ''}
            <div class="v-actions">
              <button class="btn lg accent full" data-vact="copyimg">${ico('copy')}复制图片（可粘贴到微信）</button>
              <button class="btn lg" data-vact="dl">${ico('download')}下载原图</button>
              <button class="btn lg" data-vact="link">${ico('link')}复制链接</button>
              ${V.back ? '' : `<button class="btn lg full ${favs.has(d.id) ? 'fav-on' : ''}" data-act="vfav">${ico('star')}${favs.has(d.id) ? '已收藏' : '收藏'}</button>`}
            </div>
            <div class="v-meta">${meta.map(m => `<div><span>${m[0]}</span><span>${esc(m[1])}</span></div>`).join('')}</div>
            ${rel.length ? `<div class="v-related"><h4>同类物料</h4><div class="rel-list">${rel.map(x => `<button class="rel" data-vgo="${x.id}" title="${esc(fullTitle(x))}"><img loading="lazy" src="${thumbUrl(x.images[0].f)}" alt=""><span>${esc(x.title)}${x.variant ? ' · ' + x.variant : ''}</span></button>`).join('')}</div></div>` : ''}
            <p class="v-tip">滚轮 / 双指缩放，拖拽平移，双击切换 100%；<kbd>←</kbd> <kbd>→</kbd> 切换，<kbd>Esc</kbd> 关闭。</p>
          </div>
        </aside>
      </div>`;
    setupZoom(img);
    const favB = $('[data-act="vfav"]', viewer);
    if (favB) favB.classList.toggle('fav-on', favs.has(d.id));
  }

  function drawReadMode(d) {
    const imgs = d.images || [];
    let body = '';
    if (imgs.length) {
      body += `<div class="r-section"><h3>配套图片 <small style="color:var(--faint);font-weight:400">点击可放大、复制或下载</small></h3>
        <div class="r-images">${imgs.map((g, i) => `<button data-ri="${i}" class="${g.w > g.h ? 'land' : ''}"><img src="${thumbUrl(g.f)}" alt=""><span>${ico('image')}${imgs.length > 1 ? `图 ${i + 1}` : '查看长图'}</span></button>`).join('')}</div></div>`;
    }
    if (d.kind === 'script') {
      body += `<div class="r-section"><h3>话术正文<button class="btn sm primary" data-vact="copy">${ico('copy')}复制话术</button></h3><div class="r-text">${formatText(d.text)}</div></div>`;
    } else if (d.kind === 'advice') {
      body += `<div class="r-section"><h3>常考题型与分值</h3><div class="r-text" style="padding:14px 20px">${esc(d.fields[0].v)}</div></div>
        <div class="adv-grid">${d.fields.slice(1).map((f, i) => `<div class="adv-col"><h4>${esc(f.k)}<button class="btn sm ghost" data-vcopyf="${i + 1}">${ico('copy')}复制</button></h4><p>${esc(f.v)}</p></div>`).join('')}</div>`;
    } else {
      (d.sections || []).forEach((s, i) => {
        if (s.html) body += `<div class="r-section">${s.heading ? `<h3>${esc(s.heading)}</h3>` : ''}<div class="xt">${s.html.replace(/(★+)(☆*)/g, '<span class="star">$1</span>$2')}</div></div>`;
        else if (s.text) body += `<div class="r-section"><h3>${esc(s.heading || '')}<button class="btn sm ghost" data-vcopys="${i}">${ico('copy')}复制</button></h3><div class="r-text">${formatText(s.text)}</div></div>`;
      });
      if (d.module === 'exam') {
        body = body.replace('<div class="r-section"><div class="xt">', '<div class="r-section"><h3>逐题考点与难度</h3><div class="xt">');
      }
    }
    const { prev, next } = navTargets();
    viewer.innerHTML = `
      <div class="v-shell reading" style="${sc(d.subject)}">
        <div class="r-wrap">
          <div class="r-head">
            <div class="r-head-main">
              <div class="v-cat">${MOD[d.module].name} / ${esc(d.cat)}</div>
              <h2 class="r-title">${esc(d.title)}</h2>
              ${d.sub && d.kind !== 'script' ? `<p class="r-sub">${esc(d.sub)}</p>` : ''}
              ${tagsHtml(d)}
            </div>
            <div class="r-head-acts">
              <button class="btn" data-vnav="prev" ${prev ? '' : 'disabled'} title="上一条 (←)">${ico('left')}</button>
              <button class="btn" data-vnav="next" ${next ? '' : 'disabled'} title="下一条 (→)">${ico('right')}</button>
              <button class="btn" data-vact="copyall">${ico('copy')}复制全文</button>
              <button class="btn" data-vact="link">${ico('link')}链接</button>
              <button class="btn ${favs.has(d.id) ? 'fav-on' : ''}" data-act="vfav">${ico('star')}${favs.has(d.id) ? '已收藏' : '收藏'}</button>
            </div>
            <button class="v-close" data-vclose aria-label="关闭">${ico('close')}</button>
          </div>
          <div class="r-body">${body}</div>
        </div>
      </div>`;
  }
  function formatText(t) {
    return esc(t)
      .replace(/^(【[^】\n]{1,30}】)/gm, '<b>$1</b>')
      .replace(/^([一二三四五六七八九十]+、[^\n]{0,40})/gm, '<b>$1</b>')
      .replace(/^(\d{1,2}[.、．]\s?[^\n]{0,24}[:：])/gm, '<b>$1</b>');
  }

  /* ------------------------------------------------------------ zoom / pan */
  let Z = null;
  function setupZoom(img) {
    const stage = $('#stage'), el = $('#vimg');
    const W = img.w || 1600, H = img.h || 1200;
    Z = { s: 1, x: 0, y: 0, W, H, stage, el, fitS: 1 };
    el.style.width = W + 'px'; el.style.height = H + 'px';
    // 先用缩略图占位，再换成高清原图
    el.src = thumbUrl(img.f);
    const full = new Image();
    full.decoding = 'async';
    full.onload = () => { if (Z && Z.el === el) { el.src = full.src; $('#vload') && $('#vload').remove(); } };
    full.onerror = () => { $('#vload') && ($('#vload').innerHTML = '高清图加载失败，已显示预览图'); };
    full.src = fullUrl(img.f);
    requestAnimationFrame(() => fit('fit'));

    const pts = new Map();
    let last = null, pinch = null, moved = false;
    stage.addEventListener('wheel', e => {
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      const k = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016));
      zoomAt(e.clientX - r.left, e.clientY - r.top, Z.s * k);
    }, { passive: false });
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      stage.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      if (pts.size === 1) last = { x: e.clientX, y: e.clientY };
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: Z.s }; }
      stage.classList.add('dragging');
    });
    stage.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && pinch) {
        const [a, b] = [...pts.values()];
        const r = stage.getBoundingClientRect();
        zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d);
      } else if (pts.size === 1 && last) {
        const dx = e.clientX - last.x, dy = e.clientY - last.y;
        if (Math.abs(dx) + Math.abs(dy) > 2) moved = true;
        Z.x += dx; Z.y += dy; last = { x: e.clientX, y: e.clientY };
        apply();
      }
    });
    const up = e => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 1) { const p = [...pts.values()][0]; last = { x: p.x, y: p.y }; }
      if (!pts.size) { last = null; stage.classList.remove('dragging'); }
    };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('dblclick', e => {
      if (e.target.closest('button')) return;
      const r = stage.getBoundingClientRect();
      const target = Z.s < 0.98 ? 1 : Z.fitS;
      zoomAt(e.clientX - r.left, e.clientY - r.top, target);
    });
  }
  function apply() {
    if (!Z) return;
    Z.el.style.transform = `translate3d(${Z.x}px, ${Z.y}px, 0) scale(${Z.s})`;
    const zl = $('#vzoom'); if (zl) zl.textContent = Math.round(Z.s * 100) + '%';
  }
  function zoomAt(cx, cy, s) {
    s = Math.max(Math.min(Z.fitS, 0.05) * 0.5, Math.min(s, 4));
    Z.x = cx - (cx - Z.x) * (s / Z.s);
    Z.y = cy - (cy - Z.y) * (s / Z.s);
    Z.s = s; apply();
  }
  function fit(kind) {
    if (!Z) return;
    const r = Z.stage.getBoundingClientRect();
    const pad = window.innerWidth < 900 ? 16 : 48;
    const sFit = Math.min((r.width - pad * 2) / Z.W, (r.height - pad * 2 - 40) / Z.H);
    Z.fitS = sFit;
    if (kind === 'fitw') {
      Z.s = (r.width - pad * 2) / Z.W;
      Z.x = pad; Z.y = pad;
    } else {
      Z.s = sFit;
      Z.x = (r.width - Z.W * Z.s) / 2; Z.y = (r.height - 40 - Z.H * Z.s) / 2;
    }
    apply();
  }

  /* ------------------------------------------------------------ events */
  document.addEventListener('click', e => {
    const t = e.target;
    const actEl = t.closest('[data-act]');
    if (actEl) {
      const act = actEl.dataset.act, id = actEl.dataset.id;
      if (act === 'ext') { e.stopPropagation(); return; }
      e.preventDefault(); e.stopPropagation();
      if (act === 'fav') toggleFav(id);
      else if (act === 'vfav') toggleFav(V.d.id);
      else if (act === 'dl') download(BY_ID.get(id));
      else if (act === 'copy') { const d = BY_ID.get(id); copyText(fullText(d)).then(ok => { if (ok) track('text_copied', { ...itemProps(d), copy_scope: 'full_text' }); toast(ok ? '已复制到剪贴板' : '复制失败', ok ? 'check' : 'close'); }); }
      return;
    }
    const f = t.closest('[data-f]');
    if (f) {
      const k = f.dataset.f;
      if (k === 'reset') go({ s: '', g: '', y: '', cat: '', b: '' }, { replace: true });
      else go({ [k]: route[k] === f.dataset.v ? '' : f.dataset.v, ...(k === 's' ? { b: '' } : {}) }, { replace: true });
      return;
    }
    const op = t.closest('[data-open]');
    if (op && !t.closest('a[href]')) { openItem(op.dataset.open); return; }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('.card[data-open]')) openItem(e.target.dataset.open);
  });

  viewer.addEventListener('click', e => {
    const t = e.target;
    if (t === viewer) { closeViewer(); return; }
    if (t.closest('[data-vclose]')) { closeViewer(); return; }
    const z = t.closest('[data-z]');
    if (z) {
      const r = Z.stage.getBoundingClientRect();
      if (z.dataset.z === 'in') zoomAt(r.width / 2, r.height / 2, Z.s * 1.25);
      else if (z.dataset.z === 'out') zoomAt(r.width / 2, r.height / 2, Z.s / 1.25);
      else fit(z.dataset.z);
      return;
    }
    const nav = t.closest('[data-vnav]');
    if (nav) { step(nav.dataset.vnav === 'next' ? 1 : -1); return; }
    const gi = t.closest('[data-gi]');
    if (gi) { V.idx = +gi.dataset.gi; drawViewer(); return; }
    const ri = t.closest('[data-ri]');
    if (ri) { V.mode = 'image'; V.idx = +ri.dataset.ri; V.back = true; drawViewer(); return; }
    if (t.closest('[data-vback]')) { V.mode = 'read'; V.back = false; drawViewer(); return; }
    const g = t.closest('[data-vgo]');
    if (g) { go({ i: g.dataset.vgo }, { replace: true }); return; }
    const a = t.closest('[data-vact]');
    if (a) {
      const d = V.d, act = a.dataset.vact;
      if (act === 'dl') download(d, V.idx);
      else if (act === 'copyimg') copyImage(d, V.idx);
      else if (act === 'link') copyText(itemLink(d)).then(ok => { if (ok) track('link_copied', itemProps(d)); toast(ok ? '链接已复制，可发给同事' : '复制失败'); });
      else if (act === 'copy' || act === 'copyall') copyText((act === 'copyall' ? fullTitle(d) + '\n\n' : '') + fullText(d)).then(ok => { if (ok) track('text_copied', { ...itemProps(d), copy_scope: act === 'copyall' ? 'full_text' : 'script' }); toast(ok ? '已复制到剪贴板' : '复制失败'); });
      return;
    }
    const cf = t.closest('[data-vcopyf]');
    if (cf) { copyText(V.d.fields[+cf.dataset.vcopyf].v).then(ok => { if (ok) track('text_copied', { ...itemProps(V.d), copy_scope: 'field' }); toast(ok ? '已复制' : '复制失败'); }); return; }
    const cs = t.closest('[data-vcopys]');
    if (cs) { copyText(V.d.sections[+cs.dataset.vcopys].text).then(ok => { if (ok) track('text_copied', { ...itemProps(V.d), copy_scope: 'section' }); toast(ok ? '已复制' : '复制失败'); }); }
  });

  function step(dir) {
    if (!V) return;
    const imgs = V.d.images || [];
    if (V.mode === 'image' && imgs.length > 1) {
      const ni = V.idx + dir;
      if (ni >= 0 && ni < imgs.length) { V.idx = ni; drawViewer(); return; }
      if (V.back) return;
    }
    const { prev, next } = navTargets();
    const target = dir > 0 ? next : prev;
    if (target) go({ i: target.id }, { replace: true });
  }

  document.addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    if (viewerOpen) {
      if (e.key === 'Escape') { if (V.back) { V.mode = 'read'; V.back = false; drawViewer(); } else closeViewer(); }
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (V.mode === 'image' && (e.key === '+' || e.key === '=')) { const r = Z.stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, Z.s * 1.25); }
      else if (V.mode === 'image' && e.key === '-') { const r = Z.stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, Z.s / 1.25); }
      else if (V.mode === 'image' && e.key === '0') fit('fit');
      return;
    }
    if (!typing && (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'))) {
      e.preventDefault(); $('#q').focus(); $('#q').select();
    } else if (e.key === 'Escape' && document.activeElement === $('#q')) {
      $('#q').blur();
    }
  });

  // 顶部搜索
  const qInput = $('#q');
  let qTimer;
  qInput.addEventListener('input', () => {
    $('#searchBox').classList.toggle('has-q', !!qInput.value);
    clearTimeout(qTimer);
    qTimer = setTimeout(() => doSearch(qInput.value), 180);
  });
  qInput.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(qTimer); doSearch(qInput.value); } });
  $('#qClear').addEventListener('click', e => { e.preventDefault(); qInput.value = ''; doSearch(''); qInput.focus(); });
  if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#kbdHint').textContent = '/';

  // 移动端侧栏
  function closeSidebar() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('open'); }
  $('#menuBtn').addEventListener('click', () => { $('#sidebar').classList.add('open'); $('#scrim').classList.add('open'); });
  $('#scrim').addEventListener('click', closeSidebar);
  $('#sidebar').addEventListener('click', e => { if (e.target.closest('a')) setTimeout(closeSidebar, 50); });

  window.addEventListener('popstate', onRoute);
  window.addEventListener('hashchange', onRoute);
  window.addEventListener('resize', () => { if (viewerOpen && V && V.mode === 'image') fit('fit'); });

  onRoute();
})();

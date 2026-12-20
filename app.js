/* 꼬마별 어린이신문 — app.js */
(function () {
  'use strict';

  var state = { level: 'easy', date: '', data: null, showAnswers: {} };
  var PAIR_COLORS = ['#F5B62B', '#FF8A73', '#48B896', '#4E9FE0', '#A47FE0', '#F08FB8'];

  /* ------------------------------------------------------------ helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(dateStr, weekday) {
    var p = dateStr.split('-');
    return p[0] + '년 ' + Number(p[1]) + '월 ' + Number(p[2]) + '일 ' + (weekday || '');
  }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.hidden = true; }, 2200);
  }

  /* ------------------------------------------------------------ illustrations */
  var ILLUS = {
    science: function () {
      return '' +
      '<svg viewBox="0 0 300 220" role="img" aria-label="별을 바라보는 망원경">' +
        '<ellipse cx="200" cy="56" rx="86" ry="56" fill="#D8ECFB" opacity=".7"/>' +
        '<path d="M52 46c-10 2-16 10-16 20a22 22 0 0 0 22 22c4 0 8-1 11-3a26 26 0 0 1-7-39z" fill="#FFE08A" stroke="#1F2430" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="236" cy="52" r="19" fill="#B794F4" stroke="#1F2430" stroke-width="3"/>' +
        '<ellipse cx="236" cy="52" rx="33" ry="9" fill="none" stroke="#1F2430" stroke-width="3" transform="rotate(-18 236 52)"/>' +
        '<path d="M92 40l3.4 7.4 7.6 1-5.6 5.2 1.4 7.6-6.8-3.8-6.8 3.8 1.4-7.6-5.6-5.2 7.6-1z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<path d="M268 108l2.4 5.2 5.2.7-3.8 3.6 1 5.2-4.8-2.6-4.8 2.6 1-5.2-3.8-3.6 5.2-.7z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<circle cx="58" cy="120" r="3" fill="#1F2430"/><circle cx="120" cy="26" r="2.6" fill="#1F2430"/><circle cx="205" cy="120" r="2.6" fill="#1F2430"/>' +
        '<ellipse cx="150" cy="204" rx="104" ry="9" fill="#D8ECFB"/>' +
        '<g transform="rotate(-24 150 120)">' +
          '<rect x="72" y="114" width="24" height="18" rx="5" fill="#56C7A8" stroke="#1F2430" stroke-width="3.2"/>' +
          '<rect x="92" y="104" width="126" height="36" rx="11" fill="#FFFFFF" stroke="#1F2430" stroke-width="3.4"/>' +
          '<rect x="108" y="104" width="13" height="36" fill="#63B3ED" stroke="#1F2430" stroke-width="3"/>' +
          '<rect x="212" y="98" width="18" height="48" rx="7" fill="#FF7A66" stroke="#1F2430" stroke-width="3.4"/>' +
          '<rect x="226" y="106" width="8" height="32" rx="4" fill="#9BDAF7" stroke="#1F2430" stroke-width="3"/>' +
          '<circle cx="160" cy="122" r="7" fill="#FFC94D" stroke="#1F2430" stroke-width="3"/>' +
        '</g>' +
        '<path d="M160 146l0 28" stroke="#1F2430" stroke-width="4.2" stroke-linecap="round"/>' +
        '<path d="M160 172L128 204M160 172l0 34M160 172l34 32" stroke="#1F2430" stroke-width="4.6" stroke-linecap="round" fill="none"/>' +
        '<circle cx="160" cy="172" r="5.5" fill="#FFC94D" stroke="#1F2430" stroke-width="3"/>' +
      '</svg>';
    },
    nature: function () {
      return '' +
      '<svg viewBox="0 0 300 220" role="img" aria-label="줄무늬 다리를 가진 아기 오카피">' +
      '<ellipse cx="150" cy="202" rx="112" ry="10" fill="#D9F2E4"/>' +
      '<path d="M30 196c8-10 18-10 26 0M246 196c8-10 18-10 26 0" stroke="#3FAE7F" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      /* legs with stripes */
      '<g stroke="#1F2430" stroke-width="3.4" stroke-linejoin="round">' +
        '<rect x="122" y="150" width="16" height="52" rx="7" fill="#5D4A3E"/>' +
        '<rect x="144" y="152" width="16" height="50" rx="7" fill="#5D4A3E"/>' +
        '<rect x="184" y="150" width="16" height="52" rx="7" fill="#5D4A3E"/>' +
        '<rect x="206" y="148" width="16" height="54" rx="7" fill="#5D4A3E"/>' +
      '</g>' +
      '<g stroke="#F7EBD5" stroke-width="4.5" stroke-linecap="round">' +
        '<path d="M124 164h12M124 174h12M146 166h12M146 176h12M186 164h12M186 174h12M208 162h12M208 172h12"/>' +
      '</g>' +
      /* tail */
      '<path d="M222 128c14 2 20 12 16 22" stroke="#1F2430" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      /* body */
      '<path d="M118 118c8-26 36-40 72-38 34 2 54 22 52 46-2 22-26 34-62 34-42 0-72-16-62-42z" fill="#C08457" stroke="#1F2430" stroke-width="3.5" stroke-linejoin="round"/>' +
      /* rump stripes */
      '<path d="M196 96c6 12 6 24 0 36M210 100c6 12 6 26 0 38M182 92c5 12 5 24 0 36" stroke="#F7EBD5" stroke-width="5.5" stroke-linecap="round" fill="none"/>' +
      /* neck + head */
      '<path d="M126 132c-8-16-22-30-26-52l26-12c8 18 26 34 30 50z" fill="#C08457" stroke="#1F2430" stroke-width="3.5" stroke-linejoin="round"/>' +
      '<ellipse cx="102" cy="72" rx="30" ry="22" fill="#C08457" stroke="#1F2430" stroke-width="3.5"/>' +
      '<path d="M84 70c-2 12 10 20 24 18 10-2 16-8 16-16-10 6-26 6-40-2z" fill="#EBCBAA" stroke="#1F2430" stroke-width="3"/>' +
      '<circle cx="92" cy="64" r="3.6" fill="#1F2430"/>' +
      '<circle cx="86" cy="58" r="4" fill="#F7EBD5" opacity=".9"/>' +
      '<circle cx="76" cy="80" r="2.4" fill="#1F2430"/>' +
      '<path d="M84 86c3 2 7 2 10 0" stroke="#1F2430" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      /* ears + ossicones */
      '<path d="M104 52c8-14 22-12 24 2-8 6-18 6-24-2z" fill="#C08457" stroke="#1F2430" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M109 54c4-6 10-6 14-1-4 3-9 3-14 1z" fill="#F2B8A5"/>' +
      '<path d="M96 44l-2-12M112 46l4-12" stroke="#1F2430" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="94" cy="31" r="4" fill="#5D4A3E" stroke="#1F2430" stroke-width="2.6"/><circle cx="117" cy="33" r="4" fill="#5D4A3E" stroke="#1F2430" stroke-width="2.6"/>' +
      /* leaf */
      '<path d="M40 180c14-14 34-14 44-2-16 10-32 10-44 2z" fill="#7FD6AE" stroke="#1F2430" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M44 180c14-2 26-2 38-2" stroke="#1F2430" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M252 78l2.6 5.6 5.6.8-4 3.8 1 5.6-5.2-2.8-5.2 2.8 1-5.6-4-3.8 5.6-.8z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.2" stroke-linejoin="round"/>' +
      '</svg>';
    },
    society: function () {
      return '' +
      '<svg viewBox="0 0 300 220" role="img" aria-label="라면 상자와 하트">' +
      '<ellipse cx="150" cy="202" rx="112" ry="10" fill="#FCE7DF"/>' +
      /* heart */
      '<path d="M222 50c-8-10-22-4-22 8 0 12 14 22 22 28 8-6 22-16 22-28 0-12-14-18-22-8z" fill="#FF7A66" stroke="#1F2430" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M58 74l2.6 5.6 5.6.8-4 3.8 1 5.6-5.2-2.8-5.2 2.8 1-5.6-4-3.8 5.6-.8z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.2" stroke-linejoin="round"/>' +
      /* packs peeking */
      '<g stroke="#1F2430" stroke-width="3.3" stroke-linejoin="round">' +
        '<rect x="88" y="86" width="42" height="52" rx="9" fill="#FFC94D"/>' +
        '<rect x="126" y="74" width="46" height="64" rx="9" fill="#FF9B8B"/>' +
        '<rect x="172" y="86" width="42" height="52" rx="9" fill="#7FD6C2"/>' +
      '</g>' +
      '<circle cx="109" cy="112" r="10" fill="#FFF7E0" stroke="#1F2430" stroke-width="2.6"/>' +
      '<circle cx="149" cy="106" r="11" fill="#FFF7E0" stroke="#1F2430" stroke-width="2.6"/>' +
      '<circle cx="193" cy="112" r="10" fill="#FFF7E0" stroke="#1F2430" stroke-width="2.6"/>' +
      '<path d="M105 112h8M145 106h8M189 112h8" stroke="#1F2430" stroke-width="2.4" stroke-linecap="round"/>' +
      /* box */
      '<path d="M62 126l18-18 48 16-12 14z" fill="#F2D7A6" stroke="#1F2430" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<path d="M238 126l-18-18-48 16 12 14z" fill="#F2D7A6" stroke="#1F2430" stroke-width="3.4" stroke-linejoin="round"/>' +
      '<rect x="72" y="130" width="156" height="66" rx="8" fill="#F2D7A6" stroke="#1F2430" stroke-width="3.5"/>' +
      '<rect x="72" y="146" width="156" height="12" fill="#E3BF85" stroke="#1F2430" stroke-width="2.6"/>' +
      '<text x="150" y="183" text-anchor="middle" font-family="Jua, sans-serif" font-size="27" fill="#B4552F" stroke="#1F2430" stroke-width="1.2" paint-order="stroke">라면</text>' +
      '<path d="M26 116c6-6 14-6 20 0M254 116c6-6 14-6 20 0" stroke="#F0755A" stroke-width="3.6" stroke-linecap="round" fill="none"/>' +
      '</svg>';
    },
    world: function () {
      return '' +
      '<svg viewBox="0 0 300 220" role="img" aria-label="하늘을 나는 곰인형">' +
      '<ellipse cx="150" cy="204" rx="118" ry="10" fill="#FFF0CF"/>' +
      /* bunting */
      '<path d="M22 26c44 20 92 26 140 24M158 50c46 2 88-4 120-20" stroke="#1F2430" stroke-width="2.6" fill="none"/>' +
      '<path d="M48 36l14 2-8 14z" fill="#FF7A66" stroke="#1F2430" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M96 46l14 1-7 15z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M192 47l14-1-6 15z" fill="#56C7A8" stroke="#1F2430" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<path d="M238 39l14-3-5 15z" fill="#63B3ED" stroke="#1F2430" stroke-width="2.4" stroke-linejoin="round"/>' +
      /* motion lines */
      '<path d="M44 104l16 8M38 128l18 3M48 154l14-4" stroke="#1F2430" stroke-width="3" stroke-linecap="round" opacity=".45"/>' +
      /* teddy arms/legs */
      '<g stroke="#1F2430" stroke-width="3.4">' +
        '<ellipse cx="104" cy="140" rx="18" ry="12" fill="#C99A6B" transform="rotate(-32 104 140)"/>' +
        '<ellipse cx="196" cy="140" rx="18" ry="12" fill="#C99A6B" transform="rotate(32 196 140)"/>' +
        '<ellipse cx="126" cy="190" rx="17" ry="13" fill="#C99A6B"/>' +
        '<ellipse cx="174" cy="190" rx="17" ry="13" fill="#C99A6B"/>' +
      '</g>' +
      '<ellipse cx="130" cy="184" rx="8" ry="6" fill="#F2D7B6"/><ellipse cx="170" cy="184" rx="8" ry="6" fill="#F2D7B6"/>' +
      /* body */
      '<ellipse cx="150" cy="156" rx="42" ry="40" fill="#C99A6B" stroke="#1F2430" stroke-width="3.4"/>' +
      '<ellipse cx="150" cy="162" rx="24" ry="24" fill="#F2D7B6"/>' +
      /* bow */
      '<path d="M150 122l-14-8v16zM150 122l14-8v16z" fill="#FF7A66" stroke="#1F2430" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="150" cy="122" r="4.5" fill="#FFC94D" stroke="#1F2430" stroke-width="2.6"/>' +
      /* ears + head */
      '<circle cx="120" cy="66" r="15" fill="#C99A6B" stroke="#1F2430" stroke-width="3.4"/>' +
      '<circle cx="180" cy="66" r="15" fill="#C99A6B" stroke="#1F2430" stroke-width="3.4"/>' +
      '<circle cx="120" cy="66" r="7" fill="#F2D7B6"/><circle cx="180" cy="66" r="7" fill="#F2D7B6"/>' +
      '<circle cx="150" cy="92" r="34" fill="#C99A6B" stroke="#1F2430" stroke-width="3.4"/>' +
      '<ellipse cx="150" cy="104" rx="17" ry="13" fill="#F2D7B6" stroke="#1F2430" stroke-width="2.8"/>' +
      '<circle cx="136" cy="86" r="3.8" fill="#1F2430"/><circle cx="164" cy="86" r="3.8" fill="#1F2430"/>' +
      '<ellipse cx="150" cy="100" rx="5" ry="3.6" fill="#1F2430"/>' +
      '<path d="M150 104v5M150 109c-3 3-7 3-9 0M150 109c3 3 7 3 9 0" stroke="#1F2430" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<circle cx="128" cy="98" r="4.2" fill="#FF9B8B" opacity=".7"/><circle cx="172" cy="98" r="4.2" fill="#FF9B8B" opacity=".7"/>' +
      /* soccer ball */
      '<circle cx="244" cy="176" r="25" fill="#FFFFFF" stroke="#1F2430" stroke-width="3.4"/>' +
      '<path d="M244 164l8 6-3 10h-10l-3-10z" fill="#1F2430"/>' +
      '<path d="M220 170l9 6M268 170l-9 6M234 198l5-11M254 198l-5-11" stroke="#1F2430" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M42 72l2.6 5.6 5.6.8-4 3.8 1 5.6-5.2-2.8-5.2 2.8 1-5.6-4-3.8 5.6-.8z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.2" stroke-linejoin="round"/>' +
      '</svg>';
    },
    culture: function () {
      return '' +
      '<svg viewBox="0 0 300 220" role="img" aria-label="동지팥죽 한 그릇">' +
      '<ellipse cx="150" cy="204" rx="112" ry="10" fill="#EFE8FA"/>' +
      /* moon + stars */
      '<path d="M252 18a30 30 0 1 0 26 46 24 24 0 1 1-26-46z" fill="#FFE08A" stroke="#1F2430" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M44 40l2.6 5.6 5.6.8-4 3.8 1 5.6-5.2-2.8-5.2 2.8 1-5.6-4-3.8 5.6-.8z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.2" stroke-linejoin="round"/>' +
      '<circle cx="72" cy="86" r="2.8" fill="#1F2430"/><circle cx="250" cy="96" r="2.8" fill="#1F2430"/>' +
      /* badge */
      '<rect x="28" y="86" width="62" height="28" rx="14" fill="#F3EEFC" stroke="#1F2430" stroke-width="3"/>' +
      '<text x="59" y="106" text-anchor="middle" font-family="Jua, sans-serif" font-size="17" fill="#6E48B0">동지</text>' +
      /* steam */
      '<path d="M120 96c-6-8 6-12 0-20M150 88c-6-8 6-12 0-20M180 96c-6-8 6-12 0-20" stroke="#B9B2C9" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      /* spoon */
      '<path d="M206 62l-30 44" stroke="#1F2430" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M206 62l-30 44" stroke="#F2D7A6" stroke-width="4.5" stroke-linecap="round"/>' +
      /* bowl */
      '<path d="M66 128c0 42 34 62 84 62s84-20 84-62z" fill="#FFFFFF" stroke="#1F2430" stroke-width="3.6" stroke-linejoin="round"/>' +
      '<path d="M84 160c14 12 36 18 66 18s52-6 66-18" stroke="#FF7A66" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<rect x="122" y="190" width="56" height="12" rx="6" fill="#EFE8FA" stroke="#1F2430" stroke-width="3.4"/>' +
      /* porridge */
      '<ellipse cx="150" cy="128" rx="84" ry="21" fill="#C4503F" stroke="#1F2430" stroke-width="3.6"/>' +
      '<g stroke="#1F2430" stroke-width="2.8">' +
        '<circle cx="108" cy="126" r="10" fill="#FFF7E8"/>' +
        '<circle cx="136" cy="120" r="11" fill="#FFF7E8"/>' +
        '<circle cx="166" cy="128" r="10" fill="#FFF7E8"/>' +
        '<circle cx="194" cy="122" r="9" fill="#FFF7E8"/>' +
        '<circle cx="150" cy="134" r="8" fill="#FFF7E8"/>' +
      '</g>' +
      '<ellipse cx="172" cy="116" rx="15" ry="10" fill="#F2D7A6" stroke="#1F2430" stroke-width="3"/>' +
      '<path d="M52 36l2.6 5.6 5.6.8-4 3.8 1 5.6-5.2-2.8-5.2 2.8 1-5.6-4-3.8 5.6-.8z" fill="#FFC94D" stroke="#1F2430" stroke-width="2.2" stroke-linejoin="round"/>' +
      '</svg>';
    }
  };

  /* ------------------------------------------------------------ render articles */
  function renderMasthead(d) {
    state.date = d.date;
    var dt = fmtDate(d.date, d.weekday);
    $('#todayLabel').textContent = dt;
    $('#issueLine').textContent = dt + ' · 제' + d.issue + '호';
    $('#themeLine').textContent = d.theme || '';
    document.title = '꼬마별 어린이신문 — ' + dt;
    var note = $('#editorNote');
    if (d.editor_note) { note.textContent = d.editor_note; note.hidden = false; }
    else { note.hidden = true; }
  }

  function renderArticles() {
    var d = state.data;
    if (!d) return;
    var grid = $('#newsGrid');
    var html = d.articles.map(function (a, i) {
      var lv = a[state.level] || a.easy;
      var featured = i === 0;
      var words = (lv.words || []).map(function (w) {
        return '<div class="word-item"><b>' + esc(w.term) + '</b>' + esc(w.mean) + '</div>';
      }).join('');
      var body = (lv.body || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
      var content = '' +
        '<div class="card-kicker">' + esc(a.emoji) + ' ' + esc(a.category) + '</div>' +
        '<h2>' + esc(a.title) + '</h2>' +
        '<div><span class="card-summary">' + esc(lv.summary) + '</span></div>' +
        '<div class="card-body">' + body + '</div>' +
        '<div class="card-after">' +
          '<div class="words-box"><div class="words-title">📖 낱말 돋보기</div>' + words + '</div>' +
          '<div class="talk-box"><span class="label">💬 부모님과 이야기해요</span>' + esc(lv.question) + '</div>' +
        '</div>' +
        '<div class="card-sources">도움: ' + esc((a.sources || []).join(' · ')) + '</div>';
      var illus = '<div class="illus-wrap">' + (ILLUS[a.illustration] || ILLUS.science)() + '</div>';
      return '<article class="card' + (featured ? ' featured' : '') + '" data-id="' + esc(a.id) + '">' +
        illus + (featured ? '<div class="card-main">' + content + '</div>' : content) +
        '</article>';
    }).join('');
    grid.innerHTML = html;
  }

  /* ------------------------------------------------------------ worksheet */
  function answerLabelMatching(ws) {
    var leftLabel = {};
    ws.matching_order.forEach(function (idx, pos) { leftLabel[idx] = pos + 1; });
    return ws.matching.map(function (m, i) { return m.term + '–' + leftLabel[i]; }).join(' · ');
  }

  function renderTracing(ws) {
    return ws.tracing_words.map(function (w, i) {
      var chars = Array.from(w);
      var guides = chars.map(function (c) { return '<div class="tbox"><span class="guide">' + esc(c) + '</span></div>'; }).join('');
      var blanks = chars.map(function () { return '<div class="tbox blank"></div>'; }).join('');
      return '<div class="trace-row"><span class="trace-num">' + (i + 1) + '</span><div class="trace-boxes">' + guides + '<span class="trace-sep" aria-hidden="true"></span>' + blanks + '</div></div>';
    }).join('');
  }

  function renderMatching(ws) {
    var left = ws.matching.map(function (m, i) {
      return '<div class="match-item" data-pair="' + i + '" style="--pc:' + PAIR_COLORS[i % PAIR_COLORS.length] + '"><span>' + esc(m.term) + '</span><span class="pair-dot"></span></div>';
    }).join('');
    var right = ws.matching_order.map(function (idx, pos) {
      var m = ws.matching[idx];
      return '<div class="match-item" data-pair="' + idx + '" style="--pc:' + PAIR_COLORS[idx % PAIR_COLORS.length] + '"><span class="badge">' + (pos + 1) + '</span><span>' + esc(m.mean) + '</span></div>';
    }).join('');
    return '<div class="match-wrap match-grid"><div class="match-col match-left">' + left + '</div><div class="match-col match-right">' + right + '</div></div>' +
      '<div class="ws-answer screen-answer">정답: ' + esc(answerLabelMatching(ws).replace(/–/g, ' → ')) + '</div>';
  }

  function renderProverbs(ws) {
    var order = ws.proverb_order && ws.proverb_order.length === ws.proverbs.length
      ? ws.proverb_order : ws.proverbs.map(function (_, i) { return i; });
    var left = ws.proverbs.map(function (p, i) {
      return '<div class="match-item" data-pair="' + i + '" style="--pc:' + PAIR_COLORS[(i + 2) % PAIR_COLORS.length] + '"><span>' + esc(p.saying) + '</span><span class="pair-dot"></span></div>';
    }).join('');
    var right = order.map(function (idx, pos) {
      var p = ws.proverbs[idx];
      return '<div class="match-item" data-pair="' + idx + '" style="--pc:' + PAIR_COLORS[(idx + 2) % PAIR_COLORS.length] + '"><span class="badge">' + (pos + 1) + '</span><span>' + esc(p.meaning) + '</span></div>';
    }).join('');
    var labels = {};
    order.forEach(function (idx, pos) { labels[idx] = pos + 1; });
    var ans = ws.proverbs.map(function (p, i) { return p.saying + '–' + labels[i]; }).join(' · ');
    return '<div class="match-wrap match-grid"><div class="match-col match-left">' + left + '</div><div class="match-col match-right">' + right + '</div></div>' +
      '<div class="ws-answer screen-answer">정답: ' + esc(ans.replace(/–/g, ' → ')) + '</div>';
  }

  function renderSudoku(ws) {
    var s = ws.sudoku;
    var rows = s.puzzle.map(function (row, r) {
      var tds = row.map(function (v, c) {
        if (v) return '<td class="given"><span>' + v + '</span></td>';
        return '<td class="blank-cell"><input class="sud-cell" type="text" inputmode="numeric" maxlength="1" aria-label="' + (r + 1) + '행 ' + (c + 1) + '열"><span class="sol">' + s.solution[r][c] + '</span></td>';
      }).join('');
      return '<tr>' + tds + '</tr>';
    }).join('');
    var sol = s.solution.map(function (row) { return row.join(' '); }).join(' / ');
    return '<table class="sudoku" aria-label="4x4 스도쿠"><tbody>' + rows + '</tbody></table>' +
      '<div class="ws-answer screen-answer">정답을 보여 주고 있어요. 다시 누르면 숨겨요.</div>';
  }

  function mazeSvg(maze) {
    var u = 22, pad = 8, cols = maze.cols, rows = maze.rows;
    var w = cols * u + pad * 2, h = rows * u + pad * 2;
    var d = '';
    for (var y = 0; y < rows; y++) {
      for (var x = 0; x < cols; x++) {
        var cx = pad + x * u, cy = pad + y * u, m = maze.walls[y][x];
        if (m & 1) d += 'M' + cx + ' ' + cy + 'h' + u;
        if (m & 4) d += 'M' + cx + ' ' + (cy + u) + 'h' + u;
        if (m & 8) d += 'M' + cx + ' ' + cy + 'v' + u;
        if (m & 2) d += 'M' + (cx + u) + ' ' + cy + 'v' + u;
      }
    }
    var sx = pad + maze.start[0] * u, sy = pad + maze.start[1] * u;
    var gx = pad + maze.goal[0] * u, gy = pad + maze.goal[1] * u;
    var pts = maze.solution.map(function (p) {
      return (pad + p[0] * u + u / 2) + ',' + (pad + p[1] * u + u / 2);
    }).join(' ');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="미로 찾기">' +
      '<rect x="' + sx + '" y="' + sy + '" width="' + u + '" height="' + u + '" fill="#56C7A8" opacity=".35"/>' +
      '<rect x="' + gx + '" y="' + gy + '" width="' + u + '" height="' + u + '" fill="#FF7A66" opacity=".35"/>' +
      '<path d="' + d + '" fill="none" stroke="#1F2430" stroke-width="3" stroke-linecap="round"/>' +
      '<polyline class="maze-sol" points="' + pts + '" fill="none" stroke="#FF7A66" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>' +
      '<text x="' + (sx + u / 2) + '" y="' + (sy + u / 2 + 3) + '" text-anchor="middle" font-family="Jua, sans-serif" font-size="8.2" fill="#1F2430">출발</text>' +
      '<text x="' + (gx + u / 2) + '" y="' + (gy + u / 2 + 3) + '" text-anchor="middle" font-family="Jua, sans-serif" font-size="8.2" fill="#1F2430">도착</text>' +
      '</svg>';
  }

  function renderMaze(ws) {
    var m = ws.maze;
    return '<div class="maze-box"><div class="maze-wrap">' + mazeSvg(m) + '</div>' +
      '<div class="maze-caption">출발칸에서 도착칸까지 길을 찾아가 보세요.</div></div>';
  }

  function renderOx(ws) {
    var items = ws.ox.map(function (o, i) {
      return '<div class="ox-item" data-idx="' + i + '">' +
        '<span class="ox-num">' + (i + 1) + '</span>' +
        '<span class="ox-text">' + esc(o.text) + '</span>' +
        '<span class="ox-marks">' +
          '<button type="button" class="ox-mark' + (o.answer ? ' correct' : '') + '" data-val="1" aria-label="O">O</button>' +
          '<button type="button" class="ox-mark' + (!o.answer ? ' correct' : '') + '" data-val="0" aria-label="X">X</button>' +
        '</span></div>' +
        '<div class="ox-why">' + (o.answer ? 'O! ' : 'X! ') + esc(o.why || '') + '</div>';
    }).join('');
    return '<div class="ox-list">' + items + '</div>';
  }

  function wsSection(key, num, title, note, bodyHtml, extraClass, noToggle) {
    var on = state.showAnswers[key] ? ' show-answers' : '';
    return '<section class="ws-sec' + on + (extraClass ? ' ' + extraClass : '') + '" data-sec="' + key + '">' +
      '<h3><span>' + num + '. ' + title + '</span>' + (note ? '<span class="ws-note">' + note + '</span>' : '') +
      (noToggle ? '' : '<button type="button" class="ws-tool" data-toggle="' + key + '">정답 보기</button>') + '</h3>' +
      bodyHtml + '</section>';
  }

  function answerKeyText(ws) {
    var sol = ws.sudoku.solution.map(function (row) { return row.join('\u00a0'); }).join(' / ');
    var ox = ws.ox.map(function (o) { return o.answer ? 'O' : 'X'; }).join(' ');
    var labels = {};
    ws.matching_order.forEach(function (idx, pos) { labels[idx] = pos + 1; });
    var mk = ws.matching.map(function (m, i) { return m.term + '-' + labels[i]; }).join(', ');
    var pOrder = ws.proverb_order && ws.proverb_order.length === ws.proverbs.length ? ws.proverb_order : ws.proverbs.map(function (_, i) { return i; });
    var pLabels = {};
    pOrder.forEach(function (idx, pos) { pLabels[idx] = pos + 1; });
    var pk = ws.proverbs.map(function (p, i) { return p.saying + '-' + pLabels[i]; }).join(', ');
    return '정답 모음 (뒤집어서 확인해요) · 낱말: ' + mk + ' · 속담: ' + pk + ' · 스도쿠: ' + sol + ' · OX: ' + ox;
  }

  function renderWorksheet() {
    var d = state.data;
    if (!d) return;
    var ws = d.worksheet;
    var dt = fmtDate(d.date, d.weekday);
    var head = function (sub) {
      return '<div class="ws-sheet-head">' +
        '<div class="ws-brand">꼬마별 어린이신문 <small>· 제' + d.issue + '호 · ' + esc(sub) + '</small></div>' +
        '<div class="ws-name">이름 <span class="blank"></span> · ' + esc(dt) + '</div></div>';
    };
    var sheet1 = '<div class="sheet sheet-1">' + head('오늘의 워크시트 1쪽') +
      wsSection('tracing', 1, '오늘의 낱말을 따라 써 보세요', '흐린 글씨를 따라 쓰고, 빈 칸에 한 번 더 써 보세요.', renderTracing(ws), '', true) +
      wsSection('matching', 2, '낱말과 뜻을 이어 보세요', '왼쪽 낱말과 알맞은 뜻을 선으로 이어 보세요.', renderMatching(ws)) +
      wsSection('proverbs', 3, '속담과 뜻을 이어 보세요', '속담이 무슨 뜻인지 찾아 선으로 이어 보세요.', renderProverbs(ws)) +
      '</div>';

    var sheet2 = '<div class="sheet sheet-2">' + head('오늘의 워크시트 2쪽') +
      '<div class="puzzle-row">' +
        wsSection('sudoku', 4, '미니 스도쿠', '1~4를 한 번씩!', renderSudoku(ws)) +
        wsSection('maze', 5, '미로 찾기', '길을 따라가 보세요.', renderMaze(ws)) +
      '</div>' +
      wsSection('ox', 6, '오늘의 뉴스 OX 퀴즈', '맞으면 O, 틀리면 X에 동그라미를 해 보세요.', renderOx(ws)) +
      wsSection('draw', 7, '오늘의 생각', '', renderThinking(d), '', true) +
      '<div class="answer-key"><div class="answer-key-inner">' + esc(answerKeyText(ws)) + '</div></div>' +
      '</div>';

    $('#worksheetBody').innerHTML = sheet1 + sheet2;
    bindWorksheet();
  }

  function renderThinking(d) {
    var ws = d.worksheet;
    var prompt = (ws.draw_prompt && (ws.draw_prompt[state.level] || ws.draw_prompt.easy)) || '';
    var label = state.level === 'easy' ? '한 문장으로 써 보세요.' : '이유를 함께 써 보세요.';
    return '<p class="draw-prompt" id="drawPrompt">' + esc(prompt) + '</p>' +
      '<div class="draw-box"></div>' +
      '<div class="write-hint">' + label + '</div>' +
      '<div class="write-lines"><div class="line"></div><div class="line"></div></div>';
  }

  function bindWorksheet() {
    $$('.ws-tool').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-toggle');
        var sec = btn.closest('.ws-sec');
        var on = sec.classList.toggle('show-answers');
        state.showAnswers[key] = on;
        btn.textContent = on ? '정답 숨기기' : '정답 보기';
      });
    });
    $$('.sud-cell').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var v = inp.value.replace(/[^1-4]/g, '').slice(-1);
        inp.value = v;
      });
    });
    $$('.ox-mark').forEach(function (b) {
      b.addEventListener('click', function () {
        var marks = b.closest('.ox-marks');
        $$('.ox-mark', marks).forEach(function (m) { m.classList.remove('picked'); });
        b.classList.add('picked');
      });
    });
  }

  /* ------------------------------------------------------------ level & interactive */
  function setLevel(level) {
    if (level !== 'easy' && level !== 'elem') level = 'easy';
    state.level = level;
    $$('.level-toggle button').forEach(function (b) {
      var on = b.getAttribute('data-level') === level;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    try { localStorage.setItem('koma_level', level); } catch (e) {}
    renderArticles();
    var dp = $('#drawPrompt');
    if (dp && state.data) {
      var p = state.data.worksheet.draw_prompt;
      dp.textContent = p[level] || p.easy;
    }
  }

  function printAs(mode) {
    document.body.classList.remove('print-worksheet', 'print-paper');
    document.body.classList.add(mode);
    setTimeout(function () { window.print(); }, 80);
  }

  /* ------------------------------------------------------------ archive */
  function setupArchive(currentDate) {
    fetch('data/archive/index.json', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('no archive');
      return r.json();
    }).then(function (idx) {
      var dates = idx.dates || [];
      if (dates.length < 2) return;
      var sel = $('#archiveSelect');
      sel.innerHTML = dates.map(function (dt) {
        return '<option value="' + esc(dt) + '"' + (dt === currentDate ? ' selected' : '') + '>' + esc(dt) + '</option>';
      }).join('');
      $('#archiveBar').hidden = false;
      sel.addEventListener('change', function () {
        var v = sel.value;
        if (v === dates[0]) history.replaceState(null, '', location.pathname);
        else location.search = '?date=' + encodeURIComponent(v);
        location.reload();
      });
    }).catch(function () {});
  }

  /* ------------------------------------------------------------ boot */
  function loadData() {
    var q = new URLSearchParams(location.search).get('date');
    var url = 'data/daily.json';
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) url = 'data/archive/' + q + '.json';
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (!r.ok && url !== 'data/daily.json') return fetch('data/daily.json', { cache: 'no-store' }).then(function (r2) { return r2.json(); });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function boot() {
    var saved = 'easy';
    try { saved = localStorage.getItem('koma_level') || 'easy'; } catch (e) {}
    state.level = (saved === 'elem') ? 'elem' : 'easy';
    $$('.level-toggle button').forEach(function (b) {
      var on = b.getAttribute('data-level') === state.level;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function () { setLevel(b.getAttribute('data-level')); });
    });
    $('#printWorksheetBtn').addEventListener('click', function () { printAs('print-worksheet'); });
    $('#printPaperBtn').addEventListener('click', function () { printAs('print-paper'); });
    window.addEventListener('afterprint', function () {
      document.body.classList.remove('print-worksheet', 'print-paper');
    });

    loadData().then(function (d) {
      state.data = d;
      renderMasthead(d);
      renderArticles();
      renderWorksheet();
      setupArchive(d.date);
    }).catch(function (err) {
      $('#newsGrid').innerHTML = '<p class="loading">신문을 불러오지 못했어요. 잠시 후 다시 열어 주세요. (' + esc(err.message) + ')</p>';
    });

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// Needock - ナビゲーション（モバイルメニュー開閉／企業情報サブメニュー）、見出しのタイプライター
(function () {
  // ファイルを直接開いた場合（file://）は、フォルダ止まりのリンクに index.html を補う
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^(https?:|mailto:|#)/.test(h)) return;
      var m = h.match(/^([^#]*\/|\.\/?)?(#.*)?$/);
      if (m && (m[1] || '') !== '' ) a.setAttribute('href', m[1].replace(/\/?$/, '/') + 'index.html' + (m[2] || ''));
    });
  }

  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('global-nav');
  var subs = document.querySelectorAll('.has-sub');

  function setNav(open) {
    if (!btn || !nav) return;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  }
  function setSub(li, open) {
    li.classList.toggle('is-open', open);
    li.querySelector('.nav-parent').setAttribute('aria-expanded', String(open));
  }
  function closeSubs(except) {
    subs.forEach(function (li) { if (li !== except) setSub(li, false); });
  }

  if (btn && nav) {
    btn.addEventListener('click', function () {
      setNav(btn.getAttribute('aria-expanded') !== 'true');
    });
  }
  subs.forEach(function (li) {
    li.querySelector('.nav-parent').addEventListener('click', function () {
      var open = !li.classList.contains('is-open');
      closeSubs(li);
      setSub(li, open);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-sub')) closeSubs();
    if (!nav || !nav.classList.contains('is-open')) return;
    // スマホのメニュー：リンクを押したら閉じて移動。×（ボタン）と企業情報の開閉以外の場所を押しても閉じる
    if (e.target.closest('#global-nav a')) { setNav(false); return; }
    if (!e.target.closest('a, .nav-parent, .nav-toggle')) setNav(false);
  });
  // PC幅に戻ったらメニューの状態を解除
  var mq = window.matchMedia && window.matchMedia('(min-width: 761px)');
  if (mq && mq.addEventListener) mq.addEventListener('change', function (e) { if (e.matches) setNav(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeSubs(); setNav(false); }
  });
})();

// 見出しのタイプライター：data-typewriter の要素が画面に入ったら1文字ずつ表示
(function () {
  var els = document.querySelectorAll('[data-typewriter]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!els.length || reduce || !('IntersectionObserver' in window)) return; // 対象外の環境は全文をそのまま表示

  var SPEED = 80;          // 1文字あたりのミリ秒

  // 文字を1つずつ span に分ける。<br> などの要素はそのまま残す
  function split(node, out) {
    Array.from(node.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        Array.from(n.nodeValue).forEach(function (ch) {
          var s = document.createElement('span');
          s.className = 'tw-char';
          s.textContent = ch;
          out.appendChild(s);
        });
      } else if (n.nodeType === 1) {
        var c = n.cloneNode(false);
        split(n, c);
        out.appendChild(c);
      }
    });
  }

  function prepare(el) {
    var sr = document.createElement('span');        // 読み上げ用に全文を残す（画面には出さない）
    sr.className = 'tw-sr';
    sr.textContent = el.textContent;
    var vis = document.createElement('span');       // 表示用（読み上げ対象外）
    vis.setAttribute('aria-hidden', 'true');
    split(el, vis);
    el.textContent = '';
    el.appendChild(sr);
    el.appendChild(vis);
    el.classList.add('tw-ready');
  }

  function type(el) {
    var chars = el.querySelectorAll('.tw-char');
    var i = 0;
    (function next() {
      if (i >= chars.length) return;
      chars[i].classList.add('is-shown');
      i++;
      setTimeout(next, SPEED);
    })();
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      type(e.target);
    });
  }, { threshold: 0.6 });

  els.forEach(function (el) { prepare(el); io.observe(el); });
})();

// ニュースのタブ：選んだ種類（ラベルの文字）だけを表示する
(function () {
  var tabs = document.querySelectorAll('.news-tabs [role="tab"]');
  if (!tabs.length) return;
  var items = document.querySelectorAll('.news li');
  var empty = document.querySelector('.news-empty');
  function show(tab) {
    var f = tab.getAttribute('data-filter'), n = 0;
    tabs.forEach(function (t) { t.setAttribute('aria-selected', t === tab ? 'true' : 'false'); t.tabIndex = t === tab ? 0 : -1; });
    items.forEach(function (li) {
      var c = li.querySelector('.news-cat');
      var hit = f === 'all' || (c && c.textContent.trim() === f);
      li.hidden = !hit; if (hit) n++;
    });
    if (empty) empty.hidden = n > 0;
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
    t.addEventListener('click', function () { show(t); });
    t.addEventListener('keydown', function (e) { // ←→キーで隣のタブへ
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      var next = tabs[(i + d + tabs.length) % tabs.length]; next.focus(); show(next); e.preventDefault();
    });
  });
})();

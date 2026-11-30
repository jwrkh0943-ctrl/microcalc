/* MicroCalc shared helpers — theme, number formatting, input binding. */
(function () {
  'use strict';

  var STORE_KEY = 'mc-theme';
  var root = document.documentElement;

  function applyTheme(mode) {
    root.setAttribute('data-theme', mode);
    var btn = document.querySelector('.theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('title', mode === 'dark' ? 'Light mode' : 'Dark mode');
    }
  }

  var saved = null;
  try { saved = localStorage.getItem(STORE_KEY); } catch (e) {}
  var initial = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(initial);

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme(root.getAttribute('data-theme') || initial);
    var btn = document.querySelector('.theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(STORE_KEY, next); } catch (e) {}
      });
    }
    var y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
    // Mark current nav item
    var here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === here) a.setAttribute('aria-current', 'page');
    });
  });

  var usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  var plain2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function fmt(n, opts) {
    opts = opts || {};
    if (!isFinite(n)) return '—';
    if (opts.round) return usd0.format(n);
    var s = usd.format(n);
    if (opts.sign && n > 0) s = '+' + s;
    return s;
  }
  function fmtNum(n, dec) {
    if (!isFinite(n)) return '—';
    if (dec === 0) return plain.format(n);
    return plain2.format(n);
  }
  function fmtInt(n) { return isFinite(n) ? new Intl.NumberFormat('en-US').format(Math.round(n)) : '—'; }
  function pct(n, dec) {
    if (!isFinite(n)) return '—';
    dec = dec == null ? 1 : dec;
    return (n * 100).toFixed(dec) + '%';
  }
  function num(id) {
    var el = typeof id === 'string' ? document.getElementById(id) : id;
    if (!el) return 0;
    var v = parseFloat(String(el.value).replace(/,/g, ''));
    return isFinite(v) ? v : 0;
  }
  function raw(id) {
    var el = document.getElementById(id);
    return el ? String(el.value).trim() : '';
  }
  function checked(id) {
    var el = document.getElementById(id);
    return !!(el && el.checked);
  }
  function setText(id, value) {
    var el = document.getElementById(id);
    if (el && el.textContent !== value) el.textContent = value;
  }
  function setClass(id, cls, on) {
    var el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle(cls, !!on);
  }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  /* Recalculate on any input inside the calculator, but only for known fields. */
  function watch(ids, fn) {
    var run = function () { try { fn(); } catch (e) { console && console.warn && console.warn(e); } };
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });
    run();
    return run;
  }

  /* Preset buttons: <button class="chip" data-preset="name">, handled by page scripts. */
  function bindPresets(map, apply, activeClassTargets) {
    document.querySelectorAll('[data-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-preset');
        if (!map[key]) return;
        apply(map[key], key);
        document.querySelectorAll('[data-preset]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
      });
    });
  }

  /* Keep the mobile summary bar in sync with the headline number. */
  function mobileBar(valueElId, label) {
    var v = document.getElementById(valueElId);
    var bar = document.querySelector('.mobile-bar');
    if (!v || !bar) return;
    var out = bar.querySelector('.mb-val');
    var lab = bar.querySelector('.mb-label');
    if (out) out.textContent = v.textContent;
    if (lab && label) lab.textContent = label;
  }

  window.MC = {
    fmt: fmt, fmtNum: fmtNum, fmtInt: fmtInt, pct: pct,
    num: num, raw: raw, checked: checked, setText: setText, setClass: setClass,
    clamp: clamp, watch: watch, bindPresets: bindPresets, mobileBar: mobileBar
  };
})();

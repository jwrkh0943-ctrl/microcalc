/* TikTok coins / gifts → diamonds → USD */
(function () {
  'use strict';
  var M = window.MC;

  var ids = ['coins', 'ratio', 'rewards', 'coinPrice', 'target'];

  var presets = {
    rose: { coins: 1000, ratio: '1', rewards: 50, coinPrice: 0.0105 },
    lion: { coins: 29999, ratio: '1', rewards: 50, coinPrice: 0.0105 },
    night: { coins: 100000, ratio: '1', rewards: 53, coinPrice: 0.0151 }
  };

  function calc() {
    var coins = Math.max(0, M.num('coins'));
    var ratio = parseFloat(document.getElementById('ratio').value) || 1;
    var rewards = M.clamp(M.num('rewards'), 0, 100);
    var coinPrice = Math.max(0, M.num('coinPrice'));
    var target = Math.max(0, M.num('target'));

    var dv = 0.01 * rewards / 100;            // dollar value of one diamond
    var diamonds = coins * ratio;
    var pay = diamonds * dv;
    var face = coins * 0.01;
    var viewer = coins * coinPrice;
    var share = viewer > 0 ? pay / viewer : 0;

    var dvEl = document.getElementById('diamondValue');
    if (dvEl) dvEl.value = '$' + dv.toFixed(4);

    document.getElementById('outPay').textContent = M.fmt(pay);
    document.getElementById('outSub').innerHTML = diamonds > 0
      ? 'from <b>' + M.fmtInt(diamonds) + '</b> diamonds · ' + M.pct(share, 0) + ' of what viewers paid'
      : 'enter the coins your gifts were worth';

    document.getElementById('rowFace').textContent = M.fmt(face);
    document.getElementById('rowDia').textContent = M.fmtInt(diamonds);
    document.getElementById('rowViewer').textContent = M.fmt(viewer);

    document.getElementById('mShare').textContent = viewer > 0 ? M.pct(share, 1) : '—';
    document.getElementById('mPer1k').textContent = M.fmt(1000 * ratio * dv);

    var diaTarget = dv > 0 ? target / dv : NaN;
    var coinTarget = ratio > 0 ? diaTarget / ratio : NaN;
    document.getElementById('mDiaTarget').textContent = isFinite(diaTarget) ? M.fmtInt(diaTarget) : '—';
    document.getElementById('mCoinTarget').textContent = isFinite(coinTarget) ? M.fmtInt(coinTarget) : '—';

    // Both models side by side, plus this scenario highlighted
    function line(label, r, cls) {
      var d = coins * r;
      var p = d * dv;
      return '<tr' + (cls ? ' class="hl"' : '') + '><td>' + label + '</td><td>' + M.fmtInt(d) + '</td><td>' + M.fmt(p) +
        '</td><td>' + M.fmt(viewer) + '</td><td>' + (viewer > 0 ? M.pct(p / viewer, 1) : '—') + '</td></tr>';
    }
    var html = '';
    html += line('1 coin → 1 diamond', 1, ratio === 1);
    html += line('2 coins → 1 diamond', 0.5, ratio === 0.5);
    document.getElementById('bdBody').innerHTML = html;

    M.mobileBar('outPay', 'Creator payout');
  }

  document.querySelectorAll('[data-coinprice]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById('coinPrice');
      if (el) el.value = btn.getAttribute('data-coinprice');
      calc();
      document.querySelectorAll('[data-coinprice]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });

  var run = M.watch(ids, calc);
  M.bindPresets(presets, function (p) {
    Object.keys(p).forEach(function (k) {
      var el = document.getElementById(k);
      if (el) el.value = p[k];
    });
    run();
  });
})();

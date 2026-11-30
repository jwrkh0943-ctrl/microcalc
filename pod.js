/* Print-on-demand profit, CPA and ROAS */
(function () {
  'use strict';
  var M = window.MC;

  var ids = ['price', 'shipCharge', 'baseCost', 'shipCost', 'feePct', 'feeFlat', 'cpa', 'orders', 'targetProfit'];

  var presets = {
    tee: { price: 29.99, shipCharge: 4.99, baseCost: 13.75, shipCost: 4.79, feePct: 9.5, feeFlat: 0.30, cpa: 8 },
    hoodie: { price: 49.99, shipCharge: 5.99, baseCost: 24.50, shipCost: 5.79, feePct: 9.5, feeFlat: 0.30, cpa: 12 },
    mug: { price: 18.99, shipCharge: 4.49, baseCost: 7.95, shipCost: 4.29, feePct: 9.5, feeFlat: 0.30, cpa: 5 }
  };

  function calc() {
    var price = M.num('price');
    var ship = M.num('shipCharge');
    var baseCost = M.num('baseCost');
    var shipCost = M.num('shipCost');
    var feePct = M.num('feePct') / 100;
    var feeFlat = M.num('feeFlat');
    var cpa = M.num('cpa');
    var orders = M.num('orders');
    var target = M.num('targetProfit');

    var revenue = price + ship;
    var fees = revenue * feePct + feeFlat;
    var contribution = revenue - fees - baseCost - shipCost;
    var net = contribution - cpa;
    var margin = revenue > 0 ? net / revenue : 0;

    var beRoas = contribution > 0 ? revenue / contribution : NaN;
    var reqRoas = (contribution - target) > 0 ? revenue / (contribution - target) : NaN;

    var hero = document.getElementById('outNet');
    hero.textContent = M.fmt(net);
    hero.classList.toggle('neg', net < 0);
    document.getElementById('outSub').innerHTML = net < 0
      ? 'losing <b>' + M.fmt(Math.abs(net)) + '</b> on every order at this ad cost'
      : 'after every cost · <b>' + M.pct(margin) + '</b> net margin';

    document.getElementById('rowRev').textContent = M.fmt(revenue);
    document.getElementById('rowCost').textContent = '−' + M.fmt(baseCost + shipCost);
    document.getElementById('rowFee').textContent = '−' + M.fmt(fees);
    document.getElementById('rowAd').textContent = '−' + M.fmt(cpa);

    document.getElementById('mMargin').textContent = revenue > 0 ? M.pct(margin) : '—';
    document.getElementById('mMaxCpa').textContent = contribution > 0 ? M.fmt(contribution) : 'none';
    document.getElementById('mBeRoas').textContent = isFinite(beRoas) && beRoas > 0 ? beRoas.toFixed(2) + '×' : 'n/a';
    document.getElementById('mMonthly').textContent = orders > 0 ? M.fmt(net * orders, { round: Math.abs(net * orders) >= 1000 }) : '—';

    var note = document.getElementById('roasNote');
    if (isFinite(reqRoas) && reqRoas > 0) {
      note.innerHTML = 'Required ROAS for ' + M.fmt(target) + ' profit per order: <b style="color:var(--panel-text)">' +
        reqRoas.toFixed(2) + '×</b> · max CPA <b style="color:var(--panel-text)">' + M.fmt(contribution - target) + '</b>';
    } else {
      note.innerHTML = 'A ' + M.fmt(target) + ' profit target is above your ' + M.fmt(contribution) +
        ' contribution — no ROAS can reach it. Raise the price or cut the cost.';
    }

    // ROAS ladder
    var levels = [1, 1.5, 2, 2.5, 3, 4, 5];
    var rows = levels.map(function (r) {
      var spend = revenue / r;
      var p = contribution - spend;
      var mg = revenue > 0 ? p / revenue : 0;
      var current = Math.abs(spend - cpa) < 0.51;
      return '<tr' + (current ? ' class="hl"' : '') + '><td>' + r.toFixed(1) + '×</td><td>' + M.fmt(spend) + '</td><td' +
        (p < 0 ? ' style="color:var(--bad)"' : '') + '>' + M.fmt(p) + '</td><td>' + M.pct(mg) + '</td><td>' +
        M.fmt(p * orders, { round: Math.abs(p * orders) >= 1000 }) + '</td></tr>';
    }).join('');
    document.getElementById('ladderBody').innerHTML = rows;

    M.mobileBar('outNet', 'Profit per order');
  }

  var run = M.watch(ids, calc);
  M.bindPresets(presets, function (p) {
    Object.keys(p).forEach(function (k) {
      var el = document.getElementById(k);
      if (el) el.value = p[k];
    });
    run();
  });
})();

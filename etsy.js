/* Etsy fee & profit calculator */
(function () {
  'use strict';
  var M = window.MC;

  var ids = ['price', 'shipCharge', 'cogs', 'shipCost', 'tax', 'txnRate', 'procRate', 'procFlat',
    'offsite', 'inclListing', 'inclConv', 'salesPerMonth'];

  var presets = {
    digital: { price: 8, shipCharge: 0, cogs: 0, shipCost: 0, tax: 0, offsite: '0' },
    mug: { price: 32, shipCharge: 5, cogs: 9, shipCost: 5.5, tax: 0, offsite: '0' },
    jacket: { price: 65, shipCharge: 8, cogs: 28, shipCost: 9.5, tax: 0, offsite: '0' }
  };

  function calc() {
    var price = M.num('price');
    var ship = M.num('shipCharge');
    var cogs = M.num('cogs');
    var shipCost = M.num('shipCost');
    var tax = M.num('tax');
    var txnR = M.num('txnRate') / 100;
    var procR = M.num('procRate') / 100;
    var procF = M.num('procFlat');
    var offsiteEl = document.getElementById('offsite');
    var offsiteR = parseFloat(offsiteEl.value) / 100;
    var listing = M.checked('inclListing') ? 0.20 : 0;
    var convR = M.checked('inclConv') ? 0.025 : 0;
    var sales = M.num('salesPerMonth');

    var order = price + ship;
    var txn = txnR * order;
    var offsiteFee = Math.min(offsiteR * order, 100);
    var proc = procR * (order + tax) + procF;
    var conv = convR * order;
    var fees = txn + offsiteFee + proc + listing + conv;
    var profit = order - fees - cogs - shipCost;
    var margin = order > 0 ? profit / order : 0;
    var feePct = order > 0 ? fees / order : 0;

    var v = txnR + procR + offsiteR + convR;
    var fixed = procF + listing + procR * tax;
    var be = v < 1 ? (fixed + cogs + shipCost) / (1 - v) - ship : NaN;

    var neg = profit < 0;
    var hero = document.getElementById('outProfit');
    hero.textContent = M.fmt(profit);
    hero.classList.toggle('neg', neg);
    document.getElementById('outSub').innerHTML = neg
      ? 'a loss on every sale — raise the price or cut the cost'
      : 'per sale · <b>' + M.pct(margin) + '</b> of what the buyer pays';
    document.getElementById('rowOrder').textContent = M.fmt(order);
    document.getElementById('rowFees').textContent = '−' + M.fmt(fees);
    document.getElementById('rowCost').textContent = '−' + M.fmt(cogs + shipCost);

    document.getElementById('mMargin').textContent = order > 0 ? M.pct(margin) : '—';
    document.getElementById('mFeePct').textContent = order > 0 ? M.pct(feePct) : '—';
    document.getElementById('mBreakeven').textContent = isFinite(be) && be > 0 ? M.fmt(be) : (isFinite(be) ? '$0.00' : 'n/a');
    document.getElementById('mMonthly').textContent = sales > 0 ? M.fmt(profit * sales, { round: Math.abs(profit * sales) >= 1000 }) : '—';

    document.getElementById('alertBox').classList.toggle('show', v >= 1);

    // Fee breakdown table
    var rows = [
      ['Item price', 'buyer pays', price, 1],
      ['Shipping charged', 'buyer pays', ship, 1],
      ['Transaction fee', (M.num('txnRate')).toFixed(1) + '% of ' + M.fmt(order), -txn, 1],
      ['Payment processing', (M.num('procRate')).toFixed(1) + '% of ' + M.fmt(order + tax) + ' + ' + M.fmt(procF), -proc, 1],
      ['Offsite Ads', offsiteR > 0 ? (offsiteR * 100).toFixed(0) + '% of order (cap $100)' : 'not this order', -offsiteFee, 1],
      ['Listing fee', listing > 0 ? '$0.20 per listing' : 'excluded', -listing, 1],
      ['Currency conversion', convR > 0 ? '2.5% of order' : 'excluded', -conv, 1],
      ['Item cost', 'your materials + labor', -cogs, 1],
      ['Shipping label', 'your postage', -shipCost, 1]
    ];
    var html = rows.map(function (r) {
      var pctOf = order > 0 ? (Math.abs(r[2]) / order) : 0;
      var amountCls = r[2] < 0 ? ' style="color:var(--bad)"' : '';
      return '<tr><td>' + r[0] + '</td><td style="font-family:var(--font);color:var(--muted)">' + r[1] +
        '</td><td' + amountCls + '>' + M.fmt(r[2]) + '</td><td>' + M.pct(pctOf) + '</td></tr>';
    }).join('');
    html += '<tr class="hl"><td>Net profit</td><td style="font-family:var(--font)">after all fees &amp; costs</td><td>' +
      M.fmt(profit) + '</td><td>' + M.pct(margin) + '</td></tr>';
    document.getElementById('bdBody').innerHTML = html;

    // Price ladder
    var ladder = [0.8, 0.9, 1, 1.1, 1.2].map(function (mult) {
      var p = Math.round(price * mult * 100) / 100;
      var o = p + ship;
      var f = txnR * o + Math.min(offsiteR * o, 100) + procR * (o + tax) + procF + listing + convR * o;
      var pr = o - f - cogs - shipCost;
      var mg = o > 0 ? pr / o : 0;
      var cls = mult === 1 ? ' class="hl"' : '';
      return '<tr' + cls + '><td>' + M.fmt(p) + '</td><td>' + M.fmt(f) + '</td><td' +
        (pr < 0 ? ' style="color:var(--bad)"' : '') + '>' + M.fmt(pr) + '</td><td>' + M.pct(mg) + '</td></tr>';
    }).join('');
    document.getElementById('ladderBody').innerHTML = ladder;

    M.mobileBar('outProfit', 'Profit per sale');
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

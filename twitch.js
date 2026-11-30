/* Twitch bits, subs and Prime payout calculator */
(function () {
  'use strict';
  var M = window.MC;

  var ids = ['bits', 'primeSubs', 't1', 't2', 't3', 'split', 'p1', 'p2', 'p3', 'primeValue', 'bitpack'];

  var presets = {
    affiliate: { bits: 1000, primeSubs: 5, t1: 20, t2: 0, t3: 0, split: '0.5' },
    growing: { bits: 5000, primeSubs: 20, t1: 120, t2: 10, t3: 0, split: '0.6' },
    partner: { bits: 25000, primeSubs: 100, t1: 600, t2: 60, t3: 15, split: '0.7' }
  };

  function calc() {
    var bits = Math.max(0, M.num('bits'));
    var primeSubs = Math.max(0, M.num('primeSubs'));
    var t1 = Math.max(0, M.num('t1'));
    var t2 = Math.max(0, M.num('t2'));
    var t3 = Math.max(0, M.num('t3'));
    var split = parseFloat(document.getElementById('split').value) || 0.5;
    var p1 = M.num('p1'), p2 = M.num('p2'), p3 = M.num('p3');
    var primeValue = M.num('primeValue');
    var bitpack = M.num('bitpack');

    var bitsPay = bits * 0.01;
    var t1Pay = t1 * p1 * split;
    var t2Pay = t2 * p2 * split;
    var t3Pay = t3 * p3 * split;
    var subsPay = t1Pay + t2Pay + t3Pay;
    var primePay = primeSubs * primeValue;
    var total = bitsPay + subsPay + primePay;

    var bitsViewer = bits / 100 * bitpack;
    var subsViewer = t1 * p1 + t2 * p2 + t3 * p3;
    var viewers = bitsViewer + subsViewer;
    var share = viewers > 0 ? (bitsPay + subsPay) / viewers : 0;
    var subCount = t1 + t2 + t3;

    document.getElementById('outTotal').textContent = M.fmt(total);
    document.getElementById('outSub').innerHTML =
      'per month · <b>' + M.fmt(total * 12, { round: total * 12 >= 1000 }) + '</b> a year · ' +
      subCount + ' paying subs';

    document.getElementById('rowBits').textContent = M.fmt(bitsPay);
    document.getElementById('rowSubs').textContent = M.fmt(subsPay);
    document.getElementById('rowPrime').textContent = M.fmt(primePay);
    document.getElementById('mYear').textContent = M.fmt(total * 12, { round: total * 12 >= 1000 });
    document.getElementById('mT1').textContent = M.fmt(p1 * split);
    document.getElementById('mSpend').textContent = M.fmt(viewers, { round: viewers >= 1000 });
    document.getElementById('mShare').textContent = viewers > 0 ? M.pct(share, 0) : '—';

    // Breakdown
    function row(name, units, paid, pay, pctBase) {
      var p = pctBase > 0 ? pay / pctBase : 0;
      return '<tr><td>' + name + '</td><td>' + units + '</td><td>' + paid + '</td><td>' + M.fmt(pay) +
        '</td><td>' + (pctBase > 0 ? M.pct(p, 0) : '—') + '</td></tr>';
    }
    var html = '';
    html += row('Bits', M.fmtInt(bits) + ' bits', M.fmt(bitsViewer), bitsPay, bitsViewer);
    if (t1 > 0) html += row('Tier 1 subs', t1 + ' × ' + M.fmt(p1), M.fmt(t1 * p1), t1Pay, t1 * p1);
    if (t2 > 0) html += row('Tier 2 subs', t2 + ' × ' + M.fmt(p2), M.fmt(t2 * p2), t2Pay, t2 * p2);
    if (t3 > 0) html += row('Tier 3 subs', t3 + ' × ' + M.fmt(p3), M.fmt(t3 * p3), t3Pay, t3 * p3);
    if (primeSubs > 0) html += '<tr><td>Prime subs</td><td>' + primeSubs + ' subs</td><td style="font-family:var(--font);color:var(--muted)">via Amazon Prime</td><td>' + M.fmt(primePay) + '</td><td>—</td></tr>';
    html += '<tr class="hl"><td>Total</td><td>' + M.fmtInt(bits) + ' bits · ' + subCount + ' subs</td><td>' + M.fmt(viewers) +
      '</td><td>' + M.fmt(total) + '</td><td>' + (viewers > 0 ? M.pct(share, 0) : '—') + '</td></tr>';
    document.getElementById('bdBody').innerHTML = html;

    M.mobileBar('outTotal', 'Monthly payout');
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

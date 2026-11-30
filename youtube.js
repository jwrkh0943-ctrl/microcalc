/* YouTube Shorts vs long-form RPM */
(function () {
  'use strict';
  var M = window.MC;

  var ids = ['shortsViews', 'shortsRpm', 'longViews', 'longRpm', 'cpm', 'adShare'];

  var presets = {
    us: { shortsViews: 500000, shortsRpm: 0.33, longViews: 20000, longRpm: 3.00 },
    global: { shortsViews: 1500000, shortsRpm: 0.10, longViews: 30000, longRpm: 1.80 },
    gaming: { shortsViews: 800000, shortsRpm: 0.17, longViews: 40000, longRpm: 2.05 },
    edu: { shortsViews: 300000, shortsRpm: 0.15, longViews: 12000, longRpm: 10.22 }
  };

  function calc() {
    var sv = Math.max(0, M.num('shortsViews'));
    var sr = Math.max(0, M.num('shortsRpm'));
    var lv = Math.max(0, M.num('longViews'));
    var lr = Math.max(0, M.num('longRpm'));

    var shortsRev = sv / 1000 * sr;
    var longRev = lv / 1000 * lr;
    var total = shortsRev + longRev;
    var viewShare = (sv + lv) > 0 ? sv / (sv + lv) : 0;
    var gap = sr > 0 ? lr / sr : NaN;
    var equiv = sr > 0 ? 1000 * lr / sr : NaN;

    document.getElementById('outTotal').textContent = M.fmt(total);
    document.getElementById('outSub').innerHTML = 'Shorts + long-form · <b>' +
      M.fmt(total * 12, { round: total * 12 >= 1000 }) + '</b> a year at this pace';

    document.getElementById('rowShorts').textContent = M.fmt(shortsRev);
    document.getElementById('rowLong').textContent = M.fmt(longRev);
    document.getElementById('rowViewShare').textContent = viewShare > 0 ? M.pct(viewShare, 0) : '—';

    document.getElementById('mGap').textContent = isFinite(gap) ? gap.toFixed(1) + '×' : '—';
    document.getElementById('mEquiv').textContent = isFinite(equiv) ? M.fmtInt(equiv) + ' views' : '—';
    document.getElementById('mPer1mS').textContent = M.fmt(sr * 1000, { round: sr * 1000 >= 1000 });
    document.getElementById('mPer1mL').textContent = M.fmt(lr * 1000, { round: lr * 1000 >= 1000 });

    var verdict = document.getElementById('verdict');
    if (sr > 0 && lr > 0) {
      verdict.innerHTML = 'Long-form is worth <b style="color:var(--panel-text)">' + gap.toFixed(1) +
        '×</b> more per view. To match your long-form revenue, Shorts would need <b style="color:var(--panel-text)">' +
        M.fmtInt(longRev / sr * 1000) + '</b> views this month.';
    } else {
      verdict.textContent = 'Enter both RPMs to compare the formats.';
    }

    var cpm = M.num('cpm');
    var adShare = M.clamp(M.num('adShare'), 0, 100) / 100;
    var estRpm = cpm * adShare * 0.55;
    var out = document.getElementById('cpmOut');
    if (out) out.textContent = 'estimated long-form RPM $' + estRpm.toFixed(2);
  }

  var run = M.watch(ids, calc);

  var useBtn = document.getElementById('useRpm');
  if (useBtn) {
    useBtn.addEventListener('click', function () {
      var cpm = M.num('cpm');
      var adShare = M.clamp(M.num('adShare'), 0, 100) / 100;
      var el = document.getElementById('longRpm');
      if (el) el.value = (cpm * adShare * 0.55).toFixed(2);
      run();
    });
  }

  M.bindPresets(presets, function (p) {
    Object.keys(p).forEach(function (k) {
      var el = document.getElementById(k);
      if (el) el.value = p[k];
    });
    run();
  });
})();

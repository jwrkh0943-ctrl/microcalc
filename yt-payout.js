/* YouTube Shorts payout to bank — views in, net KRW out. */
(function () {
  'use strict';
  var M = window.MC;

  var state = { share: 0.45, type: 'shorts' };

  var krw = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'KRW', maximumFractionDigits: 0 });

  var ids = ['views', 'rpm', 'perShort', 'perMonth', 'cpm', 'adShare',
    'usShare', 'whRate', 'localRate', 'fixedFee', 'midFee', 'pctFee',
    'spread', 'fxRate', 'balance'];

  function fKRW(n) {
    if (!isFinite(n)) return '—';
    return krw.format(Math.round(n)).replace('-', '−');
  }
  function fDeduct(n) {
    if (!isFinite(n)) return '—';
    if (Math.abs(n) < 0.005) return '$0.00';
    return '−' + fUSD(Math.abs(n));
  }
  function fUSD(n) {
    if (!isFinite(n)) return '—';
    var sign = n < 0 ? '−$' : '$';
    return sign + Math.abs(n).toFixed(2);
  }
  function fUSDshort(n) {
    if (!isFinite(n)) return '—';
    if (Math.abs(n) >= 1000) return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
    return fUSD(n);
  }

  /* ---------- the money path ---------- */
  function compute(views) {
    if (!(views > 0)) {
      return { views: 0, rpm: 0, share: state.share, gross: 0, platform: 0, creator: 0, usTax: 0, localTax: 0,
        beforeBank: 0, fees: 0, fxCost: 0, netUSD: 0, netKRW: 0, per1kUSD: NaN, per1kKRW: NaN,
        fixed: 0, pct: 0, spread: 0, fx: 0, usShare: 0, wh: 0, local: 0 };
    }
    var rpm = Math.max(0, M.num('rpm'));
    var share = state.share;
    var usShare = M.clamp(M.num('usShare'), 0, 100) / 100;
    var wh = M.clamp(M.num('whRate'), 0, 40) / 100;
    var local = M.clamp(M.num('localRate'), 0, 60) / 100;
    var fixed = Math.max(0, M.num('fixedFee')) + Math.max(0, M.num('midFee'));
    var pct = M.clamp(M.num('pctFee'), 0, 10) / 100;
    var spread = M.clamp(M.num('spread'), 0, 10) / 100;
    var fx = Math.max(0, M.num('fxRate'));

    var creator = views / 1000 * rpm;
    var gross = share > 0 ? creator / share : 0;
    var platform = gross - creator;
    var usTax = creator * usShare * wh;
    var afterUs = creator - usTax;
    var localTax = afterUs * local;
    var beforeBank = afterUs - localTax;
    var fees = fixed + beforeBank * pct;
    var afterBank = beforeBank - fees;
    var fxCost = afterBank * spread;
    var netUSD = afterBank - fxCost;
    var netKRW = netUSD * fx;

    return {
      views: views, rpm: rpm, share: share, gross: gross, platform: platform, creator: creator,
      usTax: usTax, localTax: localTax, beforeBank: beforeBank, fees: fees,
      fxCost: fxCost, netUSD: netUSD, netKRW: netKRW,
      per1kUSD: views > 0 ? netUSD / views * 1000 : NaN,
      per1kKRW: views > 0 ? netKRW / views * 1000 : NaN,
      fixed: fixed, pct: pct, spread: spread, fx: fx,
      usShare: usShare, wh: wh, local: local
    };
  }

  function calc() {
    var views = Math.max(0, M.num('views'));
    var r = compute(views);

    var netPerView = r.views > 0 ? r.beforeBank / r.views : 0;
    var minUSD = r.fixed / Math.max(1e-9, 1 - r.pct);
    var beViews = netPerView > 0 ? minUSD / netPerView : NaN;

    document.getElementById('outNetKRW').textContent = fKRW(r.netKRW);
    document.getElementById('outNetSub').innerHTML = r.views > 0
      ? (r.netUSD < 0
        ? 'the wire fee is bigger than this payout — AdSense would roll the balance over'
        : 'from ' + M.fmtInt(r.views) + ' views · ' + fUSD(r.netUSD) + ' net')
      : 'Enter your monthly views';

    document.getElementById('rGross').textContent = fUSD(r.gross);
    document.getElementById('rPlatform').textContent = fDeduct(r.platform);
    document.getElementById('rShareLbl').textContent = (state.share * 100).toFixed(0) + '%';
    document.getElementById('rCreator').textContent = fUSD(r.creator);
    document.getElementById('rTaxUS').textContent = fDeduct(r.usTax);
    document.getElementById('rTaxLocal').textContent = fDeduct(r.localTax);
    document.getElementById('rBank').textContent = fDeduct(r.fees);
    document.getElementById('rFx').textContent = fDeduct(r.fxCost);
    document.getElementById('rNetUSD').textContent = fUSD(r.netUSD);

    document.getElementById('mPer1kKRW').textContent = isFinite(r.per1kKRW) ? fKRW(r.per1kKRW) : '—';
    document.getElementById('mPer1kUSD').textContent = isFinite(r.per1kUSD) ? fUSD(r.per1kUSD) : '—';
    document.getElementById('mKeep').textContent = r.rpm > 0 && isFinite(r.per1kUSD)
      ? Math.max(0, r.per1kUSD / r.rpm * 100).toFixed(0) + '%' : '—';

    /* $100 threshold */
    var balance = Math.max(0, M.num('balance'));
    var monthly = Math.max(0, r.beforeBank);
    var need = Math.max(0, 100 - balance);
    var mEl = document.getElementById('mThreshold');
    if (balance >= 100) {
      mEl.textContent = 'met';
    } else if (monthly <= 0) {
      mEl.textContent = '—';
    } else if (need / monthly <= 1.0001) {
      mEl.textContent = 'this month';
    } else {
      mEl.textContent = (need / monthly).toFixed(1) + ' mo';
    }

    /* verdict */
    var v = document.getElementById('verdict');
    if (r.views <= 0 || r.rpm <= 0) {
      v.textContent = 'Enter views and an RPM to see the payout path.';
    } else if (r.netUSD <= 0) {
      v.textContent = 'At these settings the fixed fees are larger than the payout. You need about ' +
        (isFinite(beViews) ? M.fmtInt(Math.ceil(beViews)) + ' views' : 'more views') +
        ' just to clear them — or let the AdSense balance roll over to the next month.';
    } else {
      var costPct = r.netUSD > 0 ? (1 - r.netUSD / r.beforeBank) * 100 : 0;
      v.innerHTML = 'Getting paid costs <b style="color:#fff">' + costPct.toFixed(1) +
        '%</b> of the payout: ' + fKRW(r.netKRW) + ' arrives of the ' + fUSD(r.beforeBank) +
        ' credited to AdSense. That is ' + fKRW(r.per1kKRW) + ' per 1,000 views.';
    }

    /* waterfall */
    document.getElementById('wfGross').textContent = fUSDshort(r.gross);
    document.getElementById('wfPlatform').textContent = '−' + fUSDshort(Math.abs(r.platform));
    document.getElementById('wfCreator').textContent = fUSDshort(r.creator);
    document.getElementById('wfTaxUS').textContent = '−' + fUSDshort(Math.abs(r.usTax));
    document.getElementById('wfBank').textContent = '−' + fUSDshort(Math.abs(r.fees));
    document.getElementById('wfFx').textContent = '−' + fUSDshort(Math.abs(r.fxCost));
    document.getElementById('wfNet').textContent = fKRW(r.netKRW);
    var pctOfGross = r.gross > 0 ? Math.max(0, Math.min(100, r.netUSD / r.gross * 100)) : 0;
    document.getElementById('wfBar').style.width = pctOfGross.toFixed(1) + '%';
    document.getElementById('wfNote').textContent = 'The bar is what reaches your account as a share of the gross ad revenue behind your views: ' + pctOfGross.toFixed(1) + '%.';

    /* break-even */
    document.getElementById('beViews').textContent = r.fixed <= 0.005 ? 'no fixed fee'
      : (isFinite(beViews) ? M.fmtInt(Math.ceil(beViews)) + ' views' : '—');

    var rpmBe = (r.views > 0 && r.share > 0)
      ? minUSD * 1000 / (r.views * (1 - r.usShare * r.wh) * (1 - r.local))
      : NaN;
    document.getElementById('beRpm').textContent = isFinite(rpmBe) ? '$' + rpmBe.toFixed(2) + ' RPM' : '—';
    document.getElementById('beRev').textContent = fUSD(minUSD);
    var beTh = document.getElementById('beThreshold');
    if (beTh) {
      var remaining = Math.max(0, 100 - Math.max(0, M.num('balance')));
      if (remaining <= 0) beTh.textContent = 'met';
      else if (monthly <= 0) beTh.textContent = fUSD(remaining);
      else beTh.textContent = fUSD(remaining) + ' · ' + (remaining / monthly).toFixed(1) + ' mo';
    }
    document.getElementById('beCost').textContent = r.netUSD > 0
      ? ((1 - r.netUSD / r.beforeBank) * 100).toFixed(1) + '%'
      : '—';

    /* worth table */
    var steps = [10000, 100000, 500000, 1000000, 5000000, 10000000];
    var body = document.getElementById('worthBody');
    var html = '';
    steps.forEach(function (s) {
      var x = compute(s);
      var hl = (views > 0 && Math.abs(Math.log(s / views)) < 0.0001) ? ' class="hl"' : '';
      html += '<tr' + hl + '><td>' + M.fmtInt(s) + '</td><td>' + fUSDshort(x.creator) +
        '</td><td>' + fUSDshort(x.netUSD) + '</td><td>' + fKRW(x.netKRW) + '</td></tr>';
    });
    body.innerHTML = html;

    /* mobile bar */
    var bar = document.querySelector('.mobile-bar');
    if (bar) {
      var out = bar.querySelector('.mb-val');
      if (out) out.textContent = fKRW(r.netKRW);
    }

    /* mix + uploads helpers */
    updateMix();
    updateUpload();
    updateCpm();
  }

  /* ---------- helpers that only set values ---------- */
  function updateMix() {
    var shares = document.querySelectorAll('.mix-share');
    var rpms = document.querySelectorAll('.mix-rpm');
    var total = 0, weighted = 0;
    for (var i = 0; i < shares.length; i++) {
      var s = Math.max(0, parseFloat(shares[i].value) || 0);
      var rr = Math.max(0, parseFloat(rpms[i].value) || 0);
      total += s;
      weighted += s * rr;
    }
    var blended = total > 0 ? weighted / total : 0;
    var out = document.getElementById('mixOut');
    if (out) out.textContent = '$' + blended.toFixed(3) + ' per 1,000 views' + (total !== 100 && total > 0 ? ' (shares total ' + total.toFixed(0) + '%)' : '');
    return blended;
  }

  function updateUpload() {
    var total = Math.max(0, M.num('perShort')) * Math.max(0, M.num('perMonth'));
    var el = document.getElementById('uploadTotal');
    if (el) el.textContent = M.fmtInt(total);
    return total;
  }

  function updateCpm() {
    var cpm = Math.max(0, M.num('cpm'));
    var ad = M.clamp(M.num('adShare'), 0, 100) / 100;
    var implied = cpm * ad * state.share;
    var el = document.getElementById('cpmOut');
    if (el) el.textContent = '$' + implied.toFixed(2) + ' per 1,000 views';
    return implied;
  }

  /* ---------- wiring ---------- */
  var run = M.watch(ids, calc);

  var mixInputs = document.querySelectorAll('.mix-share, .mix-rpm');
  for (var i = 0; i < mixInputs.length; i++) {
    mixInputs[i].addEventListener('input', function () { updateMix(); });
  }

  document.querySelectorAll('[data-type]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var t = btn.getAttribute('data-type');
      state.type = t;
      state.share = t === 'long' ? 0.55 : 0.45;
      document.querySelectorAll('[data-type]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      run();
    });
  });

  document.querySelectorAll('[data-wh]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById('whRate');
      if (el) el.value = btn.getAttribute('data-wh');
      run();
    });
  });

  document.querySelectorAll('[data-local]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById('localRate');
      if (el) el.value = btn.getAttribute('data-local');
      run();
    });
  });

  document.querySelectorAll('[data-spread]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var el = document.getElementById('spread');
      if (el) el.value = btn.getAttribute('data-spread');
      run();
    });
  });

  var useCpm = document.getElementById('useCpm');
  if (useCpm) useCpm.addEventListener('click', function () {
    var el = document.getElementById('rpm');
    if (el) el.value = updateCpm().toFixed(2);
    run();
  });

  var useMix = document.getElementById('useMix');
  if (useMix) useMix.addEventListener('click', function () {
    var el = document.getElementById('rpm');
    if (el) el.value = updateMix().toFixed(3);
    run();
  });

  var useUploads = document.getElementById('useUploads');
  if (useUploads) useUploads.addEventListener('click', function () {
    var el = document.getElementById('views');
    if (el) el.value = Math.round(updateUpload());
    run();
  });

  var printBtn = document.getElementById('printBtn');
  if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

  var presets = {
    'kr-shorts': { views: 1000000, rpm: 0.15, usShare: 15, whRate: 10, localRate: 3.3, spread: 1, fixedFee: 7, type: 'shorts' },
    'us-shorts': { views: 3000000, rpm: 0.30, usShare: 55, whRate: 10, localRate: 0, spread: 0.6, fixedFee: 7, type: 'shorts' },
    'kr-long': { views: 200000, rpm: 2.3, usShare: 15, whRate: 10, localRate: 3.3, spread: 1, fixedFee: 7, type: 'long' }
  };
  document.querySelectorAll('[data-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = presets[btn.getAttribute('data-preset')];
      if (!p) return;
      Object.keys(p).forEach(function (k) {
        if (k === 'type') return;
        var el = document.getElementById(k);
        if (el) el.value = p[k];
      });
      state.type = p.type;
      state.share = p.type === 'long' ? 0.55 : 0.45;
      document.querySelectorAll('[data-type]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-type') === p.type ? 'true' : 'false');
      });
      document.querySelectorAll('[data-preset]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      run();
    });
  });
})();

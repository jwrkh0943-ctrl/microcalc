/* Hub — search and category filtering */
(function () {
  'use strict';
  var search = document.getElementById('toolSearch');
  var grid = document.getElementById('toolGrid');
  var empty = document.getElementById('toolEmpty');
  var count = document.getElementById('toolCount');
  if (!grid) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll('.tool'));
  var cat = 'all';

  function apply() {
    var q = (search && search.value || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (card) {
      var text = (card.getAttribute('data-keywords') + ' ' + card.textContent).toLowerCase();
      var catOk = cat === 'all' || card.getAttribute('data-cat') === cat;
      var qOk = !q || q.split(/\s+/).every(function (w) { return text.indexOf(w) !== -1; });
      var on = catOk && qOk;
      card.classList.toggle('hidden', !on);
      if (on) shown++;
    });
    if (empty) empty.classList.toggle('show', shown === 0);
    if (count) count.textContent = shown + (shown === 1 ? ' calculator' : ' calculators');
  }

  if (search) {
    search.addEventListener('input', apply);
    search.addEventListener('search', apply);
  }
  document.querySelectorAll('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      cat = btn.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      apply();
    });
  });
  apply();
})();

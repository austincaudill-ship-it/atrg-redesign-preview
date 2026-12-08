/* ATRG redesign preview — client-side only. No network calls of any kind:
   no fetch, no XHR, no storage, no cookies, no analytics. All state is
   in-memory and dies when the page closes. */
(function () {
  'use strict';

  /* ---------- Guest / Business audience toggle ---------- */
  var toggles = document.querySelectorAll('[data-audience-toggle]');
  function setAudience(value) {
    document.body.setAttribute('data-audience', value);
    toggles.forEach(function (btn) {
      var on = btn.getAttribute('data-audience-toggle') === value;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  if (toggles.length) {
    document.body.setAttribute('data-audience', 'guest');
    toggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setAudience(btn.getAttribute('data-audience-toggle'));
      });
    });
  }

  /* ---------- Help guide search filter ---------- */
  var search = document.getElementById('guide-search');
  if (search) {
    var guides = Array.prototype.slice.call(document.querySelectorAll('.guide'));
    var empty = document.getElementById('guide-empty');
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      guides.forEach(function (g) {
        var hit = !q || g.textContent.toLowerCase().indexOf(q) !== -1;
        g.style.display = hit ? '' : 'none';
        if (hit) { shown += 1; }
      });
      if (empty) { empty.hidden = shown !== 0; }
    });
  }

  /* ---------- Reviews carousel ---------- */
  var carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.review-slide'));
    var dotsBox = carousel.querySelector('.carousel-dots');
    var current = 0;
    var timer = null;
    var reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show review ' + (i + 1) + ' of ' + slides.length);
      dot.addEventListener('click', function () { show(i); restart(); });
      dotsBox.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(dotsBox.children);

    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.classList.toggle('is-active', j === current); });
      dots.forEach(function (d, j) { d.setAttribute('aria-current', j === current ? 'true' : 'false'); });
    }
    function restart() {
      if (timer) { window.clearInterval(timer); timer = null; }
      if (!reduceMotion && slides.length > 1) {
        timer = window.setInterval(function () { show(current + 1); }, 6000);
      }
    }
    var prev = carousel.querySelector('[data-carousel-prev]');
    var next = carousel.querySelector('[data-carousel-next]');
    if (prev) { prev.addEventListener('click', function () { show(current - 1); restart(); }); }
    if (next) { next.addEventListener('click', function () { show(current + 1); restart(); }); }
    carousel.addEventListener('mouseenter', function () {
      if (timer) { window.clearInterval(timer); timer = null; }
    });
    carousel.addEventListener('mouseleave', restart);
    show(0);
    restart();
  }

  /* ---------- Estimate wizard (demo only) ---------- */
  var wizard = document.getElementById('estimate-wizard');
  if (wizard) {
    var panels = Array.prototype.slice.call(wizard.querySelectorAll('.step-panel'));
    var fill = document.getElementById('wizard-progress-fill');
    var stepLabel = document.getElementById('wizard-step-label');
    var state = { device: '', audience: 'guest', brand: '', model: '', issue: '', kind: 'repair', name: '', phone: '', email: '', address: '' };
    var step = 0;

    var sumDevice = document.getElementById('sum-device');
    var sumService = document.getElementById('sum-service');
    var sumVisit = document.getElementById('sum-visit');
    var sumBench = document.getElementById('sum-bench');
    var sumDue = document.getElementById('sum-due');

    function visitFee() { return state.audience === 'business' ? '$34.99' : '$14.99'; }
    function benchFee() { return state.audience === 'business' ? '$64.99' : '$34.99'; }
    function ooRate() { return state.audience === 'business' ? '$49.99' : '$24.99'; }

    function renderSummary() {
      if (sumDevice) { sumDevice.textContent = state.device || 'Not picked yet'; }
      if (sumService) {
        sumService.textContent = state.kind === 'oneonone'
          ? 'One-on-one help, ' + ooRate() + ' an hour'
          : (state.brand ? state.brand + (state.model ? ' ' + state.model : '') : 'Repair estimate');
      }
      if (sumVisit) { sumVisit.textContent = visitFee(); }
      if (sumBench) { sumBench.textContent = benchFee() + ' only if a bench diagnosis is needed'; }
      if (sumDue) { sumDue.textContent = 'Nothing yet — you decide after the estimate'; }
      var va = document.getElementById('wz-visit-amount');
      if (va) { va.textContent = visitFee(); }
      var ba = document.getElementById('wz-bench-amount');
      if (ba) { ba.textContent = benchFee(); }
    }

    function showStep(n, focusIt) {
      step = n;
      panels.forEach(function (p, i) { p.classList.toggle('is-active', i === n); });
      if (fill) { fill.style.width = ((n + 1) / panels.length * 100) + '%'; }
      if (stepLabel) { stepLabel.textContent = 'Step ' + (n + 1) + ' of ' + panels.length; }
      renderSummary();
      var heading = panels[n].querySelector('h2, h3');
      if (focusIt && heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
      if (focusIt) { window.scrollTo({ top: wizard.offsetTop - 120, behavior: 'auto' }); }
    }

    function pick(group, value) {
      var buttons = wizard.querySelectorAll('[data-pick-group="' + group + '"]');
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-pick-value') === value ? 'true' : 'false');
      });
    }

    wizard.querySelectorAll('[data-pick-group="device"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.device = btn.getAttribute('data-pick-value');
        pick('device', state.device);
        renderSummary();
      });
    });
    wizard.querySelectorAll('[data-pick-group="kind"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.kind = btn.getAttribute('data-pick-value');
        pick('kind', state.kind);
        renderSummary();
      });
    });
    wizard.querySelectorAll('[data-pick-group="audience"]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.audience = btn.getAttribute('data-pick-value');
        pick('audience', state.audience);
        renderSummary();
      });
    });

    ['wz-brand', 'wz-model', 'wz-issue', 'wz-name', 'wz-phone', 'wz-email', 'wz-address'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) { return; }
      el.addEventListener('input', function () {
        if (id === 'wz-brand') { state.brand = el.value; }
        if (id === 'wz-model') { state.model = el.value; }
        if (id === 'wz-issue') { state.issue = el.value; }
        if (id === 'wz-name') { state.name = el.value; }
        if (id === 'wz-phone') { state.phone = el.value; }
        if (id === 'wz-email') { state.email = el.value; }
        if (id === 'wz-address') { state.address = el.value; }
        renderSummary();
      });
    });

    wizard.querySelectorAll('[data-wizard-next]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = parseInt(btn.getAttribute('data-wizard-next'), 10);
        if (target === 1 && !state.device) {
          var note = document.getElementById('wz-device-note');
          if (note) { note.hidden = false; }
          return;
        }
        showStep(target, true);
      });
    });
    wizard.querySelectorAll('[data-wizard-back]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showStep(parseInt(btn.getAttribute('data-wizard-back'), 10), true);
      });
    });

    var form = document.getElementById('wizard-form');
    if (form) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var done = document.getElementById('wizard-done');
        if (done) {
          done.hidden = false;
          form.hidden = true;
        }
        renderSummary();
      });
    }
    var again = document.getElementById('wizard-again');
    if (again) {
      again.addEventListener('click', function () {
        state = { device: '', audience: 'guest', brand: '', model: '', issue: '', kind: 'repair', name: '', phone: '', email: '', address: '' };
        pick('device', '');
        pick('kind', 'repair');
        pick('audience', 'guest');
        wizard.querySelectorAll('input, textarea').forEach(function (el) { el.value = ''; });
        var brand = document.getElementById('wz-brand');
        if (brand) { brand.selectedIndex = 0; }
        var done = document.getElementById('wizard-done');
        if (done) { done.hidden = true; }
        if (form) { form.hidden = false; }
        showStep(0, false);
      });
    }

    showStep(0, false);
  }
})();

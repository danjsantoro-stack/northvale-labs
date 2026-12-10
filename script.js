/* Northvale Labs — site behaviour
   Vanilla JS, no dependencies. Form is a browser-only demonstration. */

(function () {
  'use strict';

  /* ---- footer year ---- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---- mobile nav ---- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---- pre-select a service from ?service= ---- */
  var params = new URLSearchParams(window.location.search);
  var preset = params.get('service');
  if (preset) {
    var map = {
      full: 'Full label compliance review',
      panel: 'Supplement Facts panel build',
      claims: 'Claim substantiation review',
      preflight: 'Print artwork preflight'
    };
    var wanted = map[preset];
    if (wanted) {
      document.querySelectorAll('input[name="service"]').forEach(function (box) {
        if (box.value === wanted) box.checked = true;
      });
    }
  }

  /* ---- validation + demo confirmation ---- */
  var form = document.getElementById('labelForm');
  if (!form) return;

  var confirmPanel = document.getElementById('confirmation');

  function errNode(fieldName) {
    return document.querySelector('.err[data-err-for="' + fieldName + '"]');
  }

  function setError(input, message) {
    var field = input.closest('.field');
    if (field) field.classList.add('is-invalid');
    var node = errNode(input.name);
    if (node) node.textContent = message;
  }

  function clearError(input) {
    var field = input.closest('.field');
    if (field) field.classList.remove('is-invalid');
    var node = errNode(input.name);
    if (node) node.textContent = '';
  }

  form.querySelectorAll('input, select, textarea').forEach(function (el) {
    el.addEventListener('input', function () { clearError(el); });
    el.addEventListener('change', function () { clearError(el); });
  });

  form.querySelectorAll('input[name="service"]').forEach(function (el) {
    el.addEventListener('change', function () {
      var node = errNode('service');
      if (node) node.textContent = '';
    });
  });

  function emailLooksValid(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function validate() {
    var problems = [];
    var firstBad = null;

    function require(input, message) {
      if (!input) return;
      if (String(input.value || '').trim() === '') {
        setError(input, message);
        problems.push(message);
        if (!firstBad) firstBad = input;
      }
    }

    ['name', 'company', 'product'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) require(el, 'This field is required.');
    });

    var email = document.getElementById('email');
    if (email) {
      if (String(email.value || '').trim() === '') {
        setError(email, 'An email address is required so we can send the quote.');
        problems.push('email');
        if (!firstBad) firstBad = email;
      } else if (!emailLooksValid(email.value.trim())) {
        setError(email, 'That does not look like a valid email address.');
        problems.push('email');
        if (!firstBad) firstBad = email;
      }
    }

    var market = document.getElementById('market');
    if (market && market.value === '') {
      setError(market, 'Choose the market this label is sold into.');
      problems.push('market');
      if (!firstBad) firstBad = market;
    }

    var services = form.querySelectorAll('input[name="service"]:checked');
    if (services.length === 0) {
      var node = errNode('service');
      if (node) node.textContent = 'Choose at least one service.';
      problems.push('service');
      if (!firstBad) firstBad = form.querySelector('input[name="service"]');
    }

    var consent = document.getElementById('consent');
    if (consent && !consent.checked) {
      var cNode = errNode('consent');
      if (cNode) cNode.textContent = 'Please acknowledge the review notice.';
      problems.push('consent');
      if (!firstBad) firstBad = consent;
    }

    return { ok: problems.length === 0, firstBad: firstBad };
  }

  function checkedServices() {
    var out = [];
    form.querySelectorAll('input[name="service"]:checked').forEach(function (box) {
      out.push(box.value);
    });
    return out;
  }

  function value(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }

  /* Deterministic-looking demo reference, generated client-side only. */
  function makeReference() {
    var stamp = Date.now().toString().slice(-5);
    return 'NL-' + stamp;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    var result = validate();
    if (!result.ok) {
      if (result.firstBad) {
        result.firstBad.focus();
        if (result.firstBad.scrollIntoView) {
          result.firstBad.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      }
      return;
    }

    var services = checkedServices();
    var fileInput = document.getElementById('files');
    var fileNames = [];
    if (fileInput && fileInput.files) {
      Array.prototype.forEach.call(fileInput.files, function (f) { fileNames.push(f.name); });
    }

    document.getElementById('refNumber').textContent = makeReference();
    document.getElementById('confirmName').textContent = value('name').split(' ')[0] || 'there';

    var rows = [
      ['Company', value('company')],
      ['Product', value('product')],
      ['SKUs', value('skus') || '1'],
      ['Dosage form', value('form') || 'Not specified'],
      ['Market', value('market')],
      ['Serving size', value('serving') || 'Not specified'],
      ['Services', services.join(', ')],
      ['Timing', value('rush')],
      ['Target date', value('launch') || 'Not specified'],
      ['Files listed', fileNames.length ? fileNames.join(', ') : 'None attached']
    ];

    var table = document.createElement('table');
    table.className = 'summary-table';
    rows.forEach(function (row) {
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.scope = 'row';
      th.textContent = row[0];
      var td = document.createElement('td');
      td.textContent = row[1];
      tr.appendChild(th);
      tr.appendChild(td);
      table.appendChild(tr);
    });

    var holder = document.getElementById('confirmSummary');
    holder.innerHTML = '';
    holder.appendChild(table);

    form.hidden = true;
    confirmPanel.hidden = false;
    confirmPanel.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });

  form.addEventListener('reset', function () {
    form.querySelectorAll('.err').forEach(function (n) { n.textContent = ''; });
    form.querySelectorAll('.is-invalid').forEach(function (n) { n.classList.remove('is-invalid'); });
  });
})();

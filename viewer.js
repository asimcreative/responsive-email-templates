// Viewer: switches template, width, colour scheme and data source.
// Settings live in the URL (?t=invoice&w=mobile&c=dark&d=dist) so a view can be shared.
(function () {
  'use strict';
  var form = document.getElementById('controls');
  var frame = document.getElementById('frame');
  var note = document.getElementById('note');
  var select = document.getElementById('template');
  var valid = Array.prototype.map.call(select.options, function (o) { return o.value; });

  function read() {
    var q = new URLSearchParams(location.search);
    return {
      t: valid.indexOf(q.get('t')) > -1 ? q.get('t') : valid[0],
      w: q.get('w') === 'mobile' ? 'mobile' : 'desktop',
      c: ['light', 'dark'].indexOf(q.get('c')) > -1 ? q.get('c') : 'system',
      d: q.get('d') === 'dist' ? 'dist' : 'preview'
    };
  }

  function setForm(s) {
    select.value = s.t;
    ['w', 'c', 'd'].forEach(function (k) {
      var input = form.querySelector('input[name="' + k + '"][value="' + s[k] + '"]');
      if (input) input.checked = true;
    });
  }

  function current() {
    var data = new FormData(form);
    return { t: data.get('t'), w: data.get('w'), c: data.get('c'), d: data.get('d') };
  }

  // Email dark mode comes from @media (prefers-color-scheme: dark) rules inside the email.
  // To force a scheme, switch those rules on or off in the previewed document.
  // The frame is reloaded on every change, so this always starts from the original rules.
  function applyScheme(scheme) {
    note.textContent = '';
    if (scheme === 'system') return;
    var doc;
    try { doc = frame.contentDocument; } catch (e) { doc = null; }
    if (!doc) {
      note.textContent = 'Forcing light or dark needs the page to be served over http. Run "npm start" and open the local address.';
      return;
    }
    Array.prototype.forEach.call(doc.styleSheets, function (sheet) {
      Array.prototype.forEach.call(sheet.cssRules, function (rule) {
        if (!rule.media) return;
        if (!/prefers-color-scheme:\s*dark/.test(rule.media.mediaText)) return;
        rule.media.mediaText = scheme === 'dark' ? 'all' : 'not all';
      });
    });
    doc.documentElement.style.colorScheme = scheme;
  }

  function render(push) {
    var s = current();
    var src = s.d + '/' + s.t + '.html';
    frame.classList.toggle('mobile', s.w === 'mobile');
    if (frame.getAttribute('src') !== src) {
      frame.setAttribute('src', src);
    } else {
      frame.contentWindow && frame.contentWindow.location.reload();
    }
    document.title = select.options[select.selectedIndex].text + ' | Email viewer';
    if (push) history.replaceState(null, '', '?' + new URLSearchParams(s).toString());
  }

  frame.addEventListener('load', function () { applyScheme(current().c); });
  form.addEventListener('change', function () { render(true); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  setForm(read());
  render(false);
})();

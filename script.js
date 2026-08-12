/* ============================================================
   SST Solutions — LP
   Tema, nav, animação de entrada e formulário.
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- 1. Tema claro/escuro ---------- */
  var STORE = 'sst-theme';
  var media = window.matchMedia('(prefers-color-scheme: dark)');

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#070d16' : '#ffffff');
  }

  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) {}
  apply(saved || (media.matches ? 'dark' : 'light'));

  // Segue o sistema enquanto o usuário não escolher manualmente.
  media.addEventListener('change', function (e) {
    var choice = null;
    try { choice = localStorage.getItem(STORE); } catch (err) {}
    if (!choice) apply(e.matches ? 'dark' : 'light');
  });

  var toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem(STORE, next); } catch (e) {}
    });
  }

  /* ---------- 2. Nav: fundo ao rolar + menu mobile ---------- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (nav) nav.classList.toggle('stuck', window.scrollY > 8);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = menu.hidden;
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.hidden = true;
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 3. Animação de entrada ---------- */
  var targets = document.querySelectorAll('.reveal');
  if (!window.IntersectionObserver ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 4. FAQ: abre um de cada vez ---------- */
  var items = document.querySelectorAll('.qa');
  items.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      items.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  /* ---------- 5. Formulário ---------- */
  var form = document.getElementById('leadForm');
  if (!form) return;

  var done = document.getElementById('formDone');
  var btn = document.getElementById('submitBtn');
  var again = document.getElementById('againBtn');

  // Máscara de telefone: (00) 00000-0000
  var tel = document.getElementById('tel');
  if (tel) {
    tel.addEventListener('input', function () {
      var d = tel.value.replace(/\D/g, '').slice(0, 11);
      var out = d;
      if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
      if (d.length > 7) {
        var cut = d.length > 10 ? 7 : 6;
        out = '(' + d.slice(0, 2) + ') ' + d.slice(2, cut) + '-' + d.slice(cut);
      }
      tel.value = out;
    });
  }

  function fieldOf(el) { return el.closest('.field'); }

  function setError(el, msg) {
    var wrap = fieldOf(el);
    if (!wrap) return;
    wrap.classList.toggle('invalid', Boolean(msg));
    var slot = wrap.querySelector('.err');
    if (slot) slot.textContent = msg || '';
  }

  function validate(el) {
    var v = (el.value || '').trim();

    if (!v) {
      setError(el, el.tagName === 'SELECT' ? 'Escolha uma opção.' : 'Campo obrigatório.');
      return false;
    }
    if (el.id === 'nome' && v.split(/\s+/).length < 2) {
      setError(el, 'Informe nome e sobrenome.');
      return false;
    }
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      setError(el, 'E-mail inválido.');
      return false;
    }
    if (el.type === 'tel' && v.replace(/\D/g, '').length < 10) {
      setError(el, 'Telefone incompleto.');
      return false;
    }
    setError(el, '');
    return true;
  }

  var fields = form.querySelectorAll('input, select');
  fields.forEach(function (el) {
    el.addEventListener('blur', function () { validate(el); });
    el.addEventListener('input', function () {
      if (fieldOf(el) && fieldOf(el).classList.contains('invalid')) validate(el);
    });
    el.addEventListener('change', function () {
      if (el.tagName === 'SELECT') validate(el);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var ok = true;
    var first = null;
    fields.forEach(function (el) {
      if (!validate(el)) {
        ok = false;
        if (!first) first = el;
      }
    });

    if (!ok) {
      if (first) { first.focus(); }
      return;
    }

    var payload = Object.fromEntries(new FormData(form).entries());

    btn.classList.add('loading');
    btn.disabled = true;

    // ⚠️ TROCAR PELO SEU ENDPOINT REAL (CRM, webhook, e-mail...).
    // Ex.: fetch('/api/leads', {method:'POST', headers:{'Content-Type':'application/json'},
    //            body: JSON.stringify(payload)}).then(...)
    setTimeout(function () {
      console.log('[SST Solutions] lead capturado:', payload);
      btn.classList.remove('loading');
      btn.disabled = false;
      form.hidden = true;
      done.hidden = false;
      done.querySelector('h3').focus?.();
    }, 900);
  });

  if (again) {
    again.addEventListener('click', function () {
      form.reset();
      form.querySelectorAll('.invalid').forEach(function (w) { w.classList.remove('invalid'); });
      done.hidden = true;
      form.hidden = false;
      form.querySelector('#nome').focus();
    });
  }
})();

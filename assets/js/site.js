/* GreenPals website behaviour: header, menu, cart, product pages, checkout, pal pages, quiz and forms.
   No framework, no build step. Settings live in config.js; pal data in pals-data.js. */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  var C = window.GP_CONFIG || {};
  var PALS = window.GP_PALS || [];
  var PRE = C.mode !== 'live';
  var PRODUCTS = {
    starter: { id: 'starter', name: 'Starter kit', price: 999 },
    refills: { id: 'refills', name: 'Refill bundle', price: 499 }
  };
  var CROPS = { mixed: 'Mixed crops', radish: 'Radish', sunflower: 'Sunflower', pea: 'Pea shoots', fenugreek: 'Fenugreek', mustard: 'Mustard' };

  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return '₹' + Number(n).toLocaleString('en-IN'); }
  function pal(id) { for (var i = 0; i < PALS.length; i++) if (PALS[i].id === id) return PALS[i]; return null; }
  function icon(id, cls) { return '<svg class="icon' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="assets/icons/icons.svg#' + id + '"/></svg>'; }
  function wa(text) { return C.whatsappNumber ? 'https://wa.me/' + C.whatsappNumber + (text ? '?text=' + encodeURIComponent(text) : '') : ''; }
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function parseLocal(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function isoLocal(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function param(name) {
    try { var v = new URLSearchParams(location.search).get(name); if (v) return v; } catch (e) {}
    return '';
  }
  function hashVal() { return decodeURIComponent((location.hash || '').replace(/^#/, '')); }

  /* Storage that never throws (private mode, sandboxed frames) */
  var memory = {};
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in memory ? memory[k] : d; } },
    set: function (k, v) { memory[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { delete memory[k]; try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* Fill links and text that come from config */
  $$('[data-email]').forEach(function (el) { el.textContent = C.email; if (el.tagName === 'A') el.href = 'mailto:' + C.email; });
  $$('[data-insta]').forEach(function (el) {
    if (el.tagName === 'A') el.href = 'https://www.instagram.com/' + C.instagram + '/';
    var t = el.querySelector('[data-insta-text]') || (el.children.length ? null : el);
    if (t) t.textContent = '@' + C.instagram;
  });
  $$('[data-wa]').forEach(function (el) {
    var link = wa(el.getAttribute('data-wa'));
    if (link) { el.href = link; el.target = '_blank'; el.rel = 'noopener'; }
    else { el.removeAttribute('href'); el.setAttribute('aria-disabled', 'true'); el.title = 'WhatsApp number coming soon'; }
  });
  $$('[data-wa-number]').forEach(function (el) { el.textContent = C.whatsappNumber ? '+' + C.whatsappNumber.replace(/^(\d{2})(\d{5})(\d+)$/, '$1 $2 $3') : 'Number coming soon'; });
  $$('[data-pre]').forEach(function (el) { if (!PRE) el.textContent = el.getAttribute('data-live') || el.textContent; });
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Toast */
  var toastEl = document.createElement('div');
  toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
  document.body.appendChild(toastEl);
  var toastTimer;
  function toast(msg, href, label) {
    toastEl.innerHTML = '<span>' + esc(msg) + '</span>' + (href ? '<a href="' + esc(href) + '">' + esc(label || 'View') + '</a>' : '');
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 4200);
  }

  /* Announcement bar */
  var bar = $('.announce');
  if (bar) {
    var key = 'gp_announce_' + (bar.getAttribute('data-id') || '1');
    if (store.get(key, false)) bar.hidden = true;
    var x = $('button', bar);
    if (x) x.addEventListener('click', function () { bar.hidden = true; store.set(key, true); });
  }

  /* Header: border on scroll; on the home page the logo waits until the hero lockup scrolls away */
  var header = $('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var lockup = $('.hero-lockup');
  if (header && lockup && 'IntersectionObserver' in window) {
    header.classList.add('logo-hidden');
    var lockupObserver = new IntersectionObserver(function (entries) {
      header.classList.toggle('logo-hidden', entries[0].isIntersecting);
    }, { rootMargin: '-80px 0px 0px 0px' });
    lockupObserver.observe(lockup);
  }

  /* Mobile menu */
  var menuBtn = $('.menu-btn'), mnav = $('.mobile-nav');
  function setMenu(open) {
    if (!mnav) return;
    mnav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var f = $('nav a', mnav); if (f) setTimeout(function () { f.focus(); }, 50); } else menuBtn.focus();
  }
  if (menuBtn && mnav) {
    menuBtn.addEventListener('click', function () { setMenu(!mnav.classList.contains('is-open')); });
    $$('[data-close-menu]', mnav).forEach(function (b) { b.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.classList.contains('is-open')) setMenu(false); });
  }

  /* Reveal on scroll */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('is-in'); });

  /* Sideways scrollers: buttons and arrow keys */
  $$('[data-scroller]').forEach(function (nav) {
    var row = document.getElementById(nav.getAttribute('data-scroller'));
    if (!row) return;
    function step(dir) { var card = row.firstElementChild; var w = card ? card.getBoundingClientRect().width + 16 : 280; row.scrollBy({ left: dir * w, behavior: 'smooth' }); }
    $$('button', nav).forEach(function (b) { b.addEventListener('click', function () { step(+b.getAttribute('data-dir')); }); });
    row.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  });

  /* ---------- Cart ---------- */
  var CART_KEY = 'gp_cart_v1';
  var cart = store.get(CART_KEY, []);
  if (!Array.isArray(cart)) cart = [];
  function saveCart() { store.set(CART_KEY, cart); renderCount(); }
  function cartCount() { return cart.reduce(function (a, i) { return a + i.qty; }, 0); }
  function cartTotal() { return cart.reduce(function (a, i) { return a + i.qty * i.price; }, 0); }
  function renderCount() { $$('.cart-count').forEach(function (el) { el.textContent = cartCount(); }); }
  function sameItem(a, b) { return a.id === b.id && JSON.stringify(a.options) === JSON.stringify(b.options); }
  function addToCart(item) {
    var found = null;
    cart.forEach(function (i) { if (sameItem(i, item)) found = i; });
    if (found) found.qty = Math.min(10, found.qty + item.qty); else cart.push(item);
    saveCart();
  }
  renderCount();

  function itemArt(item) {
    if (item.id === 'starter') { var p = pal(item.options.pal); return 'assets/img/pals/' + (p ? p.id : 'secret') + '.svg'; }
    return 'assets/img/refill.svg';
  }
  function itemLines(item) {
    var o = item.options || {}, out = [];
    if (item.id === 'starter') {
      var p = pal(o.pal);
      out.push(p ? p.archetype + ' (' + p.crop.toLowerCase() + ' hair)' : 'Surprise pal');
      if (o.nickname) out.push('Nickname: ' + o.nickname);
      if (o.owner) out.push('Adopted by: ' + o.owner);
      if (o.gift) out.push('Gift' + (o.note ? ', note: “' + o.note + '”' : ''));
    } else if (item.id === 'refills') {
      out.push(CROPS[o.crop] || 'Mixed crops');
    }
    return out;
  }

  /* Qty steppers */
  function bindQty(root) {
    $$('.qty', root).forEach(function (q) {
      var input = $('input', q);
      $$('button', q).forEach(function (b) {
        b.addEventListener('click', function () {
          var v = Math.max(1, Math.min(10, (parseInt(input.value, 10) || 1) + (+b.getAttribute('data-step'))));
          input.value = v; input.dispatchEvent(new Event('change', { bubbles: true }));
        });
      });
    });
  }
  bindQty(document);

  /* ---------- Starter kit page ---------- */
  var adopt = $('#adopt-form');
  if (adopt) {
    var mainImg = $('#gallery-img'), palName = $('#pal-name'), palMeta = $('#pal-meta'), palCatch = $('#pal-catch');
    var certName = $('#cert-name'), certNick = $('#cert-nick'), certDate = $('#cert-date');
    var nick = $('#nickname'), owner = $('#owner'), giftBox = $('#gift'), noteWrap = $('#note-wrap');
    var want = hashVal() || param('pal');
    if (want) { var r = $('input[name="pal"][value="' + want.replace(/[^a-z]/g, '') + '"]', adopt); if (r) r.checked = true; }
    certDate.textContent = fmtDate(new Date());
    function sync() {
      var v = ($('input[name="pal"]:checked', adopt) || {}).value || 'surprise';
      var p = pal(v);
      mainImg.src = 'assets/img/pals/' + (p ? p.id : 'secret') + '.svg';
      mainImg.alt = p ? p.alt : 'A pal with its hair hidden: we pick one for you';
      palName.textContent = p ? p.archetype : 'Surprise me';
      palMeta.textContent = p ? p.crop + ' hair · ' + p.taste.toLowerCase() + ' · ' + p.hair.toLowerCase() : 'We pick a pal for you from this batch. The secret edition could turn up.';
      palCatch.textContent = p ? '“' + p.catchphrase + '”' : '';
      certName.textContent = p ? p.archetype : 'Your new pal';
      var n = nick.value.trim(), o = owner.value.trim();
      certNick.innerHTML = (n ? 'nicknamed <strong>' + esc(n) + '</strong>, ' : '') + 'has been adopted by <strong>' + esc(o || 'you') + '</strong>';
      noteWrap.hidden = !giftBox.checked;
    }
    adopt.addEventListener('change', sync); adopt.addEventListener('input', sync); sync();
    adopt.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = ($('input[name="pal"]:checked', adopt) || {}).value || 'surprise';
      var qty = Math.max(1, Math.min(10, parseInt($('#qty').value, 10) || 1));
      var opt = { pal: v, nickname: nick.value.trim().slice(0, 20), owner: owner.value.trim().slice(0, 24), gift: giftBox.checked, note: giftBox.checked ? $('#note').value.trim().slice(0, 200) : '' };
      addToCart({ id: 'starter', name: PRODUCTS.starter.name, price: PRODUCTS.starter.price, qty: qty, options: opt });
      if (e.submitter && e.submitter.value === 'now') { location.href = 'cart.html'; return; }
      toast('Added to your cart.', 'cart.html', 'View cart');
    });
  }

  /* ---------- Refills page ---------- */
  var refill = $('#refill-form');
  if (refill) {
    var wantCrop = hashVal() || param('crop');
    if (wantCrop) { var rc = $('input[name="crop"][value="' + wantCrop.replace(/[^a-z]/g, '') + '"]', refill); if (rc) rc.checked = true; }
    refill.addEventListener('submit', function (e) {
      e.preventDefault();
      var crop = ($('input[name="crop"]:checked', refill) || {}).value || 'mixed';
      var qty = Math.max(1, Math.min(10, parseInt($('#rqty').value, 10) || 1));
      addToCart({ id: 'refills', name: PRODUCTS.refills.name, price: PRODUCTS.refills.price, qty: qty, options: { crop: crop } });
      if (e.submitter && e.submitter.value === 'now') { location.href = 'cart.html'; return; }
      toast('Refills added to your cart.', 'cart.html', 'View cart');
    });
  }
  $$('[data-quick-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-quick-add');
      if (id === 'refills') addToCart({ id: 'refills', name: PRODUCTS.refills.name, price: 499, qty: 1, options: { crop: 'mixed' } });
      toast('Added to your cart.', 'cart.html', 'View cart');
    });
  });

  /* ---------- Cart page ---------- */
  var cartRoot = $('#cart-root');
  if (cartRoot) {
    var linesEl = $('#cart-lines'), summaryEl = $('#cart-summary'), checkoutEl = $('#checkout');
    function renderCart() {
      if (!cart.length) {
        linesEl.innerHTML = '<div class="empty"><img src="assets/img/pals/fenugreek.svg" alt=""><h2 class="h3">Your cart is empty</h2><p class="muted">No pals waiting to come home yet.</p><a class="btn btn--primary" href="adopt.html">Adopt a pal</a></div>';
        summaryEl.hidden = true; checkoutEl.hidden = true; return;
      }
      summaryEl.hidden = false; checkoutEl.hidden = false;
      linesEl.innerHTML = cart.map(function (item, idx) {
        return '<div class="line"><div class="line__art"><img src="' + itemArt(item) + '" alt=""></div>' +
          '<div><h3>' + esc(item.name) + '</h3><p class="opts">' + itemLines(item).map(esc).join('<br>') + '</p></div>' +
          '<div class="line__end"><span class="price">' + inr(item.price * item.qty) + '</span>' +
          '<div class="qty" data-idx="' + idx + '"><button type="button" data-step="-1" aria-label="One fewer">' + icon('minus') + '</button>' +
          '<input type="number" min="1" max="10" value="' + item.qty + '" aria-label="Quantity of ' + esc(item.name) + '" inputmode="numeric">' +
          '<button type="button" data-step="1" aria-label="One more">' + icon('plus') + '</button></div>' +
          '<button class="remove" type="button" data-remove="' + idx + '">Remove</button></div></div>';
      }).join('');
      var total = cartTotal();
      $('#sum-sub').textContent = inr(total);
      $('#sum-ship').textContent = C.freeShipping ? 'Free' : 'Confirmed on WhatsApp';
      $('#sum-total').textContent = inr(total);
      bindQty(linesEl);
      $$('.qty', linesEl).forEach(function (q) {
        $('input', q).addEventListener('change', function (e) {
          var i = +q.getAttribute('data-idx'); cart[i].qty = Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1)); saveCart(); renderCart();
        });
      });
      $$('[data-remove]', linesEl).forEach(function (b) {
        b.addEventListener('click', function () { cart.splice(+b.getAttribute('data-remove'), 1); saveCart(); renderCart(); toast('Removed from your cart.'); });
      });
    }
    renderCart();

    var form = $('#checkout');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var d = Object.fromEntries(new FormData(form));
      var ref = 'GP-' + isoLocal(new Date()).slice(2).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
      var lines = cart.map(function (i) { return i.qty + ' x ' + i.name + ': ' + inr(i.qty * i.price) + '\n   ' + itemLines(i).join('\n   '); });
      var text = 'Hi GreenPals, I’d like to ' + (PRE ? 'pre-order' : 'order') + ':\n\nOrder ' + ref + '\n' + lines.join('\n') +
        '\n\nTotal: ' + inr(cartTotal()) + (C.freeShipping ? ' (free shipping)' : '') +
        '\n\nName: ' + d.name + '\nPhone: ' + d.phone + (d.email ? '\nEmail: ' + d.email : '') +
        '\nAddress: ' + d.address + ', ' + d.city + ' ' + d.pincode + (d.state ? ', ' + d.state : '') +
        (d.notes ? '\nNotes: ' + d.notes : '');
      if (C.formEndpoint) { try { fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ form: 'order', ref: ref, order: cart, customer: d, total: cartTotal() }) }); } catch (err) {} }
      openOrderDialog(ref, text);
    });
  }

  function openOrderDialog(ref, text) {
    var dlg = $('#order-dialog');
    $('#order-ref').textContent = ref;
    $('#order-text').textContent = text;
    var send = $('#order-send'), none = $('#order-nowa');
    var link = wa(text);
    if (link) { send.href = link; send.hidden = false; none.hidden = true; }
    else { send.hidden = true; none.hidden = false; }
    send.onclick = function () { setTimeout(function () { cart = []; saveCart(); var c = $('#cart-root'); if (c) location.reload(); }, 800); };
    $('#order-copy').onclick = function () {
      var b = this;
      try { navigator.clipboard.writeText(text).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select the text above to copy'; }); }
      catch (err) { b.textContent = 'Select the text above to copy'; }
    };
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  $$('[data-close-dialog]').forEach(function (b) { b.addEventListener('click', function () { var d = b.closest('dialog'); if (d.close) d.close(); else d.removeAttribute('open'); }); });

  /* ---------- Validation ---------- */
  var RULES = {
    phone: { re: /^(\+?91[\s-]?)?[6-9]\d{9}$/, msg: 'Enter a 10-digit Indian mobile number.' },
    pincode: { re: /^[1-9]\d{5}$/, msg: 'Pincodes are six digits.' },
    email: { re: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, msg: 'That email doesn’t look right.' },
    potno: { re: /^\d{4}$/, msg: 'That pot number doesn’t look right. It’s the four digits on the base of your pal.' }
  };
  function validate(form) {
    var ok = true, first = null;
    $$('.field', form).forEach(function (f) {
      var input = $('input,textarea,select', f); if (!input) return;
      var err = $('.error', f); if (err) err.remove();
      f.classList.remove('has-error'); input.removeAttribute('aria-invalid');
      var v = input.value.trim().replace(/\s+/g, input.name === 'phone' ? '' : ' ');
      var msg = '';
      if (input.required && !v) msg = 'Please fill this in.';
      else if (v && RULES[input.getAttribute('data-rule') || input.name] && !RULES[input.getAttribute('data-rule') || input.name].re.test(v)) msg = RULES[input.getAttribute('data-rule') || input.name].msg;
      if (msg) {
        ok = false; f.classList.add('has-error'); input.setAttribute('aria-invalid', 'true');
        var p = document.createElement('p'); p.className = 'error'; p.id = (input.id || input.name) + '-err'; p.textContent = msg;
        input.setAttribute('aria-describedby', p.id); f.appendChild(p);
        if (!first) first = input;
      }
    });
    if (first) first.focus();
    return ok;
  }

  /* ---------- Sign-up and contact forms ---------- */
  $$('form[data-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var d = Object.fromEntries(new FormData(form)); d.form = form.getAttribute('data-form'); d.page = location.pathname;
      var out = $('.form-result', form.parentNode) || (function () { var o = document.createElement('div'); o.className = 'form-result'; o.setAttribute('role', 'status'); form.parentNode.insertBefore(o, form.nextSibling); return o; })();
      function done(sent) {
        var msg;
        if (sent) msg = form.getAttribute('data-ok') || 'Thanks. We’ve got it.';
        else if (d.form === 'contact') {
          var link = wa('Hi GreenPals, ' + (d.message || ''));
          msg = 'Our message form isn’t connected yet, so nothing was sent. ' + (link ? '<a href="' + esc(link) + '" target="_blank" rel="noopener">Send it on WhatsApp</a> or email ' : 'Please email ') + '<strong>' + esc(C.email) + '</strong>.';
        } else msg = 'Sign-ups open very soon, so we haven’t saved your details yet. For first-batch news, follow <strong>@' + esc(C.instagram) + '</strong> on Instagram.';
        out.innerHTML = '<p class="form-ok">' + icon(sent ? 'check' : 'chat') + '<span>' + msg + '</span></p>';
        if (sent) form.reset();
      }
      if (C.formEndpoint) {
        fetch(C.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(d) })
          .then(function (r) { done(r.ok); }, function () { done(false); });
      } else done(false);
    });
  });

  /* ---------- Find your pal ---------- */
  var lookups = $$('form[data-lookup]');
  lookups.forEach(function (f) {
    f.addEventListener('submit', function (e) {
      if (!validate(f)) { e.preventDefault(); return; }
      var v = $('input', f).value.trim();
      if (f.getAttribute('data-lookup') === 'go') { e.preventDefault(); location.href = 'my-pal.html#' + v; return; }
      e.preventDefault(); showPal(v);
    });
  });

  var palRoot = $('#pal-root');
  var POTS = null;
  function loadPots() {
    if (POTS) return Promise.resolve(POTS);
    return fetch('assets/data/pots.json').then(function (r) { return r.ok ? r.json() : {}; }, function () { return {}; }).then(function (j) { POTS = j || {}; return POTS; });
  }
  function showPal(pot) {
    if (!palRoot) return;
    loadPots().then(function (pots) {
      var rec = pots[pot] || null;
      if (!rec && param('pal')) rec = { pal: param('pal'), nickname: param('name'), adopted: param('adopted') };
      var nf = $('#pal-notfound'), view = $('#pal-view');
      if (!rec || !pal(rec.pal)) {
        view.hidden = true; nf.hidden = false;
        $('#nf-pot').textContent = 'POT NO. ' + pot;
        return;
      }
      nf.hidden = true; view.hidden = false;
      try { if (location.hash !== '#' + pot) history.replaceState(null, '', '#' + pot); } catch (e) {}
      var p = pal(rec.pal);
      $('#pv-img').src = 'assets/img/pals/' + p.id + '.svg'; $('#pv-img').alt = p.alt;
      $$('.pv-pot').forEach(function (el) { el.textContent = 'POT NO. ' + pot; });
      $('#pv-name').textContent = rec.nickname || p.archetype;
      $('#pv-sub').textContent = (rec.nickname ? p.archetype + ' · ' : '') + p.crop + ' hair';
      $('#pv-adopted').textContent = rec.adopted && parseLocal(rec.adopted) ? 'Adopted ' + fmtDate(parseLocal(rec.adopted)) : '';
      $('#pv-sample').hidden = !rec.sample;
      $('#pv-quirk').textContent = p.quirk;
      $('#pv-refill').href = 'refills.html#' + (CROPS[p.id] ? p.id : 'mixed');
      var help = $('#pv-help'); var hl = wa('Hi GreenPals, my pal POT NO. ' + pot + ' needs some help with its hair.');
      if (hl) { help.href = hl; help.target = '_blank'; help.rel = 'noopener'; help.removeAttribute('aria-disabled'); } else { help.removeAttribute('href'); help.setAttribute('aria-disabled', 'true'); }
      var sownKey = 'gp_sown_' + pot;
      var dateIn = $('#pv-sown');
      dateIn.max = isoLocal(new Date());
      dateIn.value = store.get(sownKey, rec.sown || '');
      function day() {
        var s = parseLocal(dateIn.value);
        var stage = $('#pv-stage'), count = $('#pv-day'), bar = $('#pv-bar'), msg = $('#pv-msg');
        if (!s) { count.textContent = 'Day 0'; stage.textContent = 'Tell us when you planted the pad and we’ll count the days to haircut day.'; bar.style.width = '0%'; msg.textContent = 'Hello. Plant my pad, give me a little water, and pop me somewhere bright. I’ll take it from there.'; return; }
        var t = new Date(); t.setHours(0, 0, 0, 0);
        var n = Math.max(1, Math.round((t - s) / 86400000) + 1);
        count.textContent = 'Day ' + n;
        bar.style.width = Math.min(100, n / 12 * 100) + '%';
        var st, m;
        if (n <= 3) { st = 'Sprouting. Keep the pad damp and keep me by the window.'; m = 'Something is happening down here. Tiny roots first, then hair. A small splash of water this morning, please.'; }
        else if (n <= 6) { st = 'Growing. Hair is on its way.'; m = 'Day ' + n + ' and I’m looking fluffier by the hour. ' + p.quirk; }
        else if (n <= 12) { st = 'Haircut window. Snip when the hair is about 5 to 8 cm tall.'; m = 'I think I’m ready for my haircut. Snip just above the pad, rinse it, and add it to something tasty. ' + p.catchphrase; }
        else { st = 'Time for a refill. Pop in a new pad and start again.'; m = 'That was a great haircut. Ready for round two? A fresh pad and I’ll grow a whole new head of hair.'; }
        stage.textContent = st; msg.textContent = m;
      }
      dateIn.onchange = function () { if (dateIn.value) store.set(sownKey, dateIn.value); else store.del(sownKey); day(); };
      $('#pv-sig').textContent = p.archetype + ' · POT NO. ' + pot;
      day();
      $('#pv-share').onclick = function () {
        var b = this, url = location.href.split('#')[0] + '#' + pot;
        try { navigator.clipboard.writeText(url).then(function () { b.textContent = 'Link copied'; }, function () { b.textContent = url; }); } catch (err) { b.textContent = url; }
      };
      var top = $('#pal-view'); if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView();
    });
  }
  if (palRoot) {
    var start = (hashVal() || param('pot')).replace(/\D/g, '');
    if (/^\d{4}$/.test(start)) { var pin = $('#pot-input'); if (pin) pin.value = start; showPal(start); }
    window.addEventListener('hashchange', function () { var h = hashVal().replace(/\D/g, ''); if (/^\d{4}$/.test(h)) showPal(h); });
  }

  /* ---------- Which pal are you? ---------- */
  var quiz = $('#quiz-form');
  if (quiz) {
    quiz.addEventListener('submit', function (e) {
      e.preventDefault();
      var qs = $$('.quiz__q', quiz), score = {}, order = [], missing = null;
      qs.forEach(function (q) {
        var c = $('input:checked', q);
        if (!c) { if (!missing) missing = q; return; }
        var id = c.value; score[id] = (score[id] || 0) + 1; order.push(id);
      });
      var res = $('#quiz-result');
      if (missing) { res.innerHTML = '<p class="error">Answer every question to meet your pal.</p>'; $('input', missing).focus(); return; }
      var best = order[0];
      Object.keys(score).forEach(function (k) { if (score[k] > score[best]) best = k; });
      var p = pal(best);
      res.innerHTML = '<div class="quiz-result"><img src="assets/img/pals/' + p.id + '.svg" alt="' + esc(p.alt) + '"><div><p class="eyebrow">You’re</p><h3 class="h2">' + esc(p.archetype) + '</h3><p>' + esc(p.about) + '</p><p class="quote">“' + esc(p.catchphrase) + '”</p><div class="row"><a class="btn btn--primary" href="adopt.html#' + p.id + '">Adopt ' + esc(p.archetype.replace(/^The /, 'the ')) + '</a><button type="button" class="btn btn--quiet" id="quiz-again">Try again</button></div></div></div>';
      $('#quiz-again').addEventListener('click', function () { quiz.reset(); res.innerHTML = ''; quiz.scrollIntoView({ behavior: 'smooth' }); });
      res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }
})();

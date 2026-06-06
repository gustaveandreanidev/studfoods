/* ============ STUD FOODS ============ */
(function () {
  'use strict';

  /* ---- Reveal on scroll ---- */
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---- Topbar shadow + sticky CTA visibility ---- */
  var topbar = document.getElementById('topbar');
  var stickyCta = document.getElementById('stickyCta');
  var hero = document.getElementById('top');
  var abo = document.getElementById('abo');

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    topbar.classList.toggle('scrolled', y > 12);

    // show the floating CTA once past the hero, hide it over the form section
    var heroBottom = hero.offsetTop + hero.offsetHeight;
    var aboTop = abo.offsetTop - window.innerHeight * 0.6;
    var show = y > heroBottom && y < aboTop;
    stickyCta.classList.toggle('show', show);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---- Count-up stats ---- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    var dur = 1100, start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      el.textContent = prefix + val + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counted = false;
  var statsSection = document.getElementById('stats');
  if ('IntersectionObserver' in window && statsSection) {
    var sObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !counted) {
          counted = true;
          document.querySelectorAll('.stat-num').forEach(countUp);
        }
      });
    }, { threshold: 0.4 });
    sObs.observe(statsSection);
  }

  /* ---- Plan selection ---- */
  var plans = document.querySelectorAll('.plan');
  var formuleInput = document.getElementById('formuleInput');
  var stickyText = { Solo: 'Je m\u2019abonne, 9 \u20AC la semaine', Duo: 'Je m\u2019abonne, 16 \u20AC la semaine' };
  plans.forEach(function (p) {
    p.addEventListener('click', function () {
      plans.forEach(function (x) { x.classList.remove('selected'); });
      p.classList.add('selected');
      var plan = p.getAttribute('data-plan');
      formuleInput.value = plan;
      if (stickyText[plan]) stickyCta.textContent = stickyText[plan];
    });
  });

  /* ---- Falling leaves on success ---- */
  function dropLeaves() {
    var box = document.getElementById('leaves');
    box.innerHTML = '';
    var colors = ['#74C69D', '#F4845F', '#B7E4C7', '#EBB54A', '#2D6A4F'];
    for (var i = 0; i < 26; i++) {
      var leaf = document.createElement('span');
      leaf.className = 'leaf';
      leaf.style.left = Math.random() * 100 + '%';
      leaf.style.background = colors[i % colors.length];
      leaf.style.animationDuration = (2.4 + Math.random() * 2) + 's';
      leaf.style.animationDelay = (Math.random() * 0.6) + 's';
      var s = 8 + Math.random() * 12;
      leaf.style.width = s + 'px';
      leaf.style.height = s + 'px';
      box.appendChild(leaf);
    }
  }

  /* ---- Signup (fake, no backend) ---- */
  var form = document.getElementById('signupForm');
  var submitBtn = document.getElementById('submitBtn');
  var success = document.getElementById('success');
  var successMsg = document.getElementById('successMsg');
  var successClose = document.getElementById('successClose');

  function validate() {
    var ok = true;
    form.querySelectorAll('input[required]').forEach(function (input) {
      var val = input.value.trim();
      var good = val.length > 0;
      if (input.type === 'email') good = good && /.+@.+\..+/.test(val);
      input.classList.toggle('invalid', !good);
      if (!good) ok = false;
    });
    return ok;
  }

  form.querySelectorAll('input').forEach(function (input) {
    input.addEventListener('input', function () { input.classList.remove('invalid'); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) {
      var first = form.querySelector('.invalid');
      if (first) first.focus();
      return;
    }

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // simulate a short network call
    setTimeout(function () {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;

      var prenom = form.prenom.value.trim();
      var formule = formuleInput.value;
      successMsg.textContent = 'Ton panier ' + formule + ' arrive jeudi prochain'
        + (prenom ? ', ' + prenom : '') + '.';

      success.classList.add('show');
      success.setAttribute('aria-hidden', 'false');
      dropLeaves();
    }, 1100);
  });

  successClose.addEventListener('click', function () {
    success.classList.remove('show');
    success.setAttribute('aria-hidden', 'true');
    form.reset();
    document.getElementById('leaves').innerHTML = '';
  });

  success.addEventListener('click', function (e) {
    if (e.target === success) { successClose.click(); }
  });
})();
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open'); toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Stagger delays
  document.querySelectorAll('.stagger').forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (child, i) {
      child.style.setProperty('--d', (i * 0.07).toFixed(2) + 's');
    });
  });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal, .stagger, .timeline');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // Scroll effects: header, progress bar, back to top, parallax
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress');
  var top = document.querySelector('.to-top');
  var para = document.querySelectorAll('.parallax');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (top) top.classList.toggle('show', y > 600);
    if (!reduce) {
      para.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
          img.style.transform = 'translateY(' + (p * -60).toFixed(1) + 'px)';
        }
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  if (top) top.addEventListener('click', function (e) {
    e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  // Hero slideshow + rotating word
  var slides = document.querySelectorAll('.hero-v2 .slide');
  var bars = document.querySelectorAll('.hero-v2 .bar');
  var words = document.querySelectorAll('.hero-v2 .rot-word');
  var rot = document.querySelector('.rotator');
  var fitRot = function () {
    if (!rot) return;
    var a = rot.querySelector('.rot-word.in');
    if (a) rot.style.width = (a.offsetWidth + 2) + 'px';
  };
  fitRot();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitRot);
  window.addEventListener('resize', fitRot);
  if (slides.length > 1) {
    var cur = 0, timer;
    var show = function (n) {
      var prev = cur;
      cur = (n + slides.length) % slides.length;
      if (prev === cur) return;
      slides[prev].classList.remove('active');
      slides[cur].classList.add('active');
      bars.forEach(function (b, i) {
        b.classList.toggle('active', i === cur);
        var bi = b.querySelector('i'); if (bi) { bi.style.animation = 'none'; void bi.offsetWidth; bi.style.animation = ''; }
      });
      if (words.length) {
        words[prev % words.length].classList.remove('in');
        words[prev % words.length].classList.add('out');
        var w = words[cur % words.length];
        w.classList.remove('out'); void w.offsetWidth; w.classList.add('in'); fitRot();
        setTimeout(function () { words[prev % words.length].classList.remove('out'); }, 650);
      }
    };
    var start = function () { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(cur + 1); }, 6000); };
    bars.forEach(function (b, i) { b.addEventListener('click', function () { show(i); start(); }); });
    start();
  }

  // Reviews slider
  var track = document.querySelector('.rv-track');
  if (track) {
    var cardsR = track.querySelectorAll('.review-card');
    var dots = document.querySelector('.rv-dots');
    var step = function () { return cardsR[0] ? cardsR[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 24) : 300; };
    var prev = document.querySelector('.rv-prev'), next = document.querySelector('.rv-next');
    if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () {
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + step(), behavior: 'smooth' });
    });
    if (dots) {
      cardsR.forEach(function (c, i) {
        var d = document.createElement('button');
        d.setAttribute('aria-label', 'Go to review ' + (i + 1));
        d.addEventListener('click', function () { track.scrollTo({ left: i * step(), behavior: 'smooth' }); });
        dots.appendChild(d);
      });
      var mark = function () {
        var idx = Math.round(track.scrollLeft / step());
        Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === idx); });
      };
      track.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
      mark();
    }
    var auto = !reduce && setInterval(function () { if (!track.matches(':hover')) next && next.click(); }, 5000);
  }

  // Services scrollspy
  var blocks = document.querySelectorAll('.svc-block');
  if (blocks.length && 'IntersectionObserver' in window) {
    var sideLinks = document.querySelectorAll('.sd-nav a, .svc-jump a');
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          sideLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id); });
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    blocks.forEach(function (b) { spy.observe(b); });
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Contact form opens email app
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var f = form.elements;
      if (!f.name.value || !f.email.value || !f.message.value) {
        alert('Please add your name, email and project details.');
        return;
      }
      var body = [
        'Name: ' + f.name.value,
        'Company: ' + f.company.value,
        'Email: ' + f.email.value,
        'Phone: ' + f.phone.value,
        'Service: ' + f.service.value,
        '',
        f.message.value
      ].join('\n');
      window.location.href = 'mailto:llcbrix@gmail.com?subject=' +
        encodeURIComponent('Website enquiry from ' + f.name.value) +
        '&body=' + encodeURIComponent(body);
    });
  }
})();

(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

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

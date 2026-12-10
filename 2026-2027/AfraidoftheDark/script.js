// Flashlight: the faint grid in the background follows the mouse (or your finger).
(function () {
  var root = document.documentElement;
  var ticking = false;
  var nextX = window.innerWidth / 2;
  var nextY = window.innerHeight * 0.3;

  function apply() {
    root.style.setProperty('--x', nextX + 'px');
    root.style.setProperty('--y', nextY + 'px');
    ticking = false;
  }
  function move(x, y) {
    nextX = x; nextY = y;
    if (!ticking) { ticking = true; requestAnimationFrame(apply); }
  }

  window.addEventListener('mousemove', function (e) { move(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) {
    var t = e.touches[0];
    if (t) move(t.clientX, t.clientY);
  }, { passive: true });
  apply();
})();

// Fade sections in as you scroll.
(function () {
  var items = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();

// If the survey link hasn't been set yet, don't send people to a dead "#" link.
(function () {
  var link = document.getElementById('survey-link');
  if (link && link.getAttribute('href') === '#') {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      alert('The survey link has not been added yet. Email us instead!');
    });
  }
})();

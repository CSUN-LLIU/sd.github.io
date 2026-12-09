(function () {
    'use strict';
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    /* Scroll progress bar + nav shadow */
    var bar = $('#progress'), nav = $('nav');
    function onScroll() {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
        if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Mobile menu */
    var toggle = $('.nav-toggle'), links = $('.nav-links');
    if (toggle && links) {
        toggle.addEventListener('click', function () {
            var open = links.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open);
        });
        links.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
        });
    }

    /* Highlight the nav link of the section in view */
    var anchors = $$('nav a[href^="#"]');
    if (anchors.length && 'IntersectionObserver' in window) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                anchors.forEach(function (a) {
                    a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id);
                    if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'true');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        ['home', 'workflow', 'futurework', 'contact'].forEach(function (id) {
            var el = document.getElementById(id); if (el) spy.observe(el);
        });
    }

    /* Hero: cursor glow + logo tilt */
    var hero = $('header'), glow = $('.glow'), logo = $('.profile-img');
    if (hero && !reduce) {
        hero.addEventListener('mousemove', function (e) {
            var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            glow.style.setProperty('--mx', x + 'px'); glow.style.setProperty('--my', y + 'px');
            if (logo) {
                var nx = x / r.width - .5, ny = y / r.height - .5;
                logo.style.transform = 'rotateY(' + nx * 14 + 'deg) rotateX(' + -ny * 12 + 'deg)';
            }
        });
        hero.addEventListener('mouseleave', function () { if (logo) logo.style.transform = ''; });
    }

    /* Constellation of linked points that reacts to the cursor (hero + footer) */
    function constellation(host, cv, max, area) {
        var ctx = cv.getContext('2d'), pts = [], mouse = { x: -999, y: -999 }, w, h, running = true;
        var colors = ['255,179,107', '255,121,209', '154,107,255', '74,168,255'];
        var line = function (a, b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); };
        var resize = function () {
            var d = window.devicePixelRatio || 1;
            w = cv.clientWidth; h = cv.clientHeight;
            cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
            var n = Math.min(max, Math.round(w * h / area));
            pts = [];
            for (var i = 0; i < n; i++) pts.push({ x: Math.random() * w, y: Math.random() * h,
                vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, c: colors[i % 4] });
        };
        var draw = function () {
            ctx.clearRect(0, 0, w, h);
            pts.forEach(function (p, i) {
                if (!reduce) {
                    p.x += p.vx; p.y += p.vy;
                    if (p.x < 0 || p.x > w) p.vx *= -1;
                    if (p.y < 0 || p.y > h) p.vy *= -1;
                }
                ctx.fillStyle = 'rgba(' + p.c + ',.9)';
                ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 6.283); ctx.fill();
                for (var j = i + 1; j < pts.length; j++) {
                    var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
                    if (d < 110) { ctx.strokeStyle = 'rgba(' + p.c + ',' + (1 - d / 110) * .35 + ')'; line(p, q); }
                }
                var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
                if (dm < 170) { ctx.strokeStyle = 'rgba(' + p.c + ',' + (1 - dm / 170) * .8 + ')'; line(p, mouse); }
            });
            if (running && !reduce) requestAnimationFrame(draw);
        };
        host.addEventListener('mousemove', function (e) {
            var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
        });
        host.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
        window.addEventListener('resize', function () { resize(); if (reduce) draw(); });
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (en) {
                var vis = en[0].isIntersecting;
                if (vis && !running) { running = true; draw(); } else if (!vis) running = false;
            }).observe(host);
        }
        resize(); draw();
    }
    $$('#constellation, #footer-stars').forEach(function (cv) {
        var foot = cv.parentElement.tagName === 'FOOTER';
        constellation(cv.parentElement, cv, foot ? 45 : 80, foot ? 22000 : 16000);
    });

    /* Kit filter chips */
    var chips = $$('.chip'), items = $$('.kit li');
    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            var f = chip.dataset.filter;
            chips.forEach(function (c) { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', c === chip); });
            items.forEach(function (li) { li.classList.toggle('hide', f !== 'all' && li.dataset.group !== f); });
        });
    });

    /* Staggered reveal for list items and tiles */
    var rev = $$('.kit li, .targets li, .member');
    if ('IntersectionObserver' in window && !reduce) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
            });
        }, { threshold: .15 });
        rev.forEach(function (el, i) { el.classList.add('reveal'); el.style.setProperty('--d', (i % 6) * 0.06 + 's'); io.observe(el); });
    }
})();

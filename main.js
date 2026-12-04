/* Gund Katira portfolio — motion layer (vanilla JS, transform/opacity only).
   Everything here is skipped when the user prefers reduced motion. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Scroll reveal (sections fade + rise, staggered cards) ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('visible');
        // Drop the stagger delay once the reveal finishes, so hovers feel instant.
        setTimeout(function () { el.classList.add('settled'); }, 900);
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // No observer, or reduced motion: show everything at once.
    revealEls.forEach(function (el) { el.classList.add('visible', 'settled'); });
  }

  /* ---------- Animated counters (factual numbers only) ---------- */
  var counters = document.querySelectorAll('.stat-num[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduced) { el.textContent = target + suffix; return; }
    var start = null, duration = 1200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduced) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  if (reduced || !finePointer) return; // No tilt / parallax on touch or reduced motion.

  /* ---------- 3D tilt on project + service cards ---------- */
  document.querySelectorAll('.grid .card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;   // -0.5 .. 0.5
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
      card.classList.add('tilting');
    });
    card.addEventListener('mouseleave', function () {
      card.classList.remove('tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- Hero parallax (whole scene + content depth) ----------
     Per-orb transforms are left to their CSS float animations, which own
     those elements' transform; here we move the scene layer and the
     content as a whole, so nothing fights the animations. */
  var hero = document.querySelector('.hero');
  var scene = document.querySelector('.hero-scene');
  var content = document.querySelector('.hero-content');
  if (!hero || !scene || !content) return;
  var raf = null;
  hero.addEventListener('mousemove', function (e) {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      var r = hero.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      scene.style.transform = 'translate3d(' + (px * -22).toFixed(1) + 'px,' + (py * -16).toFixed(1) + 'px, 0)';
      content.style.transform =
        'perspective(1200px) rotateY(' + (px * 2.5).toFixed(2) + 'deg) rotateX(' + (-py * 2).toFixed(2) + 'deg)';
    });
  });
  hero.addEventListener('mouseleave', function () {
    scene.style.transform = '';
    content.style.transform = '';
  });
})();

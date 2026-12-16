/* Gund Katira portfolio — 3D motion layer (vanilla JS, no dependencies).
   - 3D particle constellation hero (canvas, real perspective projection)
   - Scroll reveal, animated counters, 3D tilt cards, hero parallax
   Everything is skipped / static when the user prefers reduced motion. */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ================= 3D PARTICLE FIELD (hero canvas) ================= */
  var canvas = document.getElementById('hero-canvas');
  var hero = document.querySelector('.hero');
  if (canvas && hero) {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var particles = [];
    var rotY = 0;                 // slow auto-rotation around the Y axis
    var camX = 0, camY = 0;       // smoothed mouse parallax (camera offset)
    var targetCamX = 0, targetCamY = 0;
    var running = false, rafId = 0;
    var isMobile = window.matchMedia('(max-width: 640px)').matches;
    var COUNT = isMobile ? 60 : 120;
    var DEPTH = 520;              // z range of the particle box
    var FOCAL = 520;              // perspective focal length
    var LINK_DIST = 110;          // 2D link distance (px, after projection)
    var COLORS = ['45,212,191', '6,182,212', '124,92,255', '79,156,249'];

    function resize() {
      var rect = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      particles = [];
      for (var i = 0; i < COUNT; i++) {
        particles.push({
          x: (Math.random() - 0.5) * W * 1.15,
          y: (Math.random() - 0.5) * H * 1.15,
          z: (Math.random() - 0.5) * DEPTH,
          r: 1.1 + Math.random() * 2.4,
          c: COLORS[i % COLORS.length],
          drift: 0.12 + Math.random() * 0.25   // individual vertical drift speed
        });
      }
    }

    // Rotate a point around the Y axis, then project with perspective.
    function project(p, cos, sin) {
      var x = p.x * cos - p.z * sin;
      var z = p.x * sin + p.z * cos;
      var scale = FOCAL / (FOCAL + z + DEPTH / 2);
      return {
        x: W / 2 + x * scale + camX * (1 - scale) * 40,
        y: H / 2 + p.y * scale + camY * (1 - scale) * 28,
        s: scale,
        z: z
      };
    }

    function drawFrame(time) {
      ctx.clearRect(0, 0, W, H);
      rotY += 0.0026;
      // Ease the camera toward the mouse target.
      camX += (targetCamX - camX) * 0.04;
      camY += (targetCamY - camY) * 0.04;
      var cos = Math.cos(rotY), sin = Math.sin(rotY);
      var pts = [];
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.y += Math.sin(time * 0.0004 + i) * 0.02 * p.drift; // gentle bob
        var pr = project(p, cos, sin);
        pts.push(pr);
        var alpha = Math.min(0.95, 0.45 + pr.s * 0.65);
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, Math.max(0.4, p.r * pr.s), 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.c + ',' + alpha.toFixed(2) + ')';
        ctx.fill();
      }
      // Links between projected neighbours (cheap O(n^2) at n<=90).
      for (var a = 0; a < pts.length; a++) {
        for (var b = a + 1; b < pts.length; b++) {
          var dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y;
          var d2 = dx * dx + dy * dy;
          if (d2 < LINK_DIST * LINK_DIST) {
            var t = 1 - Math.sqrt(d2) / LINK_DIST;
            ctx.beginPath();
            ctx.moveTo(pts[a].x, pts[a].y);
            ctx.lineTo(pts[b].x, pts[b].y);
            ctx.strokeStyle = 'rgba(45,212,191,' + (t * 0.30).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    }

    function loop(time) {
      if (!running) return;
      drawFrame(time);
      rafId = requestAnimationFrame(loop);
    }

    function start() {
      if (running || reduced) return;
      running = true;
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }

    resize();
    seed();
    if (reduced) {
      // One static frame: the 3D field is still visible, just not animated.
      drawFrame(0);
    } else {
      start();
      // Pause when the hero scrolls out of view or the tab is hidden.
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
        }, { threshold: 0 }).observe(hero);
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else start();
      });
      window.addEventListener('resize', function () { resize(); seed(); });
      // Mouse parallax: moving the pointer shifts the camera.
      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        targetCamX = (e.clientX - r.left) / r.width - 0.5;
        targetCamY = (e.clientY - r.top) / r.height - 0.5;
      });
      hero.addEventListener('mouseleave', function () { targetCamX = 0; targetCamY = 0; });
    }
  }

  /* ---------- Scroll reveal (sections fade + rise, staggered cards) ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    // Threshold 0 (not 0.12): the Projects section is very tall on mobile
    // (18 cards in one column), so a 12% visibility threshold can never be
    // reached and the section would stay invisible forever. With threshold 0
    // it reveals as soon as any part enters the viewport.
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('visible');
        // Drop the stagger delay once the reveal finishes, so hovers feel instant.
        setTimeout(function () { el.classList.add('settled'); }, 900);
        revealObserver.unobserve(el);
      });
    }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });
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

  /* ---------- Projects: Grid / 3D Carousel multi-view ----------
     Coverflow carousel: the active card is centred and full-size, the
     neighbours peek from the sides, smaller, tilted and faded. Swipe /
     drag, arrows, dots counter and keyboard all move it. Default is
     Carousel on phones (<=640px) and Grid on desktop; the toggle
     overrides it. */
  var projectsSection = document.getElementById('projects');
  var projectsGrid = projectsSection ? projectsSection.querySelector('.grid') : null;
  var projectCards = projectsGrid ? Array.prototype.slice.call(projectsGrid.querySelectorAll('.card')) : [];
  var viewBtns = projectsSection ? projectsSection.querySelectorAll('.view-btn') : [];
  var caroPrev = document.getElementById('caro-prev');
  var caroNext = document.getElementById('caro-next');
  var caroCount = document.getElementById('caro-count');
  var caroControls = projectsSection ? projectsSection.querySelector('.carousel-controls') : null;
  var activeIndex = 0;
  var currentView = 'grid';
  var suppressClick = false;

  function updateCount() {
    if (caroCount) caroCount.textContent = (activeIndex + 1) + ' / ' + projectCards.length;
  }

  function positionCards() {
    projectCards.forEach(function (card, i) {
      var off = i - activeIndex;
      var abs = Math.abs(off);
      card.classList.toggle('caro-active', i === activeIndex);
      if (abs > 2) {
        card.style.opacity = '0';
        card.style.visibility = 'hidden';
        card.style.pointerEvents = 'none';
        card.style.zIndex = '1';
        card.style.transform = 'translateX(-50%) translateX(' + (off * 50) + '%) scale(0.6)';
        return;
      }
      var scale = 1 - abs * 0.18;
      var opacity = 1 - abs * 0.32;
      card.style.opacity = opacity.toFixed(2);
      card.style.visibility = 'visible';
      card.style.pointerEvents = 'auto';
      card.style.zIndex = String(20 - abs);
      // No rotateY: the Dribbble cards stay upright and front-on; depth
      // comes only from overlap, scale and shadow.
      card.style.transform =
        'translateX(-50%) translateX(' + (off * 50) + '%) scale(' + scale.toFixed(3) + ')';
    });
    updateCount();
  }

  function measureCarouselHeight() {
    if (!projectsGrid || currentView !== 'carousel') return;
    // Hug the ACTIVE card only (not the tallest card): otherwise short
    // cards leave a large empty gap above the arrow/counter row.
    var active = projectCards[activeIndex];
    if (active) {
      var h = active.offsetHeight;
      if (h > 0) projectsGrid.style.height = h + 'px';
    }
  }

  function goTo(index) {
    if (!projectCards.length) return;
    activeIndex = Math.max(0, Math.min(projectCards.length - 1, index));
    positionCards();
    if (currentView === 'carousel') measureCarouselHeight();
  }

  function setView(view) {
    if (!projectsSection || !projectCards.length) return;
    currentView = view;
    var isCarousel = view === 'carousel';
    projectsSection.classList.toggle('carousel-mode', isCarousel);
    if (caroControls) caroControls.hidden = !isCarousel;
    viewBtns.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-view') === view);
    });
    if (isCarousel) {
      projectsGrid.style.height = '';
      positionCards();
      requestAnimationFrame(function () {
        measureCarouselHeight();
        setTimeout(measureCarouselHeight, 350);
      });
    } else {
      projectsGrid.style.height = '';
      // Clear inline carousel styles without a fly-back animation.
      projectCards.forEach(function (card) { card.style.transition = 'none'; });
      projectCards.forEach(function (card) {
        card.style.opacity = '';
        card.style.visibility = '';
        card.style.pointerEvents = '';
        card.style.zIndex = '';
        card.style.transform = '';
      });
      void projectsGrid.offsetHeight;
      projectCards.forEach(function (card) { card.style.transition = ''; });
    }
  }

  viewBtns.forEach(function (b) {
    b.addEventListener('click', function () { noteInteract(); setView(b.getAttribute('data-view')); });
  });
  if (caroPrev) caroPrev.addEventListener('click', function () { noteInteract(); goTo(activeIndex - 1); });
  if (caroNext) caroNext.addEventListener('click', function () { noteInteract(); goTo(activeIndex + 1); });

  // Auto-advance like the Dribbble loop: every 5s, only while the carousel
  // is on screen and the tab is visible; pauses 8s after any interaction.
  var lastInteract = 0;
  var autoTimer = null;
  function noteInteract() { lastInteract = Date.now(); }
  function startAuto() {
    if (autoTimer) return;
    autoTimer = setInterval(function () {
      if (currentView !== 'carousel') return;
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastInteract < 8000) return;
      if (!projectsSection) return;
      var r = projectsSection.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      goTo(activeIndex + 1 >= projectCards.length ? 0 : activeIndex + 1);
    }, 5000);
  }
  startAuto();

  // Swipe (touch) + drag (mouse) on the carousel viewport.
  var dragStartX = null, dragDX = 0, dragging = false;
  function dragStart(x) { noteInteract(); dragStartX = x; dragDX = 0; dragging = true; }
  function dragMove(x) { if (dragging) dragDX = x - dragStartX; }
  function dragEnd() {
    if (!dragging) return;
    dragging = false;
    if (Math.abs(dragDX) > 60) {
      suppressClick = true;
      setTimeout(function () { suppressClick = false; }, 80);
      if (dragDX < 0) goTo(activeIndex + 1); else goTo(activeIndex - 1);
    }
    dragDX = 0;
  }
  if (projectsGrid) {
    projectsGrid.addEventListener('touchstart', function (e) {
      if (currentView !== 'carousel') return;
      dragStart(e.touches[0].clientX);
    }, { passive: true });
    projectsGrid.addEventListener('touchmove', function (e) {
      if (currentView !== 'carousel') return;
      dragMove(e.touches[0].clientX);
    }, { passive: true });
    projectsGrid.addEventListener('touchend', function () {
      if (currentView !== 'carousel') return;
      dragEnd();
    });
    projectsGrid.addEventListener('mousedown', function (e) {
      if (currentView !== 'carousel') return;
      dragStart(e.clientX);
    });
    window.addEventListener('mousemove', function (e) {
      if (currentView !== 'carousel') return;
      dragMove(e.clientX);
    });
    window.addEventListener('mouseup', function () {
      if (currentView !== 'carousel') return;
      dragEnd();
    });
    // A swipe/drag must not also trigger the link under the finger.
    projectsGrid.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; }
    }, true);
  }

  document.addEventListener('keydown', function (e) {
    if (currentView !== 'carousel') return;
    if (e.key === 'ArrowLeft') { noteInteract(); goTo(activeIndex - 1); }
    else if (e.key === 'ArrowRight') { noteInteract(); goTo(activeIndex + 1); }
  });
  window.addEventListener('resize', measureCarouselHeight);
  window.addEventListener('load', measureCarouselHeight);

  // Default view: Carousel on phones, Grid on desktop.
  setView(window.matchMedia('(max-width: 640px)').matches ? 'carousel' : 'grid');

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

/* Redesign: filters, mobile nav, contact mailto, GSAP reveal */
(function(){
 var btns=document.querySelectorAll('.filter-btn');
 btns.forEach(function(b){b.addEventListener('click',function(){
  btns.forEach(function(x){x.classList.remove('active')});b.classList.add('active');
  var f=b.dataset.filter;
  document.querySelectorAll('#projects .card[data-cat]').forEach(function(c){
   c.classList.toggle('hidden-by-filter', f!=='all' && c.dataset.cat.split(' ').indexOf(f)===-1);
  });
 });});
 var tog=document.querySelector('.nav-toggle'),nav=document.getElementById('main-nav');
 if(tog&&nav)tog.addEventListener('click',function(){var o=nav.classList.toggle('open');tog.setAttribute('aria-expanded',o)});
 var form=document.getElementById('contact-form');
 if(form)form.addEventListener('submit',function(e){e.preventDefault();
  var d=new FormData(form);
  location.href='mailto:business.gundkatira@gmail.com?subject='+encodeURIComponent(d.get('subject'))+'&body='+encodeURIComponent(d.get('name')+' ('+d.get('email')+')\n\n'+d.get('message'));
  document.getElementById('form-note').textContent='Opening your email app…';
 });
 if(window.gsap&&window.ScrollTrigger&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.section h2').forEach(function(h){gsap.from(h,{y:24,opacity:0,duration:.7,scrollTrigger:{trigger:h,start:'top 88%'}})});
 }
})();

/* Animation layer 16 Dec 2026: magnetic buttons, photo tilt, card spotlight.
   Independent IIFE so it runs even if an earlier block returns early.
   Fine-pointer only; fully off under prefers-reduced-motion. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  /* Magnetic buttons: pull toward the cursor, spring back on leave. */
  document.querySelectorAll('.hero-actions .btn, .contact-info .btn, .card-btn').forEach(function (btn) {
    btn.classList.add('magnetic');
    btn.addEventListener('mousemove', function (e) {
      var r = btn.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2);
      var dy = e.clientY - (r.top + r.height / 2);
      var mx = Math.max(-9, Math.min(9, dx * 0.28));
      var my = Math.max(-7, Math.min(7, dy * 0.32));
      btn.style.transform = 'translate(' + mx.toFixed(1) + 'px,' + my.toFixed(1) + 'px)';
    });
    btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
  });

  /* Photo stage tilt follows the pointer across the hero. */
  var stage = document.getElementById('photo-stage');
  var hero = document.querySelector('.hero');
  if (stage && hero) {
    var raf = null;
    hero.addEventListener('mousemove', function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var r = stage.getBoundingClientRect();
        var px = (e.clientX - (r.left + r.width / 2)) / r.width;   // ~-1.5..1.5 across hero
        var py = (e.clientY - (r.top + r.height / 2)) / r.height;
        px = Math.max(-1, Math.min(1, px));
        py = Math.max(-1, Math.min(1, py));
        stage.style.setProperty('--pry', (px * 10).toFixed(2) + 'deg');
        stage.style.setProperty('--prx', (-py * 8).toFixed(2) + 'deg');
      });
    });
    hero.addEventListener('mouseleave', function () {
      stage.style.setProperty('--prx', '0deg');
      stage.style.setProperty('--pry', '0deg');
    });
  }

  /* Cursor spotlight position for cards (CSS ::after reads --mx/--my). */
  document.querySelectorAll('.grid .card').forEach(function (card) {
    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  });
})();

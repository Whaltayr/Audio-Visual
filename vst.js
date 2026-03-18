/* ═══════════════════════════════════════════════════
   THE VISUAL STORYTELLERS — vst.js
   GSAP · Split Text · Magnetic · Parallax · Filters
   ═══════════════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ════════════════════════════════════════════════════
   CUSTOM CURSOR
════════════════════════════════════════════════════ */
(function initCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const cursor = document.getElementById('cursor');
  const ring   = document.getElementById('cursorRing');
  if (!cursor || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    gsap.to(cursor, { x: mx, y: my, duration: 0.06, ease: 'none' });
  });

  // Ring follows with lag
  (function animRing() {
    rx += (mx - rx) * 0.11;
    ry += (my - ry) * 0.11;
    gsap.set(ring, { x: rx, y: ry });
    requestAnimationFrame(animRing);
  })();
})();

/* ════════════════════════════════════════════════════
   SPLIT TEXT — manual word-level animation
   No premium GSAP SplitText needed
════════════════════════════════════════════════════ */
function splitAndAnimate(el, delay = 0) {
  if (!el || reduced) return;
  const original = el.innerHTML;
  const words = el.innerText.trim().split(/\s+/);
  el.innerHTML = words.map(w =>
    `<span class="word"><span class="word-inner">${w}</span></span>`
  ).join(' ');

  gsap.to(el.querySelectorAll('.word-inner'), {
    y: 0,
    duration: 0.85,
    stagger: 0.06,
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
    delay,
    immediateRender: false,
  });
}

/* ════════════════════════════════════════════════════
   NAV
════════════════════════════════════════════════════ */
const nav    = document.getElementById('nav');
const burger = document.getElementById('navBurger');
const links  = document.getElementById('navLinks');

ScrollTrigger.create({
  start: '80px top',
  onEnter:     () => nav.classList.add('scrolled'),
  onLeaveBack: () => nav.classList.remove('scrolled'),
});

burger?.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';

  if (!reduced && open) {
    gsap.fromTo(links.querySelectorAll('.nav__link'),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, stagger: 0.08, duration: 0.45, ease: 'power2.out', immediateRender: false }
    );
  }
});

links?.querySelectorAll('.nav__link').forEach(l => l.addEventListener('click', () => {
  links.classList.remove('open');
  burger?.classList.remove('open');
  burger?.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}));

/* ════════════════════════════════════════════════════
   HERO ENTRANCE
════════════════════════════════════════════════════ */
(function heroEntrance() {
  const heroTitle = document.querySelector('.hero__title');
  if (!heroTitle) return;

  if (!reduced) {
    // Initial states
    gsap.set(['.hero__eyebrow', '.hero__sub', '.hero__actions', '.hero__reel-indicator'], {
      opacity: 0, y: 24,
    });

    // Split hero title
    splitAndAnimate(heroTitle, 0.2);

    // Stagger in supporting elements
    const tl = gsap.timeline({ delay: 0.35 });
    tl.to('.hero__eyebrow',         { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' })
      .to('.hero__sub',              { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out' }, '-=0.3')
      .to('.hero__actions',          { opacity: 1, y: 0, duration: 0.6,  ease: 'back.out(1.4)' }, '-=0.4')
      .to('.hero__reel-indicator',   { opacity: 1, y: 0, duration: 0.5,  ease: 'power2.out' }, '-=0.35');
  }

  // Parallax on hero image/video
  if (!reduced) {
    gsap.to('.hero__video-wrap, .hero__poster', {
      yPercent: 18,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: 1.5,
      }
    });
  }
})();

/* ════════════════════════════════════════════════════
   SCROLL REVEAL HELPER — safe fromTo pattern
════════════════════════════════════════════════════ */
function rev(sel, from, to, trigger, start = 'top 85%') {
  if (reduced) return;
  const targets = typeof sel === 'string'
    ? [...document.querySelectorAll(sel)]
    : Array.isArray(sel) ? sel : [sel];
  if (!targets.length) return;
  gsap.fromTo(targets,
    { ...from, immediateRender: false },
    { ...to, scrollTrigger: { trigger: trigger || targets[0], start, once: true } }
  );
}

/* ════════════════════════════════════════════════════
   SECTION ANIMATIONS
════════════════════════════════════════════════════ */
function initScrollAnimations() {

  // ── Split text for section titles ──
  document.querySelectorAll('.split-target').forEach(el => {
    if (reduced) return;
    ScrollTrigger.create({
      trigger: el,
      start: 'top 82%',
      once: true,
      onEnter() { splitAndAnimate(el, 0); }
    });
  });

  // ── Logos bar ──
  rev('.logos-bar', { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power2.out' }, '.logos-bar');

  // ── Service blocks ──
  document.querySelectorAll('.service-block').forEach((el, i) => {
    rev(el,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.75, delay: i * 0.12, ease: 'power3.out' },
      '.services-grid', 'top 80%'
    );
  });

  // ── Portfolio cards ──
  document.querySelectorAll('.project-card').forEach((el, i) => {
    rev(el,
      { opacity: 0, scale: 0.94 },
      { opacity: 1, scale: 1, duration: 0.65, delay: i * 0.07, ease: 'back.out(1.2)' },
      '.showcase-grid', 'top 82%'
    );
  });

  // ── Stats count-up ──
  document.querySelectorAll('.stat-num').forEach(el => {
    const target  = parseInt(el.dataset.count);
    const suffix  = el.dataset.suffix || '';
    if (isNaN(target)) return;

    if (reduced) { el.textContent = target + suffix; return; }

    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter() {
        gsap.to(obj, {
          v: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate() { el.textContent = Math.round(obj.v) + suffix; },
        });
      }
    });
  });

  // ── Studio section parallax ──
  if (!reduced) {
    gsap.to('.simg--main img', {
      yPercent: -8,
      ease: 'none',
      scrollTrigger: { trigger: '.studio', start: 'top bottom', end: 'bottom top', scrub: 1 }
    });
    gsap.to('.simg--accent img', {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: { trigger: '.studio', start: 'top bottom', end: 'bottom top', scrub: 1.5 }
    });
  }
  rev('.studio__text > *',
    { opacity: 0, x: -40 },
    { opacity: 1, x: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out' },
    '.studio__text', 'top 82%'
  );
  rev('.simg--main',
    { opacity: 0, x: 40 },
    { opacity: 1, x: 0, duration: 0.85, ease: 'power3.out' },
    '.studio__visual', 'top 80%'
  );
  rev('.simg--accent',
    { opacity: 0, scale: 0.9 },
    { opacity: 1, scale: 1, duration: 0.75, delay: 0.3, ease: 'back.out(1.3)' },
    '.studio__visual', 'top 80%'
  );

  // ── Process steps ──
  document.querySelectorAll('.step-block').forEach((el, i) => {
    rev(el,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.65, delay: i * 0.15, ease: 'power2.out' },
      '.processo-steps', 'top 80%'
    );
  });

  // ── Testimonials ──
  document.querySelectorAll('.dep-card').forEach((el, i) => {
    rev(el,
      { opacity: 0, y: 35 },
      { opacity: 1, y: 0, duration: 0.65, delay: i * 0.12, ease: 'power2.out' },
      '.dep-grid', 'top 82%'
    );
  });

  // ── Contact "whip-in" ──
  if (!reduced) {
    gsap.fromTo('.contacto__inner',
      { opacity: 0, y: 60, immediateRender: false },
      {
        opacity: 1, y: 0, duration: 1, ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
        scrollTrigger: { trigger: '.contacto', start: 'top 75%', once: true }
      }
    );
  }
}

/* ════════════════════════════════════════════════════
   MAGNETIC BUTTONS
   Buttons follow mouse within a proximity radius
════════════════════════════════════════════════════ */
(function initMagnetic() {
  if (reduced || window.matchMedia('(pointer: coarse)').matches) return;

  document.querySelectorAll('[data-magnetic]').forEach(el => {
    const STRENGTH = 0.42;
    const RADIUS   = 100;

    el.addEventListener('mousemove', e => {
      const r   = el.getBoundingClientRect();
      const cx  = r.left + r.width  / 2;
      const cy  = r.top  + r.height / 2;
      const dx  = e.clientX - cx;
      const dy  = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < RADIUS) {
        gsap.to(el, {
          x: dx * STRENGTH,
          y: dy * STRENGTH,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.65)', overwrite: 'auto' });
    });
  });
})();

/* ════════════════════════════════════════════════════
   PORTFOLIO FILTER
════════════════════════════════════════════════════ */
(function initFilter() {
  const filters = document.querySelectorAll('.filter');
  const grid    = document.getElementById('showcaseGrid');
  if (!filters.length || !grid) return;

  filters.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;

      filters.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const cards = grid.querySelectorAll('.project-card');

      // Determine show/hide
      const toShow = [];
      const toHide = [];
      cards.forEach(card => {
        if (cat === 'all' || card.dataset.cat === cat) toShow.push(card);
        else toHide.push(card);
      });

      if (reduced) {
        toHide.forEach(c => c.classList.add('hidden'));
        toShow.forEach(c => c.classList.remove('hidden'));
        return;
      }

      // Animate out
      if (toHide.length) {
        gsap.to(toHide, {
          opacity: 0, scale: 0.92, duration: 0.25, ease: 'power2.in',
          onComplete() { toHide.forEach(c => c.classList.add('hidden')); }
        });
      }

      // Animate in after short delay
      setTimeout(() => {
        toShow.forEach(c => c.classList.remove('hidden'));
        gsap.fromTo(toShow,
          { opacity: 0, scale: 0.94, immediateRender: false },
          { opacity: 1, scale: 1, stagger: 0.06, duration: 0.45, ease: 'back.out(1.3)' }
        );
      }, toHide.length ? 270 : 0);
    });
  });
})();

/* ════════════════════════════════════════════════════
   HERO VIDEO FALLBACK
   Shows poster if video can't play (3G etc.)
════════════════════════════════════════════════════ */
(function videoFallback() {
  const video  = document.querySelector('.hero__video');
  const poster = document.querySelector('.hero__poster');
  if (!video || !poster) return;

  // If no video src, show poster
  const hasSrc = [...video.querySelectorAll('source')].some(s => s.src && s.src !== window.location.href);
  if (!hasSrc) {
    poster.style.display = 'block';
    return;
  }

  video.addEventListener('error', () => { poster.style.display = 'block'; });
  video.play().catch(() => { poster.style.display = 'block'; });
})();

/* ════════════════════════════════════════════════════
   BRIEFING FORM
════════════════════════════════════════════════════ */
(function initForm() {
  const form   = document.getElementById('briefingForm');
  const status = document.getElementById('formStatus');
  const submit = document.getElementById('formSubmit');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const nome  = document.getElementById('bNome')?.value.trim();
    const email = document.getElementById('bEmail')?.value.trim();
    const tipo  = form.querySelector('input[name="tipo"]:checked')?.value;

    if (!nome || !email) {
      if (status) { status.textContent = 'Por favor preencha os campos obrigatórios.'; status.style.color = '#F87171'; }
      return;
    }
    if (!tipo) {
      if (status) { status.textContent = 'Seleccione o tipo de projecto.'; status.style.color = '#F87171'; }
      return;
    }

    submit.disabled = true;
    const orig = submit.innerHTML;
    submit.innerHTML = '<span class="btn-inner">A enviar...</span>';

    // "whip" animation on submit
    if (!reduced) {
      gsap.fromTo(submit, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.4)' });
    }

    setTimeout(() => {
      submit.innerHTML = '<span class="btn-inner">✓ Briefing recebido!</span>';
      submit.style.background = 'linear-gradient(135deg,#059669,#10b981)';
      if (status) {
        status.textContent = `Obrigado, ${nome}! Analisamos e respondemos em até 24 horas.`;
        status.style.color = 'var(--electric)';
      }
      if (!reduced) {
        gsap.fromTo('.briefing-form',
          { boxShadow: '0 0 0 rgba(0,212,255,0)' },
          { boxShadow: '0 0 60px rgba(0,212,255,0.08)', duration: 0.6, yoyo: true, repeat: 1 }
        );
      }
      setTimeout(() => {
        submit.innerHTML = orig;
        submit.style.background = '';
        submit.disabled = false;
        if (status) status.textContent = '';
        form.reset();
      }, 5000);
    }, 1200);
  });
})();

/* ════════════════════════════════════════════════════
   SMOOTH SCROLL
════════════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - (nav?.offsetHeight || 72) - 12;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    links?.classList.remove('open');
    burger?.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ════════════════════════════════════════════════════
   GRID LINE PARALLAX — subtle background decoration
════════════════════════════════════════════════════ */
(function bgParallax() {
  if (reduced) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY * 0.02;
    document.documentElement.style.setProperty('--scroll-y', `${y}px`);
  }, { passive: true });
})();

/* ════════════════════════════════════════════════════
   INIT
════════════════════════════════════════════════════ */
initScrollAnimations();

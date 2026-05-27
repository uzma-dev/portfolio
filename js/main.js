/* ═══════════════════════════════════════
   UZMA HABEEBA SHAIK — PORTFOLIO JS
   ═══════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;
const shouldReduceFx = prefersReducedMotion || isCoarsePointer;

/* ── 1. CUSTOM CURSOR ── */
const cursor   = document.getElementById('cursor');
const follower = document.getElementById('cursor-follower');
let mx = 0, my = 0, fx = 0, fy = 0;

if (!isCoarsePointer && cursor && follower) {
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    gsap.to(cursor, { x: mx, y: my, duration: 0.1, ease: 'none' });
  });
  (function animateFollower() {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    gsap.set(follower, { x: fx, y: fy });
    requestAnimationFrame(animateFollower);
  })();
}

/* ── 2. PARTICLE CANVAS ── */
const canvas = document.getElementById('particle-canvas');
const ctx    = canvas ? canvas.getContext('2d') : null;
let W, H, particles = [];

const PASTEL_COLORS = ['#C4ABFF','#FFB3D1','#A0E8CC','#FFD0A8','#A8D8FF','#E8DEFF'];

function resizeCanvas() {
  if (!canvas) return;
  W = canvas.width  = canvas.offsetWidth;
  H = canvas.height = canvas.offsetHeight;
}
if (canvas) {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
}

class Particle {
  constructor() { this.reset(true); }
  reset(init = false) {
    this.x   = Math.random() * W;
    this.y   = init ? Math.random() * H : H + 10;
    this.r   = Math.random() * 3 + 1;
    this.vy  = -(Math.random() * 0.4 + 0.2);
    this.vx  = (Math.random() - 0.5) * 0.3;
    this.a   = Math.random() * 0.4 + 0.1;
    this.col = PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)];
    this.wobble = Math.random() * Math.PI * 2;
    this.wobbleSpeed = Math.random() * 0.02 + 0.005;
  }
  update() {
    this.wobble += this.wobbleSpeed;
    this.x += this.vx + Math.sin(this.wobble) * 0.3;
    this.y += this.vy;
    if (this.y < -10) this.reset();
  }
  draw() {
    ctx.save();
    ctx.globalAlpha = this.a;
    ctx.fillStyle   = this.col;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

const particleCount = shouldReduceFx ? 24 : 60;
for (let i = 0; i < particleCount; i++) particles.push(new Particle());

function animateParticles() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animateParticles);
}
if (!prefersReducedMotion) animateParticles();

/* ── 3. HERO ENTRANCE ANIMATION ── */
const heroTL = gsap.timeline({ defaults: { ease: 'power3.out' } });

// Wrap each line's text in an inner span for clip reveal
document.querySelectorAll('.hero-name .line').forEach(line => {
  const inner = document.createElement('span');
  inner.className = 'line-inner';
  inner.innerHTML = line.innerHTML;
  line.innerHTML = '';
  line.appendChild(inner);
});

if (prefersReducedMotion) {
  gsap.set(['#hero-tag', '#hero-subtitle', '#hero-chips', '#hero-cta', '#hero-photo', '.hero-float-card', '.chip', '.hero-name .line-inner'], {
    clearProps: 'all',
    opacity: 1,
    y: 0
  });
} else {
  heroTL
    .to('#hero-tag', { opacity: 1, y: 0, duration: 0.7, delay: 0.3 })
    .to('.hero-name .line-inner', {
      y: 0, duration: 0.9, stagger: 0.12, ease: 'power4.out'
    }, '-=0.3')
    .to('#hero-subtitle', { opacity: 1, y: 0, duration: 0.8 }, '-=0.4')
    .to('#hero-chips', { opacity: 1, duration: 0.5 }, '-=0.4')
    .to('.chip', { opacity: 1, y: 0, stagger: 0.08, duration: 0.5, ease: 'back.out(1.4)' }, '<')
    .to('#hero-cta', { opacity: 1, duration: 0.5 }, '-=0.2')
    .fromTo('#hero-photo', { opacity: 0, x: 60, scale: 0.95 }, { opacity: 1, x: 0, scale: 1, duration: 1, ease: 'power3.out' }, '-=0.8')
    .fromTo('.hero-float-card', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6, stagger: 0.2, ease: 'back.out(2)' }, '-=0.4');
}

/* ── 4. SCROLL REVEAL (gs-reveal elements) ── */
document.querySelectorAll('.gs-reveal').forEach(el => {
  const delay = parseFloat(el.dataset.delay || 0);
  gsap.to(el, {
    opacity: 1, y: 0, duration: prefersReducedMotion ? 0.01 : 0.8, delay,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: el,
      start: 'top 85%',
      toggleActions: 'play none none none'
    }
  });
});

/* ── 5. STAT CARD COUNTERS ── */
document.querySelectorAll('.stat-card').forEach(card => {
  const count  = parseFloat(card.dataset.count);
  const suffix = card.dataset.suffix || '';
  const label  = card.dataset.label || '';
  const isFloat = card.dataset.count.includes('.');

  card.innerHTML = `<div class="stat-num">0</div><div class="stat-label">${label}</div>`;
  const numEl = card.querySelector('.stat-num');

  ScrollTrigger.create({
    trigger: card,
    start: 'top 80%',
    once: true,
    onEnter() {
      gsap.to({ val: 0 }, {
        val: count, duration: 1.8, ease: 'power2.out',
        onUpdate() {
          const v = this.targets()[0].val;
          numEl.textContent = (isFloat ? v.toFixed(2) : Math.round(v)) + suffix;
        }
      });
    }
  });
});

/* ── 6. NAV SCROLL EFFECT ── */
ScrollTrigger.create({
  start: 80,
  onEnter:     () => document.getElementById('navbar').classList.add('scrolled'),
  onLeaveBack: () => document.getElementById('navbar').classList.remove('scrolled')
});

/* ── 7. BURGER MENU ── */
const burger    = document.getElementById('burger');
const mobileNav = document.getElementById('nav-mobile');
burger?.setAttribute('aria-expanded', 'false');

burger?.addEventListener('click', () => {
  burger.classList.toggle('open');
  mobileNav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(burger.classList.contains('open')));
  document.body.style.overflow = burger.classList.contains('open') ? 'hidden' : '';
});
document.querySelectorAll('.nav-mobile a').forEach(a => {
  a.addEventListener('click', () => {
    burger.classList.remove('open');
    mobileNav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

/* ── 8. MAGNETIC BUTTONS ── */
if (!shouldReduceFx) {
  document.querySelectorAll('[data-magnetic]').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r   = el.getBoundingClientRect();
      const cx  = r.left + r.width  / 2;
      const cy  = r.top  + r.height / 2;
      const dx  = (e.clientX - cx) * 0.35;
      const dy  = (e.clientY - cy) * 0.35;
      gsap.to(el, { x: dx, y: dy, duration: 0.4, ease: 'power2.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    });
  });
}

/* ── 9. 3D CARD TILT ── */
if (!shouldReduceFx) {
  document.querySelectorAll('.tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const cx = r.left + r.width  / 2;
      const cy = r.top  + r.height / 2;
      const dx = (e.clientX - cx) / (r.width  / 2);
      const dy = (e.clientY - cy) / (r.height / 2);
      const rx = -dy * 8;
      const ry =  dx * 8;
      gsap.to(card, {
        rotateX: rx, rotateY: ry, scale: 1.02,
        duration: 0.4, ease: 'power2.out',
        transformPerspective: 800
      });
      // glow follow
      const gx = ((e.clientX - r.left) / r.width)  * 100;
      const gy = ((e.clientY - r.top)  / r.height) * 100;
      card.style.setProperty('--gx', `${gx}%`);
      card.style.setProperty('--gy', `${gy}%`);
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.5)' });
    });
  });
}

/* ── 10. SECTION TITLE SPLIT REVEAL ── */
document.querySelectorAll('.section-title').forEach(title => {
  gsap.from(title, {
    opacity: 0, y: 40, duration: 0.9, ease: 'power3.out',
    scrollTrigger: { trigger: title, start: 'top 88%', toggleActions: 'play none none none' }
  });
});
document.querySelectorAll('.section-label').forEach(label => {
  gsap.from(label, {
    opacity: 0, x: -20, duration: 0.7, ease: 'power3.out',
    scrollTrigger: { trigger: label, start: 'top 90%', toggleActions: 'play none none none' }
  });
});

/* ── 11. CONFETTI BURST ── */
const confettiBtn = document.getElementById('confetti-btn');
const CONFETTI_COLORS = ['#E8DEFF','#FFD6E8','#D4F5E9','#FFE8D4','#C4ABFF','#FFB3D1','#A0E8CC'];

function spawnConfetti(x, y) {
  for (let i = 0; i < 40; i++) {
    const el   = document.createElement('div');
    const size = Math.random() * 10 + 5;
    const isSquare = Math.random() > 0.5;
    el.style.cssText = `
      position:fixed; width:${size}px; height:${size}px;
      background:${CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)]};
      border-radius:${isSquare ? '3px' : '50%'};
      left:${x}px; top:${y}px;
      pointer-events:none; z-index:9999;
      transform:translate(-50%,-50%);
    `;
    document.body.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const dist  = Math.random() * 200 + 60;
    const rot   = Math.random() * 720 - 360;
    el.animate([
      { transform: `translate(-50%,-50%) scale(1) rotate(0deg)`, opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(angle)*dist}px), calc(-50% + ${Math.sin(angle)*dist}px)) scale(0) rotate(${rot}deg)`, opacity: 0 }
    ], {
      duration: 800 + Math.random() * 500,
      easing: 'cubic-bezier(0,0,0.2,1)'
    }).onfinish = () => el.remove();
  }
}

confettiBtn?.addEventListener('click', e => spawnConfetti(e.clientX, e.clientY));

/* ── 12. SKILL PILL STAGGER ON SCROLL ── */
document.querySelectorAll('.skill-group').forEach(group => {
  const pills = group.querySelectorAll('.skill-pill');
  gsap.from(pills, {
    opacity: 0, scale: 0.8, duration: 0.4, stagger: 0.04, ease: 'back.out(2)',
    scrollTrigger: { trigger: group, start: 'top 80%', toggleActions: 'play none none none' }
  });
});

/* ── 13. PARALLAX BLOBS ── */
if (!shouldReduceFx) {
  document.addEventListener('mousemove', e => {
    const pct = { x: (e.clientX / window.innerWidth  - 0.5), y: (e.clientY / window.innerHeight - 0.5) };
    gsap.to('.blob-1', { x:  pct.x * 30, y: pct.y * 20, duration: 2, ease: 'power1.out' });
    gsap.to('.blob-2', { x: -pct.x * 20, y: pct.y * 30, duration: 2, ease: 'power1.out' });
    gsap.to('.blob-3', { x:  pct.x * 40, y: pct.y * 40, duration: 2, ease: 'power1.out' });
  });
}

/* ── 14. ACH ITEMS STAGGER ── */
ScrollTrigger.create({
  trigger: '.ach-list',
  start: 'top 80%',
  once: true,
  onEnter() {
    gsap.from('.ach-item', {
      opacity: 0, x: -40, duration: 0.6,
      stagger: 0.1, ease: 'power3.out'
    });
  }
});

/* ── 15. SCROLL HINT FADE OUT ── */
window.addEventListener('scroll', () => {
  const hint = document.getElementById('scroll-hint');
  if (hint) hint.style.opacity = window.scrollY > 80 ? '0' : '';
}, { passive: true });

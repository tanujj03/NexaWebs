/* ========================
   NexaWebs — Global Script
   ======================== */

/* ── Page Loader ── */
window.addEventListener('load', () => {
  const loader = document.getElementById('page-loader');
  if (!loader) return;
  setTimeout(() => loader.classList.add('hidden'), 1400);
});

/* ── Custom Cursor ── */
const dot = document.getElementById('cursor-dot');
const ring = document.getElementById('cursor-ring');
if (dot && ring && window.innerWidth > 768) {
  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX; mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });
  (function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  })();
  document.querySelectorAll('a,button,.filter-btn,.accordion-trigger,.portfolio-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.style.transform = 'translate(-50%,-50%) scale(1.8)';
      ring.style.width = '56px'; ring.style.height = '56px';
      ring.style.borderColor = 'var(--gold-light)';
    });
    el.addEventListener('mouseleave', () => {
      dot.style.transform = 'translate(-50%,-50%) scale(1)';
      ring.style.width = '36px'; ring.style.height = '36px';
      ring.style.borderColor = 'var(--gold)';
    });
  });
}

/* ── Scroll Progress Bar ── */
const progressBar = document.getElementById('scroll-progress');
if (progressBar) {
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    progressBar.style.width = pct + '%';
  }, { passive: true });
}

/* ── Navbar Scroll ── */
const navbar = document.querySelector('.navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
}

/* ── Mobile Nav ── */
const hamburger = document.querySelector('.nav-hamburger');
const mobileNav = document.querySelector('.nav-mobile');
if (hamburger && mobileNav) {
  const navOverlay = document.createElement('div');
  navOverlay.className = 'nav-overlay';
  document.body.appendChild(navOverlay);

  function openMobileNav() {
    hamburger.classList.add('open');
    mobileNav.classList.add('open');
    navOverlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    navOverlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    mobileNav.classList.contains('open') ? closeMobileNav() : openMobileNav();
  });

  navOverlay.addEventListener('click', closeMobileNav);

  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', closeMobileNav);
  });
}

/* ── Active Nav Link ── */
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(a => {
  const href = a.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    a.classList.add('active');
  }
});

/* ── Page Transitions ── */
const overlay = document.getElementById('page-transition');
if (overlay) {
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto') || href.startsWith('tel') || href.startsWith('wa.me')) return;
    a.addEventListener('click', e => {
      e.preventDefault();
      overlay.classList.add('active');
      setTimeout(() => { window.location.href = href; }, 380);
    });
  });
  window.addEventListener('pageshow', () => overlay.classList.remove('active'));
}

/* ── Intersection Observer Animations ── */
const animEls = document.querySelectorAll('.anim-fade-up, .anim-fade-left, .anim-fade-right');
if (animEls.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  animEls.forEach(el => io.observe(el));
}

/* ── Stats Counter ── */
function animateCount(el) {
  const target = parseInt(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  let start = 0;
  const duration = 1600;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(ease * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counters = document.querySelectorAll('.stat-count');
if (counters.length) {
  const cio = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        cio.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => cio.observe(c));
}

/* ── Skill Bars ── */
const skillFills = document.querySelectorAll('.skill-fill');
if (skillFills.length) {
  const sio = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.dataset.width;
        sio.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  skillFills.forEach(f => sio.observe(f));
}

/* ── Accordion ── */
document.querySelectorAll('.accordion-trigger').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.accordion-item');
    const body = item.querySelector('.accordion-body');
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.accordion-item.open').forEach(o => {
      o.classList.remove('open');
      o.querySelector('.accordion-body').style.maxHeight = '0';
    });
    if (!isOpen) {
      item.classList.add('open');
      body.style.maxHeight = body.scrollHeight + 'px';
    }
  });
});

/* ── Portfolio Filter ── */
const filterBtns = document.querySelectorAll('.filter-btn');
const portfolioCards = document.querySelectorAll('.portfolio-card[data-category]');
if (filterBtns.length && portfolioCards.length) {
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      portfolioCards.forEach(card => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.style.opacity = show ? '1' : '0.2';
        card.style.transform = show ? 'scale(1)' : 'scale(0.95)';
        card.style.pointerEvents = show ? 'auto' : 'none';
        card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      });
    });
  });
}

/* ── Contact Form — Node.js / Nodemailer backend ── */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    const errorEl  = document.getElementById('form-error');
    const formBody = document.getElementById('form-body');
    const overlay  = document.getElementById('form-sent-overlay');
    const btn      = contactForm.querySelector('button[type="submit"]');

    errorEl?.classList.remove('show');

    const originalText = btn.textContent;
    btn.textContent = 'Sending…';
    btn.disabled = true;

    const data = Object.fromEntries(new FormData(contactForm).entries());

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok && result.success) {
        contactForm.reset();
        showSentOverlay(formBody, overlay);
      } else {
        throw new Error(result.error || 'Server error');
      }
    } catch (err) {
      console.error('Contact form error:', err);
      if (errorEl) {
        errorEl.textContent = '❌ ' + (err.message === 'Failed to fetch'
          ? 'Could not reach the server. Make sure server.js is running.'
          : err.message || 'Something went wrong. Please try again or message us on WhatsApp.');
        errorEl.classList.add('show');
        errorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  });
}

function showSentOverlay(formBody, overlay) {
  if (!formBody || !overlay) return;

  const circle = overlay.querySelector('.checkmark-circle');
  const tick   = overlay.querySelector('.checkmark-tick');

  /* 1 — fade out the form body */
  formBody.classList.add('fading');

  /* 2 — after form fades, show overlay and trigger SVG draw */
  setTimeout(() => {
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('show');

    /* Draw circle first, tick follows via CSS transition-delay */
    requestAnimationFrame(() => {
      circle?.classList.add('drawn');
      tick?.classList.add('drawn');
    });
  }, 420);

  /* 3 — after 3.2 s total, fade overlay out and restore form */
  setTimeout(() => {
    overlay.classList.remove('show');

    setTimeout(() => {
      /* Reset overlay for next use */
      overlay.setAttribute('aria-hidden', 'true');
      circle?.classList.remove('drawn');
      tick?.classList.remove('drawn');

      /* Fade form back in */
      formBody.classList.remove('fading');
    }, 500); /* wait for overlay fade-out transition */
  }, 3800);
}

/* ── Vanilla Tilt (service cards) ── */
function initTilt() {
  if (typeof VanillaTilt === 'undefined') return;
  VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
    max: 12,
    speed: 400,
    glare: true,
    'max-glare': 0.15,
    gyroscope: false,
  });
}
if (document.readyState === 'complete') initTilt();
else window.addEventListener('load', initTilt);

/* ── GSAP Hero Float (only on home) ── */
function initGSAP() {
  if (typeof gsap === 'undefined') return;
  const mockup = document.getElementById('hero-mockup');
  if (mockup) {
    gsap.to(mockup, {
      y: -20,
      duration: 3,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    });
    gsap.from(mockup, { opacity: 0, x: 60, duration: 1.2, ease: 'power3.out', delay: 1 });
  }

  /* Hero headline stagger */
  const words = document.querySelectorAll('.hero-word');
  if (words.length) {
    gsap.from(words, {
      opacity: 0,
      y: 40,
      stagger: 0.12,
      duration: 0.7,
      ease: 'power3.out',
      delay: 0.4,
    });
  }

  /* Hero sub + CTA */
  const heroSub = document.querySelector('.hero-sub-anim');
  if (heroSub) gsap.from(heroSub, { opacity: 0, y: 20, duration: 0.9, ease: 'power3.out', delay: 1.2 });
}
if (document.readyState === 'complete') initGSAP();
else window.addEventListener('load', initGSAP);

/* ── Footer parallax ── */
const footer = document.querySelector('.footer');
if (footer) {
  window.addEventListener('scroll', () => {
    const rect = footer.getBoundingClientRect();
    const offset = Math.max(0, window.innerHeight - rect.top) * 0.04;
    footer.style.backgroundPositionY = offset + 'px';
  }, { passive: true });
}

/* ── Magnetic portfolio card hover ── */
document.querySelectorAll('.portfolio-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    card.querySelector('.portfolio-front')?.style.setProperty('transform', `translate(${x}px,${y}px)`);
  });
  card.addEventListener('mouseleave', () => {
    card.querySelector('.portfolio-front')?.style.setProperty('transform', 'translate(0,0)');
  });
});

/* ══════════════════════════════════════════════════════
   PIXELFORGE STUDIO — MAIN SCRIPT
   Handles: Cursor, Particles, Navbar, AOS, Skill Bars,
            Counter Animations, Mobile Menu, Contact Form
═══════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ────────────────────────────────────────
     1. AOS — Animate On Scroll
  ──────────────────────────────────────── */
  AOS.init({
    duration: 850,
    easing: 'ease-out-cubic',
    once: true,
    offset: 60,
  });

  /* ────────────────────────────────────────
     2. Custom Cursor
  ──────────────────────────────────────── */
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');

  if (dot && ring && window.matchMedia('(pointer: fine)').matches) {
    let dotX = 0, dotY = 0;
    let ringX = 0, ringY = 0;
    let animId;

    document.addEventListener('mousemove', (e) => {
      dotX = e.clientX; dotY = e.clientY;
    });

    const animateCursor = () => {
      // Instant dot
      dot.style.left  = dotX + 'px';
      dot.style.top   = dotY + 'px';

      // Lagged ring (lerp)
      ringX += (dotX - ringX) * 0.18;
      ringY += (dotY - ringY) * 0.18;
      ring.style.left = ringX + 'px';
      ring.style.top  = ringY + 'px';

      animId = requestAnimationFrame(animateCursor);
    };
    animateCursor();

    // Active state on interactive elements
    const interactables = document.querySelectorAll(
      'a, button, input, select, textarea, [tabindex], .service-card, .portfolio-card, .pricing-card, .skill-card'
    );
    interactables.forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-active'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-active'));
    });
  }

  /* ────────────────────────────────────────
     3. Particle Canvas
  ──────────────────────────────────────── */
  const canvas = document.getElementById('particleCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, particles = [], animFrame;

    const CONFIG = {
      count: 60,
      maxRadius: 2,
      speed: 0.35,
      connectDistance: 130,
      colors: ['rgba(59,130,246,', 'rgba(139,92,246,', 'rgba(34,211,238,'],
    };

    const resize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };

    class Particle {
      constructor() { this.reset(true); }
      reset(init = false) {
        this.x   = Math.random() * W;
        this.y   = init ? Math.random() * H : Math.random() * H;
        this.vx  = (Math.random() - 0.5) * CONFIG.speed;
        this.vy  = (Math.random() - 0.5) * CONFIG.speed;
        this.r   = Math.random() * CONFIG.maxRadius + 0.5;
        this.col = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > W) this.vx *= -1;
        if (this.y < 0 || this.y > H) this.vy *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.col + '0.6)';
        ctx.fill();
      }
    }

    const initParticles = () => {
      particles = [];
      for (let i = 0; i < CONFIG.count; i++) particles.push(new Particle());
    };

    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONFIG.connectDistance) {
            const alpha = (1 - dist / CONFIG.connectDistance) * 0.35;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(139,92,246,${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    };

    const loop = () => {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { p.update(); p.draw(); });
      drawLines();
      animFrame = requestAnimationFrame(loop);
    };

    resize();
    initParticles();
    loop();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); initParticles(); }, 200);
    });
  }

  /* ────────────────────────────────────────
     4. Sticky Navbar + Active Link Tracking
  ──────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  const updateNav = () => {
    // Scrolled class
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    // Active link tracking
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 200) current = sec.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });

    // Back-to-top button
    backToTopBtn.classList.toggle('visible', window.scrollY > 400);
  };

  window.addEventListener('scroll', updateNav, { passive: true });

  /* ────────────────────────────────────────
     5. Mobile Menu Toggle
  ──────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const mobileOverlay = document.getElementById('mobileOverlay');
  const mobLinks = document.querySelectorAll('.mob-link');

  const toggleMenu = (state) => {
    const open = state !== undefined ? state : !mobileOverlay.classList.contains('open');
    mobileOverlay.classList.toggle('open', open);
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => toggleMenu());
  mobLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });
  mobileOverlay.addEventListener('click', (e) => {
    if (e.target === mobileOverlay) toggleMenu(false);
  });

  /* ────────────────────────────────────────
     6. Smooth Scrolling
  ──────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = navbar.offsetHeight;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ────────────────────────────────────────
     7. Animated Counter (Hero Stats)
  ──────────────────────────────────────── */
  const counterEls = document.querySelectorAll('.stat-num');
  let countersStarted = false;

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const heroObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !countersStarted) {
        countersStarted = true;
        counterEls.forEach(el => animateCounter(el));
      }
    });
  }, { threshold: 0.5 });

  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) heroObserver.observe(heroStats);

  /* ────────────────────────────────────────
     8. Skill Bar Animations
  ──────────────────────────────────────── */
  const skillBars = document.querySelectorAll('.skill-bar');

  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const width = bar.getAttribute('data-width');
        // Small delay for staggered effect
        const idx = [...skillBars].indexOf(bar);
        setTimeout(() => {
          bar.style.width = width + '%';
        }, idx * 120);
        skillObserver.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  skillBars.forEach(bar => skillObserver.observe(bar));

  /* ────────────────────────────────────────
     9. Back to Top Button
  ──────────────────────────────────────── */
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ────────────────────────────────────────
     10. Service Cards — Glow on mouse move
  ──────────────────────────────────────── */
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.04), rgba(255,255,255,0.01))`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });

  /* ────────────────────────────────────────
     11. Portfolio card tilt effect
  ──────────────────────────────────────── */
  document.querySelectorAll('.portfolio-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      const tiltX = y * -4;
      const tiltY = x * 4;
      card.style.transform = `translateY(-8px) perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  /* ────────────────────────────────────────
     12. Contact Form
  ──────────────────────────────────────── */
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
      btn.disabled = true;

      // Simulate sending (replace with actual backend/EmailJS integration)
      setTimeout(() => {
        form.classList.add('hidden');
        if (formSuccess) formSuccess.classList.remove('hidden');
      }, 1800);
    });
  }

  /* ────────────────────────────────────────
     13. Pricing card shimmer on hover
  ──────────────────────────────────────── */
  document.querySelectorAll('.pricing-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--shimmer-x', x + '%');
      card.style.setProperty('--shimmer-y', y + '%');
    });
  });

  /* ────────────────────────────────────────
     14. Section entrance — simple glow sweep
  ──────────────────────────────────────── */
  const glowSweepObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.section-pad').forEach(sec => {
    glowSweepObserver.observe(sec);
  });

  /* ────────────────────────────────────────
     15. Floating shape parallax on scroll
  ──────────────────────────────────────── */
  const heroShapes = document.querySelectorAll('.shape');
  const blobs = document.querySelectorAll('.blob');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    heroShapes.forEach((shape, i) => {
      const speed = 0.02 + i * 0.005;
      shape.style.transform = `translateY(${scrollY * speed}px) rotate(${scrollY * 0.02}deg)`;
    });
    blobs.forEach((blob, i) => {
      const speed = 0.04 + i * 0.01;
      blob.style.transform = `translateY(${scrollY * speed}px)`;
    });
  }, { passive: true });

  /* ────────────────────────────────────────
     16. Why cards — stagger on scroll
  ──────────────────────────────────────── */
  const whyCards = document.querySelectorAll('.why-card');
  const whyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${i * 60}ms`;
        entry.target.classList.add('in-view');
      }
    });
  }, { threshold: 0.2 });
  whyCards.forEach(c => whyObserver.observe(c));

  /* ────────────────────────────────────────
     13. IoT Idea Submission Form
  ──────────────────────────────────────── */
  const iotForm = document.getElementById('iotIdeaForm');
  const iotSuccessMsg = document.getElementById('iotSuccessMsg');
  const iotResetBtn = document.getElementById('iotResetBtn');

  if (iotForm && iotSuccessMsg && iotResetBtn) {
    iotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Get form data
      const name = document.getElementById('iotName').value;
      const email = document.getElementById('iotEmail').value;
      const phone = document.getElementById('iotPhone').value;
      const budget = document.getElementById('iotBudget').value;
      const title = document.getElementById('iotTitle').value;
      const desc = document.getElementById('iotDesc').value;

      // Save data locally so the Admin Dashboard can read it
      const newLead = {
        id: 'req-' + Date.now().toString(36) + Math.random().toString(36).substr(2),
        date: new Date().toLocaleDateString(),
        name, email, phone, budget, title, desc,
        status: 'under-review',
        notes: ''
      };
      
      const existingLeads = JSON.parse(localStorage.getItem('pf_leads') || '[]');
      existingLeads.unshift(newLead);
      localStorage.setItem('pf_leads', JSON.stringify(existingLeads));

      console.log('IoT Idea Saved successfully!');

      // Simulate network requesting loading state and EMAIL sending
      const submitBtn = iotForm.querySelector('.submit-btn');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = '<span>Sending Email... <i class="fas fa-spinner fa-spin"></i></span>';
      submitBtn.style.pointerEvents = 'none';

      // Advanced Email Simulation Console Output
      console.log('--- SYSTEM: SENDING AUTO-CONFIRMATION EMAIL ---');
      console.log(`To: ${email}`);
      console.log(`Subject: Your Project Request Received 🚀`);
      console.log(`Message:\nHi ${name},\n\nThank you for submitting your project idea to PixelForge Studio.\nOur team is currently reviewing your request.\nWe will contact you soon with:\n✔ Pricing\n✔ Plan of action\n\nStay tuned!\n– PixelForge Studio Team`);
      console.log('-----------------------------------------------');

      // Simulate delay for realism (sending email)
      setTimeout(() => {
        // Redirect user to the new Customer Status Tracker
        window.location.href = `status.html?id=${newLead.id}`;
      }, 1500);
    });

    iotResetBtn.addEventListener('click', () => {
      // Reset the form fields
      iotForm.reset();
      
      // Hide success message, show form
      iotSuccessMsg.classList.add('hidden');
      iotForm.style.display = 'flex';
      
      // Small focus delay for UX
      setTimeout(() => {
        document.getElementById('iotName').focus();
      }, 100);
    });
  }

  /* ────────────────────────────────────────
     init done
  ──────────────────────────────────────── */
  console.log('%cPixelForge Studio 🚀', 'color:#3b82f6; font-size:1.2rem; font-weight:700;');
  console.log('%cWe build websites that stand out.', 'color:#8b5cf6; font-size:0.9rem;');
});

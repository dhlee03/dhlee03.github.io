/* Portfolio interactions: theme toggle, mobile nav, scroll reveal,
   active nav highlighting, copy-email button, footer year. */
(() => {
  const root = document.documentElement;

  /* Text set from JavaScript, per page language */
  const text =
    root.lang === 'ko'
      ? { toLight: '라이트 테마로 전환', toDark: '다크 테마로 전환', copied: '복사됨!' }
      : { toLight: 'Switch to light theme', toDark: 'Switch to dark theme', copied: 'Copied!' };

  /* ---------- Theme toggle ---------- */
  const themeToggle = document.querySelector('.theme-toggle');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? text.toLight : text.toDark
      );
    }
  }

  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        /* localStorage unavailable (private mode) — ignore */
      }
    });
  }

  /* ---------- Mobile navigation ---------- */
  const header = document.querySelector('.site-header');
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('nav-links');

  function closeNav() {
    if (!navLinks || !navToggle) return;
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav();
    });
    document.addEventListener('click', (event) => {
      if (header && !header.contains(event.target)) closeNav();
    });
  }

  /* ---------- Header border on scroll ---------- */
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Active nav link ---------- */
  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  if ('IntersectionObserver' in window && sections.length && navAnchors.length) {
    const linkById = new Map();
    navAnchors.forEach((a) => linkById.set(a.getAttribute('href').slice(1), a));

    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navAnchors.forEach((a) => a.classList.remove('active'));
          const link = linkById.get(entry.target.id);
          if (link) link.classList.add('active');
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    sections.forEach((section) => spy.observe(section));
  }

  /* ---------- Language switch: stay on the same section ---------- */
  document.querySelectorAll('.lang-switch a').forEach((link) => {
    link.addEventListener('click', () => {
      const active = document.querySelector('.nav-links a.active');
      const hash = active ? active.getAttribute('href') : window.location.hash;
      if (hash && hash !== '#top' && window.scrollY > 200) {
        link.setAttribute('href', link.getAttribute('href').split('#')[0] + hash);
      }
    });
  });

  /* ---------- Copy email ---------- */
  const copyBtn = document.querySelector('.copy-btn');
  if (copyBtn) {
    const label = copyBtn.querySelector('.copy-label');
    const original = label ? label.textContent : '';
    let resetTimer = 0;

    copyBtn.addEventListener('click', async () => {
      const text = copyBtn.getAttribute('data-copy') || '';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          throw new Error('Clipboard API unavailable');
        }
      } catch (err) {
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
        } catch (e) {
          /* ignore */
        }
        temp.remove();
      }
      copyBtn.classList.add('copied');
      if (label) label.textContent = text.copied;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.classList.remove('copied');
        if (label) label.textContent = original;
      }, 1600);
    });
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

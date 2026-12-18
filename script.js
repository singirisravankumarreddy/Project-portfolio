/* ==========================================================================
   Portfolio Interactive Scripts — Singiri Sravan Kumar Reddy
   Pure Vanilla JavaScript (ES6+), modularized for clarity and maintainability.
   ========================================================================== */

(() => {
  'use strict';

  // Mark document as JS-enabled for progressive-enhancement scroll reveals
  document.documentElement.classList.add('js-enabled');

  const STORAGE_THEME_KEY = 'sskr-portfolio-theme';
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // -------------------- Utility: Accessible Toast --------------------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    // Fallback for file:// or non-HTTPS contexts
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    document.execCommand('copy');
    document.body.removeChild(temp);
  }

  // -------------------- 1. Theme Toggle (Dark Default) --------------------
  function initThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    const applyTheme = (theme) => {
      const normalized = theme === 'light' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', normalized);

      if (themeMeta) {
        themeMeta.setAttribute('content', normalized === 'light' ? '#f8fafc' : '#0b0f19');
      }

      if (toggleBtn) {
        const isLight = normalized === 'light';
        toggleBtn.setAttribute('aria-pressed', String(isLight));
        toggleBtn.setAttribute(
          'aria-label',
          isLight ? 'Switch to dark theme' : 'Switch to light theme'
        );
      }
    };

    let savedTheme = 'dark';
    try {
      const stored = window.localStorage.getItem(STORAGE_THEME_KEY);
      if (stored === 'light' || stored === 'dark') {
        savedTheme = stored;
      }
    } catch {
      // Ignore localStorage access errors in restricted environments
    }

    applyTheme(savedTheme);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'light' ? 'dark' : 'light';
        applyTheme(next);
        try {
          window.localStorage.setItem(STORAGE_THEME_KEY, next);
        } catch {
          // Ignore storage errors
        }
      });
    }
  }

  // -------------------- 2. Scroll Progress, Header & Back-to-Top --------------------
  function initScrollIndicators() {
    const progressBar = document.getElementById('scroll-progress-bar');
    const header = document.getElementById('site-header');
    const backToTopBtn = document.getElementById('back-to-top');

    let ticking = false;

    const updateOnScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = `${progress.toFixed(2)}%`;
      }

      if (header) {
        header.classList.toggle('is-scrolled', scrollTop > 16);
      }

      if (backToTopBtn) {
        backToTopBtn.hidden = scrollTop < 380;
      }

      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );

    updateOnScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  // -------------------- 3. Mobile Hamburger Drawer --------------------
  function initMobileNav() {
    const navToggle = document.getElementById('nav-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!navToggle || !drawer) return;

    const setDrawerState = (open) => {
      drawer.hidden = !open;
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute(
        'aria-label',
        open ? 'Close navigation menu' : 'Open navigation menu'
      );
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isOpen);
    });

    // Close drawer when any mobile link is clicked
    drawer.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        setDrawerState(false);
      }
    });

    // Close drawer on Escape key
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !drawer.hidden) {
        setDrawerState(false);
        navToggle.focus();
      }
    });

    // Close drawer when clicking outside header/drawer
    document.addEventListener('click', (event) => {
      if (drawer.hidden) return;
      if (!event.target.closest('#site-header')) {
        setDrawerState(false);
      }
    });

    // Ensure drawer resets on desktop resize
    window.addEventListener('resize', () => {
      if (window.innerWidth > 980 && !drawer.hidden) {
        setDrawerState(false);
      }
    });
  }

  // -------------------- 4. Active Nav Section Highlighting --------------------
  function initActiveNavHighlight() {
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link[data-section], .mobile-nav-link[data-section]');
    if (!sections.length || !navLinks.length) return;

    const setActiveSection = (sectionId) => {
      navLinks.forEach((link) => {
        const isMatch = link.dataset.section === sectionId;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-30% 0px -55% 0px',
          threshold: 0.01
        }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  // -------------------- 5. Scroll Reveal Animations --------------------
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -45px 0px',
        threshold: 0.08
      }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // -------------------- 6. Project Category Filtering --------------------
  function initProjectFiltering() {
    const filterButtons = document.querySelectorAll('.filter-btn[data-filter]');
    const projectCards = document.querySelectorAll('#projects-grid .project-card[data-category]');
    const statusEl = document.getElementById('project-filter-status');

    if (!filterButtons.length || !projectCards.length) return;

    const applyFilter = (category) => {
      let visibleCount = 0;

      projectCards.forEach((card) => {
        const matches = category === 'all' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !matches);
        if (matches) {
          visibleCount += 1;
          card.classList.add('is-visible');
        }
      });

      filterButtons.forEach((btn) => {
        const isActive = btn.dataset.filter === category;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      if (statusEl) {
        statusEl.textContent = `Showing ${visibleCount} project${visibleCount === 1 ? '' : 's'}.`;
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.dataset.filter || 'all');
      });
    });
  }

  // -------------------- 7. Placeholder Link & Copy Email Helpers --------------------
  function initContactAndPlaceholderHelpers() {
    const placeholderLinks = document.querySelectorAll('[data-placeholder-link]');
    const placeholderMessages = {
      github: 'Placeholder link: Update with your GitHub profile URL in index.html.',
      linkedin: 'Placeholder link: Update with your LinkedIn profile URL in index.html.',
      'repo-portfolio': 'Placeholder link: Add your GitHub repository URL after pushing this project.',
      'repo-2': 'Placeholder project: Add your GitHub repository URL when updating Project 02.',
      'demo-2': 'Placeholder project: Add your live demo URL when updating Project 02.',
      'repo-3': 'Placeholder project: Add your GitHub repository URL when updating Project 03.',
      'demo-3': 'Placeholder project: Add your live demo URL when updating Project 03.'
    };

    placeholderLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        const href = link.getAttribute('href') || '';
        // Only intercept if the link has not been replaced with an external URL yet
        if (href.startsWith('#')) {
          event.preventDefault();
          const key = link.dataset.placeholderLink;
          showToast(
            placeholderMessages[key] ||
              'Placeholder link: Update this URL in index.html before publishing.'
          );
        }
      });
    });

    const copyEmailBtn = document.getElementById('copy-email-btn');
    const emailLink = document.getElementById('contact-email-link');

    if (copyEmailBtn) {
      copyEmailBtn.addEventListener('click', async () => {
        const emailText = emailLink
          ? emailLink.textContent.trim()
          : copyEmailBtn.dataset.email || '';

        if (!emailText) return;

        try {
          await copyToClipboard(emailText);
          showToast(`Copied email address: ${emailText}`);
        } catch {
          showToast('Unable to copy automatically. Please copy the email address manually.');
        }
      });
    }
  }

  // -------------------- 8. Contact Form Client-Side Validation --------------------
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const statusBox = document.getElementById('form-status');
    const emailLink = document.getElementById('contact-email-link');

    if (!form || !statusBox) return;

    const fields = {
      name: {
        input: document.getElementById('contact-name'),
        error: document.getElementById('error-name'),
        validate: (val) => {
          if (!val) return 'Please enter your name.';
          if (val.length < 2) return 'Name must be at least 2 characters long.';
          return '';
        }
      },
      email: {
        input: document.getElementById('contact-email'),
        error: document.getElementById('error-email'),
        validate: (val) => {
          if (!val) return 'Please enter your email address.';
          if (!EMAIL_REGEX.test(val)) return 'Please enter a valid email address.';
          return '';
        }
      },
      subject: {
        input: document.getElementById('contact-subject'),
        error: document.getElementById('error-subject'),
        validate: (val) => {
          if (!val) return 'Please enter a subject.';
          if (val.length < 3) return 'Subject must be at least 3 characters long.';
          return '';
        }
      },
      message: {
        input: document.getElementById('contact-message'),
        error: document.getElementById('error-message'),
        validate: (val) => {
          if (!val) return 'Please enter a message.';
          if (val.length < 10) return 'Message must be at least 10 characters long.';
          return '';
        }
      }
    };

    const validateField = (key) => {
      const field = fields[key];
      if (!field || !field.input || !field.error) return true;

      const value = field.input.value.trim();
      const message = field.validate(value);

      field.error.textContent = message;
      field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
      return !message;
    };

    Object.keys(fields).forEach((key) => {
      const { input } = fields[key];
      if (!input) return;

      input.addEventListener('blur', () => validateField(key));
      input.addEventListener('input', () => {
        if (input.getAttribute('aria-invalid') === 'true') {
          validateField(key);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      statusBox.hidden = true;
      statusBox.innerHTML = '';

      let firstInvalidInput = null;
      let isFormValid = true;

      Object.keys(fields).forEach((key) => {
        const valid = validateField(key);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalidInput) {
            firstInvalidInput = fields[key].input;
          }
        }
      });

      if (!isFormValid) {
        if (firstInvalidInput) {
          firstInvalidInput.focus();
        }
        return;
      }

      const nameVal = fields.name.input.value.trim();
      const senderEmailVal = fields.email.input.value.trim();
      const subjectVal = fields.subject.input.value.trim();
      const messageVal = fields.message.input.value.trim();

      const targetEmail = emailLink
        ? emailLink.textContent.trim()
        : 'singirisravankumarreddy@gmail.com';
      const compiledBody = `Name: ${nameVal}\nEmail: ${senderEmailVal}\n\n${messageVal}`;
      const mailtoHref = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(
        subjectVal
      )}&body=${encodeURIComponent(compiledBody)}`;

      // Render honest status panel safely without innerHTML injection from user values
      const heading = document.createElement('p');
      heading.innerHTML =
        '<strong>All fields validated.</strong> Because this static site does not have a backend mail service connected yet, no email was automatically transmitted.';

      const actions = document.createElement('div');
      actions.className = 'form-status__actions';

      const mailtoBtn = document.createElement('a');
      mailtoBtn.href = mailtoHref;
      mailtoBtn.className = 'btn btn--sm btn--primary';
      mailtoBtn.textContent = 'Open in Email App';

      const copyMsgBtn = document.createElement('button');
      copyMsgBtn.type = 'button';
      copyMsgBtn.className = 'btn btn--sm btn--outline';
      copyMsgBtn.textContent = 'Copy Message';
      copyMsgBtn.addEventListener('click', async () => {
        try {
          await copyToClipboard(`Subject: ${subjectVal}\n${compiledBody}`);
          showToast('Formatted message copied to clipboard.');
        } catch {
          showToast('Unable to copy message automatically.');
        }
      });

      actions.appendChild(mailtoBtn);
      actions.appendChild(copyMsgBtn);

      statusBox.appendChild(heading);
      statusBox.appendChild(actions);
      statusBox.hidden = false;
    });
  }

  // -------------------- 9. Footer Year --------------------
  function updateCurrentYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  // -------------------- Initialize Everything --------------------
  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initScrollIndicators();
    initMobileNav();
    initActiveNavHighlight();
    initScrollReveal();
    initProjectFiltering();
    initContactAndPlaceholderHelpers();
    initContactForm();
    updateCurrentYear();
  });
})();

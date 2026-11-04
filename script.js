/**
 * ==============================================================================
 * PERSONAL PORTFOLIO — GAURANG JALNAPURKAR
 * script.js — Interactive behaviors & Creative Animations
 * 
 * Features:
 * 1. Theme toggle with localStorage persistence (Dark / Light)
 * 2. Real-time scroll progress indicator (3-4px amber bar)
 * 3. Active navigation item highlighting via IntersectionObserver
 * 4. Responsive mobile menu toggle
 * 5. Smooth Scroll Reveal animations with cascading element entrance
 * 6. Interactive skill cards filter tabs (All / Built / Learning / Exploring)
 * 7. Desktop ambient spotlight tracking on skill cards
 * 8. Hero subtle parallax depth on scroll
 * 9. Keyboard accessibility & reduced motion awareness
 * ==============================================================================
 */

// Run when the DOM content is fully loaded
document.addEventListener('DOMContentLoaded', () => {

  // Check if visitor prefers reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
   * 1. THEME SWITCHER (Dark & Light Mode)
   * -------------------------------------------------------------------------- */
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const rootElement = document.documentElement;

  const updateThemeButton = (currentTheme) => {
    if (!themeToggleBtn) return;
    const isLight = currentTheme === 'light';
    const icon = themeToggleBtn.querySelector('.theme-icon');
    const label = themeToggleBtn.querySelector('.theme-label');

    if (icon) icon.textContent = isLight ? '☾' : '☼';
    if (label) label.textContent = isLight ? 'Dark' : 'Light';
    themeToggleBtn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
  };

  const currentTheme = rootElement.getAttribute('data-theme') || 'dark';
  updateThemeButton(currentTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const activeTheme = rootElement.getAttribute('data-theme') || 'dark';
      const newTheme = activeTheme === 'dark' ? 'light' : 'dark';

      rootElement.setAttribute('data-theme', newTheme);
      updateThemeButton(newTheme);

      try {
        localStorage.setItem('portfolio-theme', newTheme);
      } catch (e) {
        console.warn('LocalStorage unavailable for theme persistence', e);
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 2. SCROLL PROGRESS INDICATOR & HERO PARALLAX
   * -------------------------------------------------------------------------- */
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const heroPortrait = document.querySelector('.hero-portrait-container');
  const heroText = document.querySelector('.hero-text-content');

  let ticking = false;
  const onScroll = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // 1. Update amber scroll progress bar
    if (scrollProgressBar) {
      const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      scrollProgressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    // 2. Subtle Hero Parallax & Depth (only on desktop if reduced motion is not requested)
    if (!prefersReducedMotion && window.innerWidth > 768 && scrollTop < window.innerHeight) {
      if (heroPortrait) {
        // Portrait drifts slightly downward as you scroll down
        heroPortrait.style.transform = `translateY(${scrollTop * 0.12}px)`;
      }
      if (heroText) {
        // Text subtly fades out as you approach next section
        const opacity = Math.max(0, 1 - (scrollTop / (window.innerHeight * 0.85)));
        heroText.style.opacity = opacity.toFixed(2);
      }
    } else if (heroPortrait && heroText) {
      heroPortrait.style.transform = '';
      heroText.style.opacity = '';
    }

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  onScroll();

  /* --------------------------------------------------------------------------
   * 3. SMOOTH SCROLL REVEAL (IntersectionObserver)
   * Reveals sections and cascades cards smoothly as user scrolls into view
   * -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          // Once revealed, unobserve to save performance
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.12, // Trigger when 12% of section enters viewport
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback if IntersectionObserver is unsupported
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }

  /* --------------------------------------------------------------------------
   * 4. ACTIVE NAVIGATION LINK TRACKING
   * -------------------------------------------------------------------------- */
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('section[id]');

  if ('IntersectionObserver' in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const currentId = entry.target.getAttribute('id');
          navItems.forEach(item => {
            if (item.getAttribute('href') === `#${currentId}`) {
              item.classList.add('active');
            } else {
              item.classList.remove('active');
            }
          });
        }
      });
    }, {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    });

    sections.forEach(section => sectionObserver.observe(section));
  }

  /* --------------------------------------------------------------------------
   * 5. SKILL CARDS FILTERING TABS (All / Built / Learning / Exploring)
   * -------------------------------------------------------------------------- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');

  if (filterButtons.length > 0 && skillCards.length > 0) {
    filterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filterValue = btn.getAttribute('data-filter');

        // Update active tab states
        filterButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');

        // Smoothly filter cards
        skillCards.forEach(card => {
          const cardStatus = card.getAttribute('data-status');
          if (filterValue === 'all' || cardStatus === filterValue) {
            card.classList.remove('is-filtered-out');
            card.style.opacity = '0';
            card.style.transform = 'translateY(12px) scale(0.98)';
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0) scale(1)';
            }, 30);
          } else {
            card.classList.add('is-filtered-out');
          }
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 6. DESKTOP SPOTLIGHT GLOW TRACKER
   * Ambient radial amber sheen following cursor across skill cards
   * -------------------------------------------------------------------------- */
  const skillsGrid = document.getElementById('skillsGrid');

  if (skillsGrid && window.matchMedia('(hover: hover)').matches) {
    skillsGrid.addEventListener('mousemove', (e) => {
      skillCards.forEach(card => {
        if (card.classList.contains('is-filtered-out')) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);
      });
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
   * 7. MOBILE NAVIGATION TOGGLE
   * -------------------------------------------------------------------------- */
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const sideNav = document.getElementById('sideNav');

  if (mobileMenuBtn && sideNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = sideNav.classList.toggle('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    navItems.forEach(item => {
      item.addEventListener('click', () => {
        if (window.innerWidth <= 1140) {
          sideNav.classList.remove('is-open');
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
      });
    });

    document.addEventListener('click', (event) => {
      if (window.innerWidth <= 1140 && 
          sideNav.classList.contains('is-open') && 
          !sideNav.contains(event.target) && 
          !mobileMenuBtn.contains(event.target)) {
        sideNav.classList.remove('is-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* --------------------------------------------------------------------------
   * 8. GENTLE FEEDBACK FOR PLACEHOLDER LINKS
   * Prevents page jumps when clicking links where URLs are not yet added
   * -------------------------------------------------------------------------- */
  const placeholderLinks = document.querySelectorAll('a[data-placeholder="true"]');
  placeholderLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href === '') {
        e.preventDefault();
        const originalText = link.innerHTML;
        link.innerHTML = '<span>Link coming soon</span>';
        setTimeout(() => {
          link.innerHTML = originalText;
        }, 1600);
      }
    });
  });

  /* --------------------------------------------------------------------------
   * 9. CINEMA & SERIES POSTER PREVIEW (The Little Things)
   * Dynamically swaps poster art & metadata on hover (desktop) or tap (mobile)
   * -------------------------------------------------------------------------- */
  const cinemaItems = document.querySelectorAll('.cinema-item');
  const posterPreviewImg = document.getElementById('posterPreviewImg');
  const posterMetaTitle = document.getElementById('posterMetaTitle');
  const posterMetaTag = document.getElementById('posterMetaTag');

  if (cinemaItems.length > 0 && posterPreviewImg) {
    const activateCinemaItem = (btn) => {
      if (btn.classList.contains('active')) return;

      cinemaItems.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const posterSrc = btn.getAttribute('data-poster');
      const title = btn.getAttribute('data-title');
      const tag = btn.getAttribute('data-tag');

      // Subtle fade transition
      posterPreviewImg.style.opacity = '0.2';
      posterPreviewImg.style.transform = 'scale(0.97)';

      setTimeout(() => {
        if (posterSrc) posterPreviewImg.src = posterSrc;
        if (title) {
          posterPreviewImg.alt = `${title} artwork`;
          if (posterMetaTitle) posterMetaTitle.textContent = title;
        }
        if (tag && posterMetaTag) posterMetaTag.textContent = tag;

        posterPreviewImg.style.opacity = '1';
        posterPreviewImg.style.transform = 'scale(1)';
      }, 120);
    };

    cinemaItems.forEach(btn => {
      // Desktop mouse hover
      btn.addEventListener('mouseenter', () => activateCinemaItem(btn));
      // Mobile tap or keyboard activation
      btn.addEventListener('click', () => activateCinemaItem(btn));
    });
  }

  /* --------------------------------------------------------------------------
   * 10. BACK TO TOP SMOOTH SCROLLER
   * -------------------------------------------------------------------------- */
  const backToTopBtn = document.querySelector('.back-to-top');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

});

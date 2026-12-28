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

  /* --------------------------------------------------------------------------
   * 11. RESEARCH & PUBLICATIONS (Data-Driven Cards + Certificate Lightbox)
   * To add a future publication, duplicate an object inside `publications`
   * below and update its fields — no HTML edits required.
   * -------------------------------------------------------------------------- */
  const publications = [
    {
      id: 'aide-2026-audio-beam',
      title: 'Adaptive Directional Audio Beam Speaker (Personal Sound Spotlight)',
      status: 'Presented & Published',
      recognition: 'Certificate of Presentation & Publication',
      conference: 'Hinweis Fifth International Conference on Artificial Intelligence and Data Science',
      edition: 'AIDE-2026',
      dates: 'November 28–29, 2026',
      author: 'Gaurang Balkrishna Jalnapurkar',
      authorRole: 'Main Author',
      institution: 'Vishwakarma Institute of Technology, Pune, Maharashtra, India',
      description: 'A research project exploring directional audio transmission using ultrasonic waves. The work was presented at the Hinweis Fifth International Conference on Artificial Intelligence and Data Science (AIDE-2026) and approved for publication.',
      // Internal reader page containing the full paper text (replace with official DOI/URL anytime)
      paperUrl: 'publications/aide-2026-audio-beam.html',
      paperLabel: 'Read Published Paper',
      certificateUrl: 'assets/documents/aide-2026-certificate.jpg',
      certificateAlt: 'Certificate of Presentation & Publication awarded to Gaurang Balkrishna Jalnapurkar for the research paper Adaptive Directional Audio Beam Speaker (Personal Sound Spotlight) at the Hinweis Fifth International Conference on Artificial Intelligence and Data Science (AIDE-2026), November 28–29, 2026.',
      certificateCaption: 'Certificate of Presentation & Publication · Hinweis Fifth International Conference on AI & Data Science (AIDE-2026)'
    }
  ];

  // Small helper to create elements cleanly with textContent (prevents HTML injection issues)
  const createEl = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === 'string') el.textContent = text;
    return el;
  };

  // Lightbox viewer elements
  const certLightbox = document.getElementById('certLightbox');
  const certLightboxImg = document.getElementById('certLightboxImg');
  const certLightboxTitle = document.getElementById('certLightboxTitle');
  const certLightboxCaption = document.getElementById('certLightboxCaption');
  const certLightboxOpenLink = document.getElementById('certLightboxOpenLink');
  const certLightboxCloseBtn = document.getElementById('certLightboxCloseBtn');
  let lastLightboxTrigger = null;
  let lightboxCloseTimer = null;

  const openCertLightbox = (pub, triggerEl) => {
    if (!certLightbox || !certLightboxImg || !pub.certificateUrl) return;

    // Cancel any pending close animation timer so rapid reopen doesn't hide the modal
    if (lightboxCloseTimer) {
      window.clearTimeout(lightboxCloseTimer);
      lightboxCloseTimer = null;
    }

    lastLightboxTrigger = triggerEl || document.activeElement;
    certLightboxImg.src = pub.certificateUrl;
    certLightboxImg.alt = pub.certificateAlt || `Certificate for ${pub.title}`;

    if (certLightboxTitle) {
      certLightboxTitle.textContent = pub.edition
        ? `${pub.recognition || 'Certificate'} — ${pub.edition}`
        : (pub.recognition || 'Certificate Preview');
    }
    if (certLightboxCaption) {
      certLightboxCaption.textContent = pub.certificateCaption || pub.title;
    }
    if (certLightboxOpenLink) {
      certLightboxOpenLink.href = pub.certificateUrl;
    }

    certLightbox.hidden = false;
    document.body.classList.add('lightbox-open');

    // Trigger fade-in on the next animation frame so CSS transition runs smoothly
    window.requestAnimationFrame(() => {
      certLightbox.classList.add('is-open');
      if (certLightboxCloseBtn) certLightboxCloseBtn.focus();
    });
  };

  const closeCertLightbox = () => {
    if (!certLightbox || certLightbox.hidden) return;

    certLightbox.classList.remove('is-open');
    document.body.classList.remove('lightbox-open');

    const finalizeClose = () => {
      lightboxCloseTimer = null;
      certLightbox.hidden = true;
      if (certLightboxImg) certLightboxImg.removeAttribute('src');
      if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function') {
        lastLightboxTrigger.focus();
      }
      lastLightboxTrigger = null;
    };

    if (lightboxCloseTimer) window.clearTimeout(lightboxCloseTimer);
    if (prefersReducedMotion) {
      finalizeClose();
    } else {
      lightboxCloseTimer = window.setTimeout(finalizeClose, 220);
    }
  };

  if (certLightbox) {
    certLightbox.querySelectorAll('[data-lightbox-close]').forEach(el => {
      el.addEventListener('click', closeCertLightbox);
    });

    if (certLightboxCloseBtn) {
      certLightboxCloseBtn.addEventListener('click', closeCertLightbox);
    }

    document.addEventListener('keydown', (e) => {
      if (certLightbox.hidden) return;

      if (e.key === 'Escape') {
        closeCertLightbox();
        return;
      }

      // Keep keyboard Tab focus inside the open dialog
      if (e.key === 'Tab') {
        const focusables = [certLightboxOpenLink, certLightboxCloseBtn].filter(Boolean);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  // Render publication cards from the `publications` array
  const publicationsList = document.getElementById('publicationsList');
  if (publicationsList && publications.length > 0) {
    const createMetaItem = (label, value, extraClass, roleBadge) => {
      const item = createEl('div', `publication-meta-item${extraClass ? ` ${extraClass}` : ''}`);
      item.appendChild(createEl('span', 'publication-meta-label', label));

      const valEl = createEl('span', 'publication-meta-value', value);
      if (roleBadge) {
        valEl.appendChild(createEl('span', 'publication-role-pill', roleBadge));
      }
      item.appendChild(valEl);
      return item;
    };

    publications.forEach(pub => {
      const card = createEl('article', 'publication-card');
      card.id = `pub-${pub.id}`;

      // Left column: paper metadata, description & action links
      const content = createEl('div', 'publication-content');

      const topRow = createEl('div', 'publication-card-top');
      const categoryText = pub.edition
        ? `CONFERENCE PUBLICATION · ${pub.edition}`
        : 'CONFERENCE PUBLICATION';
      topRow.appendChild(createEl('span', 'publication-category', categoryText));

      const statusBadge = createEl('span', 'publication-status-badge');
      const statusDot = createEl('span', 'publication-status-dot');
      statusDot.setAttribute('aria-hidden', 'true');
      statusBadge.appendChild(statusDot);
      statusBadge.appendChild(document.createTextNode(pub.status));
      topRow.appendChild(statusBadge);
      content.appendChild(topRow);

      content.appendChild(createEl('h3', 'publication-title', pub.title));

      const conferenceEl = createEl('p', 'publication-conference', pub.conference);
      if (pub.edition) {
        conferenceEl.appendChild(document.createTextNode(' '));
        conferenceEl.appendChild(createEl('span', 'publication-conference-edition', `(${pub.edition})`));
      }
      content.appendChild(conferenceEl);

      content.appendChild(createEl('p', 'publication-desc', pub.description));

      const metaGrid = createEl('div', 'publication-meta-grid');
      metaGrid.appendChild(createMetaItem('Author', pub.author, 'publication-meta-item--full', pub.authorRole));
      metaGrid.appendChild(createMetaItem('Institution', pub.institution, 'publication-meta-item--full'));
      metaGrid.appendChild(createMetaItem('Conference Dates', pub.dates));
      metaGrid.appendChild(createMetaItem('Recognition', pub.recognition));
      content.appendChild(metaGrid);

      // Action buttons: Read Published Paper & View Certificate
      const actions = createEl('div', 'publication-actions');
      const hasPaperUrl = Boolean(pub.paperUrl && pub.paperUrl.trim() !== '' && pub.paperUrl.trim() !== '#');

      const paperLink = createEl('a', 'btn btn-primary');
      paperLink.href = hasPaperUrl ? pub.paperUrl : '#';
      paperLink.appendChild(createEl('span', '', pub.paperLabel || 'Read Published Paper'));
      const isExternalPaper = hasPaperUrl && /^https?:\/\//i.test(pub.paperUrl.trim());
      const paperArrow = createEl('span', 'btn-arrow', isExternalPaper ? '↗' : '→');
      paperArrow.setAttribute('aria-hidden', 'true');
      paperLink.appendChild(paperArrow);

      if (hasPaperUrl) {
        if (isExternalPaper) {
          paperLink.target = '_blank';
          paperLink.rel = 'noopener noreferrer';
        }
      } else {
        paperLink.setAttribute('data-placeholder', 'true');
        paperLink.title = 'Official publication link will be added once available';
        let resetTimer = null;
        const defaultLabel = paperLink.innerHTML;
        paperLink.addEventListener('click', (e) => {
          e.preventDefault();
          if (resetTimer) window.clearTimeout(resetTimer);
          paperLink.textContent = 'Link coming soon';
          resetTimer = window.setTimeout(() => {
            paperLink.innerHTML = defaultLabel;
            resetTimer = null;
          }, 1800);
        });
      }
      actions.appendChild(paperLink);

      if (pub.certificateUrl) {
        const certLink = createEl('a', 'btn btn-secondary');
        certLink.href = pub.certificateUrl;
        certLink.appendChild(createEl('span', '', 'View Certificate'));
        const certIcon = createEl('span', 'cert-expand-icon', '⤢');
        certIcon.setAttribute('aria-hidden', 'true');
        certLink.appendChild(certIcon);
        certLink.addEventListener('click', (e) => {
          e.preventDefault();
          openCertLightbox(pub, certLink);
        });
        actions.appendChild(certLink);
      }

      if (!hasPaperUrl) {
        const note = createEl('span', 'publication-action-note');
        const noteDot = createEl('span', 'note-dot');
        noteDot.setAttribute('aria-hidden', 'true');
        note.appendChild(noteDot);
        note.appendChild(createEl('span', '', 'Official paper URL / DOI pending'));
        actions.appendChild(note);
      }

      content.appendChild(actions);
      card.appendChild(content);

      // Right column: uncropped clickable certificate thumbnail preview
      if (pub.certificateUrl) {
        const certPanel = createEl('div', 'publication-cert-panel');
        const previewBtn = createEl('button', 'cert-preview-btn');
        previewBtn.type = 'button';
        previewBtn.setAttribute('aria-label', `Enlarge certificate for ${pub.title}`);

        const frame = createEl('div', 'cert-preview-frame');
        const img = createEl('img', 'cert-preview-img');
        img.src = pub.certificateUrl;
        img.alt = pub.certificateAlt || `Certificate for ${pub.title}`;
        img.loading = 'lazy';
        frame.appendChild(img);

        const footer = createEl('div', 'cert-preview-footer');
        footer.appendChild(createEl('span', '', 'Click to enlarge certificate'));
        const expandGlyph = createEl('span', 'cert-expand-icon', '⤢');
        expandGlyph.setAttribute('aria-hidden', 'true');
        footer.appendChild(expandGlyph);

        previewBtn.appendChild(frame);
        previewBtn.appendChild(footer);
        previewBtn.addEventListener('click', () => openCertLightbox(pub, previewBtn));

        certPanel.appendChild(previewBtn);
        card.appendChild(certPanel);
      }

      publicationsList.appendChild(card);
    });
  }

});

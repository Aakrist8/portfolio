document.addEventListener('DOMContentLoaded', () => {

  // =========================
  // Mobile Hamburger Menu
  // =========================

  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navMenu = document.getElementById('nav-menu');
  const mobileQuery = window.matchMedia('(max-width: 768px)');

  const isMenuOpen = () =>
    Boolean(navMenu && navMenu.classList.contains('is-active'));

  // Keep the off-screen mobile menu out of the tab order when it is closed.
  function syncNavForViewport() {
    if (!hamburgerBtn || !navMenu) return;

    if (mobileQuery.matches && !isMenuOpen()) {
      navMenu.setAttribute('inert', '');
    } else {
      navMenu.removeAttribute('inert');
    }
  }

  function closeMenu() {
    if (!hamburgerBtn || !navMenu) return;

    navMenu.classList.remove('is-active');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    syncNavForViewport();
  }

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener('click', event => {
      event.stopPropagation();

      const isExpanded =
        hamburgerBtn.getAttribute('aria-expanded') === 'true';
      const willOpen = !isExpanded;

      hamburgerBtn.setAttribute(
        'aria-expanded',
        String(willOpen)
      );

      navMenu.classList.toggle('is-active', willOpen);
      syncNavForViewport();
    });

    // Close after choosing a destination.
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    // Close with Escape and return focus to the toggle.
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isMenuOpen()) {
        closeMenu();
        hamburgerBtn.focus();
      }
    });

    // Close when clicking/tapping anywhere outside the menu.
    document.addEventListener('click', event => {
      if (!isMenuOpen()) return;

      const clickedInsideMenu = navMenu.contains(event.target);
      const clickedToggle = hamburgerBtn.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle) {
        closeMenu();
      }
    });

    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', () => {
        if (!mobileQuery.matches) {
          closeMenu();
        } else {
          syncNavForViewport();
        }
      });
    }

    syncNavForViewport();
  }


  // =========================
  // Scroll Reveal Animation
  // =========================

  const revealElements = document.querySelectorAll('.fade-in-element');

  if ('IntersectionObserver' in window) {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, observerOptions);

    revealElements.forEach(element => {
      observer.observe(element);
    });
  } else {
    // Graceful fallback: never leave content hidden.
    revealElements.forEach(element => {
      element.classList.add('is-visible');
    });
  }


  // =========================
  // Active Nav Link (Scroll Spy)
  // =========================

  const navLinks = Array.from(
    document.querySelectorAll('.nav-links a[href^="#"]')
  );

  const spySections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function setActiveNavLink(sectionId) {
    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-current', isActive);

      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && spySections.length > 0) {
    const spyObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveNavLink(entry.target.id);
        }
      });
    }, {
      rootMargin: '-45% 0px -50% 0px',
      threshold: 0
    });

    spySections.forEach(section => spyObserver.observe(section));
  }


  // =========================
  // Photo Carousel
  // =========================

  const carousel = document.getElementById('photo-container');
  const carouselSlides = Array.from(
    document.querySelectorAll('#carousel-slides .carousel-image')
  );
  const carouselDots = Array.from(
    document.querySelectorAll('#carousel-dots .dot')
  );
  const carouselToggle = document.getElementById('carousel-toggle');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const AUTOPLAY_DELAY = 5000;

  let photoIndex = 0;
  let autoplayTimer = null;
  let userPaused = false;
  let isHovering = false;
  let hasFocusWithin = false;

  function showPhoto(index, fromUser = false) {
    if (carouselSlides.length === 0) return;

    const nextIndex =
      (index + carouselSlides.length) % carouselSlides.length;

    if (nextIndex !== photoIndex) {
      carouselSlides[photoIndex].classList.remove('is-active');
      carouselSlides[photoIndex].setAttribute('aria-hidden', 'true');

      carouselSlides[nextIndex].classList.add('is-active');
      carouselSlides[nextIndex].removeAttribute('aria-hidden');

      carouselDots.forEach((dot, i) => {
        const isActive = i === nextIndex;
        dot.classList.toggle('active', isActive);

        if (isActive) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });

      photoIndex = nextIndex;
    }

    // A manual choice restarts the countdown so the slide doesn't
    // immediately jump away again.
    if (fromUser) updateAutoplay();
  }

  function canAutoplay() {
    return (
      carouselSlides.length > 1 &&
      !motionQuery.matches &&
      !userPaused &&
      !isHovering &&
      !hasFocusWithin &&
      !document.hidden
    );
  }

  function stopAutoplay() {
    if (autoplayTimer !== null) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function updateAutoplay() {
    stopAutoplay();

    if (!canAutoplay()) return;

    autoplayTimer = setInterval(() => {
      showPhoto(photoIndex + 1);
    }, AUTOPLAY_DELAY);
  }

  if (carousel && carouselSlides.length > 0) {
    // Dot buttons
    carouselDots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        showPhoto(index, true);
      });
    });

    // Pause / play button
    if (carouselToggle) {
      carouselToggle.addEventListener('click', () => {
        userPaused = !userPaused;
        carouselToggle.setAttribute('aria-pressed', String(userPaused));
        carouselToggle.setAttribute(
          'aria-label',
          userPaused
            ? 'Play automatic slideshow'
            : 'Pause automatic slideshow'
        );
        updateAutoplay();
      });
    }

    // Pause while the visitor is looking at / interacting with the photos.
    carousel.addEventListener('mouseenter', () => {
      isHovering = true;
      updateAutoplay();
    });

    carousel.addEventListener('mouseleave', () => {
      isHovering = false;
      updateAutoplay();
    });

    carousel.addEventListener('focusin', () => {
      hasFocusWithin = true;
      updateAutoplay();
    });

    carousel.addEventListener('focusout', event => {
      if (!carousel.contains(event.relatedTarget)) {
        hasFocusWithin = false;
        updateAutoplay();
      }
    });

    // Previous / next with the arrow keys when the carousel has focus.
    carousel.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') {
        showPhoto(photoIndex - 1, true);
      } else if (event.key === 'ArrowRight') {
        showPhoto(photoIndex + 1, true);
      }
    });

    // Pause when the tab is hidden, resume when it is visible again.
    document.addEventListener('visibilitychange', updateAutoplay);

    // React if the visitor changes their reduced-motion preference.
    if (typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', updateAutoplay);
    }

    updateAutoplay();
  }


  // =========================
  // Contact Form (FormSubmit AJAX)
  // =========================

  const portfolioForm = document.getElementById('portfolio-form');
  const formStatus = document.getElementById('form-status');
  const submitButton = document.getElementById('form-submit');
  const CONTACT_EMAIL = 'baniyaaakrist6@gmail.com';

  function setFormStatus(message, state, fallbackHref) {
    if (!formStatus) return;

    formStatus.textContent = message;
    formStatus.classList.remove('is-success', 'is-error');

    if (state) {
      formStatus.classList.add(state);
    }

    if (fallbackHref) {
      const link = document.createElement('a');
      link.href = fallbackHref;
      link.textContent = 'Send it by email instead';
      formStatus.append(link);
    }
  }

  function buildMailtoLink() {
    const name = portfolioForm.name.value.trim();
    const email = portfolioForm.email.value.trim();
    const message = portfolioForm.message.value.trim();

    const subject = encodeURIComponent(
      `Portfolio enquiry from ${name || 'a visitor'}`
    );

    const body = encodeURIComponent(
      `${message}\n\n— ${name}${email ? ` (${email})` : ''}`
    );

    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }

  if (portfolioForm) {
    portfolioForm.addEventListener('submit', async event => {
      event.preventDefault();

      // Honeypot: bots fill hidden fields, people never do.
      const honeypot = portfolioForm.querySelector('input[name="_honey"]');

      if (honeypot && honeypot.value.trim() !== '') {
        return;
      }

      const fallbackHref = buildMailtoLink();
      const originalLabel = submitButton
        ? submitButton.textContent
        : 'Send Message';

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = 'Sending…';
      }

      setFormStatus('Sending your message…', '');

      try {
        const payload = {};
        new FormData(portfolioForm).forEach((value, key) => {
          payload[key] = value;
        });

        const response = await fetch(portfolioForm.action, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const result = await response.json().catch(() => ({}));

        if (
          result &&
          (result.success === false || result.success === 'false')
        ) {
          throw new Error(result.message || 'Submission was rejected');
        }

        portfolioForm.reset();
        setFormStatus(
          "Thank you! Your message has been sent — I'll get back to you soon.",
          'is-success'
        );
      } catch (error) {
        console.error('Contact form error:', error);
        setFormStatus(
          "Sorry, something went wrong and your message wasn't sent. ",
          'is-error',
          fallbackHref
        );
      } finally {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = originalLabel;
        }
      }
    });
  }

});

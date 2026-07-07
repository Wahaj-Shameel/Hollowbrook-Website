/* ==========================================================================
   HOLLOWBROOK LAND & GARDEN CO. — MAIN JAVASCRIPT
   Vanilla JS only. No frameworks, no dependencies.
   Sections:
   1. Sticky header on scroll
   2. Mobile navigation drawer
   3. Active navigation highlighting
   4. Scroll reveal animations
   5. Animated stat counters
   6. FAQ accordion
   7. Testimonials slider
   8. Before / After image comparison slider
   9. Gallery filtering
   10. Lightbox for gallery
   11. Form validation (Free Estimate + Contact)
   12. Smooth scroll for in-page anchors
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ------------------------------------------------------------------
     0. DYNAMIC OFFSET — runs immediately and on every resize.
     
     Layout stack (all fixed, no flow):
       [seasonal-banner]  z-index: 910  — fixed at top:0
       [site-header]      z-index: 900  — fixed at top: --banner-height
     
     JS measures both and sets:
       --banner-height  →  header top offset
       --fixed-offset   →  hero/page-header margin-top (clears both)
     ------------------------------------------------------------------ */
  function setFixedOffset() {
    var banner = document.querySelector('.seasonal-banner');
    var header = document.querySelector('.site-header');
    var bh = banner ? Math.ceil(banner.getBoundingClientRect().height) : 0;
    var hh = header ? Math.ceil(header.getBoundingClientRect().height) : 0;
    var root = document.documentElement;
    root.style.setProperty('--banner-height', bh + 'px');
    root.style.setProperty('--fixed-offset', (bh + hh) + 'px');
  }
  // Run immediately (before any scroll/paint)
  setFixedOffset();
  // Re-run on resize — banner wraps on narrow screens, changing height
  window.addEventListener('resize', setFixedOffset, { passive: true });
  // Re-run after fonts load — they can slightly change element heights
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(setFixedOffset);
  }


  /* ------------------------------------------------------------------
     1. STICKY HEADER — adds shadow/background once page is scrolled
     ------------------------------------------------------------------ */
  var siteHeader = document.querySelector('.site-header');
  function handleHeaderScroll() {
    if (!siteHeader) return;
    if (window.scrollY > 12) {
      siteHeader.classList.add('is-scrolled');
    } else {
      siteHeader.classList.remove('is-scrolled');
    }
  }
  handleHeaderScroll();
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });


  /* ------------------------------------------------------------------
     2. MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------ */
  var navToggle = document.querySelector('.nav-toggle');
  var mobileDrawer = document.querySelector('.mobile-drawer');
  var drawerBackdrop = document.querySelector('.drawer-backdrop');
  var drawerClose = document.querySelector('.drawer-close');

  function openDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add('is-open');
    if (drawerBackdrop) drawerBackdrop.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove('is-open');
    if (drawerBackdrop) drawerBackdrop.classList.remove('is-open');
    if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var isOpen = mobileDrawer.classList.contains('is-open');
      isOpen ? closeDrawer() : openDrawer();
    });
  }
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  // Close drawer when a nav link inside it is clicked
  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });
  }

  // Close drawer on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDrawer();
  });


  /* ------------------------------------------------------------------
     3. ACTIVE NAVIGATION HIGHLIGHTING
     Marks the nav link matching the current page as aria-current.
     ------------------------------------------------------------------ */
  (function setActiveNav() {
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(function (link) {
      var linkPage = link.getAttribute('href').split('/').pop();
      if (linkPage === currentPage) {
        link.setAttribute('aria-current', 'page');
      }
    });
  })();


  /* ------------------------------------------------------------------
     4. SCROLL REVEAL ANIMATIONS
     Elements with [data-reveal] fade/slide into view on scroll.
     ------------------------------------------------------------------ */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function (el, i) {
      el.style.setProperty('--reveal-index', i % 6);
      revealObserver.observe(el);
    });
  } else {
    // Fallback: just show everything
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }


  /* ------------------------------------------------------------------
     5. ANIMATED STAT COUNTERS
     Elements with [data-counter] count up from 0 to the target value
     once they scroll into view.
     ------------------------------------------------------------------ */
  var counterEls = document.querySelectorAll('[data-counter]');
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-counter'));
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      var current = Math.floor(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && counterEls.length) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counterEls.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counterEls.forEach(function (el) {
      el.textContent = el.getAttribute('data-counter') + (el.getAttribute('data-suffix') || '');
    });
  }


  /* ------------------------------------------------------------------
     6. FAQ ACCORDION
     ------------------------------------------------------------------ */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var question = item.querySelector('.faq-question');
    var answer = item.querySelector('.faq-answer');
    if (!question || !answer) return;

    question.addEventListener('click', function () {
      var isOpen = question.getAttribute('aria-expanded') === 'true';

      // Close all other items (single-open accordion)
      faqItems.forEach(function (other) {
        var otherQ = other.querySelector('.faq-question');
        var otherA = other.querySelector('.faq-answer');
        if (otherQ !== question) {
          otherQ.setAttribute('aria-expanded', 'false');
          otherA.style.maxHeight = null;
        }
      });

      if (isOpen) {
        question.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = null;
      } else {
        question.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });


  /* ------------------------------------------------------------------
     7. TESTIMONIALS SLIDER
     ------------------------------------------------------------------ */
  var sliderRoot = document.querySelector('.testimonial-slider');
  if (sliderRoot) {
    var slidesWrap = sliderRoot.querySelector('.testimonial-slides');
    var slides = sliderRoot.querySelectorAll('.testimonial-slide');
    var prevBtn = sliderRoot.querySelector('.slider-prev');
    var nextBtn = sliderRoot.querySelector('.slider-next');
    var dotsWrap = sliderRoot.querySelector('.slider-dots');
    var currentIndex = 0;
    var autoTimer;

    // Build dots
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement('button');
        dot.className = 'slider-dot';
        dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
        if (i === 0) dot.classList.add('is-active');
        dot.addEventListener('click', function () { goToSlide(i); });
        dotsWrap.appendChild(dot);
      });
    }

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      slidesWrap.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';
      if (dotsWrap) {
        dotsWrap.querySelectorAll('.slider-dot').forEach(function (dot, i) {
          dot.classList.toggle('is-active', i === currentIndex);
        });
      }
    }

    function resetAutoplay() {
      clearInterval(autoTimer);
      autoTimer = setInterval(function () { goToSlide(currentIndex + 1); }, 6000);
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goToSlide(currentIndex - 1); resetAutoplay(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goToSlide(currentIndex + 1); resetAutoplay(); });

    // Touch swipe support
    var touchStartX = 0;
    slidesWrap.addEventListener('touchstart', function (e) { touchStartX = e.touches[0].clientX; }, { passive: true });
    slidesWrap.addEventListener('touchend', function (e) {
      var diff = e.changedTouches[0].clientX - touchStartX;
      if (diff > 50) { goToSlide(currentIndex - 1); resetAutoplay(); }
      if (diff < -50) { goToSlide(currentIndex + 1); resetAutoplay(); }
    }, { passive: true });

    goToSlide(0);
    resetAutoplay();
  }


  /* ------------------------------------------------------------------
     8. BEFORE / AFTER IMAGE COMPARISON SLIDER
     ------------------------------------------------------------------ */
  var baSlider = document.querySelector('.ba-slider');
  if (baSlider) {
    var baBefore = baSlider.querySelector('.ba-before');
    var baDivider = baSlider.querySelector('.ba-divider');
    var baHandle = baSlider.querySelector('.ba-handle');
    var baRange = baSlider.querySelector('.ba-range');

    function setBaPosition(percent) {
      percent = Math.max(0, Math.min(100, percent));
      baBefore.style.clipPath = 'inset(0 ' + (100 - percent) + '% 0 0)';
      baDivider.style.left = percent + '%';
      baHandle.style.left = percent + '%';
    }

    if (baRange) {
      baRange.addEventListener('input', function () { setBaPosition(parseFloat(baRange.value)); });
    }

    // Gallery thumbs swap the before/after pair shown in the slider
    var baThumbs = document.querySelectorAll('.ba-thumb');
    var baAfterImg = baSlider.querySelector('.ba-after');
    var baBeforeImg = baSlider.querySelector('.ba-before');
    var baCaption = document.querySelector('.ba-caption');

    baThumbs.forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        baThumbs.forEach(function (t) { t.classList.remove('is-active'); });
        thumb.classList.add('is-active');
        var beforeSrc = thumb.getAttribute('data-before');
        var afterSrc = thumb.getAttribute('data-after');
        var caption = thumb.getAttribute('data-caption');
        if (beforeSrc) baBeforeImg.src = beforeSrc;
        if (afterSrc) baAfterImg.src = afterSrc;
        if (caption && baCaption) baCaption.textContent = caption;
        setBaPosition(50);
        if (baRange) baRange.value = 50;
      });
    });
  }


  /* ------------------------------------------------------------------
     9. GALLERY FILTERING
     ------------------------------------------------------------------ */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var masonryItems = document.querySelectorAll('.masonry-item');
  if (filterBtns.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        var filter = btn.getAttribute('data-filter');

        masonryItems.forEach(function (item) {
          var category = item.getAttribute('data-category');
          if (filter === 'all' || filter === category) {
            item.classList.remove('is-hidden');
          } else {
            item.classList.add('is-hidden');
          }
        });
      });
    });
  }


  /* ------------------------------------------------------------------
     10. LIGHTBOX FOR GALLERY
     ------------------------------------------------------------------ */
  var lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    var lightboxImg = lightbox.querySelector('img');
    var lightboxClose = lightbox.querySelector('.lightbox-close');
    var lightboxPrev = lightbox.querySelector('.lightbox-prev');
    var lightboxNext = lightbox.querySelector('.lightbox-next');
    var galleryImages = Array.prototype.slice.call(document.querySelectorAll('.masonry-item img'));
    var currentLightboxIndex = 0;

    function openLightbox(index) {
      currentLightboxIndex = index;
      lightboxImg.src = galleryImages[index].src;
      lightboxImg.alt = galleryImages[index].alt;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
    function showNext() {
      currentLightboxIndex = (currentLightboxIndex + 1) % galleryImages.length;
      lightboxImg.src = galleryImages[currentLightboxIndex].src;
      lightboxImg.alt = galleryImages[currentLightboxIndex].alt;
    }
    function showPrev() {
      currentLightboxIndex = (currentLightboxIndex - 1 + galleryImages.length) % galleryImages.length;
      lightboxImg.src = galleryImages[currentLightboxIndex].src;
      lightboxImg.alt = galleryImages[currentLightboxIndex].alt;
    }

    galleryImages.forEach(function (img, index) {
      img.closest('.masonry-item').addEventListener('click', function () { openLightbox(index); });
      img.closest('.masonry-item').style.cursor = 'pointer';
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxNext) lightboxNext.addEventListener('click', showNext);
    if (lightboxPrev) lightboxPrev.addEventListener('click', showPrev);
    lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') showNext();
      if (e.key === 'ArrowLeft') showPrev();
    });
  }


  /* ------------------------------------------------------------------
     11. FORM VALIDATION — Free Estimate Form + Contact Form
     ------------------------------------------------------------------ */
  function validateForm(form) {
    var isValid = true;
    var fields = form.querySelectorAll('[required]');

    fields.forEach(function (field) {
      var errorEl = document.getElementById(field.id + '-error');
      var fieldValid = true;

      if (field.type === 'checkbox') {
        fieldValid = field.checked;
      } else if (field.type === 'email') {
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        fieldValid = field.value.trim() !== '' && emailPattern.test(field.value.trim());
      } else if (field.type === 'tel') {
        var phonePattern = /^[\d\s\-\(\)\+]{7,}$/;
        fieldValid = field.value.trim() !== '' && phonePattern.test(field.value.trim());
      } else {
        fieldValid = field.value.trim() !== '';
      }

      if (!fieldValid) {
        isValid = false;
        field.classList.add('is-invalid');
        if (errorEl) errorEl.classList.add('is-visible');
      } else {
        field.classList.remove('is-invalid');
        if (errorEl) errorEl.classList.remove('is-visible');
      }
    });

    return isValid;
  }

  var formsToValidate = document.querySelectorAll('form[data-validate]');
  formsToValidate.forEach(function (form) {
    // Live validation: clear error state as user types/selects
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        var errorEl = document.getElementById(field.id + '-error');
        field.classList.remove('is-invalid');
        if (errorEl) errorEl.classList.remove('is-visible');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = validateForm(form);

      if (valid) {
        var successEl = form.querySelector('.form-success');
        var fieldsWrap = form.querySelector('.form-fields');
        if (successEl) successEl.classList.add('is-visible');
        if (fieldsWrap) fieldsWrap.style.display = 'none';
        else form.reset();
        successEl && successEl.setAttribute('tabindex', '-1');
        successEl && successEl.focus();
        // NOTE: This demo does not send data anywhere. Connect this form
        // to your backend, form service (e.g. Formspree), or CRM endpoint.
      } else {
        var firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) firstInvalid.focus();
      }
    });
  });


  /* ------------------------------------------------------------------
     12. SMOOTH SCROLL FOR IN-PAGE ANCHORS
     ------------------------------------------------------------------ */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var targetId = link.getAttribute('href');
      if (targetId.length < 2) return;
      var targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        var headerOffset = 110;
        var top = targetEl.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({ top: top, behavior: 'smooth' });
        closeDrawer();
      }
    });
  });

});

document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     1. Mobile Header & Floating GNB Menu
     ======================================================================== */
  (() => {
    const header = document.querySelector('header');
    const nav = header?.querySelector('nav');
    if (!header || !nav) return;

    if (!nav.id) {
      nav.id = 'gnb-panel';
    }

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'gnb-toggle';
    toggleBtn.setAttribute('aria-label', '메뉴 열기');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.setAttribute('aria-controls', nav.id);
    toggleBtn.innerHTML = '<span></span><span></span><span></span>';

    header.insertBefore(toggleBtn, nav);

    const openMenu = () => {
      header.classList.add('is-menu-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', '메뉴 닫기');
    };

    const closeMenu = (restoreFocus = false) => {
      if (!header.classList.contains('is-menu-open')) return;
      header.classList.remove('is-menu-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', '메뉴 열기');
      if (restoreFocus) {
        toggleBtn.focus();
      }
    };

    toggleBtn.addEventListener('click', () => {
      if (header.classList.contains('is-menu-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu());
    });

    document.addEventListener('click', (event) => {
      if (header.classList.contains('is-menu-open') && !header.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu(true);
      }
    });

    const desktopMq = window.matchMedia('(min-width: 768px)');
    desktopMq.addEventListener('change', (event) => {
      if (event.matches) {
        closeMenu();
      }
    });
  })();

  /* ========================================================================
     2. Header Scroll State (.is-scrolled)
     ======================================================================== */
  (() => {
    const header = document.querySelector('header');
    if (!header) return;

    const updateHeaderScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    };

    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  })();

  /* ========================================================================
     3. Home Hero Visual Slider
     ======================================================================== */
  (() => {
    const homeSection = document.getElementById('home');
    if (!homeSection) return;

    const slides = Array.from(homeSection.querySelectorAll('ul[aria-label="슬라이드 목록"] > li'));
    const dots = Array.from(homeSection.querySelectorAll('ul[aria-label="슬라이드 페이지네이션"] button'));
    if (!slides.length || slides.length !== dots.length) return;

    const AUTO_PLAY_DELAY = 5000;
    let currentIndex = slides.findIndex((slide) => slide.classList.contains('is-active'));
    if (currentIndex < 0) currentIndex = 0;

    let timerId = null;
    let isPaused = false;

    const goToSlide = (index) => {
      const nextIndex = (index + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        const isActive = i === nextIndex;
        slide.classList.toggle('is-active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));

        const link = slide.querySelector('a');
        if (link) {
          if (isActive) {
            link.removeAttribute('tabindex');
          } else {
            link.setAttribute('tabindex', '-1');
          }
        }
      });

      dots.forEach((dot, i) => {
        if (i === nextIndex) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });

      currentIndex = nextIndex;
    };

    const stopAutoPlay = () => {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const startAutoPlay = () => {
      stopAutoPlay();
      if (isPaused) return;
      timerId = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, AUTO_PLAY_DELAY);
    };

    const resetAutoPlay = () => {
      stopAutoPlay();
      startAutoPlay();
    };

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        goToSlide(index);
        resetAutoPlay();
      });
    });

    homeSection.addEventListener('mouseenter', () => {
      isPaused = true;
      stopAutoPlay();
    });

    homeSection.addEventListener('mouseleave', () => {
      isPaused = false;
      startAutoPlay();
    });

    homeSection.addEventListener('focusin', () => {
      isPaused = true;
      stopAutoPlay();
    });

    homeSection.addEventListener('focusout', (event) => {
      if (!homeSection.contains(event.relatedTarget)) {
        isPaused = false;
        startAutoPlay();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAutoPlay();
      } else {
        startAutoPlay();
      }
    });

    goToSlide(currentIndex);
    startAutoPlay();
  })();

  /* ========================================================================
     4. Testimonials Slider (#people-say)
     ======================================================================== */
  (() => {
    const peopleSection = document.getElementById('people-say');
    if (!peopleSection) return;

    const slides = Array.from(peopleSection.querySelectorAll('ul[aria-label="추천사 목록"] > li'));
    const thumbs = Array.from(peopleSection.querySelectorAll('ul[aria-label="추천인 선택"] button'));
    const prevBtn = peopleSection.querySelector('button[aria-label="이전 추천사"]');
    const nextBtn = peopleSection.querySelector('button[aria-label="다음 추천사"]');

    if (!slides.length || slides.length !== thumbs.length) return;

    let currentIndex = thumbs.findIndex((btn) => btn.getAttribute('aria-current') === 'true');
    if (currentIndex < 0) currentIndex = 0;

    const goToTestimonial = (index, instant = false) => {
      const nextIndex = (index + slides.length) % slides.length;

      slides.forEach((slide, i) => {
        const isActive = i === nextIndex;

        if (instant) {
          slide.style.transition = 'none';
        }

        slide.style.transform = `translateX(-${nextIndex * 100}%)`;
        slide.classList.toggle('is-active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));

        if (instant) {
          slide.offsetHeight;
          slide.style.transition = '';
        }
      });

      thumbs.forEach((btn, i) => {
        if (i === nextIndex) {
          btn.setAttribute('aria-current', 'true');
        } else {
          btn.removeAttribute('aria-current');
        }
      });

      currentIndex = nextIndex;
    };

    thumbs.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        goToTestimonial(index);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToTestimonial(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToTestimonial(currentIndex + 1);
      });
    }

    goToTestimonial(currentIndex, true);
  })();

  /* ========================================================================
     5. Contact Form (Formspree AJAX)
     ======================================================================== */
  (() => {
    const contactForm = document.querySelector('#contact form');
    if (!contactForm) return;

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const defaultBtnText = submitBtn ? submitBtn.textContent : 'SUBMIT';

    const showStatus = (message, isError = false) => {
      let statusEl = contactForm.querySelector('.form-status');
      if (!statusEl) {
        statusEl = document.createElement('p');
        statusEl.className = 'form-status';
        statusEl.setAttribute('role', 'status');
        statusEl.setAttribute('aria-live', 'polite');
        contactForm.appendChild(statusEl);
      }

      statusEl.textContent = message;
      statusEl.classList.toggle('is-error', isError);
    };

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'SENDING...';
      }

      try {
        const response = await fetch(contactForm.action, {
          method: contactForm.method || 'POST',
          body: new FormData(contactForm),
          headers: {
            Accept: 'application/json',
          },
        });

        if (response.ok) {
          showStatus('메시지가 성공적으로 전송되었습니다. 빠른 시일 내에 답변드리겠습니다.');
          contactForm.reset();
        } else {
          const data = await response.json().catch(() => null);
          const errorMsg = data?.errors?.map((err) => err.message).join(', ');
          showStatus(errorMsg || '전송 중 문제가 발생했습니다. 입력 내용을 다시 확인해 주세요.', true);
        }
      } catch (error) {
        showStatus('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.', true);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultBtnText;
        }
      }
    });
  })();
});
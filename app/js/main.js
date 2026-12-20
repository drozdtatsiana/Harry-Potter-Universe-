
// ========================================
// HEADER
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  const header = document.querySelector('.header');
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');

  if (!header) return;

  // ======================================
  // LIQUID GLASS ON SCROLL
  // ======================================

  const updateHeader = () => {

    header.classList.toggle(
      'header--scrolled',
      window.scrollY > 30
    );

  };

  updateHeader();

  window.addEventListener('scroll', updateHeader, {
    passive: true
  });

  // ======================================
  // BURGER MENU
  // ======================================

  if (!burger || !nav) return;

  const navLinks = nav.querySelectorAll('.nav__link');

  const desktop = window.matchMedia('(min-width: 1025px)');

  const openMenu = () => {

    burger.classList.add('burger--active');
    nav.classList.add('nav--active');

    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');

  };

  const closeMenu = () => {

    burger.classList.remove('burger--active');
    nav.classList.remove('nav--active');

    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');

  };

  burger.addEventListener('click', () => {

    const isOpen =
      burger.getAttribute('aria-expanded') === 'true';

    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }

  });

  // CLOSE MENU ON LINK CLICK

  navLinks.forEach((link) => {

    link.addEventListener('click', closeMenu);

  });

  // CLOSE MENU ON OUTSIDE CLICK

  document.addEventListener('click', (event) => {

    if (!header.contains(event.target)) {
      closeMenu();
    }

  });

  // CLOSE MENU ON ESCAPE

  document.addEventListener('keydown', (event) => {

    if (
      event.key === 'Escape' &&
      burger.getAttribute('aria-expanded') === 'true'
    ) {

      closeMenu();
      burger.focus();

    }

  });

  // CLOSE MENU ON DESKTOP

  desktop.addEventListener('change', (event) => {

    if (event.matches) {
      closeMenu();
    }

  });

});


// ========================================
// THEMATIC LOCATIONS — CAROUSEL
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  const section = document.querySelector('.locations');

  if (!section) return;

  const viewport = section.querySelector(
    '.locations__viewport'
  );

  const track = section.querySelector(
    '.locations__track'
  );

  const cards = [
    ...section.querySelectorAll('[data-location-card]')
  ];

  const prevButton = section.querySelector(
    '.locations__arrow--prev'
  );

  const nextButton = section.querySelector(
    '.locations__arrow--next'
  );

  const pagination = section.querySelector(
    '.locations__pagination'
  );

  if (
    !viewport ||
    !track ||
    !cards.length ||
    !pagination
  ) return;

  // Начальная активная карточка
  let activeIndex = Math.min(1, cards.length - 1);

  let resizeFrame = null;

  // ======================================
  // ACCESSIBILITY
  // ======================================

  cards.forEach((card, index) => {

    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');

    card.setAttribute(
      'aria-label',
      `Открыть описание локации ${index + 1}`
    );

    card.setAttribute('aria-pressed', 'false');

  });

  // ======================================
  // CREATE PAGINATION
  // ======================================

  pagination.innerHTML = '';

  cards.forEach((card, index) => {

    const dot = document.createElement('button');

    dot.type = 'button';
    dot.className = 'locations__dot';

    dot.setAttribute(
      'aria-label',
      `Выбрать локацию ${index + 1}`
    );

    dot.setAttribute('aria-current', 'false');

    dot.addEventListener('click', () => {

      setActiveCard(index, false);

    });

    pagination.appendChild(dot);

  });

  const dots = [
    ...pagination.querySelectorAll('.locations__dot')
  ];

  // ======================================
  // CENTER ACTIVE CARD
  // ======================================

  function centerActiveCard() {

    const activeCard = cards[activeIndex];

    if (!activeCard) return;

    const trackWidth = track.scrollWidth;
    const viewportWidth = viewport.clientWidth;

    const cardCenter =
      activeCard.offsetLeft +
      activeCard.offsetWidth / 2;

    let offset = cardCenter - viewportWidth / 2;

    const maxOffset = Math.max(
      0,
      trackWidth - viewportWidth
    );

    offset = Math.max(
      0,
      Math.min(offset, maxOffset)
    );

    track.style.transform =
      `translate3d(${-offset}px, 0, 0)`;

  }

  // ======================================
  // UPDATE ARROWS
  // ======================================

  function updateArrows() {

    if (prevButton) {

      prevButton.disabled = activeIndex === 0;

    }

    if (nextButton) {

      nextButton.disabled =
        activeIndex === cards.length - 1;

    }

  }

  // ======================================
  // UPDATE PAGINATION
  // ======================================

  function updatePagination() {

    dots.forEach((dot, index) => {

      const isActive = index === activeIndex;

      dot.classList.toggle(
        'is-active',
        isActive
      );

      dot.setAttribute(
        'aria-current',
        isActive ? 'true' : 'false'
      );

    });

  }

  // ======================================
  // SET ACTIVE CARD
  // ======================================

  function setActiveCard(index, flip = false) {

    if (index < 0 || index >= cards.length) return;

    activeIndex = index;

    cards.forEach((card, i) => {

      const isActive = i === activeIndex;

      // Активная карточка
      card.classList.toggle(
        'is-active',
        isActive
      );

      // Сбрасываем переворот всех карточек
      card.classList.remove('is-flipped');

      // Обновляем доступность
      card.setAttribute(
        'aria-pressed',
        'false'
      );

      card.setAttribute(
        'aria-label',
        isActive
          ? 'Показать фотографию или описание локации'
          : `Выбрать локацию ${i + 1}`
      );

    });

    // Если требуется — открываем описание
    if (flip) {

      cards[activeIndex].classList.add(
        'is-flipped'
      );

      cards[activeIndex].setAttribute(
        'aria-pressed',
        'true'
      );

    }

    updatePagination();
    updateArrows();

    // Центрирование после изменения размеров
    requestAnimationFrame(() => {

      centerActiveCard();

    });

  }

  // ======================================
  // TOGGLE CARD FLIP
  // ======================================

  function toggleCardFlip(card) {

    const isFlipped = card.classList.contains(
      'is-flipped'
    );

    card.classList.toggle(
      'is-flipped',
      !isFlipped
    );

    card.setAttribute(
      'aria-pressed',
      String(!isFlipped)
    );

  }

  // ======================================
  // CARD CLICK
  // ======================================

  cards.forEach((card, index) => {

    card.addEventListener('click', () => {

      // Если карточка уже активна —
      // переворачиваем её обратно

      if (index === activeIndex) {

        toggleCardFlip(card);

        return;

      }

      // Если карточка неактивна —
      // активируем и показываем описание

      setActiveCard(index, true);

    });

    // ====================================
    // KEYBOARD
    // ====================================

    card.addEventListener('keydown', (event) => {

      if (
        event.key === 'Enter' ||
        event.key === ' '
      ) {

        event.preventDefault();

        if (index === activeIndex) {

          toggleCardFlip(card);

        } else {

          setActiveCard(index, true);

        }

      }

      // Переключение стрелками клавиатуры

      if (event.key === 'ArrowRight') {

        event.preventDefault();

        setActiveCard(
          Math.min(activeIndex + 1, cards.length - 1)
        );

      }

      if (event.key === 'ArrowLeft') {

        event.preventDefault();

        setActiveCard(
          Math.max(activeIndex - 1, 0)
        );

      }

    });

  });

  // ======================================
  // PREVIOUS BUTTON
  // ======================================

  prevButton?.addEventListener('click', () => {

    if (activeIndex > 0) {

      setActiveCard(activeIndex - 1);

    }

  });

  // ======================================
  // NEXT BUTTON
  // ======================================

  nextButton?.addEventListener('click', () => {

    if (activeIndex < cards.length - 1) {

      setActiveCard(activeIndex + 1);

    }

  });

  // ======================================
  // RESIZE
  // ======================================

  window.addEventListener('resize', () => {

    cancelAnimationFrame(resizeFrame);

    resizeFrame = requestAnimationFrame(() => {

      centerActiveCard();

    });

  }, {
    passive: true
  });

  // ======================================
  // INITIAL STATE
  // ======================================

  setActiveCard(activeIndex, false);

});
/* ========================================
   CERTIFICATES — MAGIC PARTICLES
======================================== */

function initCertificatesParticles() {

  const particlesContainer = document.querySelector(
    '.certificates__particles'
  );

  if (!particlesContainer) return;

  particlesContainer.innerHTML = '';

  const isMobile = window.innerWidth <= 768;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Количество магических частиц

  const particleCount = reducedMotion
    ? 35
    : isMobile
      ? 65
      : 160;

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < particleCount; i++) {

    const particle = document.createElement('span');

    particle.classList.add('certificates__particle');

    // Случайное расположение

    const x = Math.random() * 100;
    const y = Math.random() * 100;

    // Разные размеры искорок

    const size = Math.random() * 3 + 1;

    // Индивидуальная скорость анимации

    const duration = Math.random() * 6 + 3;

    // Хаотичное мерцание

    const delay = -(Math.random() * 10);

    // Движение вправо или влево

    const moveX = Math.random() * 60 - 30;

    particle.style.setProperty('--x', `${x}%`);
    particle.style.setProperty('--y', `${y}%`);

    particle.style.setProperty('--size', `${size}px`);

    particle.style.setProperty(
      '--duration',
      `${duration}s`
    );

    particle.style.setProperty(
      '--delay',
      `${delay}s`
    );

    particle.style.setProperty(
      '--move-x',
      `${moveX}px`
    );

    // Некоторые частицы превращаем
    // в крупные светящиеся звёздочки

    if (Math.random() < 0.12) {

      particle.classList.add(
        'certificates__particle--star'
      );

    }

    fragment.appendChild(particle);

  }

  particlesContainer.appendChild(fragment);

}

if (document.readyState === 'loading') {

  document.addEventListener(
    'DOMContentLoaded',
    initCertificatesParticles
  );

} else {

  initCertificatesParticles();

}
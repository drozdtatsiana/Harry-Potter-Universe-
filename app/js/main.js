// ========================================
// HEADER — NAVIGATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  const header = document.querySelector('.header');

  if (!header) return;

  const burger = header.querySelector('.burger');
  const nav = header.querySelector('.nav');

  if (!burger || !nav) return;

  const navLinks = nav.querySelectorAll('.nav__link');
  const dropdowns = nav.querySelectorAll('.nav__dropdown');
  const toggles = nav.querySelectorAll('.nav__toggle');

  const desktop = window.matchMedia('(min-width: 1121px)');

  // ========================================
  // HEADER SCROLLED
  // ========================================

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

  // ========================================
  // CLOSE DROPDOWNS
  // ========================================

  function closeDropdowns(except = null) {

    dropdowns.forEach((dropdown) => {

      if (dropdown !== except) {
        dropdown.open = false;
      }

    });

  }

  // ========================================
  // OPEN ONLY ONE DROPDOWN
  // ========================================

  dropdowns.forEach((dropdown) => {

    dropdown.addEventListener('toggle', () => {

      if (dropdown.open) {
        closeDropdowns(dropdown);
      }

    });

  });

  // ========================================
  // BURGER MENU
  // ========================================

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

    closeDropdowns();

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

  // ========================================
  // ACTIVE NAVIGATION LINK
  // ========================================

  function setActiveLink(activeLink) {

    // Удаляем предыдущую подсветку.

    navLinks.forEach((link) => {

      link.classList.remove('nav__link--active');
      link.removeAttribute('aria-current');

    });

    toggles.forEach((toggle) => {

      toggle.classList.remove('nav__toggle--active');

    });

    if (!activeLink) return;

    // Подсвечиваем выбранную ссылку.

    activeLink.classList.add('nav__link--active');

    const url = new URL(activeLink.href);

    activeLink.setAttribute(
      'aria-current',
      url.hash ? 'location' : 'page'
    );

    // Подсвечиваем родительский пункт.

    const dropdown = activeLink.closest('.nav__dropdown');

    if (dropdown) {

      const toggle = dropdown.querySelector('.nav__toggle');

      if (toggle) {

        toggle.classList.add('nav__toggle--active');

      }

    }

  }

  // ========================================
  // NORMALIZE URL
  // ========================================

  function normalizePath(path) {

    return path
      .replace(/\/index\.html$/i, '/')
      .replace(/\/$/, '');

  }

  // ========================================
  // RESTORE ACTIVE LINK FROM URL
  // ========================================

  function updateActiveLink() {

    const currentUrl = new URL(window.location.href);

    const activeLink = Array.from(navLinks).find((link) => {

      const linkUrl = new URL(link.href);

      const samePage =
        linkUrl.origin === currentUrl.origin &&
        normalizePath(linkUrl.pathname) ===
        normalizePath(currentUrl.pathname);

      if (!samePage) return false;

      if (linkUrl.hash) {

        return linkUrl.hash === currentUrl.hash;

      }

      return true;

    });

    setActiveLink(activeLink || null);

  }

  updateActiveLink();

  window.addEventListener('hashchange', updateActiveLink);
  window.addEventListener('popstate', updateActiveLink);

  // ========================================
  // NAVIGATION LINK CLICK
  // ========================================

  navLinks.forEach((link) => {

    link.addEventListener('click', (event) => {

      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      setActiveLink(link);

      closeDropdowns();
      closeMenu();

    });

  });

  // ========================================
  // CLICK OUTSIDE
  // ========================================

  document.addEventListener('click', (event) => {

    if (!event.target.closest('.nav__dropdown')) {

      closeDropdowns();

    }

    if (!header.contains(event.target)) {

      closeMenu();

    }

  });

  // ========================================
  // ESCAPE
  // ========================================

  document.addEventListener('keydown', (event) => {

    if (event.key !== 'Escape') return;

    const openDropdown =
      nav.querySelector('.nav__dropdown[open]');

    if (openDropdown) {

      const toggle =
        openDropdown.querySelector('.nav__toggle');

      closeDropdowns();

      if (toggle) {
        toggle.focus();
      }

      return;

    }

    if (burger.getAttribute('aria-expanded') === 'true') {

      closeMenu();
      burger.focus();

    }

  });

  // ========================================
  // RESPONSIVE MENU
  // ========================================

  desktop.addEventListener('change', () => {

    closeMenu();

  });

});

// ========================================
// LOCATIONS — CAROUSEL
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  const section = document.querySelector('.locations');

  if (!section) return;

  const viewport = section.querySelector('.locations__viewport');
  const track = section.querySelector('.locations__track');

  const cards = [
    ...section.querySelectorAll('[data-location-card]')
  ];

  const prevButton = section.querySelector('.locations__arrow--prev');
  const nextButton = section.querySelector('.locations__arrow--next');
  const pagination = section.querySelector('.locations__pagination');

  if (
    !viewport ||
    !track ||
    !cards.length ||
    !pagination
  ) return;

  let activeIndex = Math.min(1, cards.length - 1);
  let resizeFrame = null;

  // ACCESSIBILITY

  cards.forEach((card, index) => {

    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');

    card.setAttribute(
      'aria-label',
      `Открыть описание локации ${index + 1}`
    );

    card.setAttribute('aria-pressed', 'false');

  });

  // PAGINATION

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

  // CENTER ACTIVE CARD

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

  function updateArrows() {

    if (prevButton) {
      prevButton.disabled = activeIndex === 0;
    }

    if (nextButton) {
      nextButton.disabled =
        activeIndex === cards.length - 1;
    }

  }

  function updatePagination() {

    dots.forEach((dot, index) => {

      const isActive = index === activeIndex;

      dot.classList.toggle('is-active', isActive);

      dot.setAttribute(
        'aria-current',
        isActive ? 'true' : 'false'
      );

    });

  }

  function setActiveCard(index, flip = false) {

    if (index < 0 || index >= cards.length) return;

    activeIndex = index;

    cards.forEach((card, i) => {

      const isActive = i === activeIndex;

      card.classList.toggle('is-active', isActive);
      card.classList.remove('is-flipped');

      card.setAttribute('aria-pressed', 'false');

      card.setAttribute(
        'aria-label',
        isActive
          ? 'Показать фотографию или описание локации'
          : `Выбрать локацию ${i + 1}`
      );

    });

    if (flip) {

      cards[activeIndex].classList.add('is-flipped');

      cards[activeIndex].setAttribute(
        'aria-pressed',
        'true'
      );

    }

    updatePagination();
    updateArrows();

    requestAnimationFrame(centerActiveCard);

  }

  // FLIP CARD

  function toggleCardFlip(card) {

    const isFlipped =
      card.classList.contains('is-flipped');

    card.classList.toggle('is-flipped', !isFlipped);

    card.setAttribute(
      'aria-pressed',
      String(!isFlipped)
    );

  }

  cards.forEach((card, index) => {

    card.addEventListener('click', () => {

      if (index === activeIndex) {

        toggleCardFlip(card);
        return;

      }

      setActiveCard(index, true);

    });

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

  prevButton?.addEventListener('click', () => {

    if (activeIndex > 0) {
      setActiveCard(activeIndex - 1);
    }

  });

  nextButton?.addEventListener('click', () => {

    if (activeIndex < cards.length - 1) {
      setActiveCard(activeIndex + 1);
    }

  });

  window.addEventListener('resize', () => {

    cancelAnimationFrame(resizeFrame);

    resizeFrame = requestAnimationFrame(
      centerActiveCard
    );

  }, {
    passive: true
  });

  setActiveCard(activeIndex, false);

});


// ========================================
// CERTIFICATES — MAGIC PARTICLES
// ========================================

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

  const particleCount = reducedMotion
    ? 35
    : isMobile
      ? 65
      : 160;

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < particleCount; i++) {

    const particle = document.createElement('span');

    particle.classList.add('certificates__particle');

    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const size = Math.random() * 3 + 1;
    const duration = Math.random() * 6 + 3;
    const delay = -(Math.random() * 10);
    const moveX = Math.random() * 60 - 30;

    particle.style.setProperty('--x', `${x}%`);
    particle.style.setProperty('--y', `${y}%`);
    particle.style.setProperty('--size', `${size}px`);
    particle.style.setProperty('--duration', `${duration}s`);
    particle.style.setProperty('--delay', `${delay}s`);
    particle.style.setProperty('--move-x', `${moveX}px`);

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


// ========================================
// REVIEWS — SWIPER SLIDER
// ========================================

function initReviewsSlider() {

  const section = document.querySelector('.reviews');

  if (!section) return;

  const slider = section.querySelector('.reviews__slider');

  if (!slider || typeof Swiper === 'undefined') return;

  if (slider.swiper) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const slidesCount = slider.querySelectorAll(
    '.swiper-slide'
  ).length;

  new Swiper(slider, {

    slidesPerView: 1,
    slidesPerGroup: 1,

    centeredSlides: true,

    initialSlide: Math.min(
      1,
      Math.max(0, slidesCount - 1)
    ),

    loop: false,
    rewind: true,

    spaceBetween: 15,

    speed: reducedMotion ? 0 : 800,

    grabCursor: true,
    slideToClickedSlide: true,

    watchSlidesProgress: true,
    watchOverflow: true,

    observer: true,
    observeParents: true,

    navigation: {
      nextEl: section.querySelector('.reviews__next'),
      prevEl: section.querySelector('.reviews__prev')
    },

    pagination: {
      el: section.querySelector('.reviews__pagination'),
      clickable: true
    },

    keyboard: {
      enabled: true,
      onlyInViewport: true
    },

    breakpoints: {

      320: {
        slidesPerView: 1,
        spaceBetween: 15
      },

      768: {
        slidesPerView: 1.8,
        spaceBetween: 5
      },

      1024: {
        slidesPerView: 3,
        spaceBetween: 0
      },

      1280: {
        slidesPerView: 3,
        spaceBetween: -15
      }

    }

  });

}


// ========================================
// SUPABASE — REVIEWS DATABASE
// ========================================

const REVIEWS_SUPABASE_URL =
  'https://ocgcgtcujvqygmqapcqz.supabase.co';

const REVIEWS_SUPABASE_KEY =
  'sb_publishable_b4A-BMjdb5Ad03oEsHcaSw_lP1qu2Vx';

const REVIEWS_API =
  `${REVIEWS_SUPABASE_URL}/rest/v1/reviews`;


// ========================================
// SUPABASE REQUEST
// ========================================

async function reviewsRequest(query = '', options = {}) {

  const response = await fetch(

    `${REVIEWS_API}${query}`,

    {
      ...options,

      headers: {
        apikey: REVIEWS_SUPABASE_KEY,
        'Content-Type': 'application/json',
        ...options.headers
      }
    }

  );

  if (!response.ok) {

    throw new Error(
      await response.text()
    );

  }

  const text = await response.text();

  return text ? JSON.parse(text) : null;

}


// ========================================
// REVIEWS — MODAL
// ========================================

function initReviewsModal() {

  const modal = document.querySelector('#review-dialog');

  const openButton = document.querySelector(
    '[data-review-open]'
  );

  if (!modal || !openButton) return;

  if (modal.dataset.initialized === 'true') return;

  const closeButton = modal.querySelector('.review-dialog__close');
  const form = modal.querySelector('#review-form');
  const message = modal.querySelector('#visitor-message');
  const counter = modal.querySelector('#visitor-counter');
  const status = modal.querySelector('.review-dialog__status');
  const submitButton = form?.querySelector('[type="submit"]');

  if (
    !closeButton ||
    !form ||
    !message ||
    !counter ||
    !status ||
    !submitButton
  ) return;

  modal.dataset.initialized = 'true';

  openButton.disabled = false;

  // OPEN

  openButton.addEventListener('click', (event) => {

    event.preventDefault();

    if (modal.open) return;

    modal.showModal();

    document.body.classList.add(
      'review-dialog-open'
    );

  });

  // CLOSE

  closeButton.addEventListener('click', () => {
    modal.close();
  });

  modal.addEventListener('close', () => {

    document.body.classList.remove(
      'review-dialog-open'
    );

    openButton.focus({
      preventScroll: true
    });

  });

  // BACKDROP

  modal.addEventListener('click', (event) => {

    if (event.target !== modal) return;

    const rect = modal.getBoundingClientRect();

    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (outside) {
      modal.close();
    }

  });

  // COUNTER

  message.addEventListener('input', () => {
    counter.textContent = message.value.length;
  });

  // VALIDATION

  form.addEventListener('invalid', () => {

    status.textContent =
      'Пожалуйста, заполните имя, оценку и отзыв.';

    status.classList.remove('is-success');
    status.classList.add('is-error');

  }, true);

  // SUBMIT

  form.addEventListener('submit', async (event) => {

    event.preventDefault();

    if (submitButton.disabled) return;

    const formData = new FormData(form);

    const review = {

      name: String(
        formData.get('name') || ''
      ).trim(),

      rating: Number(
        formData.get('rating')
      ),

      message: String(
        formData.get('message') || ''
      ).trim()

    };

    status.textContent = '';

    status.classList.remove(
      'is-error',
      'is-success'
    );

    if (
      review.name.length < 2 ||
      review.name.length > 60 ||
      review.message.length < 10 ||
      review.message.length > 500 ||
      !Number.isInteger(review.rating) ||
      review.rating < 1 ||
      review.rating > 5
    ) {

      status.textContent =
        'Пожалуйста, проверьте заполнение полей.';

      status.classList.add('is-error');

      return;

    }

    submitButton.disabled = true;

    const originalButtonText =
      submitButton.innerHTML;

    submitButton.textContent =
      'Сова доставляет письмо...';

    try {

      await reviewsRequest('', {

        method: 'POST',

        headers: {
          Prefer: 'return=minimal'
        },

        body: JSON.stringify(review)

      });

      form.reset();

      counter.textContent = '0';

      status.classList.add('is-success');

      status.textContent =
        'Ваше письмо доставлено! ' +
        'Спасибо за волшебную историю. ' +
        'Отзыв появится после модерации.';

    } catch (error) {

      console.error(
        'Review submit error:',
        error
      );

      status.textContent =
        'Не удалось отправить письмо. ' +
        'Попробуйте ещё раз немного позже.';

      status.classList.add('is-error');

    } finally {

      submitButton.disabled = false;

      submitButton.innerHTML =
        originalButtonText;

    }

  });

}


// ========================================
// CREATE REVIEW CARD
// ========================================

function createReviewCard(review) {

  const card = document.createElement('article');

  card.className = 'reviews__card swiper-slide';

  card.innerHTML = `

    <div class="reviews__letter">

      <picture
        class="reviews__letter-picture"
        aria-hidden="true"
      >

        <source
          srcset="images/reviews-letter-active.avif"
          type="image/avif"
        >

        <source
          srcset="images/reviews-letter-active.webp"
          type="image/webp"
        >

        <img
          src="images/reviews-letter-active.png"
          alt=""
          loading="lazy"
          decoding="async"
        >

      </picture>

      <div class="reviews__rating">

        <span
          class="reviews__quote"
          aria-hidden="true"
        >“</span>

        <span class="reviews__stars"></span>

      </div>

      <p class="reviews__text"></p>

      <div
        class="reviews__divider"
        aria-hidden="true"
      >
        <span></span>
        ✦
        <span></span>
      </div>

      <div class="reviews__author"></div>

      <div class="reviews__date"></div>

    </div>

  `;

  const rating = Math.min(

    5,

    Math.max(
      1,
      Math.round(Number(review.rating) || 1)
    )

  );

  const stars = card.querySelector('.reviews__stars');

  stars.textContent =
    '★'.repeat(rating) +
    '☆'.repeat(5 - rating);

  stars.setAttribute(
    'aria-label',
    `Оценка ${rating} из 5`
  );

  card.querySelector(
    '.reviews__text'
  ).textContent = review.message;

  card.querySelector(
    '.reviews__author'
  ).textContent = review.name;

  card.querySelector(
    '.reviews__date'
  ).textContent = new Date(
    review.created_at
  ).toLocaleDateString('ru-RU', {

    day: 'numeric',
    month: 'long',
    year: 'numeric'

  });

  return card;

}


// ========================================
// LOAD APPROVED REVIEWS
// ========================================

async function loadApprovedReviews() {

  const slider = document.querySelector(
    '.reviews__slider'
  );

  const wrapper = slider?.querySelector(
    '.swiper-wrapper'
  );

  if (!wrapper) return;

  try {

    const reviews = await reviewsRequest(

      '?select=id,name,rating,message,created_at' +
      '&approved=eq.true' +
      '&order=created_at.desc' +
      '&limit=50'

    );

    if (!Array.isArray(reviews)) return;

    if (!reviews.length) return;

    const fragment =
      document.createDocumentFragment();

    reviews.forEach((review) => {

      fragment.appendChild(
        createReviewCard(review)
      );

    });

    wrapper.replaceChildren(fragment);

    if (slider.swiper) {

      slider.swiper.update();

      slider.swiper.slideTo(
        Math.min(1, reviews.length - 1),
        0
      );

    }

  } catch (error) {

    console.error(
      'Reviews loading error:',
      error
    );

  }

}


// ========================================
// INIT REVIEWS
// ========================================

function initReviews() {

  const section = document.querySelector('#reviews');

  if (!section) return;

  try {

    initReviewsModal();

  } catch (error) {

    console.error(
      'Review modal initialization error:',
      error
    );

  }

  try {

    initReviewsSlider();

  } catch (error) {

    console.error(
      'Review slider initialization error:',
      error
    );

  }

  if (section.dataset.reviewsInitialized !== 'true') {

    section.dataset.reviewsInitialized = 'true';

    loadApprovedReviews().catch((error) => {

      console.error(
        'Reviews loading error:',
        error
      );

    });

  }

}

if (document.readyState === 'loading') {

  document.addEventListener(
    'DOMContentLoaded',
    initReviews,
    { once: true }
  );

} else {

  initReviews();

}

window.addEventListener(
  'load',
  initReviews,
  { once: true }
);


// ========================================
// BIRTHDAY — MODAL
// ========================================

function initBirthdayModal() {

  const modal = document.querySelector('#birthday-modal');

  const buttons = document.querySelectorAll(
    '[data-birthday-open]'
  );

  if (!modal || !buttons.length) return;

  if (modal.dataset.initialized === 'true') return;

  const closeButton = modal.querySelector('[data-birthday-close]');
  const paper = modal.querySelector('.birthday-modal__paper');
  const title = modal.querySelector('#birthday-modal-title');
  const theme = modal.querySelector('#birthday-modal-theme');
  const info = modal.querySelector('#birthday-modal-info');
  const weekday = modal.querySelector('#birthday-modal-weekday');
  const weekend = modal.querySelector('#birthday-modal-weekend');
  const list = modal.querySelector('#birthday-modal-list');
  const extra = modal.querySelector('#birthday-modal-extra');

  if (
    !closeButton ||
    !paper ||
    !title ||
    !theme ||
    !info ||
    !weekday ||
    !weekend ||
    !list ||
    !extra
  ) return;

  modal.dataset.initialized = 'true';

  let activeButton = null;

  // TARIFFS

  const tariffs = {

    standard: {

      title: 'Стандарт',

      theme: 'Хогсмид: Сладкое королевство',

      info:
        '7 детей + именинник бесплатно • 3 часа',

      weekday: '52 500 ₽',

      weekend: '60 000 ₽',

      items: [

        'Банкетная комната — 3 часа',

        'Украшение комнаты гелиевыми шарами',

        'Индивидуальная экскурсия-квест — 1,5 часа',

        'Вынос торта от волшебника',

        'Прокат волшебных мантий',

        'Электронные приглашения',

        'Диплом «Ученик Хогвартса» каждому участнику',

        'Мастер-класс на выбор: волшебная палочка, мыловарение, зельеварение или письмо из Хогвартса'

      ],

      extra:
        'Дополнительный ребёнок — 3 600 ₽ в будни / 3 800 ₽ в выходные'

    },

    premium: {

      title: 'Премиум',

      theme: 'Святочный бал',

      info:
        '7 детей + именинник бесплатно • 4 часа',

      weekday: '72 000 ₽',

      weekend: '78 000 ₽',

      items: [

        'Банкетная комната — 4 часа',

        'Украшение комнаты гелиевыми шарами',

        'Индивидуальная экскурсия-квест с двумя героями — 1,5 часа',

        'Вынос торта от волшебника',

        'Прокат волшебных мантий',

        'Электронные приглашения',

        'Диплом «Ученик Хогвартса» каждому участнику',

        'Мастер-класс на выбор: волшебная палочка, мыловарение, зельеварение или письмо из Хогвартса',

        'Тематическая сервировка стола одноразовой посудой',

        'Дискотека — 30 минут',

        'Фотограф — 1 час',

        'Подарок имениннику'

      ],

      extra:
        'Дополнительный ребёнок — 4 000 ₽'

    },

    vip: {

      title: 'ВИП',

      theme: 'Министерство магии',

      info:
        '15 детей + именинник бесплатно • 4,5 часа • зал — 5 часов',

      weekday: '114 000 ₽',

      weekend: '126 000 ₽',

      items: [

        'Банкетная комната — 5 часов',

        'Украшение комнаты гелиевыми шарами',

        'Индивидуальная экскурсия-квест с двумя героями — 2 часа',

        'Вынос торта от волшебника',

        'Прокат волшебных мантий',

        'Электронные приглашения',

        'Диплом «Ученик Хогвартса» каждому участнику',

        'Мастер-класс на выбор: волшебная палочка, мыловарение, зельеварение или письмо из Хогвартса',

        'Тематическая сервировка стола одноразовой посудой',

        'Дискотека',

        'Подарок каждому участнику',

        'Шоу на выбор: бумажное, химическое, квиз или фокусник',

        'Фотограф — 2 часа'

      ],

      extra:
        'Дополнительный ребёнок — 4 500 ₽'

    }

  };

  // RENDER TARIFF

  function renderTarif(tarifName) {

    const tarif = tariffs[tarifName];

    if (!tarif) return false;

    title.textContent = tarif.title;
    theme.textContent = tarif.theme;
    info.textContent = tarif.info;

    weekday.textContent = tarif.weekday;
    weekend.textContent = tarif.weekend;

    extra.textContent = tarif.extra;

    const fragment =
      document.createDocumentFragment();

    tarif.items.forEach((text) => {

      const item = document.createElement('li');

      item.className = 'birthday-modal__item';

      item.textContent = text;

      fragment.appendChild(item);

    });

    list.replaceChildren(fragment);

    modal.dataset.tarif = tarifName;

    return true;

  }

  // OPEN

  buttons.forEach((button) => {

    button.addEventListener('click', (event) => {

      event.preventDefault();

      const tarifName =
        button.dataset.birthdayOpen;

      if (!renderTarif(tarifName)) return;

      activeButton = button;

      if (!modal.open) {
        modal.showModal();
      }

      paper.scrollTop = 0;

      closeButton.focus();

    });

  });

  // CLOSE

  closeButton.addEventListener('click', () => {
    modal.close();
  });

  modal.addEventListener('click', (event) => {

    if (event.target !== modal) return;

    const rect = modal.getBoundingClientRect();

    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;

    if (outside) {
      modal.close();
    }

  });

  modal.addEventListener('close', () => {

    if (activeButton) {

      activeButton.focus({
        preventScroll: true
      });

    }

    activeButton = null;

  });

}

if (document.readyState === 'loading') {

  document.addEventListener(
    'DOMContentLoaded',
    initBirthdayModal,
    { once: true }
  );

} else {

  initBirthdayModal();

}


// ========================================
// FAQ — MAGIC ACCORDION
// ========================================

(function () {

  'use strict';

  function initMagicFaq() {

    const faq = document.querySelector('.faq');

    if (
      !faq ||
      faq.dataset.initialized === 'true'
    ) return;

    faq.dataset.initialized = 'true';

    const tabsContainer = faq.querySelector('.faq__tabs');
    const tabs = faq.querySelectorAll('[data-faq-tab]');
    const panels = faq.querySelectorAll('[data-faq-panel]');
    const items = faq.querySelectorAll('.faq__item');

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    const mobile = window.matchMedia(
      '(max-width: 768px)'
    );

    const settings = {

      openDuration: 2800,
      closeDuration: 650,

      desktopParticles: 2400,
      mobileParticles: 1000

    };

    const colors = [

      '#fff7d6',
      '#ffe5a1',
      '#ffd478',
      '#e8bd70',
      '#d7a044',
      '#b98535'

    ];

    let activeAnimation = null;

    // HELPERS

    function random(min, max) {

      return Math.random() * (max - min) + min;

    }

    function clamp(value, min, max) {

      return Math.min(
        Math.max(value, min),
        max
      );

    }

    function lerp(start, end, progress) {

      return start + (end - start) * progress;

    }

    function easeInOutCubic(t) {

      return t < 0.5
        ? 4 * t * t * t
        : 1 - Math.pow(-2 * t + 2, 3) / 2;

    }

    function smoothStep(t) {

      t = clamp(t, 0, 1);

      return t * t * (3 - 2 * t);

    }

    // FINISH ANIMATION

    function finishAnimation() {

      if (!activeAnimation) return;

      const {
        item,
        answer,
        canvas,
        frame,
        opening
      } = activeAnimation;

      cancelAnimationFrame(frame);

      if (canvas) {
        canvas.remove();
      }

      item.open = opening;

      item.style.removeProperty('height');

      answer.style.removeProperty('opacity');

      item.classList.remove('is-animating');

      activeAnimation = null;

    }

    // CREATE TEXT MASK

    function createTextMask(item, text, width, height) {

      const mask = document.createElement('canvas');

      mask.width = Math.ceil(width);
      mask.height = Math.ceil(height);

      const ctx = mask.getContext('2d');

      if (!ctx) return [];

      const itemRect = item.getBoundingClientRect();

      const walker = document.createTreeWalker(
        text,
        NodeFilter.SHOW_TEXT
      );

      const range = document.createRange();

      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'alphabetic';

      let node;

      while ((node = walker.nextNode())) {

        const value = node.nodeValue || '';

        const style = getComputedStyle(
          node.parentElement
        );

        ctx.font = [

          style.fontStyle,
          style.fontWeight,
          style.fontSize,
          style.fontFamily

        ].join(' ');

        for (let i = 0; i < value.length; i++) {

          const char = value[i];

          if (!char.trim()) continue;

          range.setStart(node, i);
          range.setEnd(node, i + 1);

          const rect = range.getBoundingClientRect();

          if (!rect.width || !rect.height) continue;

          const metrics = ctx.measureText(char);

          const fontSize = parseFloat(style.fontSize);

          const ascent =
            metrics.fontBoundingBoxAscent ||
            fontSize * 0.8;

          const descent =
            metrics.fontBoundingBoxDescent ||
            fontSize * 0.2;

          const x =
            rect.left -
            itemRect.left -
            item.clientLeft;

          const y =
            rect.top -
            itemRect.top -
            item.clientTop +
            (rect.height - ascent - descent) / 2 +
            ascent;

          ctx.fillText(char, x, y);

        }

      }

      const pixels = ctx.getImageData(
        0,
        0,
        mask.width,
        mask.height
      ).data;

      const points = [];

      const step = mobile.matches ? 3 : 2;

      for (let y = 0; y < mask.height; y += step) {

        for (let x = 0; x < mask.width; x += step) {

          const index =
            (y * mask.width + x) * 4;

          if (pixels[index + 3] > 100) {

            points.push({
              x,
              y
            });

          }

        }

      }

      return points;

    }

    // CREATE GOLD PARTICLES

    function createParticles(points, item) {

      const icon = item.querySelector('.faq__icon');

      const itemRect = item.getBoundingClientRect();

      const iconRect = icon
        ? icon.getBoundingClientRect()
        : itemRect;

      const originX =
        iconRect.left -
        itemRect.left +
        iconRect.width / 2;

      const originY =
        iconRect.top -
        itemRect.top +
        iconRect.height / 2;

      const limit = mobile.matches
        ? settings.mobileParticles
        : settings.desktopParticles;

      for (let i = points.length - 1; i > 0; i--) {

        const j = Math.floor(
          Math.random() * (i + 1)
        );

        const temporary = points[i];

        points[i] = points[j];
        points[j] = temporary;

      }

      return points.slice(0, limit).map((point) => {

        return {

          startX: originX + random(-22, 22),

          startY: originY + random(-15, 15),

          endX: point.x,
          endY: point.y,

          curveX: random(-100, 100),
          curveY: random(-85, 85),

          size: random(0.45, 1.5),

          delay: random(0, 0.25),

          phase: random(0, Math.PI * 2),

          color: colors[
            Math.floor(Math.random() * colors.length)
          ]

        };

      });

    }

    // OPEN ANSWER

    function openAnswer(item) {

      const answer = item.querySelector('.faq__answer');
      const text = item.querySelector('.faq__text');

      if (!answer || !text) {

        item.open = true;

        return;

      }

      items.forEach((other) => {

        if (other !== item) {
          other.open = false;
        }

      });

      const closedHeight =
        item.getBoundingClientRect().height;

      item.open = true;

      if (reducedMotion.matches) return;

      const openedHeight =
        item.getBoundingClientRect().height;

      const width = item.clientWidth;
      const height = item.clientHeight;

      const points = createTextMask(
        item,
        text,
        width,
        height
      );

      const particles = createParticles(
        points,
        item
      );

      const canvas = document.createElement('canvas');

      canvas.className = 'faq__canvas';

      canvas.setAttribute(
        'aria-hidden',
        'true'
      );

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas.width = Math.ceil(width * dpr);
      canvas.height = Math.ceil(height * dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext('2d');

      if (!ctx) return;

      ctx.scale(dpr, dpr);

      item.appendChild(canvas);

      item.classList.add('is-animating');

      answer.style.opacity = '0';

      item.style.height = `${closedHeight}px`;

      let startTime = null;

      activeAnimation = {

        item,
        answer,
        canvas,

        frame: null,

        opening: true

      };

      function animate(timestamp) {

        if (startTime === null) {
          startTime = timestamp;
        }

        const elapsed = timestamp - startTime;

        const progress = clamp(
          elapsed / settings.openDuration,
          0,
          1
        );

        const expandProgress = easeInOutCubic(

          clamp(progress / 0.30, 0, 1)

        );

        item.style.height = lerp(

          closedHeight,
          openedHeight,
          expandProgress

        ) + 'px';

        ctx.clearRect(
          0,
          0,
          width,
          height
        );

        if (progress < 0.98) {

          particles.forEach((particle) => {

            const localProgress = clamp(

              (progress - particle.delay) / 0.55,
              0,
              1

            );

            if (localProgress <= 0) return;

            const movement =
              easeInOutCubic(localProgress);

            const curve =
              Math.sin(Math.PI * movement);

            const x = lerp(

              particle.startX,
              particle.endX,
              movement

            ) + curve * particle.curveX;

            const y = lerp(

              particle.startY,
              particle.endY,
              movement

            ) + curve * particle.curveY;

            const appear = smoothStep(
              localProgress / 0.15
            );

            const sparkle =

              0.82 +

              Math.sin(
                elapsed * 0.004 + particle.phase
              ) * 0.18;

            const disappear = 1 - smoothStep(
              (progress - 0.72) / 0.26
            );

            const opacity =
              appear * sparkle * disappear;

            // OUTER GLOW

            ctx.globalAlpha = opacity * 0.12;

            ctx.fillStyle = particle.color;

            ctx.beginPath();

            ctx.arc(
              x,
              y,
              particle.size * 3,
              0,
              Math.PI * 2
            );

            ctx.fill();

            // PARTICLE CORE

            ctx.globalAlpha = opacity;

            ctx.beginPath();

            ctx.arc(
              x,
              y,
              particle.size,
              0,
              Math.PI * 2
            );

            ctx.fill();

          });

        }

        ctx.globalAlpha = 1;

        const textProgress = smoothStep(
          (progress - 0.63) / 0.35
        );

        answer.style.opacity = textProgress;

        if (progress < 1) {

          activeAnimation.frame =
            requestAnimationFrame(animate);

        } else {

          finishAnimation();

        }

      }

      activeAnimation.frame =
        requestAnimationFrame(animate);

    }

    // CLOSE ANSWER

    function closeAnswer(item) {

      const answer = item.querySelector('.faq__answer');

      if (!answer || reducedMotion.matches) {

        item.open = false;

        return;

      }

      const openedHeight =
        item.getBoundingClientRect().height;

      item.open = false;

      const closedHeight =
        item.getBoundingClientRect().height;

      item.open = true;

      item.style.height = `${openedHeight}px`;

      item.classList.add('is-animating');

      let startTime = null;

      activeAnimation = {

        item,
        answer,

        canvas: null,
        frame: null,

        opening: false

      };

      function animate(timestamp) {

        if (startTime === null) {
          startTime = timestamp;
        }

        const progress = clamp(

          (timestamp - startTime) /
          settings.closeDuration,

          0,
          1

        );

        const fade = smoothStep(
          progress / 0.65
        );

        answer.style.opacity = 1 - fade;

        const collapse =
          easeInOutCubic(progress);

        item.style.height = lerp(

          openedHeight,
          closedHeight,
          collapse

        ) + 'px';

        if (progress < 1) {

          activeAnimation.frame =
            requestAnimationFrame(animate);

        } else {

          finishAnimation();

        }

      }

      activeAnimation.frame =
        requestAnimationFrame(animate);

    }

    // FAQ QUESTION EVENTS

    items.forEach((item) => {

      const question = item.querySelector('.faq__question');

      if (!question) return;

      question.addEventListener('click', (event) => {

        event.preventDefault();

        finishAnimation();

        if (item.open) {

          closeAnswer(item);

        } else {

          openAnswer(item);

        }

      });

    });

    // FAQ TABS

    function activateTab(category) {

      finishAnimation();

      items.forEach((item) => {
        item.open = false;
      });

      tabs.forEach((tab) => {

        const active =
          tab.dataset.faqTab === category;

        tab.classList.toggle(
          'is-active',
          active
        );

        tab.classList.toggle(
          'faq__tab--active',
          active
        );

        tab.setAttribute(
          'aria-pressed',
          String(active)
        );

      });

      panels.forEach((panel) => {

        panel.hidden =
          panel.dataset.faqPanel !== category;

      });

    }

    tabs.forEach((tab) => {

      tab.addEventListener('click', () => {

        activateTab(
          tab.dataset.faqTab
        );

      });

    });

    window.addEventListener(
      'resize',
      finishAnimation
    );

    faq.classList.add('faq--ready');

    if (tabsContainer) {
      tabsContainer.hidden = false;
    }

    if (tabs.length) {

      activateTab(
        tabs[0].dataset.faqTab
      );

    }

  }

  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      initMagicFaq,
      { once: true }
    );

  } else {

    initMagicFaq();

  }

})();


// ========================================
// FAQ — SHOW MORE
// ========================================

function initFaqShowMore() {

  const faq = document.querySelector('#faq');

  if (
    !faq ||
    faq.dataset.showMoreInitialized === 'true'
  ) return;

  faq.dataset.showMoreInitialized = 'true';

  const LIMIT = 5;

  const panels = faq.querySelectorAll('.faq__panel');

  const tabs = faq.querySelectorAll('.faq__tab');

  const resetFunctions = [];

  panels.forEach((panel) => {

    const items = Array.from(
      panel.querySelectorAll('.faq__item')
    );

    if (items.length <= LIMIT) return;

    let expanded = false;

    const button = document.createElement('button');

    button.type = 'button';

    button.className = 'faq__more';

    button.setAttribute(
      'aria-expanded',
      'false'
    );

    button.setAttribute(
      'aria-controls',
      panel.id
    );

    panel.append(button);

    function updateQuestions() {

      items.forEach((item, index) => {

        const shouldHide =
          !expanded && index >= LIMIT;

        if (shouldHide && item.open) {

          item.open = false;

        }

        item.hidden = shouldHide;

      });

      button.textContent = expanded

        ? 'Свернуть вопросы ↑'

        : `Показать все вопросы (${items.length}) ↓`;

      button.setAttribute(
        'aria-expanded',
        String(expanded)
      );

    }

    button.addEventListener('click', () => {

      expanded = !expanded;

      updateQuestions();

    });

    resetFunctions.push(() => {

      expanded = false;

      updateQuestions();

    });

    updateQuestions();

  });

  tabs.forEach((tab) => {

    tab.addEventListener('click', () => {

      resetFunctions.forEach((reset) => {

        reset();

      });

    });

  });

}

if (document.readyState === 'loading') {

  document.addEventListener(

    'DOMContentLoaded',

    initFaqShowMore,

    { once: true }

  );

} else {

  initFaqShowMore();

}


// ========================================
// MAGIC CANVAS — GOLDEN PARTICLES
// TICKETS / BIRTHDAY / REVIEWS / FAQ
// ========================================

(function () {

  'use strict';

  function initSectionParticles(canvas) {

    if (!canvas) return;

    if (canvas.dataset.initialized === 'true') return;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    canvas.dataset.initialized = 'true';

    const section =
      canvas.closest('section') || canvas.parentElement;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let width = 0;
    let height = 0;

    let particles = [];

    let animationId = null;

    let isVisible = true;

    // RANDOM

    function random(min, max) {

      return Math.random() * (max - min) + min;

    }

    // CREATE PARTICLES

    function createParticles() {

      particles = [];

      const count = width <= 480 ? 14 : 25;

      for (let i = 0; i < count; i++) {

        particles.push({

          x: random(0.03, 0.97),

          y: random(0.05, 0.95),

          radius: random(0.8, 2),

          phase: random(0, Math.PI * 2),

          speed: (Math.PI * 2) / 3000

        });

      }

    }

    // RESIZE CANVAS

    function resize() {

      const rect = canvas.getBoundingClientRect();

      const newWidth = rect.width;
      const newHeight = rect.height;

      if (!newWidth || !newHeight) return;

      const previousCount =
        width <= 480 ? 14 : 25;

      width = newWidth;
      height = newHeight;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas.width = Math.round(width * dpr);

      canvas.height = Math.round(height * dpr);

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );

      const currentCount =
        width <= 480 ? 14 : 25;

      if (
        !particles.length ||
        previousCount !== currentCount
      ) {

        createParticles();

      }

      drawParticles(
        performance.now()
      );

    }

    // DRAW PARTICLES

    function drawParticles(time) {

      ctx.clearRect(
        0,
        0,
        width,
        height
      );

      if (!width || !height) return;

      particles.forEach((particle) => {

        const pulse = reducedMotion.matches

          ? 0.5

          : (
            Math.sin(
              time * particle.speed +
              particle.phase
            ) + 1
          ) / 2;

        const opacity =
          0.1 + pulse * 0.9;

        const x = particle.x * width;
        const y = particle.y * height;

        const radius =
          particle.radius * (0.8 + pulse * 0.6);

        const glowRadius = radius * 6;

        const gradient = ctx.createRadialGradient(

          x,
          y,
          0,

          x,
          y,
          glowRadius

        );

        gradient.addColorStop(

          0,

          `rgba(255, 245, 210, ${opacity})`

        );

        gradient.addColorStop(

          0.2,

          `rgba(255, 230, 166, ${opacity * 0.8})`

        );

        gradient.addColorStop(

          0.5,

          `rgba(232, 189, 112, ${opacity * 0.3})`

        );

        gradient.addColorStop(

          1,

          'rgba(232, 189, 112, 0)'

        );

        ctx.fillStyle = gradient;

        ctx.beginPath();

        ctx.arc(
          x,
          y,
          glowRadius,
          0,
          Math.PI * 2
        );

        ctx.fill();

        ctx.fillStyle =
          `rgba(255, 240, 190, ${opacity})`;

        ctx.beginPath();

        ctx.arc(
          x,
          y,
          radius,
          0,
          Math.PI * 2
        );

        ctx.fill();

      });

    }

    // ANIMATION

    function animate(time) {

      animationId = null;

      drawParticles(time);

      if (

        !reducedMotion.matches &&

        !document.hidden &&

        isVisible

      ) {

        animationId =
          requestAnimationFrame(animate);

      }

    }

    function stop() {

      if (animationId !== null) {

        cancelAnimationFrame(animationId);

        animationId = null;

      }

    }

    function start() {

      stop();

      if (
        document.hidden ||
        !isVisible
      ) return;

      if (reducedMotion.matches) {

        drawParticles(
          performance.now()
        );

      } else {

        animationId =
          requestAnimationFrame(animate);

      }

    }

    // RESIZE OBSERVER

    if (
      section &&
      'ResizeObserver' in window
    ) {

      const resizeObserver =
        new ResizeObserver(() => {

          resize();

        });

      resizeObserver.observe(section);

    }

    window.addEventListener(
      'resize',
      resize,
      { passive: true }
    );

    // INTERSECTION OBSERVER

    if (
      section &&
      'IntersectionObserver' in window
    ) {

      const observer = new IntersectionObserver(

        (entries) => {

          entries.forEach((entry) => {

            isVisible = entry.isIntersecting;

            if (isVisible) {

              resize();
              start();

            } else {

              stop();

            }

          });

        },

        {
          threshold: 0
        }

      );

      observer.observe(section);

    }

    // VISIBILITY

    document.addEventListener(
      'visibilitychange',
      start
    );

    if (reducedMotion.addEventListener) {

      reducedMotion.addEventListener(
        'change',
        start
      );

    }

    resize();
    start();

  }

  // CONNECT ALL CANVASES

  function initMagicParticles() {

    const canvases = document.querySelectorAll(

      '.tickets__canvas, ' +

      '.birthday__canvas, ' +

      '.reviews__canvas, ' +

      '.faq__particles-canvas'

    );

    canvases.forEach((canvas) => {

      initSectionParticles(canvas);

    });

  }

  if (document.readyState === 'loading') {

    document.addEventListener(

      'DOMContentLoaded',

      initMagicParticles,

      { once: true }

    );

  } else {

    initMagicParticles();

  }

})();


// ========================================
// DOCUMENTS DIALOGS
// RULES + REFUND
// ========================================

(function () {

  'use strict';

  function initDocumentsDialogs() {

    const dialogs = document.querySelectorAll(
      'dialog.rules-dialog'
    );

    if (!dialogs.length) return;

    let activeDialog = null;

    let returnFocus = null;

    dialogs.forEach(function (dialog) {

      if (dialog.dataset.initialized === 'true') return;

      dialog.dataset.initialized = 'true';

      const body = dialog.querySelector(
        '.rules-dialog__body'
      );

      const items = dialog.querySelectorAll(
        '.rules-dialog__item'
      );

      const closeButtons = dialog.querySelectorAll(
        '.rules-dialog__close, [data-rules-close]'
      );

      const canvas = dialog.querySelector(
        '.rules-dialog__canvas'
      );

      const ctx = canvas
        ? canvas.getContext('2d')
        : null;

      const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      );

      const copyButton = dialog.querySelector(
        '[data-copy-statement]'
      );

      const statement = dialog.querySelector(
        '#refund-statement'
      );

      const copyStatus = dialog.querySelector(
        '.refund-dialog__copy-status'
      );

      let animationId = null;

      let width = 0;
      let height = 0;

      let particles = [];

      // ==================================
      // RANDOM
      // ==================================

      function random(min, max) {

        return Math.random() * (max - min) + min;

      }

      // ==================================
      // CREATE PARTICLES
      // ==================================

      function createParticles() {

        particles = [];

        const count = width <= 480 ? 14 : 25;

        for (let i = 0; i < count; i++) {

          particles.push({

            x: random(.03, .97),

            y: random(.03, .97),

            radius: random(.7, 1.6),

            phase: random(0, Math.PI * 2),

            speed: (Math.PI * 2) / 3000

          });

        }

      }

      // ==================================
      // RESIZE
      // ==================================

      function resizeCanvas() {

        if (!canvas || !ctx || !dialog.open) return;

        const rect = canvas.getBoundingClientRect();

        width = rect.width;
        height = rect.height;

        if (!width || !height) return;

        const dpr = Math.min(
          window.devicePixelRatio || 1,
          2
        );

        canvas.width = Math.round(width * dpr);

        canvas.height = Math.round(height * dpr);

        ctx.setTransform(

          dpr,
          0,
          0,
          dpr,
          0,
          0

        );

        createParticles();

        drawParticles(performance.now());

      }

      // ==================================
      // DRAW PARTICLES
      // ==================================

      function drawParticles(time) {

        if (!ctx || !width || !height) return;

        ctx.clearRect(0, 0, width, height);

        particles.forEach(function (particle) {

          const pulse = reducedMotion.matches

            ? .5

            : (

                Math.sin(

                  time * particle.speed +

                  particle.phase

                ) + 1

              ) / 2;

          const opacity = .08 + pulse * .65;

          const x = particle.x * width;

          const y = particle.y * height;

          const radius =
            particle.radius * (.8 + pulse * .5);

          const glowRadius = radius * 6;

          const gradient = ctx.createRadialGradient(

            x,
            y,
            0,

            x,
            y,
            glowRadius

          );

          gradient.addColorStop(

            0,

            'rgba(255, 245, 210, ' +
            opacity +
            ')'

          );

          gradient.addColorStop(

            .25,

            'rgba(255, 230, 166, ' +
            opacity * .7 +
            ')'

          );

          gradient.addColorStop(

            .6,

            'rgba(232, 189, 112, ' +
            opacity * .22 +
            ')'

          );

          gradient.addColorStop(

            1,

            'rgba(232, 189, 112, 0)'

          );

          ctx.fillStyle = gradient;

          ctx.beginPath();

          ctx.arc(

            x,
            y,
            glowRadius,
            0,
            Math.PI * 2

          );

          ctx.fill();

          ctx.fillStyle =

            'rgba(255, 240, 190, ' +
            opacity +
            ')';

          ctx.beginPath();

          ctx.arc(

            x,
            y,
            radius,
            0,
            Math.PI * 2

          );

          ctx.fill();

        });

      }

      // ==================================
      // ANIMATION
      // ==================================

      function animate(time) {

        animationId = null;

        if (!dialog.open || document.hidden) return;

        drawParticles(time);

        if (!reducedMotion.matches) {

          animationId =
            requestAnimationFrame(animate);

        }

      }

      // ==================================
      // STOP CANVAS
      // ==================================

      function stopCanvas() {

        if (animationId !== null) {

          cancelAnimationFrame(animationId);

          animationId = null;

        }

      }

      // ==================================
      // START CANVAS
      // ==================================

      function startCanvas() {

        if (!ctx || !dialog.open || document.hidden) return;

        stopCanvas();

        resizeCanvas();

        if (reducedMotion.matches) {

          drawParticles(performance.now());

        } else {

          animationId =
            requestAnimationFrame(animate);

        }

      }

      // ==================================
      // OPEN DIALOG
      // ==================================

      function openDialog(event) {

        if (typeof dialog.showModal !== 'function') {

          return;

        }

        if (

          event.ctrlKey ||

          event.metaKey ||

          event.shiftKey ||

          event.altKey

        ) {

          return;

        }

        event.preventDefault();

        if (dialog.open) return;

        const trigger = event.currentTarget;

        if (!trigger.closest('dialog[open]')) {

          returnFocus = trigger;

        }

        const previousDialog = activeDialog;

        activeDialog = dialog;

        if (

          previousDialog &&

          previousDialog !== dialog &&

          previousDialog.open

        ) {

          previousDialog.close();

        }

        dialog.showModal();

        document.documentElement.classList.add(

          'rules-dialog-open'

        );

        items.forEach(function (item) {

          item.open = false;

        });

        if (body) {

          body.scrollTop = 0;

        }

        if (copyStatus) {

          copyStatus.textContent = '';

        }

        startCanvas();

      }

      // ==================================
      // OPEN BUTTONS
      // ==================================

      const openButtons = document.querySelectorAll(

        '[data-rules-open]'

      );

      openButtons.forEach(function (button) {

        const target =

          button.getAttribute('aria-controls') ||

          'rules-dialog';

        if (target !== dialog.id) return;

        button.addEventListener(

          'click',

          openDialog

        );

      });

      // ==================================
      // CLOSE DIALOG
      // ==================================

      function closeDialog() {

        if (dialog.open) {

          dialog.close();

        }

      }

      closeButtons.forEach(function (button) {

        button.addEventListener(

          'click',

          closeDialog

        );

      });

      // ==================================
      // BACKDROP CLICK
      // ==================================

      dialog.addEventListener('click', function (event) {

        if (event.target !== dialog) return;

        const rect = dialog.getBoundingClientRect();

        const isOutside =

          event.clientX < rect.left ||

          event.clientX > rect.right ||

          event.clientY < rect.top ||

          event.clientY > rect.bottom;

        if (isOutside) {

          closeDialog();

        }

      });

      // ==================================
      // ACCORDION
      // ==================================

      items.forEach(function (item) {

        item.addEventListener('toggle', function () {

          if (!item.open) return;

          items.forEach(function (otherItem) {

            if (otherItem !== item) {

              otherItem.open = false;

            }

          });

        });

      });

      // ==================================
      // COPY STATEMENT
      // ==================================

      if (copyButton && statement && copyStatus) {

        copyButton.addEventListener('click', function () {

          const text = statement.textContent.trim();

          function showSuccess() {

            copyStatus.textContent =

              'Заявление скопировано';

          }

          function selectStatement() {

            const range = document.createRange();

            range.selectNodeContents(statement);

            const selection = window.getSelection();

            if (selection) {

              selection.removeAllRanges();

              selection.addRange(range);

            }

            copyStatus.textContent =

              'Выделенный текст можно скопировать вручную.';

          }

          if (

            navigator.clipboard &&

            window.isSecureContext

          ) {

            navigator.clipboard.writeText(text)

              .then(showSuccess)

              .catch(selectStatement);

          } else {

            selectStatement();

          }

        });

      }

      // ==================================
      // CLOSE EVENT
      // ==================================

      dialog.addEventListener('close', function () {

        if (dialog.open) return;

        stopCanvas();

        if (activeDialog !== dialog) return;

        activeDialog = null;

        document.documentElement.classList.remove(

          'rules-dialog-open'

        );

        if (returnFocus && returnFocus.isConnected) {

          returnFocus.focus({

            preventScroll: true

          });

        }

        returnFocus = null;

      });

      // ==================================
      // RESIZE EVENTS
      // ==================================

      window.addEventListener('resize', function () {

        if (dialog.open) {

          resizeCanvas();

        }

      });

      // ==================================
      // VISIBILITY
      // ==================================

      document.addEventListener(

        'visibilitychange',

        function () {

          if (document.hidden) {

            stopCanvas();

          } else if (dialog.open) {

            startCanvas();

          }

        }

      );

      // ==================================
      // REDUCED MOTION
      // ==================================

      if (reducedMotion.addEventListener) {

        reducedMotion.addEventListener(

          'change',

          startCanvas

        );

      }

    });

  }

  // ======================================
  // DOM READY
  // ======================================

  if (document.readyState === 'loading') {

    document.addEventListener(

      'DOMContentLoaded',

      initDocumentsDialogs

    );

  } else {

    initDocumentsDialogs();

  }

})();
function initMagicParticles() {

  const canvases = document.querySelectorAll(

    '.tickets__canvas, ' +

    '.birthday__canvas, ' +

    '.reviews__canvas, ' +

    '.faq__particles-canvas, ' +

    '.groups__canvas'

  );


  canvases.forEach(canvas => {

    initSectionParticles(canvas);

  });

}
// ========================================
// WORKSHOPS — MAGICAL TICKET MODAL
// ========================================

(function () {

  function initWorkshopModal() {

    const modal = document.querySelector(
      '#workshop-modal'
    );

    const section = document.querySelector(
      '#workshops'
    );

    if (
      !modal ||
      !section ||
      typeof modal.showModal !== 'function'
    ) return;

    if (
      modal.dataset.initialized === 'true'
    ) return;

    const title = modal.querySelector(
      '#workshop-modal-title'
    );

    const description = modal.querySelector(
      '#workshop-modal-description'
    );

    const visual = modal.querySelector(
      '[data-workshop-image]'
    );

    const closeButton = modal.querySelector(
      '[data-workshop-close]'
    );

    const buy = modal.querySelector(
      '[data-workshop-buy]'
    );

    if (
      !title ||
      !description ||
      !visual ||
      !closeButton ||
      !buy
    ) return;

    modal.dataset.initialized = 'true';

    // ====================================
    // WORKSHOPS DATA
    // ====================================

    const workshops = {

      wand:
        'Придумайте оформление, выберите цвета и создайте собственную волшебную палочку.',

      potion:
        'Смешайте ингредиенты под руководством ведущего и наблюдайте за волшебными превращениями.',

      soap:
        'Выберите форму, цвет и аромат и создайте необычное мыло своими руками.',

      letter:
        'Оформите собственное письмо из волшебного мира и запечатайте конверт печатью.'

    };

    let activeButton = null;
    let navigating = false;

    // ====================================
    // OPEN MODAL
    // ====================================

    section.addEventListener(
      'click',
      (event) => {

        const button = event.target.closest(
          '[data-workshop-open]'
        );

        if (!button || modal.open) return;

        const theme =
          button.dataset.workshopOpen;

        if (
          !Object.prototype.hasOwnProperty.call(
            workshops,
            theme
          )
        ) return;

        const card = button.closest(
          '.workshops__card'
        );

        if (!card) return;

        const cardTitle = card.querySelector(
          '.workshops__card-title'
        );

        const picture = card.querySelector(
          '.workshops__image-wrap picture'
        );

        if (!cardTitle || !picture) return;

        // ==================================
        // COPY IMAGE
        // ==================================

        const image = picture.cloneNode(true);

        const img = image.querySelector('img');

        if (img) {

          img.removeAttribute('class');

          img.loading = 'eager';

          img.alt = '';

        }

        // ==================================
        // UPDATE CONTENT
        // ==================================

        title.textContent =
          cardTitle.textContent.trim();

        description.textContent =
          workshops[theme];

        visual.replaceChildren(image);

        modal.dataset.theme = theme;

        activeButton = button;

        navigating = false;

        // ==================================
        // SHOW MODAL
        // ==================================

        modal.showModal();

        document.documentElement.classList.add(
          'workshop-modal-open'
        );

        modal.scrollTop = 0;

        closeButton.focus({
          preventScroll: true
        });

      }
    );

    // ====================================
    // CLOSE BUTTON
    // ====================================

    closeButton.addEventListener(
      'click',
      () => {

        modal.close();

      }
    );

    // ====================================
    // BACKDROP CLICK
    // ====================================

    modal.addEventListener(
      'click',
      (event) => {

        if (event.target !== modal) return;

        const rect =
          modal.getBoundingClientRect();

        const outside =

          event.clientX < rect.left ||

          event.clientX > rect.right ||

          event.clientY < rect.top ||

          event.clientY > rect.bottom;

        if (outside) {

          modal.close();

        }

      }
    );

    // ====================================
    // BUY TICKET
    // ====================================

    buy.addEventListener(
      'click',
      () => {

        navigating = true;

        modal.close();

      }
    );

    // ====================================
    // RESTORE FOCUS
    // ====================================

    modal.addEventListener(
      'close',
      () => {

        if (modal.open) return;

        document.documentElement.classList.remove(
          'workshop-modal-open'
        );

        if (
          !navigating &&
          activeButton &&
          activeButton.isConnected
        ) {

          activeButton.focus({
            preventScroll: true
          });

        }

        activeButton = null;

        navigating = false;

      }
    );

  }

  // ======================================
  // DOM READY
  // ======================================

  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      initWorkshopModal,
      { once: true }
    );

  } else {

    initWorkshopModal();

  }

})();
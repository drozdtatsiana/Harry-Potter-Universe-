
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


// =====================================
// REVIEWS SLIDER
// =====================================

function initReviewsSlider() {
  const section = document.querySelector('.reviews');

  if (!section) return;

  const slider = section.querySelector('.reviews__slider');

  if (!slider || typeof Swiper === 'undefined') return;

  if (slider.swiper) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  new Swiper(slider, {

    // Основные настройки

    slidesPerView: 1,
    slidesPerGroup: 1,

    centeredSlides: true,
    initialSlide: 1,

    loop: false,
    rewind: true,

    spaceBetween: 15,

    speed: reducedMotion ? 0 : 800,

    grabCursor: true,
    slideToClickedSlide: true,
    watchSlidesProgress: true,

    observer: true,
    observeParents: true,

    // Стрелки

    navigation: {
      nextEl: section.querySelector('.reviews__next'),
      prevEl: section.querySelector('.reviews__prev'),
    },

    // Пагинация

    pagination: {
      el: section.querySelector('.reviews__pagination'),
      clickable: true,
    },

    // Управление клавиатурой

    keyboard: {
      enabled: true,
      onlyInViewport: true,
    },

    // Адаптивность

    breakpoints: {

      320: {
        slidesPerView: 1,
        spaceBetween: 15,
      },

      768: {
        slidesPerView: 1.8,
        spaceBetween: 5,
      },

      1024: {
        slidesPerView: 3,
        spaceBetween: 0,
      },

      1280: {
        slidesPerView: 3,
        spaceBetween: -15,
      },

    },

  });
}

// =====================================
// REVIEWS MAGIC PARTICLES
// =====================================

function initReviewsParticles() {
  const container = document.querySelector(
    '.reviews__particles'
  );

  if (!container) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const isMobile = window.innerWidth < 768;

  const count = reducedMotion
    ? 30
    : isMobile
      ? 65
      : 160;

  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('span');

    particle.classList.add('reviews__particle');

    const isStar = Math.random() < 0.12;

    if (isStar) {
      particle.classList.add('reviews__particle--star');
    }

    const size = isStar
      ? 5 + Math.random() * 5
      : 1 + Math.random() * 3;

    const x = Math.random() * 100;
    const y = Math.random() * 100;

    const duration = 4 + Math.random() * 7;
    const delay = -Math.random() * 10;

    const moveX = -40 + Math.random() * 80;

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

    fragment.appendChild(particle);
  }

  container.replaceChildren(fragment);
}





// =====================================
// SUPABASE — REVIEWS DATABASE
// =====================================

const REVIEWS_SUPABASE_URL =
  'https://ocgcgtcujvqygmqapcqz.supabase.co';

const REVIEWS_SUPABASE_KEY =
  'sb_publishable_b4A-BMjdb5Ad03oEsHcaSw_lP1qu2Vx';

const REVIEWS_API =
  `${REVIEWS_SUPABASE_URL}/rest/v1/reviews`;

// =====================================
// SUPABASE REQUEST
// =====================================

async function reviewsRequest(query = '', options = {}) {

  const response = await fetch(
    `${REVIEWS_API}${query}`,
    {
      ...options,

      headers: {
        apikey: REVIEWS_SUPABASE_KEY,

        'Content-Type': 'application/json',

        ...options.headers,
      },
    }
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const text = await response.text();

  return text ? JSON.parse(text) : null;
}


// =====================================
// REVIEW DIALOG
// =====================================

function initReviewsModal() {

  const modal = document.querySelector(
    '#review-dialog'
  );

  const openButton = document.querySelector(
    '[data-review-open]'
  );

  if (!modal || !openButton) return;

  if (modal.dataset.initialized) return;

  const closeButton = modal.querySelector(
    '.review-dialog__close'
  );

  const form = modal.querySelector(
    '#review-form'
  );

  const message = modal.querySelector(
    '#visitor-message'
  );

  const counter = modal.querySelector(
    '#visitor-counter'
  );

  const status = modal.querySelector(
    '.review-dialog__status'
  );

  const submitButton = form?.querySelector(
    '[type="submit"]'
  );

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


  // OPEN MODAL

  openButton.addEventListener('click', (event) => {

    event.preventDefault();

    if (modal.open) return;

    modal.showModal();

    document.body.classList.add(
      'review-dialog-open'
    );

  });


  // CLOSE MODAL

  closeButton.addEventListener('click', () => {

    modal.close();

  });

  modal.addEventListener('close', () => {

    document.body.classList.remove(
      'review-dialog-open'
    );

    openButton.focus();

  });


  // CLOSE ON BACKDROP CLICK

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


  // CHARACTER COUNTER

  message.addEventListener('input', () => {

    counter.textContent = message.value.length;

  });


  // SUBMIT REVIEW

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
      ).trim(),

    };

    status.textContent = '';

    status.classList.remove('is-error');


    // VALIDATION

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


    // LOADING STATE

    submitButton.disabled = true;

    submitButton.textContent =
      'Сова доставляет письмо...';


    // SEND TO SUPABASE

    try {

      await reviewsRequest('', {

        method: 'POST',

        headers: {
          Prefer: 'return=minimal',
        },

        body: JSON.stringify(review),

      });


      // SUCCESS

      form.reset();

      counter.textContent = '0';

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

      submitButton.textContent =
        'Отправить письмо ✦';

    }

  });

}


// =====================================
// CREATE REVIEW CARD
// =====================================

function createReviewCard(review) {

  const card = document.createElement('article');

  card.className =
    'reviews__card swiper-slide';

  card.innerHTML = `
    <div class="reviews__letter">

      <div class="reviews__rating">

        <span class="reviews__quote"
              aria-hidden="true">“</span>

        <span class="reviews__stars"></span>

      </div>

      <p class="reviews__text"></p>

      <div class="reviews__divider"
           aria-hidden="true">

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

  const stars = card.querySelector(
    '.reviews__stars'
  );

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
    year: 'numeric',

  });

  return card;

}


// =====================================
// LOAD APPROVED REVIEWS
// =====================================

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

    // Пока нет настоящих отзывов,
    // сохраняем подписанные примеры

    if (!reviews.length) return;

    const fragment =
      document.createDocumentFragment();

    reviews.forEach((review) => {

      fragment.appendChild(
        createReviewCard(review)
      );

    });

    wrapper.replaceChildren(fragment);

  } catch (error) {

    console.error(
      'Reviews loading error:',
      error
    );

  }

}

// =====================================
// INIT REVIEWS
// =====================================

async function initReviews() {

  initReviewsParticles();

  initReviewsModal();

  try {

    await loadApprovedReviews();

  } catch (error) {

    console.error('Reviews loading error:', error);

  } finally {

    initReviewsSlider();

  }

}

if (document.readyState === 'loading') {

  document.addEventListener(
    'DOMContentLoaded',
    initReviews
  );

} else {

  initReviews();

}

// ========================================
// BIRTHDAY MODAL
// ========================================

function initBirthdayModal() {

  const modal = document.querySelector(
    "#birthday-modal"
  );

  const buttons = document.querySelectorAll(
    "[data-birthday-open]"
  );

  if (!modal || !buttons.length) return;

  if (modal.dataset.initialized === "true") return;

  const closeButton = modal.querySelector(
    "[data-birthday-close]"
  );

  const paper = modal.querySelector(
    ".birthday-modal__paper"
  );

  const title = modal.querySelector(
    "#birthday-modal-title"
  );

  const theme = modal.querySelector(
    "#birthday-modal-theme"
  );

  const info = modal.querySelector(
    "#birthday-modal-info"
  );

  const weekday = modal.querySelector(
    "#birthday-modal-weekday"
  );

  const weekend = modal.querySelector(
    "#birthday-modal-weekend"
  );

  const list = modal.querySelector(
    "#birthday-modal-list"
  );

  const extra = modal.querySelector(
    "#birthday-modal-extra"
  );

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

  modal.dataset.initialized = "true";

  let activeButton = null;


  // ========================================
  // TARIF DATA
  // ========================================

  const tariffs = {

    // ========================================
    // STANDARD
    // ========================================

    standard: {

      title: "Стандарт",

      theme: "Хогсмид: Сладкое королевство",

      info:
        "7 детей + именинник бесплатно • 3 часа",

      weekday: "52 500 ₽",

      weekend: "60 000 ₽",

      items: [

        "Банкетная комната — 3 часа",

        "Украшение комнаты гелиевыми шарами",

        "Индивидуальная экскурсия-квест — 1,5 часа",

        "Вынос торта от волшебника",

        "Прокат волшебных мантий",

        "Электронные приглашения",

        "Диплом «Ученик Хогвартса» каждому участнику",

        "Мастер-класс на выбор: волшебная палочка, мыловарение, зельеварение или письмо из Хогвартса"

      ],

      extra:
        "Дополнительный ребёнок — 3 600 ₽ в будни / 3 800 ₽ в выходные"

    },


    // ========================================
    // PREMIUM
    // ========================================

    premium: {

      title: "Премиум",

      theme: "Святочный бал",

      info:
        "7 детей + именинник бесплатно • 4 часа",

      weekday: "72 000 ₽",

      weekend: "78 000 ₽",

      items: [

        "Банкетная комната — 4 часа",

        "Украшение комнаты гелиевыми шарами",

        "Индивидуальная экскурсия-квест с двумя героями — 1,5 часа",

        "Вынос торта от волшебника",

        "Прокат волшебных мантий",

        "Электронные приглашения",

        "Диплом «Ученик Хогвартса» каждому участнику",

        "Мастер-класс на выбор: волшебная палочка, мыловарение, зельеварение или письмо из Хогвартса",

        "Тематическая сервировка стола одноразовой посудой",

        "Дискотека — 30 минут",

        "Фотограф — 1 час",

        "Подарок имениннику"

      ],

      extra:
        "Дополнительный ребёнок — 4 000 ₽"

    },


    // ========================================
    // VIP
    // ========================================

    vip: {

      title: "ВИП",

      theme: "Министерство магии",

      info:
        "15 детей + именинник бесплатно • 4,5 часа • зал — 5 часов",

      weekday: "114 000 ₽",

      weekend: "126 000 ₽",

      items: [

        "Банкетная комната — 5 часов",

        "Украшение комнаты гелиевыми шарами",

        "Индивидуальная экскурсия-квест с двумя героями — 2 часа",

        "Вынос торта от волшебника",

        "Прокат волшебных мантий",

        "Электронные приглашения",

        "Диплом «Ученик Хогвартса» каждому участнику",

        "Мастер-класс на выбор: волшебная палочка, мыловарение, зельеварение или письмо из Хогвартса",

        "Тематическая сервировка стола одноразовой посудой",

        "Дискотека",

        "Подарок каждому участнику",

        "Шоу на выбор: бумажное, химическое, квиз или фокусник",

        "Фотограф — 2 часа"

      ],

      extra:
        "Дополнительный ребёнок — 4 500 ₽"

    }

  };


  // ========================================
  // RENDER TARIF
  // ========================================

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

    tarif.items.forEach(function (text) {

      const item = document.createElement("li");

      item.className = "birthday-modal__item";

      item.textContent = text;

      fragment.appendChild(item);

    });

    list.replaceChildren(fragment);

    modal.dataset.tarif = tarifName;

    return true;

  }


  // ========================================
  // OPEN MODAL
  // ========================================

  buttons.forEach(function (button) {

    button.addEventListener("click", function (event) {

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


  // ========================================
  // CLOSE MODAL
  // ========================================

  closeButton.addEventListener(
    "click",
    function () {

      modal.close();

    }
  );


  // ========================================
  // CLOSE ON BACKDROP CLICK
  // ========================================

  modal.addEventListener("click", function (event) {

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


  // ========================================
  // RESTORE FOCUS
  // ========================================

  modal.addEventListener("close", function () {

    if (activeButton) {

      activeButton.focus({
        preventScroll: true
      });

    }

    activeButton = null;

  });

}


// ========================================
// INITIALIZATION
// ========================================

if (document.readyState === "loading") {

  document.addEventListener(
    "DOMContentLoaded",
    initBirthdayModal,
    { once: true }
  );

} else {

  initBirthdayModal();

}
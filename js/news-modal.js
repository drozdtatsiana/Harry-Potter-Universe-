// ========================================
// СОВИНАЯ ПОЧТА
// ========================================

(function () {

  function initNewsModal() {

    const modal = document.getElementById('news-modal');
    const storageKey = 'hp-news-modal-seen';

    if (!modal || typeof modal.showModal !== 'function') {
      return;
    }

    if (modal.dataset.initialized === 'true') {
      return;
    }

    modal.dataset.initialized = 'true';

    // Проверяем, показывалось ли окно.

    try {

      if (sessionStorage.getItem(storageKey)) {
        return;
      }

    } catch (error) {
      // Окно работает даже без sessionStorage.
    }

    let previousFocus;
    let attempts = 0;

    // ========================================
    // ОТКРЫТИЕ
    // ========================================

    function openModal() {

      if (modal.open) return;

      const active = document.activeElement;

      const busy =
        document.querySelector('dialog[open]') ||
        (
          active &&
          active.matches(
            'input, textarea, select, [contenteditable="true"]'
          )
        );

      // Не открываем окно поверх другого диалога
      // или во время заполнения формы.

      if (busy || document.hidden) {

        if (++attempts < 30) {
          setTimeout(openModal, 1000);
        }

        return;
      }

      previousFocus = active;

      modal.showModal();

      try {

        sessionStorage.setItem(storageKey, 'true');

      } catch (error) {
        // Хранилище может быть отключено.
      }
    }

    // ========================================
    // ЗАКРЫТИЕ
    // ========================================

    modal.querySelectorAll(
      '[data-news-close], .news-modal__link'
    ).forEach((element) => {

      element.addEventListener('click', () => {
        modal.close();
      });

    });

    // Закрытие при нажатии на фон.

    modal.addEventListener('click', (event) => {

      if (event.target === modal) {
        modal.close();
      }

    });

    // Возвращаем фокус на страницу.

    modal.addEventListener('close', () => {

      if (previousFocus && previousFocus.isConnected) {

        previousFocus.focus({
          preventScroll: true
        });

      }

    });

    // ========================================
    // ПОЯВЛЕНИЕ ЧЕРЕЗ 3 СЕКУНДЫ
    // ========================================

    setTimeout(openModal, 3000);

  }

  if (document.readyState === 'loading') {

    document.addEventListener(
      'DOMContentLoaded',
      initNewsModal,
      { once: true }
    );

  } else {

    initNewsModal();

  }

})();
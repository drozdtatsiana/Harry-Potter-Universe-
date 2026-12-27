(() => {
  'use strict';

  const schedule = document.querySelector('[data-events-schedule]');

  if (!schedule) return;

  const tabList = schedule.querySelector('[role="tablist"]');

  const tabs = [...schedule.querySelectorAll('[role="tab"]')];

  if (!tabList || !tabs.length) return;

  const panels = tabs.map(tab =>
    document.getElementById(tab.getAttribute('aria-controls'))
  );

  if (panels.some(panel => !panel)) return;

  // Переключение вкладок

  function selectTab(index, moveFocus = false) {

    tabs.forEach((tab, i) => {

      const selected = index === i;

      tab.setAttribute('aria-selected', String(selected));

      tab.tabIndex = selected ? 0 : -1;

      panels[i].hidden = !selected;

    });

    if (moveFocus) {
      tabs[index].focus();
    }

  }

  // Обработчики событий

  tabs.forEach((tab, index) => {

    tab.addEventListener('click', () => {
      selectTab(index);
    });

    // Управление с клавиатуры

    tab.addEventListener('keydown', event => {

      let next;

      switch (event.key) {

        case 'ArrowRight':
          next = (index + 1) % tabs.length;
          break;

        case 'ArrowLeft':
          next = (index + tabs.length - 1) % tabs.length;
          break;

        case 'Home':
          next = 0;
          break;

        case 'End':
          next = tabs.length - 1;
          break;

        default:
          return;

      }

      event.preventDefault();

      selectTab(next, true);

    });

  });

  // Инициализация

  tabList.hidden = false;

  schedule.classList.add('is-ready');

  // Автоматический выбор текущего месяца
  // по московскому времени

  const month = new Intl.DateTimeFormat('en', {
    month: 'numeric',
    timeZone: 'Europe/Moscow'
  }).format(new Date());

  selectTab(month === '1' ? 1 : 0);

})();
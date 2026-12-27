(function () {
  "use strict";

  function init() {

    const page = document.querySelector(".birthday-page");

    if (!page) return;

    const form = page.querySelector("#birthday-request");
    const dialog = page.querySelector("#birthday-page-dialog");
    const status = form.querySelector(".birthday-page__status");
    const select = form.elements.namedItem("package");


    // ========================================
    // ОБЩИЕ УСЛУГИ
    // ========================================

    const common = [
      "Украшение комнаты гелиевыми шарами",
      "Вынос торта от волшебника",
      "Прокат волшебных мантий",
      "Электронные приглашения",
      "Диплом «Ученик Хогвартса» каждому участнику",
      "Мастер-класс на выбор: волшебная палочка, мыловарение, зельеварение или письмо из Хогвартса"
    ];


    // ========================================
    // ТАРИФЫ
    // ========================================

    const packages = {

      standard: {

        title: "Стандарт",

        theme: "Хогсмид: Сладкое королевство",

        info: "7 детей + именинник бесплатно · 3 часа",

        weekday: "52 500 ₽",

        weekend: "60 000 ₽",

        items: [
          "Банкетная комната — 3 часа",
          "Индивидуальная экскурсия-квест — 1,5 часа",
          ...common
        ],

        extra:
          "Дополнительный ребёнок — 3 600 ₽ в будни / 3 800 ₽ в выходные"

      },


      premium: {

        title: "Премиум",

        theme: "Святочный бал",

        info: "7 детей + именинник бесплатно · 4 часа",

        weekday: "72 000 ₽",

        weekend: "78 000 ₽",

        items: [
          "Банкетная комната — 4 часа",
          "Индивидуальная экскурсия-квест с двумя героями — 1,5 часа",
          ...common,
          "Тематическая сервировка одноразовой посудой",
          "Дискотека — 30 минут",
          "Фотограф — 1 час",
          "Подарок имениннику"
        ],

        extra:
          "Дополнительный ребёнок — 4 000 ₽"

      },


      vip: {

        title: "ВИП",

        theme: "Министерство магии",

        info: "15 детей + именинник бесплатно · 4,5 часа · зал — 5 часов",

        weekday: "114 000 ₽",

        weekend: "126 000 ₽",

        items: [
          "Банкетная комната — 5 часов",
          "Индивидуальная экскурсия-квест с двумя героями — 2 часа",
          ...common,
          "Тематическая сервировка одноразовой посудой",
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
    // ОТКРЫТИЕ МОДАЛЬНОГО ОКНА
    // ========================================

    if (dialog) {
      let activePackage = "";

      page.querySelectorAll("[data-package-details]").forEach(button => {

        button.addEventListener("click", () => {

          const key = button.dataset.packageDetails;

          const item = packages[key];

          if (!item) return;

          activePackage = key;


          // Название тарифа

          dialog.querySelector("h2").textContent = item.title;


          // Информация

          dialog.querySelector(
            "[data-package-info]"
          ).textContent = item.info;


          // Тематика

          dialog.querySelector(
            "[data-package-theme]"
          ).textContent = item.theme;


          // Стоимость в будни

          dialog.querySelector(
            "[data-package-weekday]"
          ).textContent = item.weekday;


          // Стоимость в выходные

          dialog.querySelector(
            "[data-package-weekend]"
          ).textContent = item.weekend;


          // Дополнительные условия

          dialog.querySelector(
            "[data-package-extra]"
          ).textContent = item.extra;


          // Перечень услуг

          const list = dialog.querySelector("[data-package-list]");

          list.replaceChildren(

            ...item.items.map(text => {

              const li = document.createElement("li");

              li.textContent = text;

              return li;

            })

          );


          // Открытие окна

          if (!dialog.open) {

            dialog.showModal();

          }


          // Возвращение прокрутки к началу

          dialog.querySelector(
            ".birthday-page__dialog-paper"
          ).scrollTop = 0;

        });

      });


      // ========================================
      // ЗАКРЫТИЕ МОДАЛЬНОГО ОКНА
      // ========================================

      dialog.querySelector(
        "[data-package-close]"
      ).addEventListener("click", () => {

        dialog.close();

      });


      // Закрытие при нажатии на overlay

      dialog.addEventListener("click", event => {

        if (event.target !== dialog) return;

        const r = dialog.getBoundingClientRect();

        if (
          event.clientX < r.left ||
          event.clientX > r.right ||
          event.clientY < r.top ||
          event.clientY > r.bottom
        ) {

          dialog.close();

        }

      });


      // ========================================
      // ВЫБОР ПАКЕТА
      // ========================================

      page.querySelectorAll(
        "[data-package-select]"
      ).forEach(link => {

        link.addEventListener("click", () => {

          select.value = link.dataset.packageSelect;

        });

      });


      // Выбор пакета из модального окна

      dialog.querySelector(
        "[data-package-modal-select]"
      ).addEventListener("click", () => {

        select.value = activePackage;

        dialog.close();

      });


    }

    // ========================================
    // ВАЛИДАЦИЯ ФОРМЫ
    // ========================================

    const phone = form.elements.namedItem("phone");

    const adults = form.elements.namedItem("adults");

    const children = form.elements.namedItem("children");


    [phone, adults, children].forEach(el => {

      el.addEventListener("input", () => {

        phone.setCustomValidity("");

        adults.setCustomValidity("");

      });

    });


    function validate() {

      phone.setCustomValidity(

        phone.value.replace(/\D/g, "").length < 7

          ? "Укажите корректный номер телефона"

          : ""

      );


      adults.setCustomValidity(

        children.value !== "" &&
        adults.value !== "" &&
        Number(children.value) + Number(adults.value) < 1

          ? "Укажите хотя бы одного гостя"

          : ""

      );


      return form.reportValidity();

    }


    // ========================================
    // ФОРМИРОВАНИЕ ЗАЯВКИ
    // ========================================

    function message() {

      const data = new FormData(form);

      return [

        "Здравствуйте! Хотим обсудить день рождения.",

        "Имя: " + data.get("name"),

        "Телефон: " + data.get("phone"),

        "Дата / период: " + data.get("date"),

        "Возраст именинника: " + data.get("age"),

        "Детей: " + data.get("children"),

        "Взрослых: " + data.get("adults"),

        "Пакет: " + select.options[select.selectedIndex].text,

        "Пожелания: " + (data.get("comment") || "Нет"),

        "Согласие с документами: да",

        "Согласие на рассылки: " +

          (data.has("marketing") ? "да" : "нет")

      ].join("\n");

    }


    // ========================================
    // ПОДГОТОВКА ПИСЬМА
    // ========================================

    form.addEventListener("submit", event => {

      event.preventDefault();

      if (!validate()) return;


      status.textContent =
        "Письмо подготовлено. Отправьте его в почтовом приложении или скопируйте заявку.";


      window.location.href =

        "mailto:muzei.harry.pottera@gmail.com?subject=" +

        encodeURIComponent("День рождения") +

        "&body=" +

        encodeURIComponent(message());

    });


    // ========================================
    // КОПИРОВАНИЕ ЗАЯВКИ
    // ========================================

    form.querySelector(
      "[data-birthday-copy]"
    ).addEventListener("click", async () => {

      if (!validate()) return;

      try {

        await navigator.clipboard.writeText(message());


        status.textContent =
          "Заявка скопирована. Вставьте её в письмо на muzei.harry.pottera@gmail.com.";

      } catch {

        status.textContent =
          "Не удалось скопировать заявку. Используйте почтовое приложение или официальный сайт.";

      }

    });


    // ========================================
    // CANVAS — GOLDEN PARTICLES
    // ========================================

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (reduced.matches) return;


    page.querySelectorAll(
      ".birthday-page__canvas"
    ).forEach(canvas => {


      const context = canvas.getContext("2d");

      if (!context) return;


      const section = canvas.closest("section");


      let width = 0;

      let height = 0;

      let particles = [];

      let frame = 0;

      let visible = false;


      // ======================================
      // RESIZE
      // ======================================

      function resize() {

        width = section.clientWidth;

        height = section.clientHeight;


        const ratio = Math.min(
          window.devicePixelRatio || 1,
          2
        );


        canvas.width = Math.round(width * ratio);

        canvas.height = Math.round(height * ratio);


        context.setTransform(
          ratio, 0, 0, ratio, 0, 0
        );


        const count = Math.min(

          42,

          Math.max(
            10,
            Math.round(width * height / 33000)
          )

        );


        particles = Array.from(

          { length: count },

          () => ({

            x: Math.random() * width,

            y: Math.random() * height,

            radius: .7 + Math.random() * 1.4,

            speed: .0015 + Math.random() * .0025,

            phase: Math.random() * Math.PI * 2

          })

        );

      }


      // ======================================
      // DRAW
      // ======================================

      function draw(time) {

        frame = 0;


        if (
          !visible ||
          document.hidden ||
          reduced.matches
        ) return;


        context.clearRect(
          0,
          0,
          width,
          height
        );


        particles.forEach(p => {


          const alpha =

            .12 + .5 *

            (
              (
                Math.sin(time * p.speed + p.phase) + 1
              ) / 2
            );


          context.beginPath();


          context.fillStyle =
            "rgba(246,223,173," + alpha + ")";


          context.shadowColor = "#e8bd70";

          context.shadowBlur = 7;


          context.arc(

            p.x,

            p.y,

            p.radius,

            0,

            Math.PI * 2

          );


          context.fill();

        });


        frame = requestAnimationFrame(draw);

      }


      // ======================================
      // UPDATE
      // ======================================

      function update() {

        if (frame) {

          cancelAnimationFrame(frame);

        }

        frame = 0;


        if (
          visible &&
          !document.hidden &&
          !reduced.matches
        ) {

          frame = requestAnimationFrame(draw);

        }

      }


      // Первоначальный размер

      resize();


      // Отслеживание изменения размеров

      if ("ResizeObserver" in window) {

        new ResizeObserver(resize).observe(section);

      } else {

        window.addEventListener(
          "resize",
          resize,
          { passive: true }
        );

      }


      // Запуск анимации при появлении секции

      if ("IntersectionObserver" in window) {

        new IntersectionObserver(entries => {

          visible = entries[0].isIntersecting;

          update();

        }).observe(section);

      } else {

        visible = true;

        update();

      }


      // Остановка анимации в неактивной вкладке

      document.addEventListener(
        "visibilitychange",
        update
      );


      // Учитываем системные настройки анимации

      reduced.addEventListener?.(
        "change",
        update
      );

    });

  }


  // ========================================
  // INITIALIZATION
  // ========================================

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      init
    );

  } else {

    init();

  }

})();

// BIRTHDAY — WORKSHOP FLIP CARDS
(function () {
  function initWorkshopFlip() {
    const cards = document.querySelectorAll(
      '.birthday-page [data-birthday-workshop]'
    );

    const fineHover = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    );

    cards.forEach((card) => {
      const button = card.querySelector('[data-birthday-flip]');
      const front = card.querySelector('.birthday-page__flip-front');
      const back = card.querySelector('.birthday-page__flip-back');

      if (!button || !front || !back) return;
      if (button.dataset.initialized === 'true') return;
      button.dataset.initialized = 'true';

      const description = back.querySelector('.birthday-page__flip-text');

      function setOpen(open) {
        button.setAttribute('aria-expanded', String(open));
        front.setAttribute('aria-hidden', String(open));
        back.setAttribute('aria-hidden', String(!open));

        if (open && description?.id) {
          button.setAttribute('aria-describedby', description.id);
        } else {
          button.removeAttribute('aria-describedby');
        }
      }

      card.addEventListener('pointerenter', (event) => {
        if (fineHover.matches && event.pointerType === 'mouse') {
          setOpen(true);
        }
      });

      card.addEventListener('pointerleave', (event) => {
        if (fineHover.matches && event.pointerType === 'mouse') {
          setOpen(false);
        }
      });

      button.addEventListener('click', () => {
        setOpen(button.getAttribute('aria-expanded') !== 'true');
      });

      button.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' &&
            button.getAttribute('aria-expanded') === 'true') {
          event.preventDefault();
          setOpen(false);
        }
      });

      setOpen(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkshopFlip, { once: true });
  } else {
    initWorkshopFlip();
  }
})();

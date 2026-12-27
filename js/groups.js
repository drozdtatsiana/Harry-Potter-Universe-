// ========================================
// GROUPS — FORM
// ========================================

document.addEventListener("DOMContentLoaded", () => {

  const page = document.querySelector(".groups");

  const form = document.querySelector("#groups-form");

  if (!page || !form) return;


  const program = form.elements.program;

  const status = form.querySelector(".groups__status");

  const date = form.elements.date;


  // ========================================
  // MIN DATE
  // ========================================

  const localToday = new Date();

  localToday.setMinutes(
    localToday.getMinutes() -
    localToday.getTimezoneOffset()
  );

  date.min = localToday.toISOString().slice(0, 10);


  // ========================================
  // PROGRAM SELECTION
  // ========================================

  page.querySelectorAll(
    "[data-group-program]"
  ).forEach(link => {

    link.addEventListener("click", () => {

      program.value = link.dataset.groupProgram;

    });

  });


  // ========================================
  // VALIDATION
  // ========================================

  const children = form.elements.children;
  const adults = form.elements.adults;


  function validateGroup() {

    adults.setCustomValidity("");

    if (

      children.value !== "" &&
      adults.value !== "" &&

      Number(children.value) +
      Number(adults.value) < 15

    ) {

      adults.setCustomValidity(
        "В группе должно быть не менее 15 человек."
      );

    }

    return form.reportValidity();

  }


  [children, adults].forEach(input => {

    input.addEventListener("input", () => {

      adults.setCustomValidity("");

    });

  });


  // ========================================
  // CREATE MESSAGE
  // ========================================

  function getMessage() {

    const data = new FormData(form);

    return [

      "Здравствуйте! Хотим согласовать групповое посещение.",

      "Имя: " + data.get("name"),

      "Телефон: " + data.get("phone"),

      "Дата: " + data.get("date"),

      "Детей: " + data.get("children"),

      "Взрослых: " + data.get("adults"),

      "Возраст детей: " +
      (data.get("age") || "Не указан"),

      "Формат: " +
      program.options[program.selectedIndex].text,

      "Пожелания: " +
      (data.get("comment") || "Нет")

    ].join("\n");

  }


  // ========================================
  // EMAIL
  // ========================================

  form.addEventListener("submit", event => {

    event.preventDefault();

    if (!validateGroup()) return;


    const subject = encodeURIComponent(
      "Групповое посещение"
    );

    const body = encodeURIComponent(
      getMessage()
    );


    window.location.href =

      "mailto:muzei.harry.pottera@gmail.com" +

      "?subject=" + subject +

      "&body=" + body;


    status.textContent =

      "Заявка подготовлена. Отправьте её в почтовом " +
      "приложении. Если оно не открылось, " +
      "скопируйте текст заявки.";

  });


  // ========================================
  // COPY MESSAGE
  // ========================================

  form.querySelector(
    "[data-group-copy]"
  ).addEventListener("click", async () => {

    if (!validateGroup()) return;


    try {

      await navigator.clipboard.writeText(
        getMessage()
      );


      status.textContent =

        "Текст скопирован. Вставьте его в письмо " +
        "на muzei.harry.pottera@gmail.com.";

    } catch {

      status.textContent =

        "Не удалось скопировать текст. " +
        "Попробуйте открыть почтовое приложение " +
        "или перейдите к официальной форме.";

    }

  });

});
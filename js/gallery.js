/* ========================================
   GALLERY — МГНОВЕНИЯ ВОЛШЕБСТВА
======================================== */

(function () {
  "use strict";

  let pageFlip = null;
  let previewUrl = null;
  let galleryPhotos = [];

  /* ========================================
     SUPABASE
  ======================================== */

  const SUPABASE_URL =
    "https://ocgcgtcujvqygmqapcqz.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_b4A-Bmjdb5Ad03oEsHcaSw_lP1qu2Vx".replace("Mj", "Mj").replace("Bmj", "BMj");

  const STORAGE_BUCKET = "gallery-photos";
  const TABLE_NAME = "gallery_photos";

  const PHOTOS_PER_PAGE = 1;
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  const FILE_EXTENSIONS = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
  };

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  /* ========================================
     SUPABASE REQUEST
  ======================================== */

  async function supabaseRequest(path, options = {}) {

    const response = await fetch(
      `${SUPABASE_URL}${path}`,
      {
        ...options,

        headers: {
          apikey: SUPABASE_KEY,
          ...options.headers
        }
      }
    );

    if (!response.ok) {

      const error = await response.text();

      throw new Error(
        `Supabase ${response.status}: ${error}`
      );

    }

    return response;
  }


  /* ========================================
     CREATE SIGNED URL
  ======================================== */

  async function createSignedUrl(imagePath) {

    const encodedPath = imagePath
      .split("/")
      .map(encodeURIComponent)
      .join("/");

    const response = await supabaseRequest(

      `/storage/v1/object/sign/${STORAGE_BUCKET}/${encodedPath}`,

      {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          expiresIn: 3600
        })
      }
    );

    const data = await response.json();

    const signedUrl =
      data.signedURL || data.signedUrl;

    if (!signedUrl) {

      throw new Error(
        "Не удалось получить ссылку на фотографию"
      );

    }

    if (signedUrl.startsWith("https://")) {
      return signedUrl;
    }

    if (signedUrl.startsWith("/storage/v1/")) {
      return `${SUPABASE_URL}${signedUrl}`;
    }

    return `${SUPABASE_URL}/storage/v1${
      signedUrl.startsWith("/") ? "" : "/"
    }${signedUrl}`;
  }


  /* ========================================
     LOAD APPROVED PHOTOS
  ======================================== */

  async function loadGalleryPhotos() {

    const response = await supabaseRequest(

      `/rest/v1/${TABLE_NAME}` +
      "?select=id,name,description,image_path,created_at" +
      "&approved=eq.true" +
      "&consent=eq.true" +
      "&order=created_at.desc"

    );

    const photos = await response.json();

    const results = await Promise.all(

      photos.map(async function (photo) {

        try {

          const url = await createSignedUrl(
            photo.image_path
          );

          return {
            ...photo,
            url
          };

        } catch (error) {

          console.error(
            "Ошибка загрузки фотографии:",
            error
          );

          return null;

        }

      })

    );

    galleryPhotos = results.filter(Boolean);
  }


  /* ========================================
     PHOTO OPTIMIZATION — WEBP
  ======================================== */

  async function optimizePhoto(file) {

    const MAX_IMAGE_WIDTH = 1600;
    const MAX_IMAGE_HEIGHT = 1600;

    const IMAGE_QUALITY = 0.85;

    const canvas = document.createElement("canvas");

    const imageUrl = URL.createObjectURL(file);

    try {

      /* LOAD ORIGINAL IMAGE */

      const image = await new Promise(
        (resolve, reject) => {

          const img = new Image();

          img.onload = () => resolve(img);

          img.onerror = () => reject(
            new Error(
              "Не удалось открыть фотографию"
            )
          );

          img.src = imageUrl;

        }
      );


      /* ORIGINAL DIMENSIONS */

      const originalWidth = image.naturalWidth;
      const originalHeight = image.naturalHeight;

      if (!originalWidth || !originalHeight) {

        throw new Error(
          "Не удалось определить размер фотографии"
        );

      }


      /* CALCULATE NEW DIMENSIONS */

      const scale = Math.min(
        MAX_IMAGE_WIDTH / originalWidth,
        MAX_IMAGE_HEIGHT / originalHeight,
        1
      );

      canvas.width = Math.max(
        1,
        Math.round(originalWidth * scale)
      );

      canvas.height = Math.max(
        1,
        Math.round(originalHeight * scale)
      );


      /* CREATE CANVAS CONTEXT */

      const ctx = canvas.getContext("2d");

      if (!ctx) {

        throw new Error(
          "Не удалось создать Canvas"
        );

      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      ctx.drawImage(
        image,
        0,
        0,
        canvas.width,
        canvas.height
      );


      /* CONVERT TO WEBP */

      const blob = await new Promise(resolve => {

        canvas.toBlob(
          resolve,
          "image/webp",
          IMAGE_QUALITY
        );

      });


      /* FALLBACK TO ORIGINAL PHOTO */

      if (
        !blob ||
        blob.type !== "image/webp" ||
        blob.size > MAX_FILE_SIZE
      ) {

        console.warn(
          "Конвертация недоступна. Используем исходную фотографию."
        );

        return file;

      }


      /* CREATE OPTIMIZED FILE */

      const optimizedFile = new File(

        [blob],

        "gallery-photo.webp",

        {
          type: "image/webp",
          lastModified: Date.now()
        }

      );


      /* OPTIMIZATION INFORMATION */

      console.log("Фотография оптимизирована:", {

        originalFormat: file.type,

        optimizedFormat: optimizedFile.type,

        originalSizeKB: Math.round(
          file.size / 1024
        ),

        optimizedSizeKB: Math.round(
          optimizedFile.size / 1024
        ),

        originalDimensions:
          `${originalWidth} × ${originalHeight}`,

        optimizedDimensions:
          `${canvas.width} × ${canvas.height}`

      });

      return optimizedFile;

    } finally {

      /* FREE MEMORY */

      URL.revokeObjectURL(imageUrl);

      canvas.width = 0;
      canvas.height = 0;

    }
  }


  /* ========================================
     UPLOAD PHOTO
  ======================================== */

  async function uploadPhoto(file) {

    /* OPTIMIZE BEFORE UPLOAD */

    const optimizedFile = await optimizePhoto(file);

    const extension =
      FILE_EXTENSIONS[optimizedFile.type];

    if (!extension) {

      throw new Error(
        "Неподдерживаемый формат фотографии"
      );

    }


    /* GENERATE UNIQUE FILE NAME */

    const imagePath =
      `${crypto.randomUUID()}.${extension}`;


    /* UPLOAD OPTIMIZED PHOTO */

    await supabaseRequest(

      `/storage/v1/object/${STORAGE_BUCKET}/${imagePath}`,

      {
        method: "POST",

        headers: {
          "Content-Type": optimizedFile.type,
          "x-upsert": "false"
        },

        body: optimizedFile
      }

    );

    console.log(
      "Фотография успешно загружена:",
      imagePath
    );

    return imagePath;
  }


  /* ========================================
     SAVE PHOTO TO DATABASE
  ======================================== */

  async function saveGalleryPhoto(photo) {

    await supabaseRequest(

      `/rest/v1/${TABLE_NAME}`,

      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },

        body: JSON.stringify({
          name: photo.name,
          description: photo.description,
          image_path: photo.imagePath,
          consent: true
        })
      }

    );
  }


  /* ========================================
     CREATE PHOTO
  ======================================== */

  function createPhoto(photo) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "gallery__photo";

    const image = document.createElement("img");

    image.className = "gallery__photo-image";

    image.src = photo.url;

    image.alt =
      photo.description || "Фото посетителя";

    image.loading = "lazy";

    image.draggable = false;

    const caption = document.createElement("span");

    caption.className = "gallery__photo-caption";

    caption.textContent =
      photo.name || "Волшебник";

    button.append(image, caption);

    button.addEventListener("click", function () {

      openLightbox(photo);

    });

    return button;
  }


  /* ========================================
     CREATE BOOK PAGE
  ======================================== */

  function createPage(photos, pageNumber) {

    const page = document.createElement("div");

    page.className = "gallery__page";

    page.dataset.density = "soft";

    const content = document.createElement("div");

    content.className = "gallery__page-content";

    const title = document.createElement("h3");

    title.className = "gallery__page-title";

    title.textContent = "Волшебные истории";

    content.append(title);


    /* PAGE WITH PHOTOS */

    if (photos.length > 0) {

      const photosContainer =
        document.createElement("div");

      photosContainer.className =
        "gallery__photos";

      photos.forEach(function (photo) {

        photosContainer.append(
          createPhoto(photo)
        );

      });

      content.append(photosContainer);

    } else {

      /* EMPTY PAGE */

      const empty =
        document.createElement("div");

      empty.className = "gallery__empty";

      const icon =
        document.createElement("span");

      icon.className = "gallery__empty-icon";

      icon.textContent = "✧";

      const text =
        document.createElement("p");

      text.className = "gallery__empty-text";

      text.textContent =
        "Здесь может появиться твоё волшебное мгновение";

      empty.append(icon, text);

      content.append(empty);

    }


    /* PAGE NUMBER */

    const number = document.createElement("span");

    number.className = "gallery__page-number";

    number.textContent = pageNumber;

    content.append(number);

    page.append(content);

    return page;
  }


  /* ========================================
     RENDER OPEN BOOK
  ======================================== */

  function renderBook() {

    const book =
      document.getElementById("magic-book");

    if (!book) return;

    book.replaceChildren();

    const pageCount = Math.max(

      4,

      Math.ceil(
        galleryPhotos.length / PHOTOS_PER_PAGE
      )

    );

    const totalPages =
      pageCount % 2 === 0
        ? pageCount
        : pageCount + 1;

    for (let i = 0; i < totalPages; i++) {

      const start =
        i * PHOTOS_PER_PAGE;

      const photos = galleryPhotos.slice(
        start,
        start + PHOTOS_PER_PAGE
      );

      const page = createPage(
        photos,
        i + 1
      );

      book.append(page);

    }
  }


  /* ========================================
     INIT PAGE FLIP
  ======================================== */

  function initPageFlip() {

    const book =
      document.getElementById("magic-book");

    if (!book || pageFlip) return;

    if (!window.St || !window.St.PageFlip) {

      console.error(
        "StPageFlip не подключён"
      );

      return;

    }

    renderBook();

    pageFlip = new window.St.PageFlip(book, {

      width: 390,
      height: 410,

      size: "stretch",

      minWidth: 140,
      maxWidth: 390,

      minHeight: 150,
      maxHeight: 410,

      showCover: false,

      startPage: 0,

      usePortrait: true,

      flippingTime:
        reducedMotion ? 100 : 1100,

      drawShadow: true,

      maxShadowOpacity: 0.35,

      showPageCorners: true,

      useMouseEvents: true,

      mobileScrollSupport: false,

      clickEventForward: true,

      swipeDistance: 30,

      disableFlipByClick: true,

      autoSize: false

    });


    /* INITIALIZATION */

    pageFlip.on("init", function () {

      requestAnimationFrame(
        updatePagination
      );

    });


    /* PAGE FLIP */

    pageFlip.on("flip", function () {

      requestAnimationFrame(
        updatePagination
      );

      createFlipSparks();

    });


    /* ORIENTATION CHANGE */

    pageFlip.on(
      "changeOrientation",
      function () {

        requestAnimationFrame(
          updatePagination
        );

      }
    );


    /* STATE CHANGE */

    pageFlip.on("changeState", function () {

      requestAnimationFrame(
        updatePagination
      );

    });


    /* LOAD BOOK PAGES */

    pageFlip.loadFromHTML(
      book.querySelectorAll(".gallery__page")
    );

    requestAnimationFrame(
      updatePagination
    );
  }


  /* ========================================
     BOOK NAVIGATION
  ======================================== */

  function initNavigation() {

    const prev =
      document.querySelector(".gallery__prev");

    const next =
      document.querySelector(".gallery__next");


    /* PREVIOUS PAGE */

    if (prev) {

      prev.addEventListener(
        "click",
        function () {

          if (!pageFlip || prev.disabled) return;

          const state = pageFlip.getState();

          if (
            state === "flipping" ||
            state === "user_fold"
          ) {
            return;
          }

          pageFlip.flipPrev("bottom");

        }
      );

    }


    /* NEXT PAGE */

    if (next) {

      next.addEventListener(
        "click",
        function () {

          if (!pageFlip || next.disabled) return;

          const state = pageFlip.getState();

          if (
            state === "flipping" ||
            state === "user_fold"
          ) {
            return;
          }

          pageFlip.flipNext("bottom");

        }
      );

    }
  }


  /* ========================================
     UPDATE PAGINATION
  ======================================== */

  function updatePagination() {

    if (!pageFlip) return;

    const current =
      document.getElementById("gallery-current");

    const total =
      document.getElementById("gallery-total");

    const prev =
      document.querySelector(".gallery__prev");

    const next =
      document.querySelector(".gallery__next");

    const pageCount =
      pageFlip.getPageCount();

    if (!pageCount) return;

    const currentIndex =
      pageFlip.getCurrentPageIndex();

    const isLandscape =
      pageFlip.getOrientation() === "landscape";

    const pagesVisible =
      isLandscape ? 2 : 1;

    const firstIndex = isLandscape
      ? Math.floor(currentIndex / 2) * 2
      : currentIndex;

    const firstVisiblePage =
      firstIndex + 1;

    const lastVisiblePage = Math.min(
      firstIndex + pagesVisible,
      pageCount
    );


    /* CURRENT PAGE */

    if (current) {

      current.textContent =
        firstVisiblePage !== lastVisiblePage
          ? `${firstVisiblePage}–${lastVisiblePage}`
          : String(firstVisiblePage);

    }


    /* TOTAL PAGES */

    if (total) {

      total.textContent = pageCount;

    }


    /* PREVIOUS BUTTON */

    if (prev) {

      prev.disabled =
        firstIndex === 0;

    }


    /* NEXT BUTTON */

    if (next) {

      next.disabled =
        lastVisiblePage >= pageCount;

    }
  }


  /* ========================================
     MAGIC PARTICLES
  ======================================== */

  function initParticles() {

    const container =
      document.querySelector(
        ".gallery__particles"
      );

    if (!container) return;

    container.replaceChildren();

    const count =
      reducedMotion ? 15 : 65;

    for (let i = 0; i < count; i++) {

      const particle =
        document.createElement("span");

      particle.className =
        "gallery__particle";

      particle.style.setProperty(
        "--x",
        `${Math.random() * 100}%`
      );

      particle.style.setProperty(
        "--y",
        `${Math.random() * 100}%`
      );

      particle.style.setProperty(
        "--size",
        `${1 + Math.random() * 3}px`
      );

      particle.style.setProperty(
        "--duration",
        `${3 + Math.random() * 5}s`
      );

      particle.style.setProperty(
        "--delay",
        `${Math.random() * -8}s`
      );

      container.append(particle);

    }
  }


  /* ========================================
     MAGIC SPARKS ON PAGE FLIP
  ======================================== */

  function createFlipSparks() {

    if (reducedMotion) return;

    const wrapper = document.querySelector(
      ".gallery__book-wrapper"
    );

    if (!wrapper) return;

    for (let i = 0; i < 22; i++) {

      const spark =
        document.createElement("span");

      spark.className = "gallery__spark";

      spark.style.setProperty(
        "--x",
        `${35 + Math.random() * 30}%`
      );

      spark.style.setProperty(
        "--y",
        `${20 + Math.random() * 60}%`
      );

      spark.style.setProperty(
        "--move-x",
        `${(Math.random() - 0.5) * 220}px`
      );

      spark.style.setProperty(
        "--move-y",
        `${-30 - Math.random() * 130}px`
      );

      spark.style.zIndex = "10";

      wrapper.append(spark);

      setTimeout(function () {

        spark.remove();

      }, 1100);

    }
  }


  /* ========================================
     PHOTO LIGHTBOX
  ======================================== */

  async function openLightbox(photo) {

    const dialog =
      document.getElementById(
        "gallery-lightbox"
      );

    if (!dialog || dialog.open) return;

    const image = dialog.querySelector(
      ".gallery-lightbox__image"
    );

    const author = dialog.querySelector(
      ".gallery-lightbox__author"
    );

    const description = dialog.querySelector(
      ".gallery-lightbox__description"
    );

    if (!image || !author || !description) {
      return;
    }

    try {

      photo.url = await createSignedUrl(
        photo.image_path
      );

    } catch (error) {

      console.error(error);

      return;

    }

    if (dialog.open) return;

    image.src = photo.url;

    image.alt =
      photo.description || "Фото посетителя";

    author.textContent =
      photo.name || "Волшебник";

    description.textContent =
      photo.description || "";

    dialog.showModal();

    document.body.classList.add(
      "gallery-dialog-open"
    );
  }


  /* ========================================
     INIT LIGHTBOX
  ======================================== */

  function initLightbox() {

    const dialog =
      document.getElementById(
        "gallery-lightbox"
      );

    if (!dialog) return;

    const close = dialog.querySelector(
      ".gallery-lightbox__close"
    );

    if (close) {

      close.addEventListener(
        "click",
        function () {

          dialog.close();

        }
      );

    }

    dialog.addEventListener(
      "click",
      function (event) {

        if (event.target === dialog) {

          dialog.close();

        }

      }
    );

    dialog.addEventListener(
      "close",
      function () {

        document.body.classList.remove(
          "gallery-dialog-open"
        );

        const image = dialog.querySelector(
          ".gallery-lightbox__image"
        );

        if (image) {

          image.removeAttribute("src");

        }

      }
    );
  }


  /* ========================================
     VALIDATE PHOTO
  ======================================== */

  function validatePhoto(file) {

    if (!file) {

      return "Выбери фотографию.";

    }

    if (!ALLOWED_TYPES.includes(file.type)) {

      return "Допустимые форматы: JPG, PNG и WEBP.";

    }

    if (file.size === 0) {

      return "Файл фотографии пуст.";

    }

    if (file.size > MAX_FILE_SIZE) {

      return "Размер фотографии не должен превышать 5 МБ.";

    }

    return "";
  }


  /* ========================================
     GALLERY SUCCESS DIALOG
  ======================================== */

  function openSuccessDialog() {

    const dialog =
      document.getElementById(
        "gallery-success"
      );

    if (!dialog || dialog.open) return;

    dialog.showModal();

    document.body.classList.add(
      "gallery-dialog-open"
    );
  }


  /* ========================================
     INIT SUCCESS DIALOG
  ======================================== */

  function initSuccessDialog() {

    const dialog =
      document.getElementById(
        "gallery-success"
      );

    if (!dialog) return;

    const closeButtons =
      dialog.querySelectorAll(
        "[data-gallery-success-close]"
      );

    closeButtons.forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          dialog.close();

        }
      );

    });


    /* CLOSE ON BACKDROP CLICK */

    dialog.addEventListener(
      "click",
      function (event) {

        if (event.target === dialog) {

          dialog.close();

        }

      }
    );


    /* RESTORE PAGE SCROLL */

    dialog.addEventListener(
      "close",
      function () {

        document.body.classList.remove(
          "gallery-dialog-open"
        );

        const openButton =
          document.querySelector(
            "[data-gallery-open]"
          );

        if (openButton) {

          openButton.focus({
            preventScroll: true
          });

        }

      }
    );
  }


  /* ========================================
     UPLOAD DIALOG
  ======================================== */

  function initUploadDialog() {

    const dialog =
      document.getElementById(
        "gallery-dialog"
      );

    const form =
      document.getElementById(
        "gallery-form"
      );

    const fileInput =
      document.getElementById(
        "gallery-photo"
      );

    const preview =
      document.getElementById(
        "gallery-preview"
      );

    if (
      !dialog ||
      !form ||
      !fileInput ||
      !preview
    ) {
      return;
    }

    const status = form.querySelector(
      ".gallery-dialog__status"
    );

    const openButtons =
      document.querySelectorAll(
        "[data-gallery-open]"
      );

    const closeButton =
      dialog.querySelector(
        "[data-gallery-close]"
      );

    const nameInput = form.querySelector(
      '#gallery-name, [name="name"], input[type="text"]'
    );

    const descriptionInput =
      form.querySelector(
        '#gallery-description, [name="description"], textarea'
      );

    const consentInput =
      form.querySelector(
        '#gallery-consent, [name="consent"], input[type="checkbox"]'
      );

    let isSubmitting = false;


    /* ========================================
       STATUS MESSAGE
    ======================================== */

    function setStatus(message, type = "") {

      if (!status) return;

      status.textContent = message;

      status.classList.remove(
        "is-error",
        "is-success"
      );

      if (type) {

        status.classList.add(
          `is-${type}`
        );

      }
    }


    /* ========================================
       CLEAR PREVIEW
    ======================================== */

    function clearPreview() {

      if (previewUrl) {

        URL.revokeObjectURL(
          previewUrl
        );

        previewUrl = null;

      }

      preview.removeAttribute("src");

      preview.hidden = true;
    }


    /* ========================================
       OPEN UPLOAD MODAL
    ======================================== */

    openButtons.forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          if (dialog.open) return;

          setStatus("");

          dialog.showModal();

          document.body.classList.add(
            "gallery-dialog-open"
          );

        }
      );

    });


    /* ========================================
       CLOSE UPLOAD MODAL
    ======================================== */

    if (closeButton) {

      closeButton.addEventListener(
        "click",
        function () {

          if (isSubmitting) return;

          dialog.close();

        }
      );

    }

    dialog.addEventListener(
      "click",
      function (event) {

        if (
          event.target === dialog &&
          !isSubmitting
        ) {

          dialog.close();

        }

      }
    );

    dialog.addEventListener(
      "cancel",
      function (event) {

        if (isSubmitting) {

          event.preventDefault();

        }

      }
    );


    /* ========================================
       RESET FORM AFTER CLOSE
    ======================================== */

    dialog.addEventListener(
      "close",
      function () {

        const successDialog =
          document.getElementById(
            "gallery-success"
          );

        if (
          !successDialog ||
          !successDialog.open
        ) {

          document.body.classList.remove(
            "gallery-dialog-open"
          );

        }

        form.reset();

        clearPreview();

        setStatus("");

      }
    );


    /* ========================================
       PHOTO PREVIEW
    ======================================== */

    fileInput.addEventListener(
      "change",
      function () {

        clearPreview();

        setStatus("");

        const file =
          fileInput.files[0];

        const error =
          validatePhoto(file);

        if (error) {

          fileInput.value = "";

          setStatus(
            error,
            "error"
          );

          return;

        }

        previewUrl =
          URL.createObjectURL(file);

        preview.src = previewUrl;

        preview.hidden = false;

      }
    );

    preview.addEventListener(
      "error",
      function () {

        if (preview.hidden) return;

        clearPreview();

        fileInput.value = "";

        setStatus(
          "Не удалось открыть изображение.",
          "error"
        );

      }
    );


    /* ========================================
       FORM SUBMIT
    ======================================== */

    form.addEventListener(
      "submit",
      async function (event) {

        event.preventDefault();

        if (isSubmitting) return;

        const file =
          fileInput.files[0];

        const error =
          validatePhoto(file);

        if (error) {

          setStatus(
            error,
            "error"
          );

          return;

        }

        const name = nameInput
          ? nameInput.value.trim()
          : "";

        const description = descriptionInput
          ? descriptionInput.value.trim()
          : "";


        /* VALIDATE NAME */

        if (!name) {

          setStatus(
            "Пожалуйста, укажи своё имя.",
            "error"
          );

          return;

        }

        if (name.length > 100) {

          setStatus(
            "Имя не должно превышать 100 символов.",
            "error"
          );

          return;

        }


        /* VALIDATE DESCRIPTION */

        if (description.length > 1000) {

          setStatus(
            "Описание не должно превышать 1000 символов.",
            "error"
          );

          return;

        }


        /* VALIDATE CONSENT */

        if (
          !consentInput ||
          !consentInput.checked
        ) {

          setStatus(
            "Необходимо согласие на публикацию фотографии.",
            "error"
          );

          return;

        }


        /* ========================================
           BLOCK FORM DURING UPLOAD
        ======================================== */

        isSubmitting = true;

        const controls = Array.from(

          form.querySelectorAll(
            "input, textarea, button, select"
          )

        );

        const previousStates = controls.map(
          control => control.disabled
        );

        controls.forEach(function (control) {

          control.disabled = true;

        });

        let imagePath = null;

        let savedSuccessfully = false;

        setStatus(
          "Магия в процессе... Подготавливаем и загружаем твою фотографию."
        );


        try {

          /* ========================================
             OPTIMIZE AND UPLOAD FILE
          ======================================== */

          imagePath = await uploadPhoto(file);


          /* ========================================
             SAVE RECORD TO DATABASE
          ======================================== */

          await saveGalleryPhoto({

            name,
            description,
            imagePath

          });

          savedSuccessfully = true;

        } catch (error) {

          console.error(
            "Ошибка отправки фотографии:",
            error
          );

          if (imagePath) {

            console.error(
              "Файл загружен, но запись не подтверждена:",
              imagePath
            );

          }

          setStatus(
            "Не удалось завершить отправку фотографии. " +
            "Попробуй немного позже.",
            "error"
          );

        } finally {

          /* UNLOCK FORM */

          isSubmitting = false;

          controls.forEach(
            function (control, index) {

              control.disabled =
                previousStates[index];

            }
          );

        }


        /* ========================================
           SUCCESS CONFIRMATION
        ======================================== */

        if (!savedSuccessfully) return;

        form.reset();

        clearPreview();

        setStatus("");

        const successDialog =
          document.getElementById(
            "gallery-success"
          );

        if (successDialog) {

          /* CLOSE UPLOAD FORM */

          dialog.close();


          /* OPEN MAGIC SUCCESS DIALOG */

          try {

            openSuccessDialog();

          } catch (error) {

            console.error(
              "Ошибка открытия окна подтверждения:",
              error
            );

            if (!dialog.open) {

              dialog.showModal();

            }

            document.body.classList.add(
              "gallery-dialog-open"
            );

            setStatus(
              "Твоё волшебное мгновение отправлено! " +
              "Фотография появится в книге после модерации.",
              "success"
            );

          }

        } else {

          /* FALLBACK IF SUCCESS HTML IS MISSING */

          setStatus(
            "Твоё волшебное мгновение отправлено! " +
            "Фотография появится в книге после модерации.",
            "success"
          );

        }

      }
    );
  }


  /* ========================================
     INITIALIZATION
  ======================================== */

  async function initGallery() {

    const gallery =
      document.querySelector(
        ".gallery"
      );

    if (!gallery) return;

    if (
      gallery.dataset.initialized === "true"
    ) {
      return;
    }

    gallery.dataset.initialized = "true";


    /* INIT MAGIC PARTICLES */

    initParticles();


    /* INIT BOOK NAVIGATION */

    initNavigation();


    /* INIT PHOTO LIGHTBOX */

    initLightbox();


    /* INIT SUCCESS DIALOG */

    initSuccessDialog();


    /* INIT UPLOAD FORM */

    initUploadDialog();


    /* LOAD PHOTOS FROM SUPABASE */

    try {

      await loadGalleryPhotos();

    } catch (error) {

      console.error(
        "Ошибка получения фотографий:",
        error
      );

    }


    /* INIT MAGIC BOOK */

    initPageFlip();
  }


  /* ========================================
     DOM READY
  ======================================== */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initGallery
    );

  } else {

    initGallery();

  }

})();
// Мобильное меню
const navToggle = document.querySelector(".nav-toggle");
const navList = document.querySelector(".nav-list");
const siteHeader = document.querySelector(".site-header");

if (navToggle && navList) {
  navToggle.addEventListener("click", () => {
    navList.classList.toggle("open");
  });

  navList.addEventListener("click", (event) => {
    if (event.target.tagName === "A") {
      navList.classList.remove("open");
    }
  });
}

// Появление шапки при скролле
if (siteHeader) {
  const toggleHeaderOnScroll = () => {
    const shouldShow = window.scrollY > 80;
    siteHeader.classList.toggle("site-header--visible", shouldShow);
  };

  toggleHeaderOnScroll();
  window.addEventListener("scroll", toggleHeaderOnScroll);
}

// Плавный скролл по якорям
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;

  const targetId = link.getAttribute("href");
  if (!targetId || targetId === "#") return;

  const targetEl = document.querySelector(targetId);
  if (!targetEl) return;

  event.preventDefault();
  targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Табы программы
const programTabs = document.querySelectorAll(".program-tab");
const programPanels = document.querySelectorAll(".program-panel");

programTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.getAttribute("data-target");
    if (!target) return;

    programTabs.forEach((t) => t.classList.remove("active"));
    programPanels.forEach((panel) => panel.classList.remove("active"));

    tab.classList.add("active");
    const panel = document.getElementById(target);
    if (panel) {
      panel.classList.add("active");
    }
  });
});

// Интерактивность карты маршрута
const routeSteps = document.querySelectorAll(".route-steps li[data-step]");
const routePoints = document.querySelectorAll(".route-point[data-step]");

function setActiveRouteStep(step) {
  routeSteps.forEach((item) => {
    item.classList.toggle("active", item.dataset.step === step);
  });
  routePoints.forEach((point) => {
    point.classList.toggle("active", point.dataset.step === step);
  });
}

routeSteps.forEach((item) => {
  item.addEventListener("mouseenter", () => setActiveRouteStep(item.dataset.step));
  item.addEventListener("mouseleave", () => setActiveRouteStep(""));
});

routePoints.forEach((point) => {
  point.addEventListener("mouseenter", () => setActiveRouteStep(point.dataset.step));
  point.addEventListener("mouseleave", () => setActiveRouteStep(""));
});

// Пять элементов — автопереключение + клик
const elementsShowcase = document.getElementById("elements-showcase");
const elementsItems = Array.from(document.querySelectorAll(".elements-item[data-detail]"));
const panelTitle = document.getElementById("elements-panel-title");
const panelSub = document.getElementById("elements-panel-sub");
const panelText = document.getElementById("elements-panel-text");
const panelPhoto = document.getElementById("elements-panel-photo");

let elementsIdx = 0;
let elementsTimer = null;

function setActiveElement(index) {
  if (!elementsItems.length) return;
  const safeIndex = ((index % elementsItems.length) + elementsItems.length) % elementsItems.length;
  elementsIdx = safeIndex;

  const item = elementsItems[safeIndex];
  elementsItems.forEach((el, i) => el.setAttribute("aria-selected", i === safeIndex ? "true" : "false"));

  if (panelTitle) panelTitle.textContent = item.getAttribute("data-title") || "";
  if (panelSub) panelSub.textContent = item.getAttribute("data-sub") || "";
  if (panelText) panelText.textContent = item.getAttribute("data-detail") || "";

  const photo = item.getAttribute("data-photo");
  if (panelPhoto) {
    if (photo) {
      panelPhoto.src = photo;
      panelPhoto.classList.remove("is-hidden");
    } else {
      panelPhoto.removeAttribute("src");
      panelPhoto.classList.add("is-hidden");
    }
  }
}

function stopElementsAutoplay() {
  if (elementsTimer) {
    window.clearInterval(elementsTimer);
    elementsTimer = null;
  }
}

function startElementsAutoplay() {
  stopElementsAutoplay();
  if (!elementsItems.length) return;
  elementsTimer = window.setInterval(() => {
    setActiveElement(elementsIdx + 1);
  }, 3000);
}

if (elementsItems.length) {
  // Инициализация из текущего aria-selected, иначе 0
  const selectedIndex = elementsItems.findIndex((el) => el.getAttribute("aria-selected") === "true");
  setActiveElement(selectedIndex >= 0 ? selectedIndex : 0);
  startElementsAutoplay();

  elementsItems.forEach((item, index) => {
    item.addEventListener("click", () => {
      setActiveElement(index);
      startElementsAutoplay();
    });
  });

  if (elementsShowcase) {
    elementsShowcase.addEventListener("mouseenter", stopElementsAutoplay);
    elementsShowcase.addEventListener("mouseleave", startElementsAutoplay);
    elementsShowcase.addEventListener("focusin", stopElementsAutoplay);
    elementsShowcase.addEventListener("focusout", startElementsAutoplay);
  }
}

// Галерея (отели) — стрелки, точки, свайп
const galleries = document.querySelectorAll(".gallery[data-gallery]");

let lightbox;
let lightboxImg;
let lightboxPrev;
let lightboxNext;
let lightboxClose;
let lightboxImages = [];
let lightboxIndex = 0;

function ensureLightbox() {
  if (lightbox) return;

  lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <div class="lightbox-inner">
      <button class="lightbox-arrow lightbox-arrow--prev" type="button" aria-label="Предыдущее фото">‹</button>
      <img class="lightbox-img" alt="Фото" />
      <button class="lightbox-arrow lightbox-arrow--next" type="button" aria-label="Следующее фото">›</button>
      <button class="lightbox-close" type="button" aria-label="Закрыть">✕</button>
    </div>
  `;

  document.body.appendChild(lightbox);

  lightboxImg = lightbox.querySelector(".lightbox-img");
  lightboxPrev = lightbox.querySelector(".lightbox-arrow--prev");
  lightboxNext = lightbox.querySelector(".lightbox-arrow--next");
  lightboxClose = lightbox.querySelector(".lightbox-close");

  lightboxPrev.addEventListener("click", () => showLightboxIndex(lightboxIndex - 1));
  lightboxNext.addEventListener("click", () => showLightboxIndex(lightboxIndex + 1));
  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightboxIndex(lightboxIndex - 1);
    if (e.key === "ArrowRight") showLightboxIndex(lightboxIndex + 1);
  });
}

function showLightboxIndex(nextIndex) {
  if (!lightboxImg || !lightboxImages.length) return;
  lightboxIndex = ((nextIndex % lightboxImages.length) + lightboxImages.length) % lightboxImages.length;
  const img = lightboxImages[lightboxIndex];
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt || "";
}

function openLightbox(images, startIndex) {
  if (!images.length) return;
  ensureLightbox();
  lightboxImages = images;
  showLightboxIndex(startIndex);
  lightbox.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove("open");
  document.body.style.overflow = "";
}

galleries.forEach((gallery) => {
  const track = gallery.querySelector(".gallery-track");
  const slides = Array.from(gallery.querySelectorAll(".gallery-slide"));
  const prevBtn = gallery.querySelector(".gallery-btn--prev");
  const nextBtn = gallery.querySelector(".gallery-btn--next");
  const dotsWrap = gallery.querySelector(".gallery-dots");

  if (!track || slides.length === 0) return;

  let idx = 0;

  const imagesForLightbox = slides
    .map((slide) => {
      const img = slide.querySelector("img");
      if (!img) return null;
      return { src: img.src, alt: img.alt || "" };
    })
    .filter(Boolean);

  const renderDots = () => {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    slides.forEach((_, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `gallery-dot${i === idx ? " active" : ""}`;
      btn.setAttribute("aria-label", `Слайд ${i + 1}`);
      btn.addEventListener("click", () => setIndex(i));
      dotsWrap.appendChild(btn);
    });
  };

  const setIndex = (next) => {
    idx = ((next % slides.length) + slides.length) % slides.length;
    track.style.transform = `translateX(-${idx * 100}%)`;
    renderDots();
  };

  prevBtn?.addEventListener("click", () => setIndex(idx - 1));
  nextBtn?.addEventListener("click", () => setIndex(idx + 1));

  // Open in lightbox on click
  slides.forEach((slide, slideIndex) => {
    const img = slide.querySelector("img");
    if (!img) return;
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => {
      if (!imagesForLightbox.length) return;
      openLightbox(imagesForLightbox, slideIndex);
    });
  });

  // Touch swipe
  let startX = 0;
  let isDown = false;

  const viewport = gallery.querySelector(".gallery-viewport");
  viewport?.addEventListener("touchstart", (e) => {
    isDown = true;
    startX = e.touches[0].clientX;
  });

  viewport?.addEventListener("touchend", (e) => {
    if (!isDown) return;
    isDown = false;
    const endX = e.changedTouches[0].clientX;
    const dx = endX - startX;
    if (Math.abs(dx) < 40) return;
    if (dx > 0) setIndex(idx - 1);
    else setIndex(idx + 1);
  });

  setIndex(0);
});

// Текущий год в футере
const yearSpan = document.getElementById("year");
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear().toString();
}

// CTA-кнопка "Присоединиться" — открытие модалки
const ctaButton = document.querySelector(".btn-cta-main");
if (ctaButton) {
  ctaButton.addEventListener("click", () => {
    const modal = document.querySelector('.modal-backdrop[data-modal="telegram"]');
    if (modal) {
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    }
  });
}

// Закрытие модалки Telegram
const telegramModal = document.querySelector('.modal-backdrop[data-modal="telegram"]');
if (telegramModal) {
  const closeBtn = telegramModal.querySelector(".modal-close");
  const ctaBtn = telegramModal.querySelector(".modal-cta");

  const closeModal = () => {
    telegramModal.classList.remove("open");
    document.body.style.overflow = "";
  };

  closeBtn?.addEventListener("click", closeModal);
  telegramModal.addEventListener("click", (e) => {
    if (e.target === telegramModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && telegramModal.classList.contains("open")) {
      closeModal();
    }
  });

  ctaBtn?.addEventListener("click", closeModal);
}


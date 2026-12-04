import { icon } from "./icons.js";
import { createFocusTrap, onEscape, setBodyLock } from "./a11y.js";

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function formatDuration(sec) {
  const total = Math.max(1, Math.round(Number(sec) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Enable horizontal click-and-drag scrolling on a scrollable container
 * without triggering click events when the user drags.
 */
function attachDragScroll(scroller, onDragStateChange) {
  if (!scroller) return;
  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let moved = false;

  scroller.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") return; // native touch swipe handles scroll-snap
    if (event.button !== 0) return;
    isDown = true;
    moved = false;
    startX = event.clientX;
    scrollLeft = scroller.scrollLeft;
    scroller.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (event) => {
    if (!isDown) return;
    const dx = event.clientX - startX;
    if (Math.abs(dx) > 5) moved = true;
    scroller.scrollLeft = scrollLeft - dx;
  });

  const endDrag = () => {
    if (!isDown) return;
    isDown = false;
    scroller.classList.remove("is-dragging");
    if (moved) {
      onDragStateChange?.(true);
      setTimeout(() => onDragStateChange?.(false), 60);
    }
  };

  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
}

export function renderMediaCardHtml(item, index, resolveHref) {
  const isVideo = item.type === "video";
  const thumb = isVideo ? item.poster : item.src;
  const badge = isVideo
    ? `<span class="td-media-card__badge">${icon("film")} ${escapeHtml(formatDuration(item.duration))}</span>
       <span class="td-media-card__play" aria-hidden="true">${icon("play")}</span>`
    : "";

  return `
    <button
      type="button"
      class="td-media-card td-card-surface mod mod--cut-tr"
      data-carousel-item-index="${index}"
      aria-label="${isVideo ? "Play video" : "Open image"}: ${escapeHtml(item.title)}"
    >
      <figure class="td-media-card__figure">
        <img
          src="${escapeHtml(resolveHref(thumb))}"
          alt="${escapeHtml(item.alt)}"
          width="640"
          height="400"
          loading="lazy"
          decoding="async"
        />
      </figure>
      ${badge}
      <span class="td-media-card__overlay">
        <span class="td-media-card__cat">${escapeHtml(item.category)}</span>
        <strong class="td-media-card__title">${escapeHtml(item.title)}</strong>
      </span>
    </button>
  `;
}

/**
 * Mount a responsive horizontal swipeable & draggable card carousel.
 */
export function mountMediaCarousel({ mount, items, resolveHref, onOpen, label = "Media gallery" }) {
  if (!mount) return null;
  if (!items || !items.length) {
    mount.innerHTML = "";
    return null;
  }

  let suppressClick = false;
  let activePage = 0;

  mount.innerHTML = `
    <div class="td-carousel" role="region" aria-roledescription="carousel" aria-label="${escapeHtml(label)}">
      <div class="td-carousel__viewport" data-c-viewport tabindex="0">
        <div class="td-carousel__track" data-c-track>
          ${items
            .map(
              (item, idx) =>
                `<div class="td-carousel__slide" role="group" aria-roledescription="slide" aria-label="${idx + 1} of ${items.length}">
                  ${renderMediaCardHtml(item, idx, resolveHref)}
                </div>`
            )
            .join("")}
        </div>
      </div>
      <div class="td-carousel__bar">
        <div class="td-carousel__dots" data-c-dots></div>
        <div class="td-carousel__nav-group">
          <span class="td-carousel__counter" data-c-counter aria-live="polite">01 / ${pad(items.length)}</span>
          <button type="button" class="td-carousel__btn" data-c-prev aria-label="Previous slide">
            ${icon("chevronLeft")}
          </button>
          <button type="button" class="td-carousel__btn" data-c-next aria-label="Next slide">
            ${icon("chevronRight")}
          </button>
        </div>
      </div>
    </div>
  `;

  const viewport = mount.querySelector("[data-c-viewport]");
  const track = mount.querySelector("[data-c-track]");
  const dotsWrap = mount.querySelector("[data-c-dots]");
  const counterEl = mount.querySelector("[data-c-counter]");
  const prevBtn = mount.querySelector("[data-c-prev]");
  const nextBtn = mount.querySelector("[data-c-next]");
  const slides = Array.from(track.querySelectorAll(".td-carousel__slide"));

  function perView() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }

  function stepSize() {
    if (!slides.length) return 320;
    const firstRect = slides[0].getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(track).gap || "16") || 16;
    return firstRect.width + gap;
  }

  function totalStops() {
    return Math.max(1, items.length - perView() + 1);
  }

  function syncUi() {
    const step = stepSize();
    const idx = Math.max(0, Math.min(items.length - 1, Math.round(viewport.scrollLeft / step)));
    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const stops = totalStops();
    activePage = Math.min(stops - 1, idx);

    if (counterEl) {
      counterEl.textContent = `${pad(idx + 1)} / ${pad(items.length)}`;
    }
    if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 4;
    if (nextBtn) nextBtn.disabled = viewport.scrollLeft >= maxScroll - 4;

    if (dotsWrap) {
      const dotCount = Math.min(stops, 12);
      const mappedActive = stops <= 1 ? 0 : Math.round((activePage / (stops - 1)) * (dotCount - 1));
      if (dotsWrap.childElementCount !== dotCount) {
        dotsWrap.innerHTML = Array.from({ length: dotCount }, (_, i) =>
          `<button type="button" class="td-carousel__dot${i === mappedActive ? " is-active" : ""}" data-c-dot="${i}" aria-label="Jump to gallery section ${i + 1}"></button>`
        ).join("");
      } else {
        Array.from(dotsWrap.children).forEach((dot, i) => {
          dot.classList.toggle("is-active", i === mappedActive);
        });
      }
    }
  }

  function scrollBySlides(delta) {
    const step = stepSize();
    const jump = Math.max(1, perView() === 3 ? 2 : 1);
    viewport.scrollBy({ left: delta * step * jump, behavior: "smooth" });
  }

  attachDragScroll(viewport, (dragging) => {
    suppressClick = dragging;
  });

  viewport.addEventListener("scroll", () => {
    window.requestAnimationFrame(syncUi);
  }, { passive: true });

  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollBySlides(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollBySlides(1);
    }
  });

  prevBtn?.addEventListener("click", () => scrollBySlides(-1));
  nextBtn?.addEventListener("click", () => scrollBySlides(1));

  dotsWrap?.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-c-dot]");
    if (!dot) return;
    const dotCount = dotsWrap.childElementCount;
    const dotIdx = Number(dot.dataset.cDot) || 0;
    const stops = totalStops();
    const targetSlide = dotCount <= 1 ? 0 : Math.round((dotIdx / (dotCount - 1)) * (stops - 1));
    viewport.scrollTo({ left: targetSlide * stepSize(), behavior: "smooth" });
  });

  track.addEventListener("click", (event) => {
    if (suppressClick) {
      event.preventDefault();
      return;
    }
    const trigger = event.target.closest("[data-carousel-item-index]");
    if (!trigger) return;
    const idx = Number(trigger.dataset.carouselItemIndex) || 0;
    onOpen?.(items, idx, trigger);
  });

  window.addEventListener("resize", syncUi, { passive: true });
  syncUi();

  return { sync: syncUi };
}

/**
 * Mount the full Featured Stage + Synced Swipeable Filmstrip gallery
 * with category and media-type filtering (used on /projects/portfolio).
 */
export function mountStageGallery({
  mount,
  allItems,
  categories,
  resolveHref,
  onOpenLightbox,
}) {
  if (!mount || !allItems?.length) return;

  let activeCategory = "All";
  let activeType = "all";
  let activeIndex = 0;

  function filteredItems() {
    return allItems.filter((item) => {
      const catOk = activeCategory === "All" || item.category === activeCategory;
      const typeOk = activeType === "all" || item.type === activeType;
      return catOk && typeOk;
    });
  }

  function countFor(cat, type) {
    return allItems.filter(
      (item) => (cat === "All" || item.category === cat) && (type === "all" || item.type === type)
    ).length;
  }

  function renderShell() {
    const items = filteredItems();
    if (activeIndex >= items.length) activeIndex = 0;
    const current = items[activeIndex] || items[0];

    const catTabsHtml = categories
      .map((cat) => {
        const count = countFor(cat, activeType);
        const active = cat === activeCategory;
        return `<button type="button" class="td-filter-pill${active ? " is-active" : ""}" data-sg-cat="${escapeHtml(cat)}" aria-pressed="${active}">
          ${escapeHtml(cat)} <span>(${count})</span>
        </button>`;
      })
      .join("");

    const allCount = countFor(activeCategory, "all");
    const photoCount = countFor(activeCategory, "image");
    const videoCount = countFor(activeCategory, "video");

    const typesHtml = `
      <div class="td-stage-gallery__types" role="group" aria-label="Media format filter">
        <button type="button" class="td-type-pill${activeType === "all" ? " is-active" : ""}" data-sg-type="all" aria-pressed="${activeType === "all"}">
          All (${allCount})
        </button>
        <button type="button" class="td-type-pill${activeType === "image" ? " is-active" : ""}" data-sg-type="image" aria-pressed="${activeType === "image"}">
          ${icon("image")} Photos (${photoCount})
        </button>
        <button type="button" class="td-type-pill${activeType === "video" ? " is-active" : ""}" data-sg-type="video" aria-pressed="${activeType === "video"}">
          ${icon("film")} Videos (${videoCount})
        </button>
      </div>
    `;

    const thumbsHtml = items
      .map((item, i) => {
        const thumbSrc = item.type === "video" ? item.poster : item.src;
        return `
          <button
            type="button"
            class="td-filmstrip__thumb${i === activeIndex ? " is-active" : ""}"
            data-sg-thumb="${i}"
            aria-label="Select ${escapeHtml(item.title)}"
            aria-current="${i === activeIndex ? "true" : "false"}"
          >
            <img src="${escapeHtml(resolveHref(thumbSrc))}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" />
            ${item.type === "video" ? `<span class="td-filmstrip__play" aria-hidden="true">${icon("play")}</span>` : ""}
          </button>
        `;
      })
      .join("");

    mount.innerHTML = `
      <div class="td-stage-gallery">
        <div class="td-stage-gallery__filters">
          <div class="td-stage-gallery__tabs" role="group" aria-label="Category filter">${catTabsHtml}</div>
          ${typesHtml}
        </div>

        <div class="td-stage-frame mod mod--cut-tr">
          <div class="td-stage-frame__viewport" data-sg-viewport tabindex="0" aria-roledescription="carousel" aria-label="Full execution showcase">
            <button type="button" class="td-stage-frame__nav td-stage-frame__nav--prev" data-sg-prev aria-label="Previous item">
              ${icon("chevronLeft")}
            </button>
            <div class="td-stage-frame__media" data-sg-media></div>
            <button type="button" class="td-stage-frame__nav td-stage-frame__nav--next" data-sg-next aria-label="Next item">
              ${icon("chevronRight")}
            </button>
            <button type="button" class="td-stage-frame__expand" data-sg-expand aria-label="Open full-screen viewer">
              ${icon("expand")} Full screen
            </button>
          </div>
          <div class="td-stage-frame__caption">
            <div>
              <div class="td-stage-frame__meta">
                <span class="td-stage-frame__cat" data-sg-cat-label>${escapeHtml(current?.category || "")}</span>
                <span class="td-stage-frame__count" data-sg-count>${pad(activeIndex + 1)} / ${pad(items.length)}</span>
              </div>
              <h3 class="td-stage-frame__title" data-sg-title>${escapeHtml(current?.title || "")}</h3>
              <p class="td-stage-frame__desc" data-sg-desc>${escapeHtml(current?.alt || "")}</p>
            </div>
          </div>
        </div>

        <div class="td-filmstrip" data-sg-filmstrip aria-label="Gallery thumbnails">
          <div class="td-filmstrip__track">${thumbsHtml}</div>
        </div>
      </div>
    `;

    updateStageMedia(items);
    bindEvents(items);
  }

  function updateStageMedia(items) {
    const mediaBox = mount.querySelector("[data-sg-media]");
    const catLabel = mount.querySelector("[data-sg-cat-label]");
    const countLabel = mount.querySelector("[data-sg-count]");
    const titleLabel = mount.querySelector("[data-sg-title]");
    const descLabel = mount.querySelector("[data-sg-desc]");
    const filmstrip = mount.querySelector("[data-sg-filmstrip]");
    if (!mediaBox || !items.length) return;

    const item = items[activeIndex];
    const prevVid = mediaBox.querySelector("video");
    if (prevVid) prevVid.pause();

    if (item.type === "video") {
      mediaBox.innerHTML = `
        <video
          src="${escapeHtml(resolveHref(item.src))}"
          poster="${escapeHtml(resolveHref(item.poster))}"
          controls
          playsinline
          preload="metadata"
        ></video>
      `;
    } else {
      mediaBox.innerHTML = `
        <img
          src="${escapeHtml(resolveHref(item.src))}"
          alt="${escapeHtml(item.alt)}"
          decoding="async"
        />
      `;
    }

    if (catLabel) catLabel.textContent = item.category;
    if (countLabel) countLabel.textContent = `${pad(activeIndex + 1)} / ${pad(items.length)}`;
    if (titleLabel) titleLabel.textContent = item.title;
    if (descLabel) descLabel.textContent = item.alt;

    mount.querySelectorAll("[data-sg-thumb]").forEach((btn, i) => {
      const isAct = i === activeIndex;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-current", isAct ? "true" : "false");
      if (isAct && filmstrip) {
        const left = btn.offsetLeft - filmstrip.clientWidth / 2 + btn.clientWidth / 2;
        filmstrip.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      }
    });
  }

  function go(items, nextIdx) {
    if (!items.length) return;
    activeIndex = (nextIdx + items.length) % items.length;
    updateStageMedia(items);
  }

  function bindEvents(items) {
    const viewport = mount.querySelector("[data-sg-viewport]");
    const filmstrip = mount.querySelector("[data-sg-filmstrip]");
    let filmDragging = false;

    mount.querySelectorAll("[data-sg-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.sgCat || "All";
        activeIndex = 0;
        renderShell();
      });
    });

    mount.querySelectorAll("[data-sg-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeType = btn.dataset.sgType || "all";
        activeIndex = 0;
        renderShell();
      });
    });

    mount.querySelector("[data-sg-prev]")?.addEventListener("click", () => go(items, activeIndex - 1));
    mount.querySelector("[data-sg-next]")?.addEventListener("click", () => go(items, activeIndex + 1));

    mount.querySelector("[data-sg-expand]")?.addEventListener("click", (e) => {
      const vid = mount.querySelector("[data-sg-media] video");
      if (vid) vid.pause();
      onOpenLightbox?.(items, activeIndex, e.currentTarget);
    });

    mount.querySelectorAll("[data-sg-thumb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (filmDragging) return;
        go(items, Number(btn.dataset.sgThumb) || 0);
      });
    });

    attachDragScroll(filmstrip, (d) => {
      filmDragging = d;
    });

    // Swipe & pointer drag on the main stage viewport
    let startX = null;
    viewport?.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, video")) return;
      startX = e.clientX;
      viewport.classList.add("is-dragging");
    });

    viewport?.addEventListener("pointerup", (e) => {
      viewport.classList.remove("is-dragging");
      if (startX === null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 45) {
        go(items, dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    });

    viewport?.addEventListener("pointercancel", () => {
      viewport.classList.remove("is-dragging");
      startX = null;
    });

    viewport?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(items, activeIndex - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(items, activeIndex + 1);
      }
    });
  }

  renderShell();
}

/**
 * Create a self-contained accessible Photo + Video Lightbox modal.
 */
export function ensureMediaLightbox(resolveHref) {
  let box = document.querySelector("[data-td-lightbox]");
  if (!box) {
    box = document.createElement("div");
    box.className = "td-lightbox";
    box.setAttribute("data-td-lightbox", "");
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-labelledby", "td-lightbox-title");
    box.hidden = true;
    box.innerHTML = `
      <div class="td-lightbox__backdrop" data-lb-close></div>
      <div class="td-lightbox__dialog" tabindex="-1">
        <header class="td-lightbox__bar">
          <div class="td-lightbox__meta">
            <span class="td-lightbox__cat" data-lb-cat></span>
            <span class="td-lightbox__count" data-lb-count></span>
          </div>
          <button type="button" class="td-lightbox__close" data-lb-close aria-label="Close gallery viewer">
            ${icon("x")}
          </button>
        </header>
        <div class="td-lightbox__stage" data-lb-stage>
          <button type="button" class="td-lightbox__nav td-lightbox__nav--prev" data-lb-prev aria-label="Previous item">
            ${icon("chevronLeft")}
          </button>
          <figure class="td-lightbox__figure" data-lb-figure></figure>
          <button type="button" class="td-lightbox__nav td-lightbox__nav--next" data-lb-next aria-label="Next item">
            ${icon("chevronRight")}
          </button>
        </div>
        <figcaption class="td-lightbox__caption">
          <h3 id="td-lightbox-title" data-lb-title></h3>
          <p data-lb-desc></p>
        </figcaption>
      </div>
    `;
    document.body.appendChild(box);
  }

  const dialog = box.querySelector(".td-lightbox__dialog");
  const figure = box.querySelector("[data-lb-figure]");
  const cat = box.querySelector("[data-lb-cat]");
  const count = box.querySelector("[data-lb-count]");
  const title = box.querySelector("[data-lb-title]");
  const desc = box.querySelector("[data-lb-desc]");
  const prevBtn = box.querySelector("[data-lb-prev]");
  const nextBtn = box.querySelector("[data-lb-next]");
  const stage = box.querySelector("[data-lb-stage]");
  const closeTriggers = box.querySelectorAll("[data-lb-close]");

  let items = [];
  let currentIndex = 0;
  let releaseTrap = null;
  let removeEscape = null;
  let lastFocus = null;
  let touchStartX = null;

  function stopVideo() {
    const vid = figure.querySelector("video");
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    }
  }

  function renderSlide(idx) {
    if (!items.length) return;
    stopVideo();
    currentIndex = (idx + items.length) % items.length;
    const item = items[currentIndex];
    if (item.type === "video") {
      figure.innerHTML = `
        <video
          src="${escapeHtml(resolveHref(item.src))}"
          poster="${escapeHtml(resolveHref(item.poster))}"
          controls
          playsinline
          autoplay
        ></video>
      `;
    } else {
      figure.innerHTML = `
        <img src="${escapeHtml(resolveHref(item.src))}" alt="${escapeHtml(item.alt)}" />
      `;
    }
    cat.textContent = item.category;
    count.textContent = `${pad(currentIndex + 1)} / ${pad(items.length)}`;
    title.textContent = item.title;
    desc.textContent = item.alt;
  }

  function close() {
    if (box.hidden) return;
    stopVideo();
    box.classList.remove("is-open");
    box.hidden = true;
    setBodyLock(false);
    releaseTrap?.();
    releaseTrap = null;
    removeEscape?.();
    removeEscape = null;
    lastFocus?.focus();
  }

  function open(nextItems, index = 0, triggerEl = null) {
    if (!nextItems?.length) return;
    items = nextItems;
    lastFocus = triggerEl || document.activeElement;
    renderSlide(index);
    box.hidden = false;
    requestAnimationFrame(() => box.classList.add("is-open"));
    setBodyLock(true);
    releaseTrap = createFocusTrap(dialog);
    removeEscape = onEscape(close);
    dialog.focus();
  }

  if (!box.dataset.bound) {
    box.dataset.bound = "1";
    closeTriggers.forEach((btn) => btn.addEventListener("click", close));
    prevBtn?.addEventListener("click", () => renderSlide(currentIndex - 1));
    nextBtn?.addEventListener("click", () => renderSlide(currentIndex + 1));

    box.addEventListener("keydown", (event) => {
      if (box.hidden) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderSlide(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderSlide(currentIndex + 1);
      }
    });

    stage?.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0]?.clientX ?? null;
      },
      { passive: true }
    );

    stage?.addEventListener(
      "touchend",
      (event) => {
        if (touchStartX === null) return;
        const dx = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 40) {
          renderSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      },
      { passive: true }
    );
  }

  return { open, close };
}

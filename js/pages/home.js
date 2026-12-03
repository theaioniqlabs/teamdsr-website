import {
  homeBanner,
  homeHero,
  homeAbout,
  homeSolutions,
  homeSystems,
  homeProducts,
  homeProof,
  homePresence,
} from "../data/home.js";
import { resolveSitePath } from "../utils/site-root.js";
import { icon } from "../utils/icons.js";
import { initReveal, prefersReducedMotion } from "../utils/reveal.js";
import { initCardSwap } from "../utils/card-swap.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function renderPointItems(items) {
  return (items || [])
    .map(
      (item) => `
      <li>
        <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
        <span>${escapeHtml(item.label)}</span>
      </li>
    `
    )
    .join("");
}

function hrefFor(path) {
  const value = String(path || "");
  if (!value || value.startsWith("#") || /^https?:/i.test(value) || value.startsWith("mailto:") || value.startsWith("tel:")) {
    return value;
  }
  const [pathname, query] = value.replace(/^\//, "").split("?");
  const resolved = resolveSitePath(pathname);
  return query ? `${resolved}${resolved.includes("?") ? "&" : "?"}${query}` : resolved;
}

function renderBanner(root) {
  const mount = root.querySelector("[data-home-banner]");
  if (!mount) return null;

  const slides = homeBanner.slides;
  const track = document.createElement("div");
  track.className = "home-banner__track";
  track.setAttribute("aria-live", "polite");

  track.innerHTML = slides
    .map((slide, index) => {
      const isPhoto = slide.tone === "photo" && slide.image;
      const media = isPhoto
        ? `<div class="home-banner__media">
            <img src="${escapeHtml(hrefFor(slide.image))}" alt="${escapeHtml(slide.imageAlt || "")}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />
          </div>`
        : `<div class="home-banner__panel home-banner__panel--${escapeHtml(slide.tone)}" aria-hidden="true"></div>`;

      const TitleTag = index === 0 ? "h1" : "h2";

      return `
        <div
          class="home-banner__slide home-banner__slide--${escapeHtml(slide.tone)}${index === 0 ? " is-active" : ""}"
          data-banner-slide
          id="home-banner-slide-${index}"
          role="group"
          aria-roledescription="slide"
          aria-label="${index + 1} of ${slides.length}"
          ${index === 0 ? "" : 'aria-hidden="true"'}
        >
          ${media}
          <div class="home-banner__shade" aria-hidden="true"></div>
          <div class="home-banner__rail">
            <div class="home-banner__content">
            <p class="home-banner__eyebrow" data-banner-anim>${escapeHtml(slide.eyebrow)}</p>
            <${TitleTag} class="home-banner__title td-display" data-banner-anim>${escapeHtml(slide.title)}</${TitleTag}>
            ${
              slide.points?.length
                ? `<ul class="home-banner__points" data-banner-anim>${renderPointItems(slide.points)}</ul>
                   <p class="visually-hidden">${escapeHtml(slide.text)}</p>`
                : `<p class="home-banner__text" data-banner-anim>${escapeHtml(slide.text)}</p>`
            }
            <div class="home-banner__actions" data-banner-anim>
              <a class="home-banner__btn home-banner__btn--primary" href="${escapeHtml(hrefFor("/contact"))}">Discuss Your Project</a>
              <a class="home-banner__btn home-banner__btn--ghost" href="#solutions">Explore Our Solutions</a>
            </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const controls = document.createElement("div");
  controls.className = "home-banner__controls";
  controls.innerHTML = `
    <span class="home-banner__index" data-banner-index aria-hidden="true">${pad(1)} / ${pad(slides.length)}</span>
    <button type="button" class="home-banner__nav" data-banner-prev aria-label="Previous slide">
      ${icon("chevronLeft")}
    </button>
    <ol class="home-banner__dots" data-banner-dots></ol>
    <button type="button" class="home-banner__nav" data-banner-next aria-label="Next slide">
      ${icon("chevronRight")}
    </button>
  `;

  const dots = controls.querySelector("[data-banner-dots]");
  slides.forEach((_, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `home-banner__dot${index === 0 ? " is-active" : ""}`;
    btn.setAttribute("aria-label", `Go to slide ${index + 1}`);
    btn.setAttribute("aria-controls", `home-banner-slide-${index}`);
    if (index === 0) btn.setAttribute("aria-current", "true");
    btn.dataset.bannerDot = String(index);
    li.appendChild(btn);
    dots.appendChild(li);
  });

  const progress = document.createElement("div");
  progress.className = "home-banner__progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = `<div class="home-banner__progress-bar" data-banner-progress></div>`;

  mount.append(track, controls, progress);
  mount.setAttribute("aria-roledescription", "carousel");
  mount.setAttribute("aria-label", "Team DSR highlights");

  return {
    root: mount,
    slides: Array.from(track.querySelectorAll("[data-banner-slide]")),
    dots: Array.from(dots.querySelectorAll("[data-banner-dot]")),
    prev: controls.querySelector("[data-banner-prev]"),
    next: controls.querySelector("[data-banner-next]"),
    indexEl: controls.querySelector("[data-banner-index]"),
    progressBar: progress.querySelector("[data-banner-progress]"),
    count: slides.length,
    intervalMs: homeBanner.intervalMs,
  };
}

function initBanner(banner) {
  if (!banner || !banner.count) return;

  let index = 0;
  let timer = null;
  let paused = false;
  const reduced = prefersReducedMotion();

  function setActive(nextIndex, direction = 1) {
    const prev = index;
    index = (nextIndex + banner.count) % banner.count;
    if (prev === index && banner.slides[index].classList.contains("is-active")) {
      restartProgress();
      return;
    }

    banner.slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.remove("is-enter-next", "is-enter-prev", "is-exit-next", "is-exit-prev");

      if (i === prev && prev !== index) {
        slide.classList.add(direction > 0 ? "is-exit-next" : "is-exit-prev");
      }
      if (active && prev !== index) {
        slide.classList.add(direction > 0 ? "is-enter-next" : "is-enter-prev");
      }

      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", active ? "false" : "true");
      slide.querySelectorAll("a, button").forEach((el) => {
        if (active) el.removeAttribute("tabindex");
        else el.setAttribute("tabindex", "-1");
      });
    });

    banner.dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle("is-active", active);
      if (active) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    if (banner.indexEl) {
      banner.indexEl.textContent = `${pad(index + 1)} / ${pad(banner.count)}`;
    }

    restartProgress();
  }

  function restartProgress() {
    if (!banner.progressBar) return;
    banner.progressBar.classList.remove("is-running");
    void banner.progressBar.offsetWidth;
    if (!reduced && !paused) {
      banner.progressBar.style.animationDuration = `${banner.intervalMs}ms`;
      banner.progressBar.classList.add("is-running");
    }
  }

  function stopTimer() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (reduced || paused) return;
    timer = window.setInterval(() => setActive(index + 1, 1), banner.intervalMs);
    restartProgress();
  }

  function pause() {
    paused = true;
    banner.root.classList.add("is-paused");
    stopTimer();
    if (banner.progressBar) banner.progressBar.classList.remove("is-running");
  }

  function resume() {
    paused = false;
    banner.root.classList.remove("is-paused");
    startTimer();
  }

  banner.prev?.addEventListener("click", () => {
    setActive(index - 1, -1);
    if (!paused && !reduced) startTimer();
  });

  banner.next?.addEventListener("click", () => {
    setActive(index + 1, 1);
    if (!paused && !reduced) startTimer();
  });

  banner.dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = Number(dot.dataset.bannerDot);
      setActive(target, target >= index ? 1 : -1);
      if (!paused && !reduced) startTimer();
    });
  });

  banner.root.addEventListener("mouseenter", pause);
  banner.root.addEventListener("mouseleave", resume);
  banner.root.addEventListener("focusin", pause);
  banner.root.addEventListener("focusout", (event) => {
    if (!banner.root.contains(event.relatedTarget)) resume();
  });

  banner.root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActive(index - 1, -1);
      if (!paused && !reduced) startTimer();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActive(index + 1, 1);
      if (!paused && !reduced) startTimer();
    }
  });

  setActive(0, 1);
  startTimer();
}

function renderHeroLogos(root) {
  const list = root.querySelector("[data-home-hero-logos]");
  const clone = root.querySelector("[data-home-hero-logos-clone]");
  if (!list) return;

  const items = (homeHero.logos || [])
    .map((label) => `<li>${escapeHtml(label)}</li>`)
    .join("");
  list.innerHTML = items;
  if (clone) clone.innerHTML = items;
}

function renderAboutPillars(root) {
  const list = root.querySelector("[data-home-about-pillars]");
  if (!list) return;

  list.setAttribute("aria-label", "How we work");
  list.innerHTML = renderPointItems(homeAbout.pillars);
}

function renderSystemsPoints(root) {
  const list = root.querySelector("[data-home-systems-points]");
  if (!list) return;
  list.setAttribute("aria-label", "Event operations");
  list.innerHTML = renderPointItems(homeSystems.points);
}

function renderAboutValues(root) {
  const mount = root.querySelector("[data-home-about-swap]");
  if (!mount) return;

  const cards = homeAbout.values
    .map(
      (item) => `
      <article class="card-swap__card" data-card-swap-item>
        <div class="card-swap__tile">
          <div class="card-swap__head">
            <span class="td-icon card-swap__icon" aria-hidden="true">${icon(item.icon)}</span>
            <h3 class="card-swap__title">${escapeHtml(item.label)}</h3>
          </div>
          ${
            item.image
              ? `<figure class="card-swap__media">
                  <img src="${escapeHtml(hrefFor(item.image))}" alt="${escapeHtml(item.imageAlt || item.label)}" width="480" height="270" decoding="async" draggable="false" />
                </figure>`
              : item.text
                ? `<p class="card-swap__text">${escapeHtml(item.text)}</p>`
                : ""
          }
          <span class="card-swap__shade" data-card-swap-shade aria-hidden="true"></span>
        </div>
      </article>
    `
    )
    .join("");

  mount.innerHTML = `
    <p class="card-swap__live" data-card-swap-live aria-live="polite"></p>
    <div class="card-swap__stage">${cards}</div>
  `;

  initCardSwap(mount, {
    delay: 5200,
    duration: 1200,
    dropDistance: 200,
    cardDistance: 0,
    verticalDistance: 38,
    depth: 100,
    skewAmount: 0,
    dim: 0.3,
  });
}

function renderCapabilities(root, solutionsApi) {
  const list = root.querySelector("[data-home-capabilities]");
  if (!list) return;

  list.innerHTML = homeSolutions
    .map(
      (item, index) => `
      <li class="home-strip__item" role="presentation">
        <button
          type="button"
          class="home-strip__link"
          id="home-sol-tab-${escapeHtml(item.id)}"
          role="tab"
          aria-selected="false"
          aria-controls="home-sol-panel"
          data-home-solution="${escapeHtml(item.id)}"
          data-home-solution-index="${index}"
        >
          <span class="home-strip__icon" aria-hidden="true">${icon(item.icon)}</span>
          <span>${escapeHtml(item.strip || item.title)}</span>
        </button>
      </li>
    `
    )
    .join("");

  list.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-home-solution]");
    if (!tab) return;
    solutionsApi?.select(tab.dataset.homeSolution);
  });

  list.addEventListener("keydown", (event) => {
    const tabs = Array.from(list.querySelectorAll("[data-home-solution]"));
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    let next = current;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (current + 1) % tabs.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    tabs[next].focus();
    solutionsApi?.select(tabs[next].dataset.homeSolution);
  });

  solutionsApi?.refresh();
}

function renderSolutions(root) {
  const stage = root.querySelector("[data-home-solutions]");
  if (!stage) return;

  let index = 0;

  function pointsHtml(item) {
    const points = item.points || [];
    if (!points.length) return "";
    return `
      <ul class="home-sol-panel__points">
        ${points
          .map(
            (point) => `
            <li>
              <span class="td-icon" aria-hidden="true">${icon(point.icon)}</span>
              <span>${escapeHtml(point.label)}</span>
            </li>
          `
          )
          .join("")}
      </ul>
    `;
  }

  function mediaHtml(item) {
    if (item.image) {
      const fit = item.imageFit === "contain" ? "contain" : "cover";
      return `
        <figure class="home-sol-panel__media home-sol-panel__media--${fit}">
          <img
            src="${escapeHtml(hrefFor(item.image))}"
            alt="${escapeHtml(item.imageAlt || item.title)}"
            width="960"
            height="640"
            decoding="async"
          />
        </figure>
      `;
    }

    const tiles = item.points || [];
    if (!tiles.length) return "";
    return `
      <div class="home-sol-panel__mosaic" aria-hidden="true">
        ${tiles
          .map(
            (point) => `
            <div class="home-sol-panel__tile">
              <span class="home-sol-panel__tile-icon">${icon(point.icon)}</span>
              <span>${escapeHtml(point.label)}</span>
            </div>
          `
          )
          .join("")}
      </div>
    `;
  }

  function panelHtml(item) {
    return `
      <article
        class="home-sol-panel td-card-surface mod mod--cut-tr"
        id="home-sol-panel"
        role="tabpanel"
        aria-labelledby="home-sol-tab-${escapeHtml(item.id)}"
      >
        <div class="home-sol-panel__copy">
          <header class="home-sol-panel__head">
            <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
            <h3 class="td-display">${escapeHtml(item.strip || item.title)}</h3>
          </header>
          ${item.image ? pointsHtml(item) : ""}
          <a class="home-sol-panel__cta" href="${escapeHtml(hrefFor(item.href))}">
            ${escapeHtml(item.cta)}
            <span class="td-link__arrow" aria-hidden="true">→</span>
          </a>
        </div>
        ${mediaHtml(item)}
      </article>
    `;
  }

  function sync() {
    const item = homeSolutions[index];
    if (!item) return;
    stage.innerHTML = panelHtml(item);

    document.querySelectorAll("[data-home-solution]").forEach((tab) => {
      const on = tab.dataset.homeSolution === item.id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
  }

  function select(id) {
    const next = homeSolutions.findIndex((item) => item.id === id);
    if (next < 0) return;
    index = next;
    sync();
  }

  sync();

  return {
    select,
    refresh: sync,
  };
}

function productArticle(item, { headingId } = {}) {
  const headingAttrs = headingId ? ` id="${escapeHtml(headingId)}"` : "";
  return `
      <article class="home-product home-product--${escapeHtml(item.layout)}${item.hideImageOnSmall ? " home-product--hide-media-sm" : ""}" data-reveal>
        <div class="home-product__copy">
          <p class="home-product__kicker">${escapeHtml(item.kicker)}</p>
          <h3 class="td-display"${headingAttrs}>${escapeHtml(item.title)}</h3>
          <ul class="home-points">
            ${renderPointItems(item.points)}
          </ul>
          <a class="td-link home-link" href="${escapeHtml(hrefFor(item.href))}">
            ${escapeHtml(item.cta)}
            <span class="td-link__arrow" aria-hidden="true">→</span>
          </a>
        </div>
        <figure class="home-product__visual">
          <img
            src="${escapeHtml(hrefFor(item.image))}"
            alt="${escapeHtml(item.imageAlt)}"
            width="960"
            height="640"
            loading="lazy"
            decoding="async"
          />
        </figure>
      </article>
    `;
}

function renderProductList(root, selector, items, options) {
  const mount = root.querySelector(selector);
  if (!mount) return;
  mount.innerHTML = items.map((item) => productArticle(item, options)).join("");
}

function renderProducts(root) {
  renderProductList(
    root,
    "[data-home-products]",
    homeProducts.filter((item) => item.id !== "vrms")
  );
  renderProductList(
    root,
    "[data-home-vrms]",
    homeProducts.filter((item) => item.id === "vrms"),
    { headingId: "home-vrms-title" }
  );
}

function renderProof(root) {
  const grid = root.querySelector("[data-home-proof]");
  if (!grid) return;

  grid.setAttribute("data-stagger", "");
  grid.innerHTML = homeProof
    .map(
      (item) => `
      <a class="home-proof__card td-card-surface" data-reveal href="${escapeHtml(hrefFor(item.href))}">
        <figure class="home-proof__visual">
          <img
            src="${escapeHtml(hrefFor(item.image))}"
            alt="${escapeHtml(item.imageAlt)}"
            width="960"
            height="520"
            loading="lazy"
            decoding="async"
          />
        </figure>
        <div class="home-proof__copy">
          <h3 class="td-display">${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.text)}</p>
          <span class="home-sol-card__more">${escapeHtml(item.cta)} <span class="td-link__arrow" aria-hidden="true">→</span></span>
        </div>
      </a>
    `
    )
    .join("");
}

function renderPresence(root) {
  const counts = root.querySelector("[data-home-presence-counts]");
  const regions = root.querySelector("[data-home-presence-regions]");
  if (counts) {
    counts.innerHTML = (homePresence.stats || [])
      .map(
        (stat) => `
        <li>
          <strong>${homePresence[stat.key]}</strong>
          <span>${escapeHtml(stat.label)}</span>
        </li>
      `
      )
      .join("");
  }
  if (regions) {
    regions.innerHTML = homePresence.countries
      .map(
        (country) => `
        <li>
          <span class="td-icon" aria-hidden="true">${icon("mapPin")}</span>
          <span>${escapeHtml(country)}</span>
        </li>
      `
      )
      .join("");
  }
}

function bindHrefs(root) {
  root.querySelectorAll("[data-home-href]").forEach((el) => {
    el.href = hrefFor(el.getAttribute("data-home-href"));
  });
}

function initHome() {
  const root = document.querySelector(".home-page");
  if (!root) return;

  bindHrefs(root);
  const banner = renderBanner(root);
  initBanner(banner);
  renderHeroLogos(root);
  renderAboutPillars(root);
  renderAboutValues(root);
  renderSystemsPoints(root);
  const solutionsApi = renderSolutions(root);
  renderCapabilities(root, solutionsApi);
  renderProducts(root);
  renderProof(root);
  renderPresence(root);
  initReveal(root);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHome);
} else {
  initHome();
}

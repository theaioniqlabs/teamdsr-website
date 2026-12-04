import {
  homeBanner,
  homeLogoStrip,
  homeAbout,
  homeSolutions,
  homeSystems,
  homeProducts,
  homeExecution,
  homeProcess,
  homeGallery,
  homePresence,
  homeClients,
} from "../data/home.js";
import { resolveSitePath } from "../utils/site-root.js";
import { icon } from "../utils/icons.js";
import { initReveal, prefersReducedMotion } from "../utils/reveal.js";
import { mountMediaCarousel, ensureMediaLightbox } from "../utils/media-carousel.js";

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

function hrefFor(path) {
  const value = String(path || "");
  if (
    !value ||
    value.startsWith("#") ||
    /^https?:/i.test(value) ||
    value.startsWith("mailto:") ||
    value.startsWith("tel:")
  ) {
    return value;
  }
  const [pathname, query] = value.replace(/^\//, "").split("?");
  const resolved = resolveSitePath(pathname);
  return query ? `${resolved}${resolved.includes("?") ? "&" : "?"}${query}` : resolved;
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

/* 02a. Sliding Banner */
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
              <p class="home-banner__text" data-banner-anim>${escapeHtml(slide.text)}</p>
              ${
                slide.points?.length
                  ? `<ul class="home-banner__points" data-banner-anim>${renderPointItems(slide.points)}</ul>`
                  : ""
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

  let touchStartX = null;
  banner.root.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.touches[0]?.clientX ?? null;
    },
    { passive: true }
  );
  banner.root.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null) return;
      const dx = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 40) {
        setActive(dx < 0 ? index + 1 : index - 1, dx < 0 ? 1 : -1);
        if (!paused && !reduced) startTimer();
      }
    },
    { passive: true }
  );

  setActive(0, 1);
  startTimer();
}

/* 03. Client Logo Strip */
function renderLogoStrip(root) {
  const mount = root.querySelector("[data-home-logo-strip]");
  if (!mount) return;
  mount.innerHTML = (homeLogoStrip.items || [])
    .map(
      (item) => `
      <li class="home-logo-strip__item" title="${escapeHtml(item.name)}">
        <img
          src="${escapeHtml(hrefFor(item.logo))}"
          alt="${escapeHtml(item.name)}"
          width="240"
          height="120"
          loading="lazy"
          decoding="async"
        />
      </li>
    `
    )
    .join("");
}

/* 04. Our Services */
function serviceCardMedia(item) {
  if (item.image) {
    const fit = item.imageFit === "contain" ? "contain" : "cover";
    return `
      <figure class="home-service-card__media home-service-card__media--${fit}">
        <img
          src="${escapeHtml(hrefFor(item.image))}"
          alt="${escapeHtml(item.imageAlt || item.title)}"
          width="640"
          height="420"
          loading="lazy"
          decoding="async"
        />
      </figure>
    `;
  }
  return "";
}

function renderServices(root) {
  const mount = root.querySelector("[data-home-services]");
  if (!mount) return;

  mount.setAttribute("data-stagger", "");
  mount.innerHTML = homeSolutions
    .map((item) => {
      const spanClass = item.featured
        ? " home-service-card--featured"
        : item.id === "events" || item.id === "event-technology"
          ? " home-service-card--wide"
          : "";
      const hasMedia = item.image ? " home-service-card--has-media" : "";
      const points = (item.points || [])
        .map((p) => `<li>${escapeHtml(p.label)}</li>`)
        .join("");

      return `
        <article class="home-service-card td-card-surface mod mod--cut-${escapeHtml(item.cut || "tr")}${spanClass}${hasMedia}" data-reveal>
          <div class="home-service-card__body">
            <header class="home-service-card__head">
              <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
              <h3>${escapeHtml(item.title)}</h3>
            </header>
            ${item.description ? `<p class="home-service-card__desc">${escapeHtml(item.description)}</p>` : ""}
            <ul class="home-service-card__tags">${points}</ul>
            <a class="td-link home-service-card__link" href="${escapeHtml(hrefFor(item.href))}">
              ${escapeHtml(item.cta)}
              <span class="td-link__arrow" aria-hidden="true">→</span>
            </a>
          </div>
          ${serviceCardMedia(item)}
        </article>
      `;
    })
    .join("");
}

/* 05. About Team DSR */
function renderAbout(root) {
  const pillars = root.querySelector("[data-home-about-pillars]");
  if (pillars) {
    pillars.setAttribute("aria-label", "How we work");
    pillars.innerHTML = renderPointItems(homeAbout.pillars);
  }

  const values = root.querySelector("[data-home-about-values]");
  if (values) {
    values.innerHTML = (homeAbout.values || [])
      .map(
        (val) => `
        <li class="home-about__value">
          <span class="td-icon" aria-hidden="true">${icon(val.icon)}</span>
          <div>
            <strong>${escapeHtml(val.label)}</strong>
            <span>${escapeHtml(val.text)}</span>
          </div>
        </li>
      `
      )
      .join("");
  }
}

/* 06. Expo ERP & VRMS */
function renderSystems(root) {
  const points = root.querySelector("[data-home-systems-points]");
  if (points) {
    points.setAttribute("aria-label", "Event operations");
    points.innerHTML = renderPointItems(homeSystems.points);
  }

  const productsMount = root.querySelector("[data-home-products]");
  if (!productsMount) return;

  productsMount.innerHTML = homeProducts
    .map((item) => {
      const caption = item.caption
        ? `<figcaption class="home-product__caption">${escapeHtml(item.caption)}</figcaption>`
        : "";
      return `
        <article class="home-product home-product--${escapeHtml(item.layout)} td-card-surface mod mod--xl mod--cut-tr" data-reveal>
          <div class="home-product__copy">
            <p class="home-product__kicker">${escapeHtml(item.kicker)}</p>
            <h3 class="td-display">${escapeHtml(item.title)}</h3>
            <p class="home-product__text">${escapeHtml(item.text)}</p>
            <ul class="home-points">
              ${renderPointItems(item.points)}
            </ul>
            <a class="home-product__cta" href="${escapeHtml(hrefFor(item.href))}">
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
            ${caption}
          </figure>
        </article>
      `;
    })
    .join("");
}

/* 07. Company Statistics */
function renderStats(root) {
  const mount = root.querySelector("[data-home-stats]");
  if (!mount) return;
  mount.innerHTML = (homePresence.stats || [])
    .map(
      (stat) => `
      <li class="home-stats__item" data-reveal>
        <strong class="home-stats__num td-display">${escapeHtml(homePresence[stat.key])}</strong>
        <span class="home-stats__label">${escapeHtml(stat.label)}</span>
      </li>
    `
    )
    .join("");
}

/* 08. Featured Projects / Selected Execution */
function renderExecution(root) {
  const mount = root.querySelector("[data-home-execution]");
  if (!mount) return;

  const { featured, cards, partnersCta } = homeExecution;
  const supportingHtml = (cards || [])
    .map(
      (item) => `
      <a class="home-exec-card td-card-surface mod mod--cut-bl" href="${escapeHtml(hrefFor(item.href))}" data-reveal>
        <figure class="home-exec-card__visual">
          <img
            src="${escapeHtml(hrefFor(item.image))}"
            alt="${escapeHtml(item.imageAlt)}"
            width="640"
            height="360"
            loading="lazy"
            decoding="async"
          />
        </figure>
        <div class="home-exec-card__copy">
          <h3 class="td-display">${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.text)}</p>
          <span class="td-link">
            ${escapeHtml(item.cta)}
            <span class="td-link__arrow" aria-hidden="true">→</span>
          </span>
        </div>
      </a>
    `
    )
    .join("");

  mount.innerHTML = `
    <article class="home-exec-featured td-card-surface mod mod--xl mod--cut-tr" data-reveal>
      <figure class="home-exec-featured__media">
        <img
          src="${escapeHtml(hrefFor(featured.image))}"
          alt="${escapeHtml(featured.imageAlt)}"
          width="960"
          height="600"
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div class="home-exec-featured__copy">
        <div class="home-exec-featured__meta">
          <span class="home-exec-featured__badge">${escapeHtml(featured.category)}</span>
          <span class="home-exec-featured__loc">${escapeHtml(featured.reach)}</span>
        </div>
        <h3 class="td-display">${escapeHtml(featured.title)}</h3>
        <p>${escapeHtml(featured.text)}</p>
        <div class="home-exec-featured__actions">
          <a class="td-link" href="${escapeHtml(hrefFor(featured.href))}">
            ${escapeHtml(featured.cta)}
            <span class="td-link__arrow" aria-hidden="true">→</span>
          </a>
          <a class="td-link home-link--muted" href="${escapeHtml(hrefFor(partnersCta.href))}">
            ${escapeHtml(partnersCta.label)}
            <span class="td-link__arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </article>
    <div class="home-exec-support">${supportingHtml}</div>
  `;
}

/* 09. How We Work */
function renderProcess(root) {
  const mount = root.querySelector("[data-home-process]");
  if (!mount) return;
  mount.setAttribute("data-stagger", "");
  mount.innerHTML = (homeProcess.steps || [])
    .map(
      (step, index) => `
      <li class="home-process__step td-card-surface mod mod--cut-tr" data-reveal>
        <div class="home-process__top">
          <span class="home-process__num">${pad(index + 1)}</span>
          <span class="td-icon" aria-hidden="true">${icon(step.icon)}</span>
        </div>
        <h3 class="td-display">${escapeHtml(step.label)}</h3>
        <p>${escapeHtml(step.text)}</p>
      </li>
    `
    )
    .join("");
}

/* 10. Media Gallery (Swipeable Carousel & Photo/Video Lightbox) */
function renderGallery(root) {
  const mount = root.querySelector("[data-home-gallery]");
  if (!mount) return;

  const items = homeGallery.items || [];
  const lightbox = ensureMediaLightbox(hrefFor);

  mountMediaCarousel({
    mount,
    items,
    resolveHref: hrefFor,
    label: "Team DSR execution gallery",
    onOpen: (list, idx, trigger) => lightbox.open(list, idx, trigger),
  });
}

/* 11. Testimonials (Controlled Paginated Carousel — no aggressive autoplay) */
function renderTestimonials(root) {
  const stage = root.querySelector("[data-home-testimonials]");
  const controlsMount = root.querySelector("[data-home-testimonials-controls]");
  const dotsMount = root.querySelector("[data-home-testimonials-dots]");
  if (!stage || !homeClients.length) return;

  let pageIndex = 0;

  function perPage() {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 640) return 2;
    return 1;
  }

  function totalPages() {
    return Math.max(1, Math.ceil(homeClients.length / perPage()));
  }

  function cardHtml(item) {
    const badge = item.logo
      ? `<span class="home-testimonial__org-logo">
          <img src="${escapeHtml(hrefFor(item.logo))}" alt="${escapeHtml(item.org || item.role)}" width="72" height="36" loading="lazy" decoding="async" />
        </span>`
      : `<span class="home-testimonial__avatar" aria-hidden="true">${escapeHtml(item.name.charAt(0))}</span>`;

    return `
      <figure class="home-testimonial td-card-surface mod mod--cut-tr">
        <div class="home-testimonial__quote-mark" aria-hidden="true">“</div>
        <blockquote class="home-testimonial__quote">${escapeHtml(item.quote)}</blockquote>
        <figcaption class="home-testimonial__foot">
          ${badge}
          <div class="home-testimonial__meta">
            <strong class="home-testimonial__name">${escapeHtml(item.name)}</strong>
            <span class="home-testimonial__role">${escapeHtml(item.role)}</span>
          </div>
        </figcaption>
      </figure>
    `;
  }

  function sync() {
    const size = perPage();
    const pages = totalPages();
    pageIndex = ((pageIndex % pages) + pages) % pages;
    const start = pageIndex * size;
    const slice = homeClients.slice(start, start + size);

    stage.innerHTML = `<div class="home-testimonials__grid" style="--t-cols:${size}">${slice.map(cardHtml).join("")}</div>`;

    if (controlsMount) {
      controlsMount.innerHTML = `
        <span class="home-testimonials__counter" aria-live="polite">${pad(pageIndex + 1)} / ${pad(pages)}</span>
        <button type="button" class="home-testimonials__btn" data-t-prev aria-label="Previous testimonials">
          ${icon("chevronLeft")}
        </button>
        <button type="button" class="home-testimonials__btn" data-t-next aria-label="Next testimonials">
          ${icon("chevronRight")}
        </button>
      `;
    }

    if (dotsMount) {
      dotsMount.innerHTML = Array.from({ length: pages }, (_, i) => {
        const active = i === pageIndex;
        return `<button type="button" class="home-testimonials__dot${active ? " is-active" : ""}" data-t-dot="${i}" aria-label="Testimonials page ${i + 1}" aria-current="${active ? "true" : "false"}"></button>`;
      }).join("");
    }
  }

  controlsMount?.addEventListener("click", (event) => {
    if (event.target.closest("[data-t-prev]")) {
      pageIndex -= 1;
      sync();
    } else if (event.target.closest("[data-t-next]")) {
      pageIndex += 1;
      sync();
    }
  });

  dotsMount?.addEventListener("click", (event) => {
    const dot = event.target.closest("[data-t-dot]");
    if (!dot) return;
    pageIndex = Number(dot.dataset.tDot) || 0;
    sync();
  });

  let touchStartX = null;
  stage.addEventListener(
    "touchstart",
    (event) => {
      touchStartX = event.touches[0]?.clientX ?? null;
    },
    { passive: true }
  );
  stage.addEventListener(
    "touchend",
    (event) => {
      if (touchStartX === null) return;
      const dx = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) > 40) {
        pageIndex += dx < 0 ? 1 : -1;
        sync();
      }
    },
    { passive: true }
  );

  let lastCols = perPage();
  window.addEventListener(
    "resize",
    () => {
      const nextCols = perPage();
      if (nextCols !== lastCols) {
        lastCols = nextCols;
        pageIndex = 0;
        sync();
      }
    },
    { passive: true }
  );

  sync();
}

/* 12. Global Presence + Minimal Interactive Footprint Map */
function projectWorld(lat, lng) {
  const x = ((lng + 180) / 360) * 600;
  const y = ((82 - lat) / 140) * 280;
  return [x.toFixed(1), y.toFixed(1)];
}

function projectIndia(lat, lng) {
  const x = ((lng - 67.5) / 31.0) * 320;
  const y = ((37.2 - lat) / 31.5) * 340;
  return [x.toFixed(1), y.toFixed(1)];
}

function ringToPath(ring) {
  return ring
    .filter((_, i) => i === 0 || i === ring.length - 1 || i % 6 === 0)
    .map(([lng, lat], i) => {
      const [x, y] = projectIndia(lat, lng);
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ") + " Z";
}

async function loadIndiaSvgPath() {
  try {
    const res = await fetch(hrefFor("assets/geo/india.json"));
    if (!res.ok) return "";
    const geo = await res.json();
    const feature = geo.features?.[0];
    if (!feature) return "";
    const coords = feature.geometry?.coordinates || [];
    if (feature.geometry.type === "MultiPolygon") {
      return coords.map((poly) => ringToPath(poly[0] || [])).join(" ");
    }
    if (feature.geometry.type === "Polygon") {
      return ringToPath(coords[0] || []);
    }
    return "";
  } catch {
    return "";
  }
}

async function renderPresence(root) {
  const regionsMount = root.querySelector("[data-home-presence-regions]");
  const mapMount = root.querySelector("[data-home-presence-map]");

  if (regionsMount) {
    regionsMount.innerHTML = (homePresence.regions || [])
      .map(
        (region) => `
        <li class="home-presence__region" data-region-country="${escapeHtml(region.country)}">
          <span class="td-icon" aria-hidden="true">${icon("mapPin")}</span>
          <div>
            <strong>${escapeHtml(region.country)}</strong>
            <span>${escapeHtml(region.cities.map((c) => c.name).join(" · "))}</span>
          </div>
        </li>
      `
      )
      .join("");
  }

  if (!mapMount) return;

  let mode = "global";
  let activeCountry = null;
  let indiaPath = "";

  function globalMapSvg() {
    const [hubX, hubY] = projectWorld(23.0225, 72.5714);
    const lines = [];
    const pins = [];

    (homePresence.globalCities || []).forEach((city) => {
      const [cx, cy] = projectWorld(city.lat, city.lng);
      const isHighlighted = activeCountry === city.country;
      lines.push(
        `<path class="home-map__arc${isHighlighted ? " is-active" : ""}" d="M${hubX},${hubY} Q${((Number(hubX) + Number(cx)) / 2).toFixed(1)},${(Math.min(Number(hubY), Number(cy)) - 26).toFixed(1)} ${cx},${cy}" />`
      );
      pins.push(
        `<g class="home-map__pin${isHighlighted ? " is-active" : ""}">
          <circle cx="${cx}" cy="${cy}" r="${isHighlighted ? 5.5 : 4}" />
          <title>${escapeHtml(city.name)}, ${escapeHtml(city.country)}</title>
        </g>`
      );
    });

    const graticule = [45, 95, 145, 195, 245]
      .map((y) => `<line x1="20" y1="${y}" x2="580" y2="${y}" class="home-map__grid" />`)
      .concat(
        [100, 200, 300, 400, 500].map(
          (x) => `<line x1="${x}" y1="20" x2="${x}" y2="260" class="home-map__grid" />`
        )
      )
      .join("");

    return `
      <svg class="home-map__svg" viewBox="0 0 600 280" role="img" aria-label="Global project delivery locations across USA, Europe, Middle East, and India">
        ${graticule}
        ${lines.join("")}
        <g class="home-map__hub">
          <circle cx="${hubX}" cy="${hubY}" r="9" class="home-map__hub-ring" />
          <circle cx="${hubX}" cy="${hubY}" r="4.5" class="home-map__hub-core" />
          <title>India (${homePresence.indiaCount} cities)</title>
        </g>
        ${pins.join("")}
      </svg>
    `;
  }

  function indiaMapSvg() {
    const pins = (homePresence.nationalCities || [])
      .map((city) => {
        const [cx, cy] = projectIndia(city.lat, city.lng);
        return `<g class="home-map__pin home-map__pin--india">
          <circle cx="${cx}" cy="${cy}" r="3.2" />
          <title>${escapeHtml(city.name)}</title>
        </g>`;
      })
      .join("");

    return `
      <svg class="home-map__svg home-map__svg--india" viewBox="0 0 320 340" role="img" aria-label="India footprint across ${homePresence.indiaCount} cities">
        ${indiaPath ? `<path class="home-map__india-shape" d="${indiaPath}" />` : ""}
        ${pins}
      </svg>
    `;
  }

  function draw() {
    mapMount.innerHTML = `
      <div class="home-map__head">
        <div class="home-map__tabs" role="tablist" aria-label="Footprint view">
          <button type="button" role="tab" class="home-map__tab${mode === "global" ? " is-active" : ""}" aria-selected="${mode === "global"}" data-map-mode="global">
            ${homePresence.countryCount} Countries · ${homePresence.globalCityCount} Cities abroad
          </button>
          <button type="button" role="tab" class="home-map__tab${mode === "india" ? " is-active" : ""}" aria-selected="${mode === "india"}" data-map-mode="india">
            ${homePresence.indiaCount} Cities in India
          </button>
        </div>
      </div>
      <div class="home-map__canvas">
        ${mode === "global" ? globalMapSvg() : indiaMapSvg()}
      </div>
    `;
  }

  mapMount.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-map-mode]");
    if (!btn) return;
    mode = btn.dataset.mapMode === "india" ? "india" : "global";
    draw();
  });

  regionsMount?.addEventListener("mouseover", (event) => {
    const item = event.target.closest("[data-region-country]");
    const next = item?.dataset.regionCountry || null;
    if (next !== activeCountry && mode === "global") {
      activeCountry = next;
      draw();
    }
  });
  regionsMount?.addEventListener("mouseleave", () => {
    if (activeCountry && mode === "global") {
      activeCountry = null;
      draw();
    }
  });

  draw();
  indiaPath = await loadIndiaSvgPath();
  if (mode === "india" && indiaPath) draw();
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
  renderLogoStrip(root);
  renderServices(root);
  renderAbout(root);
  renderSystems(root);
  renderStats(root);
  renderExecution(root);
  renderProcess(root);
  renderGallery(root);
  renderTestimonials(root);
  renderPresence(root);

  initReveal(root, { rootMargin: "0px 0px 120px 0px", threshold: 0.01 });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHome);
} else {
  initHome();
}

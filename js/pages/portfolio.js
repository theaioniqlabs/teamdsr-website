import { portfolioPage } from "../data/portfolio.js";
import { galleryItems, GALLERY_CATEGORIES } from "../data/gallery.js";
import { icon } from "../utils/icons.js";
import { initReveal } from "../utils/reveal.js";
import { resolveSitePath } from "../utils/site-root.js";
import { mountPageBanner } from "../utils/page-banner.js";
import {
  mountStageGallery,
  mountMediaCarousel,
  ensureMediaLightbox,
} from "../utils/media-carousel.js";

function hrefFor(path) {
  const value = String(path || "");
  if (!value || value.startsWith("#") || /^https?:/i.test(value) || value.startsWith("mailto:") || value.startsWith("tel:")) {
    return value;
  }
  const [pathname, query] = value.replace(/^\//, "").split("?");
  const resolved = resolveSitePath(pathname);
  return query ? `${resolved}${resolved.includes("?") ? "&" : "?"}${query}` : resolved;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderOrgCard(item) {
  const name = escapeHtml(item.name || `Partner ${item.seq}`);
  const src = escapeHtml(hrefFor(item.logo));
  return `<li class="port-logo-card td-card-surface" title="${name}">
    <img
      class="port-logo-card__img"
      src="${src}"
      alt="${name}"
      width="500"
      height="500"
      loading="lazy"
      decoding="async"
    />
  </li>`;
}

function mountGrid(root) {
  const grid = root.querySelector("[data-portfolio-grid]");
  const countEl = root.querySelector("[data-portfolio-count]");
  const items = portfolioPage.items || [];

  if (countEl) {
    countEl.textContent = `${items.length} organisations`;
  }
  if (!grid) return;
  grid.innerHTML = items.map(renderOrgCard).join("");
}

function mountFullGallery(root) {
  const stageMount = root.querySelector("[data-portfolio-stage-gallery]");
  const reelsMount = root.querySelector("[data-portfolio-video-carousel]");
  const galleryCount = root.querySelector("[data-gallery-count]");
  const reelsCount = root.querySelector("[data-reels-count]");

  const lightbox = ensureMediaLightbox(hrefFor);
  const videos = galleryItems.filter((item) => item.type === "video");
  const photoCount = galleryItems.length - videos.length;

  if (galleryCount) {
    galleryCount.textContent = `${photoCount} photos · ${videos.length} videos`;
  }
  if (reelsCount) {
    reelsCount.textContent = `${videos.length} highlight clips`;
  }

  if (stageMount) {
    mountStageGallery({
      mount: stageMount,
      allItems: galleryItems,
      categories: GALLERY_CATEGORIES,
      resolveHref: hrefFor,
      onOpenLightbox: (list, idx, trigger) => lightbox.open(list, idx, trigger),
    });
  }

  if (reelsMount) {
    mountMediaCarousel({
      mount: reelsMount,
      items: videos,
      resolveHref: hrefFor,
      label: "Team DSR live event video reels",
      onOpen: (list, idx, trigger) => lightbox.open(list, idx, trigger),
    });
  }
}

function initPortfolioPage() {
  const root = document.querySelector(".port-page") || document;

  mountPageBanner(root, portfolioPage.banner);
  mountFullGallery(root);
  mountGrid(root);

  root.querySelectorAll("[data-icon]").forEach((el) => {
    const svg = icon(el.getAttribute("data-icon"));
    if (svg) el.innerHTML = svg;
  });
  root.querySelectorAll("[data-port-href]").forEach((el) => {
    el.setAttribute("href", hrefFor(el.getAttribute("data-port-href")));
  });
  initReveal(root);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPortfolioPage);
} else {
  initPortfolioPage();
}

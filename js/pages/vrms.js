import {
  vrmsAudience,
  vrmsFlow,
  vrmsIntro,
  vrmsMosaic,
} from "../data/vrms.js";
import { icon } from "../utils/icons.js";
import { initReveal } from "../utils/reveal.js";
import { mountPageBanner } from "../utils/page-banner.js";
import { resolveSitePath } from "../utils/site-root.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bitHtml(tile, extraClass = "") {
  const kicker = tile.kicker
    ? `<p class="vrms-bit__kicker">${escapeHtml(tile.kicker)}</p>`
    : "";
  const text = tile.text
    ? `<p class="vrms-bit__text">${escapeHtml(tile.text)}</p>`
    : "";
  const items = tile.items
    ? `<div class="vrms-bit__items">${tile.items
        .map(
          (item) => `
        <div class="vrms-bit__item">
          <p class="vrms-bit__name">${escapeHtml(item.title)}</p>
          <p class="vrms-bit__text">${escapeHtml(item.text)}</p>
        </div>`
        )
        .join("")}</div>`
    : "";
  const media = tile.image
    ? `<img
        class="vrms-bit__img"
        src="${escapeHtml(resolveSitePath(tile.image))}"
        alt="${escapeHtml(tile.imageAlt || "")}"
        width="360"
        height="280"
        decoding="async"
        loading="lazy"
      />`
    : "";

  return `
    <article class="vrms-bit vrms-bit--${escapeHtml(tile.id)} vrms-bit--${escapeHtml(tile.tone)}${tile.cut ? ` mod--cut-${escapeHtml(tile.cut)}` : ""}${extraClass ? ` ${extraClass}` : ""}" data-reveal>
      <header class="vrms-bit__head">
        <span class="td-icon" aria-hidden="true">${icon(tile.icon)}</span>
        <div>
          <h3 class="vrms-bit__title">${escapeHtml(tile.title)}</h3>
          ${kicker}
        </div>
      </header>
      ${text}
      ${items}
      ${media}
    </article>
  `;
}

function renderMosaic(root) {
  if (!root) return;
  const { photo, tiles } = vrmsMosaic;

  root.innerHTML = `
    <div class="vrms-mosaic__col vrms-mosaic__col--tiles">
      ${bitHtml(tiles.reg)}
      ${bitHtml(tiles.scan)}
      ${bitHtml(tiles.kiosk)}
      ${bitHtml(tiles.badge)}
    </div>
    <figure class="vrms-photo mod--cut-tr" data-reveal>
      <img
        src="${escapeHtml(resolveSitePath(photo.src))}"
        alt="${escapeHtml(photo.alt)}"
        width="1200"
        height="440"
        decoding="async"
      />
      <figcaption>${escapeHtml(photo.caption)}</figcaption>
      ${bitHtml(tiles.b2b, "vrms-bit--on-photo")}
    </figure>
    <div class="vrms-mosaic__col vrms-mosaic__col--side">
      ${bitHtml(tiles.access)}
      <div class="vrms-pair vrms-pair--split-a mod--cut-tr">
        ${bitHtml(tiles.face)}
        ${bitHtml(tiles.pay)}
      </div>
      <div class="vrms-pair vrms-pair--split-b mod--cut-bl">
        ${bitHtml(tiles.notify)}
        ${bitHtml(tiles.search)}
      </div>
    </div>
  `;
}

function renderFlow(root) {
  if (!root) return;
  root.innerHTML = `
    <header class="vrms-section-head" data-reveal>
      <p class="vrms-page__marker">
        <span class="vrms-page__marker-label">${escapeHtml(vrmsFlow.marker)}</span>
      </p>
      <h2 id="vrms-flow-title" class="vrms-section-head__title td-display">${escapeHtml(vrmsFlow.title)}</h2>
      <p class="vrms-section-head__text">${escapeHtml(vrmsFlow.text)}</p>
    </header>
    <ol class="vrms-flow__list">
      ${vrmsFlow.steps
        .map(
          (step, index) => `
        <li class="vrms-flow__step" data-reveal>
          <span class="vrms-flow__num" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
          <span class="td-icon" aria-hidden="true">${icon(step.icon)}</span>
          <div>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.text)}</p>
          </div>
        </li>`
        )
        .join("")}
    </ol>
  `;
}

function renderAudience(root) {
  if (!root) return;
  root.innerHTML = `
    <header class="vrms-section-head" data-reveal>
      <p class="vrms-page__marker">
        <span class="vrms-page__marker-label">${escapeHtml(vrmsAudience.marker)}</span>
      </p>
      <h2 id="vrms-audience-title" class="vrms-section-head__title td-display">${escapeHtml(vrmsAudience.title)}</h2>
    </header>
    <div class="vrms-audience__grid">
      ${vrmsAudience.items
        .map(
          (item) => `
        <article class="vrms-audience__card" data-reveal>
          <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.text)}</p>
        </article>`
        )
        .join("")}
    </div>
  `;
}

function initVrms() {
  const page = document.querySelector(".vrms-page");
  if (!page) return;

  mountPageBanner(page, vrmsIntro.banner);
  renderMosaic(page.querySelector("[data-vrms-mosaic]"));
  renderFlow(page.querySelector("[data-vrms-flow]"));
  renderAudience(page.querySelector("[data-vrms-audience]"));
  initReveal(page);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initVrms);
} else {
  initVrms();
}

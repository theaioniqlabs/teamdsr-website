import {
  capabilityGroups,
  expoErpIntro,
  expoHelps,
  expoMedia,
  expoModules,
  expoUsers,
} from "../data/expo-erp.js";
import { icon } from "../utils/icons.js";
import { initReveal } from "../utils/reveal.js";
import { resolveSitePath } from "../utils/site-root.js";
import { mountPageBanner } from "../utils/page-banner.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderItems(items) {
  return items
    .map((item) => {
      if (typeof item === "string") {
        return `<li>${escapeHtml(item)}</li>`;
      }
      const children = (item.children || [])
        .map((child) => `<li>${escapeHtml(child)}</li>`)
        .join("");
      return `
        <li class="expo-card__group">
          <span class="expo-card__group-label">${escapeHtml(item.label)}</span>
          <ul>${children}</ul>
        </li>
      `;
    })
    .join("");
}

function renderMosaic(root) {
  if (!root) return;
  root.innerHTML = capabilityGroups
    .map(
      (group) => `
      <article class="expo-tile expo-tile--${escapeHtml(group.id)} mod--cut-${escapeHtml(group.cut)}" data-reveal>
        <header class="expo-tile__head">
          <span class="td-icon" aria-hidden="true">${icon(group.icon)}</span>
          <h3 class="expo-tile__title">${escapeHtml(group.title)}</h3>
        </header>
        <ul class="expo-tile__list">${renderItems(group.items)}</ul>
      </article>
    `
    )
    .join("");
}

function renderUsers(root) {
  if (!root) return;
  root.innerHTML = expoUsers
    .map(
      (user) => `
      <article class="expo-user" data-reveal>
        <span class="td-icon" aria-hidden="true">${icon(user.icon)}</span>
        <h3>${escapeHtml(user.title)}</h3>
        <p>${escapeHtml(user.text)}</p>
      </article>
    `
    )
    .join("");
}

function renderHelps(root) {
  if (!root) return;
  root.innerHTML = expoHelps
    .map(
      (item) => `
      <li class="expo-help" data-reveal>
        <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.text)}</p>
        </div>
      </li>
    `
    )
    .join("");
}

function renderFloor(root) {
  if (!root) return;
  const floor = expoMedia.floor;
  root.innerHTML = `
    <figure class="expo-floor__media mod--cut-tr" data-reveal>
      <img
        src="${escapeHtml(resolveSitePath(floor.image))}"
        alt="${escapeHtml(floor.imageAlt)}"
        width="960"
        height="640"
        decoding="async"
        loading="lazy"
      />
    </figure>
    <div class="expo-floor__copy" data-reveal>
      <p class="expo-page__marker">
        <span class="expo-page__marker-label">On the floor</span>
      </p>
      <h2 id="expo-floor-title" class="expo-section-head__title td-display">${escapeHtml(floor.title)}</h2>
      <p>${escapeHtml(floor.text)}</p>
    </div>
  `;
}

function moduleCardHtml(module) {
  const theme = escapeHtml(module.theme || "surface");
  const cut = escapeHtml(module.cut || "tr");
  const spanClass = module.span ? ` expo-card--span-${escapeHtml(module.span)}` : "";
  const hasGroups = (module.items || []).some((item) => typeof item !== "string");
  const listClass = hasGroups
    ? `expo-card__list expo-card__list--grouped expo-card__list--groups-${module.items.length}`
    : module.span === "wide" && module.items.length > 6
      ? "expo-card__list expo-card__list--cols"
      : module.span === "full"
        ? "expo-card__list expo-card__list--grid"
        : "expo-card__list";

  const lede = module.text
    ? `<p class="expo-card__lede">${escapeHtml(module.text)}</p>`
    : "";

  return `
    <article
      class="expo-card expo-card--module expo-card--theme-${theme}${spanClass} mod mod--cut-${cut}"
      id="module-${escapeHtml(module.number)}"
      data-reveal
    >
      <div class="expo-card__intro">
        <header class="expo-card__head">
          <span class="expo-card__num">${escapeHtml(module.number)}</span>
          <span class="td-icon" aria-hidden="true">${icon(module.icon)}</span>
        </header>
        <h3 class="expo-card__title">${escapeHtml(module.title)}</h3>
        ${lede}
      </div>
      <ul class="${listClass}">${renderItems(module.items)}</ul>
    </article>
  `;
}

function renderModulesBento(root) {
  if (!root) return;
  root.innerHTML = expoModules.map(moduleCardHtml).join("");
}

function scrollToHash() {
  const id = window.location.hash.replace("#", "");
  if (!id) return;
  const target = document.getElementById(id);
  if (target) target.scrollIntoView();
}

function initExpoErp() {
  const page = document.querySelector(".expo-page");
  if (page) mountPageBanner(page, expoErpIntro.banner);
  renderMosaic(document.querySelector("[data-expo-groups]"));
  renderUsers(document.querySelector("[data-expo-users]"));
  renderHelps(document.querySelector("[data-expo-helps]"));
  renderFloor(document.querySelector("[data-expo-floor]"));
  renderModulesBento(document.querySelector("[data-expo-modules]"));
  initReveal(page || document);
  scrollToHash();
  window.addEventListener("hashchange", scrollToHash);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initExpoErp);
} else {
  initExpoErp();
}

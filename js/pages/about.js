import { aboutContent } from "../data/about.js";
import { icon } from "../utils/icons.js";
import { initReveal } from "../utils/reveal.js";
import { resolveSitePath } from "../utils/site-root.js";
import { mountPageBanner } from "../utils/page-banner.js";

function hrefFor(path) {
  const value = String(path || "");
  if (!value || value.startsWith("#") || /^https?:/i.test(value) || value.startsWith("mailto:") || value.startsWith("tel:")) {
    return value;
  }
  const [pathname, query] = value.replace(/^\//, "").split("?");
  const resolved = resolveSitePath(pathname);
  return query ? `${resolved}${resolved.includes("?") ? "&" : "?"}${query}` : resolved;
}

function mountIcons(root) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    const svg = icon(el.getAttribute("data-icon"));
    if (svg) el.innerHTML = svg;
  });
}

function mountHrefs(root) {
  root.querySelectorAll("[data-about-href]").forEach((el) => {
    el.setAttribute("href", hrefFor(el.getAttribute("data-about-href")));
  });
}

function initAboutPage() {
  const root = document.querySelector(".about-page") || document;
  mountPageBanner(root, aboutContent.banner);
  const img = root.querySelector("[data-about-photo]");
  if (img && aboutContent.teamImage) {
    img.src = hrefFor(aboutContent.teamImage);
    if (aboutContent.teamAlt) img.alt = aboutContent.teamAlt;
  }
  mountIcons(root);
  mountHrefs(root);
  initReveal(root);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAboutPage);
} else {
  initAboutPage();
}

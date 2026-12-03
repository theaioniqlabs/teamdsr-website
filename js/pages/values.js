import { valuesPage } from "../data/values.js";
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

function initValuesPage() {
  const root = document.querySelector(".val-page") || document;
  mountPageBanner(root, valuesPage.banner);
  root.querySelectorAll("[data-icon]").forEach((el) => {
    const svg = icon(el.getAttribute("data-icon"));
    if (svg) el.innerHTML = svg;
  });
  root.querySelectorAll("[data-val-href]").forEach((el) => {
    el.setAttribute("href", hrefFor(el.getAttribute("data-val-href")));
  });
  initReveal(root);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initValuesPage);
} else {
  initValuesPage();
}

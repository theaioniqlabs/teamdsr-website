import { clientsPage, clientServices } from "../data/clients.js";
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

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const SERVICE_MAP = new Map(clientServices.map((s) => [s.id, s]));
const FILTER_SERVICES = clientServices.filter((s) => s.id !== "hardware");

function renderServiceIcon(serviceId) {
  const svc = SERVICE_MAP.get(serviceId);
  if (!svc) return "";
  const svg = icon(svc.icon);
  if (!svg) return "";
  const label = escapeHtml(svc.label);
  return `<span class="cli-slot__svc" title="${label}" aria-label="${label}">${svg}</span>`;
}

function renderSlot(slot, year) {
  const src = escapeHtml(hrefFor(slot.logo));
  const seqLabel = String(slot.seq).padStart(2, "0");
  const alt = escapeHtml(`Client logo ${seqLabel} from ${year}`);
  const services = (slot.services || []).map(renderServiceIcon).join("");
  const serviceNames = (slot.services || [])
    .map((id) => SERVICE_MAP.get(id)?.label)
    .filter(Boolean)
    .join(", ");

  return `<li class="cli-slot td-card-surface">
    <div class="cli-slot__media">
      <img
        class="cli-slot__logo"
        src="${src}"
        alt="${alt}"
        width="500"
        height="500"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div class="cli-slot__bar" title="${escapeHtml(serviceNames || "Client engagement")}" aria-label="${escapeHtml(serviceNames || "Client engagement")}">
      ${services}
    </div>
  </li>`;
}

function renderYearGroup(group, totalInYear) {
  const year = escapeHtml(group.year);
  const count = group.items.length;
  const countText =
    count === totalInYear
      ? `${count} ${count === 1 ? "client" : "clients"}`
      : `${count} of ${totalInYear} clients`;

  return `<section class="cli-year-group" aria-labelledby="cli-year-${year}">
    <header class="cli-year-head">
      <h3 id="cli-year-${year}" class="cli-year-badge mod mod--cut-tr">
        <span>${year}</span>
        <span class="cli-year-badge__arrow" aria-hidden="true">→</span>
      </h3>
      <span class="cli-year-rule" aria-hidden="true"></span>
      <span class="cli-year-count">${escapeHtml(countText)}</span>
    </header>
    <ol class="cli-grid">
      ${group.items.map((item) => renderSlot(item, group.year)).join("")}
    </ol>
  </section>`;
}

function filterYears(selectedYear, selectedService) {
  const years = clientsPage.years || [];
  const filtered = [];

  for (const group of years) {
    if (selectedYear !== "all" && String(group.year) !== String(selectedYear)) {
      continue;
    }
    const items =
      selectedService === "all"
        ? group.items
        : group.items.filter((item) => (item.services || []).includes(selectedService));

    if (!items.length) continue;
    filtered.push({
      year: group.year,
      totalInYear: group.items.length,
      items,
    });
  }

  return filtered;
}

function mountYearFilters(root, state, onChange) {
  const mount = root.querySelector("[data-clients-years]");
  if (!mount) return;

  const years = clientsPage.years || [];
  const totalCount = years.reduce((sum, y) => sum + y.items.length, 0);

  const buttons = [
    `<button type="button" class="cli-year-pill" data-year="all" aria-pressed="${state.year === "all" ? "true" : "false"}">
      <span>All Years</span>
      <span class="cli-year-pill__count">${totalCount}</span>
    </button>`,
    ...years.map(
      (y) => `<button type="button" class="cli-year-pill" data-year="${escapeHtml(y.year)}" aria-pressed="${String(state.year) === String(y.year) ? "true" : "false"}">
        <span>${escapeHtml(y.year)}</span>
        <span class="cli-year-pill__count">${y.items.length}</span>
      </button>`
    ),
  ];

  mount.setAttribute("role", "group");
  mount.setAttribute("aria-label", "Filter by year");
  mount.innerHTML = buttons.join("");

  mount.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-year]");
    if (!btn || !mount.contains(btn)) return;
    const next = btn.getAttribute("data-year") || "all";
    if (next === state.year) return;
    state.year = next;
    mount.querySelectorAll("[data-year]").forEach((el) => {
      el.setAttribute("aria-pressed", el === btn ? "true" : "false");
    });
    onChange();
  });
}

function mountServiceFilters(root, state, onChange) {
  const mount = root.querySelector("[data-clients-services]");
  if (!mount) return;

  const filters = [{ id: "all", label: "All Services", icon: "grid" }, ...FILTER_SERVICES];
  mount.setAttribute("role", "group");
  mount.setAttribute("aria-label", "Filter by service");
  mount.innerHTML = filters
    .map(
      (item) => `<button type="button" class="cli-svc-btn" data-service="${escapeHtml(item.id)}" aria-pressed="${state.service === item.id ? "true" : "false"}">
        <span class="cli-svc-btn__icon" aria-hidden="true">${icon(item.icon)}</span>
        <span>${escapeHtml(item.label)}</span>
      </button>`
    )
    .join("");

  mount.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-service]");
    if (!btn || !mount.contains(btn)) return;
    const next = btn.getAttribute("data-service") || "all";
    if (next === state.service) return;
    state.service = next;
    mount.querySelectorAll("[data-service]").forEach((el) => {
      el.setAttribute("aria-pressed", el === btn ? "true" : "false");
    });
    onChange();
  });
}

function mountTimeline(root, state) {
  const mount = root.querySelector("[data-clients-timeline]");
  const summaryEl = root.querySelector("[data-clients-summary]");
  if (!mount) return;

  const groups = filterYears(state.year, state.service);
  const visibleCount = groups.reduce((sum, g) => sum + g.items.length, 0);

  if (summaryEl) {
    const yearNote = state.year === "all" ? "2013–2025" : state.year;
    const svcLabel = state.service === "all" ? "" : ` · ${SERVICE_MAP.get(state.service)?.label || state.service}`;
    summaryEl.textContent = `${visibleCount} ${visibleCount === 1 ? "client" : "clients"} (${yearNote}${svcLabel})`;
  }

  if (!groups.length) {
    mount.innerHTML = `<p class="cli-empty">No client engagements match the selected filters.</p>`;
    return;
  }

  mount.innerHTML = groups.map((g) => renderYearGroup(g, g.totalInYear)).join("");
}

function initClientsPage() {
  const root = document.querySelector(".cli-page") || document;
  const state = { year: "all", service: "all" };

  mountPageBanner(root, clientsPage.banner);
  mountYearFilters(root, state, () => mountTimeline(root, state));
  mountServiceFilters(root, state, () => mountTimeline(root, state));
  mountTimeline(root, state);

  root.querySelectorAll("[data-icon]").forEach((el) => {
    const svg = icon(el.getAttribute("data-icon"));
    if (svg) el.innerHTML = svg;
  });
  root.querySelectorAll("[data-cli-href]").forEach((el) => {
    el.setAttribute("href", hrefFor(el.getAttribute("data-cli-href")));
  });
  initReveal(root);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initClientsPage);
} else {
  initClientsPage();
}

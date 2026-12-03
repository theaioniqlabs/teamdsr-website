import {
  getItemsWithChildren,
  isNavBuilt,
  contactInfo,
} from "../../js/data/navigation.js";
import { icon } from "../../js/utils/icons.js";
import { onEscape } from "../../js/utils/a11y.js";

const OPEN_DELAY = 120;
const CLOSE_DELAY = 180;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isDesktop() {
  return window.innerWidth >= 1024;
}

/**
 * @param {HTMLElement} root - mega menu mount (inside header mega slot)
 * @param {{ triggers: HTMLElement[] }} options
 */
export function initMegaMenu(root, { triggers }) {
  const menu = root.querySelector("[data-mega-menu]") || root;
  const scrim = root.querySelector("[data-mega-scrim]");
  const items = getItemsWithChildren();
  let openId = null;
  let removeEscape = null;
  let openTimer = 0;
  let closeTimer = 0;

  menu.hidden = false;
  if (scrim) scrim.hidden = false;
  menu.classList.add("mega-menu");
  menu.setAttribute("data-mega-menu", "");
  menu.innerHTML = "";

  items.forEach((item) => {
    const panel = document.createElement("div");
    panel.className = "mega-menu__panel";
    panel.id = `mega-panel-${item.id}`;
    panel.dataset.megaPanel = item.id;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", `${item.label} menu`);

    const parentBuilt = isNavBuilt(item);
    const featuredTag = parentBuilt ? "a" : "div";
    const featuredHref = parentBuilt ? ` href="${escapeHtml(item.href)}"` : "";
    const featuredDisabled = parentBuilt ? "" : ' aria-disabled="true"';

    const cards = item.children
      .map((child) => {
        const built = isNavBuilt(child);
        const tag = built ? "a" : "span";
        const href = built ? ` href="${escapeHtml(child.href)}"` : "";
        const stubClass = built ? "" : " mega-menu__card--stub";
        const disabled = built ? "" : ' aria-disabled="true"';
        return `
          <li>
            <${tag} class="mega-menu__card${stubClass}"${href}${disabled}>
              <span class="td-icon mega-menu__card-icon">${icon(child.icon)}</span>
              <span class="mega-menu__card-copy">
                <span class="mega-menu__label">${escapeHtml(child.label)}</span>
                ${
                  child.description
                    ? `<span class="mega-menu__desc">${escapeHtml(child.description)}</span>`
                    : ""
                }
              </span>
              <span class="mega-menu__card-arrow" aria-hidden="true">${icon("arrowRight")}</span>
            </${tag}>
          </li>
        `;
      })
      .join("");

    panel.innerHTML = `
      <div class="mega-menu__body">
        <${featuredTag} class="mega-menu__featured mod mod--cut-tr${parentBuilt ? "" : " mega-menu__featured--stub"}"${featuredHref}${featuredDisabled}>
          <span class="td-icon mega-menu__featured-icon">${icon(item.icon)}</span>
          <p class="mega-menu__featured-kicker">${escapeHtml(item.label)}</p>
          <p class="mega-menu__featured-title">${escapeHtml(item.pitch || item.label)}</p>
          <span class="mega-menu__featured-cta">View all <span aria-hidden="true">→</span></span>
        </${featuredTag}>
        <ul class="mega-menu__grid" data-count="${item.children.length}">
          ${cards}
        </ul>
      </div>
      <div class="mega-menu__strip">
        <a class="mega-menu__strip-link" href="${escapeHtml(contactInfo.phoneHref)}">
          <span class="td-icon mega-menu__strip-icon">${icon("phone")}</span>
          <span>${escapeHtml(contactInfo.phone)}</span>
        </a>
        <a class="mega-menu__strip-link" href="${escapeHtml(contactInfo.emailHref)}">
          <span class="td-icon mega-menu__strip-icon">${icon("mail")}</span>
          <span>${escapeHtml(contactInfo.email)}</span>
        </a>
      </div>
    `;

    menu.appendChild(panel);
  });

  function clearTimers() {
    window.clearTimeout(openTimer);
    window.clearTimeout(closeTimer);
    openTimer = 0;
    closeTimer = 0;
  }

  function setTriggerState(id, expanded) {
    triggers.forEach((btn) => {
      const match = btn.dataset.megaTrigger === id;
      btn.setAttribute("aria-expanded", match && expanded ? "true" : "false");
    });
  }

  function setScrim(on) {
    scrim?.classList.toggle("is-open", on);
    scrim?.setAttribute("aria-hidden", on ? "false" : "true");
    document.querySelector("[data-header]")?.classList.toggle("is-mega-open", on);
  }

  function close() {
    clearTimers();
    openId = null;
    menu.querySelectorAll("[data-mega-panel]").forEach((panel) => {
      panel.classList.remove("is-open");
    });
    setTriggerState(null, false);
    setScrim(false);
    if (removeEscape) {
      removeEscape();
      removeEscape = null;
    }
  }

  function open(id, { focusFirst = false } = {}) {
    clearTimers();
    openId = id;
    menu.querySelectorAll("[data-mega-panel]").forEach((panel) => {
      panel.classList.toggle("is-open", panel.dataset.megaPanel === id);
    });
    setTriggerState(id, true);
    setScrim(true);
    if (removeEscape) removeEscape();
    removeEscape = onEscape(close);

    if (focusFirst) {
      const panel = menu.querySelector(`[data-mega-panel="${id}"]`);
      const first = panel?.querySelector("a[href]");
      first?.focus();
    }
  }

  function scheduleOpen(id) {
    if (!isDesktop()) return;
    window.clearTimeout(closeTimer);
    closeTimer = 0;
    if (openId === id) return;
    window.clearTimeout(openTimer);
    const delay = prefersReducedMotion() ? 0 : OPEN_DELAY;
    openTimer = window.setTimeout(() => open(id), delay);
  }

  function scheduleClose() {
    if (!isDesktop()) return;
    window.clearTimeout(openTimer);
    openTimer = 0;
    window.clearTimeout(closeTimer);
    const delay = prefersReducedMotion() ? 0 : CLOSE_DELAY;
    closeTimer = window.setTimeout(close, delay);
  }

  function movingInto(event, nodes) {
    const next = event.relatedTarget;
    if (!(next instanceof Node)) return false;
    return nodes.some((node) => node.contains(next));
  }

  triggers.forEach((btn) => {
    const id = btn.dataset.megaTrigger;

    btn.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        btn.dataset.keyboardActivate = "1";
      }
    });

    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!isDesktop()) return;
      const keyboard = btn.dataset.keyboardActivate === "1";
      delete btn.dataset.keyboardActivate;
      if (openId === id) close();
      else open(id, { focusFirst: keyboard });
    });

    btn.addEventListener("mouseenter", () => scheduleOpen(id));
    btn.addEventListener("mouseleave", (event) => {
      if (movingInto(event, [menu])) return;
      scheduleClose();
    });

    btn.addEventListener("focus", () => {
      if (!isDesktop()) return;
      if (openId && openId !== id) scheduleOpen(id);
    });
  });

  menu.addEventListener("mouseenter", () => {
    window.clearTimeout(closeTimer);
    closeTimer = 0;
  });

  menu.addEventListener("mouseleave", (event) => {
    if (movingInto(event, triggers)) return;
    scheduleClose();
  });

  scrim?.addEventListener("click", close);
  scrim?.addEventListener("mouseenter", scheduleClose);

  document.addEventListener("click", (event) => {
    if (!openId) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (menu.contains(target)) return;
    if (triggers.some((btn) => btn.contains(target))) return;
    close();
  });

  window.addEventListener("resize", () => {
    if (!isDesktop()) close();
  });

  return { open, close, getOpenId: () => openId };
}

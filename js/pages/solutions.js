import { pages, solutionsHub } from "../data/solutions.js";
import { icon } from "../utils/icons.js";
import { initReveal } from "../utils/reveal.js";
import { resolveSitePath } from "../utils/site-root.js";
import { bannerFromPage, mountPageBanner } from "../utils/page-banner.js";

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function padIndex(index) {
  return String(index + 1).padStart(2, "0");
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

function renderCrumbs(items) {
  return `
    <nav class="sol-disp-crumb" aria-label="Breadcrumb">
      <ol>
        ${items
          .map((item) => {
            const inner = item.href
              ? `<a href="${escapeHtml(hrefFor(item.href))}">${escapeHtml(item.label)}</a>`
              : `<span aria-current="page">${escapeHtml(item.label)}</span>`;
            return `<li>${inner}</li>`;
          })
          .join("")}
      </ol>
    </nav>
  `;
}

function renderDispBtn(cta, variant = "primary") {
  if (!cta?.href || !cta.label) return "";
  return `<a class="sol-disp-btn sol-disp-btn--${escapeHtml(variant)}" href="${escapeHtml(hrefFor(cta.href))}">${escapeHtml(cta.label)}</a>`;
}

function renderDispMedia(item, extraClass = "") {
  const cut = "mod mod--cut-tr";
  if (item.image) {
    const fit = item.imageFit === "contain" ? "sol-disp-media--contain" : "";
    return `
      <figure class="sol-disp-media ${cut} ${extraClass} ${fit}" data-reveal>
        <img
          src="${escapeHtml(resolveSitePath(item.image))}"
          alt="${escapeHtml(item.imageAlt || item.title)}"
          width="960"
          height="640"
          decoding="async"
          loading="lazy"
        />
      </figure>
    `;
  }

  return `
    <figure class="sol-disp-media sol-disp-media--empty ${cut} ${extraClass}" data-reveal>
      <span>${escapeHtml(item.title)}</span>
    </figure>
  `;
}

function renderIntro(page, options = {}) {
  const stack = (page.title || [])
    .map((line) => `<span class="sol-page__title-line">${escapeHtml(line)}</span>`)
    .join("");
  const kicker = page.kicker
    ? `<p class="sol-page__kicker">${escapeHtml(page.kicker)}</p>`
    : "";
  const body = page.body
    ? `<p class="sol-page__body">${escapeHtml(page.body)}</p>`
    : "";
  const split = options.split ? " sol-intro--split" : "";

  const aside = kicker || body
    ? `<div class="sol-intro__aside">${kicker}${body}</div>`
    : "";

  return `
    <header class="sol-intro${split}" data-reveal>
      <p class="sol-page__marker">
        <span class="sol-page__marker-label">${escapeHtml(page.markerLabel)}</span>
      </p>
      <h1 class="sol-page__title">
        <span class="sol-page__title-stack">${stack}</span>
      </h1>
      ${aside}
    </header>
  `;
}

function renderEnquiry(compact = false) {
  return `
    <section class="sol-enquiry${compact ? " sol-enquiry--compact" : ""}" aria-labelledby="sol-enquiry-title">
      <div class="sol-enquiry__band mod mod--xl mod--cut-bl" data-reveal>
        <div>
          <p class="sol-enquiry__marker">Contact</p>
          <h2 id="sol-enquiry-title" class="td-display">Ready to plan the next show?</h2>
          <p>Tell us about your exhibition, event, or technology need.</p>
        </div>
        <a class="sol-enquiry__btn" href="/contact">Send enquiry</a>
      </div>
    </section>
  `;
}

function renderDetailHead(card, index, prefix) {
  return `
    <header class="sol-detail__head" data-reveal>
      <p class="sol-detail__index">${padIndex(index)}</p>
      <span class="td-icon sol-detail__icon" aria-hidden="true">${icon(card.icon)}</span>
      <div class="sol-detail__copy">
        <h2 id="${escapeHtml(prefix)}-${escapeHtml(card.slot)}-title" class="sol-detail__title">${escapeHtml(card.title)}</h2>
        <p class="sol-detail__lede">${escapeHtml(card.lede)}</p>
      </div>
    </header>
  `;
}

function renderDetailMedia(card) {
  const cut = `mod mod--cut-${escapeHtml(card.cut || "tr")}`;
  if (card.image) {
    return `
      <figure class="sol-detail__media ${cut}" data-reveal>
        <img
          src="${escapeHtml(resolveSitePath(card.image))}"
          alt="${escapeHtml(card.imageAlt || card.title)}"
          width="960"
          height="720"
          decoding="async"
        />
      </figure>
    `;
  }

  return `
    <figure class="sol-detail__media sol-detail__media--empty ${cut}" data-reveal>
      <span class="sol-detail__media-label">${escapeHtml(card.title)}</span>
    </figure>
  `;
}

function renderPreEventItems(card) {
  return `
    <ol class="sol-detail__index-list">
      ${card.items
        .map(
          (item, itemIndex) => `
            <li class="sol-detail__index-row" data-reveal>
              <span class="sol-detail__step-num">${padIndex(itemIndex)}</span>
              <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
              <div class="sol-detail__item-copy">
                <h3 class="sol-detail__item-title">${escapeHtml(item.title)}</h3>
                ${item.text ? `<p class="sol-detail__item-text">${escapeHtml(item.text)}</p>` : ""}
              </div>
            </li>
          `
        )
        .join("")}
    </ol>
  `;
}

function renderDetailSection(card, index, prefix) {
  const layout = card.layout || "stack";
  const panel = layout === "process" || layout === "strip";
  const mediaSide = card.media === "end" ? "end" : "start";
  const cut = panel ? ` mod mod--xl mod--cut-${escapeHtml(card.cut)}` : "";
  const body = card.body ? `<p class="sol-detail__body">${escapeHtml(card.body)}</p>` : "";
  return `
    <section class="sol-detail sol-detail--${escapeHtml(card.tone)} sol-detail--${escapeHtml(layout)} sol-detail--media-${mediaSide}${cut}" id="${escapeHtml(prefix)}-${escapeHtml(card.slot)}" aria-labelledby="${escapeHtml(prefix)}-${escapeHtml(card.slot)}-title">
      ${renderDetailHead(card, index, prefix)}
      ${renderDetailMedia(card)}
      <div class="sol-detail__copyblock">
        ${body}
        ${renderPreEventItems(card)}
      </div>
    </section>
  `;
}

function renderAreaIndex(cards, prefix, label) {
  return `
    <nav class="sol-index" aria-label="${escapeHtml(label)}">
      <ol class="sol-index__list">
        ${cards
          .map(
            (card, index) => `
              <li>
                <a class="sol-index__link" href="#${escapeHtml(prefix)}-${escapeHtml(card.slot)}">
                  <span class="sol-index__num">${padIndex(index)}</span>
                  <span class="sol-index__label">${escapeHtml(card.title)}</span>
                </a>
              </li>
            `
          )
          .join("")}
      </ol>
    </nav>
  `;
}

function renderPreEvent(page) {
  const details = `
    <div class="sol-details">
      ${page.cards.map((card, index) => renderDetailSection(card, index, "pre")).join("")}
    </div>
  `;

  return `${renderIntro(page, { split: true })}${renderAreaIndex(page.cards, "pre", "Areas")}${details}${renderEnquiry(true)}`;
}

function renderExhibitions(page) {
  const formats = `
    <ul class="sol-formats" data-reveal aria-label="Event formats">
      ${page.formats.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
    </ul>
  `;
  const details = `
    <div class="sol-details">
      ${page.cards.map((card, index) => renderDetailSection(card, index, "exh")).join("")}
    </div>
  `;
  return `${renderIntro(page, { split: true })}${formats}${renderAreaIndex(page.cards, "exh", "Services")}${details}${renderEnquiry(true)}`;
}

function renderDisplay(page) {
  const hero = `
    <header class="sol-disp-hero" data-reveal>
      ${renderCrumbs(page.crumb)}
      <h1 class="sol-disp-hero__title">${escapeHtml(page.title)}</h1>
      <div class="sol-disp-hero__copy">
        <p>${escapeHtml(page.body)}</p>
        <p class="sol-disp-hero__tagline">${escapeHtml(page.tagline)}</p>
        ${renderDispBtn(page.heroCta, "primary")}
      </div>
    </header>
  `;

  const range = page.range;
  const rangeGrid = `
    <section class="sol-disp-section" id="disp-range" aria-labelledby="disp-range-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(range.eyebrow)}</p>
        <h2 id="disp-range-title">${escapeHtml(range.title)}</h2>
        <p>${escapeHtml(range.body)}</p>
      </header>
      <div class="sol-disp-range mod mod--cut-tr" data-stagger role="list">
        ${range.items
          .map(
            (item, index) => `
          <article
            class="sol-disp-eq__card sol-disp-eq__card--${escapeHtml(item.tone || "muted")}${index === 0 ? " sol-disp-eq__card--feature" : ""}"
            data-reveal
            role="listitem"
          >
            <span class="td-icon sol-disp-eq__icon" aria-hidden="true">${icon(item.icon)}</span>
            <p class="sol-disp-eq__num">${padIndex(index)}</p>
            <h3 class="sol-disp-eq__title">${escapeHtml(item.title)}</h3>
            <p class="sol-disp-eq__text">${escapeHtml(item.text)}</p>
            <a class="sol-disp-eq__link" href="${escapeHtml(hrefFor("/contact"))}">Enquire</a>
          </article>
        `
          )
          .join("")}
        <aside class="sol-disp-range__aside" data-reveal role="listitem">
          <p>${escapeHtml(range.aside[0])}</p>
          <p>${escapeHtml(range.aside[1])}</p>
        </aside>
      </div>
      <p class="sol-disp-note" data-reveal>${escapeHtml(range.note)}</p>
    </section>
  `;

  const setup = page.setup;
  const setupSection = `
    <section class="sol-disp-section sol-disp-setup" id="disp-setup" aria-labelledby="disp-setup-title">
      ${renderDispMedia(setup, "sol-disp-setup__media")}
      <div class="sol-disp-setup__copy" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(setup.eyebrow)}</p>
        <h2 id="disp-setup-title">${escapeHtml(setup.title)}</h2>
        <p>${escapeHtml(setup.body)}</p>
        <ul class="sol-disp-points">
          ${setup.points
            .map(
              (point) => `
            <li>
              <span class="td-icon" aria-hidden="true">${icon(point.icon)}</span>
              <div>
                <h3>${escapeHtml(point.title)}</h3>
                <p>${escapeHtml(point.text)}</p>
              </div>
            </li>
          `
            )
            .join("")}
        </ul>
        ${renderDispBtn(setup.cta, "primary")}
      </div>
    </section>
  `;

  const cases = page.cases;
  const casesSection = `
    <section class="sol-disp-section" id="disp-cases" aria-labelledby="disp-cases-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(cases.eyebrow)}</p>
        <h2 id="disp-cases-title">${escapeHtml(cases.title)}</h2>
        <p>${escapeHtml(cases.body)}</p>
      </header>
      <ul class="sol-disp-cases" data-stagger>
        ${cases.items
          .map(
            (item) => `
          <li>
            <article class="sol-disp-case" data-reveal>
              ${renderDispMedia(item)}
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.text)}</p>
            </article>
          </li>
        `
          )
          .join("")}
      </ul>
      <div class="sol-disp-section__cta" data-reveal>${renderDispBtn(cases.cta, "primary")}</div>
    </section>
  `;

  const process = page.process;
  const processSection = `
    <section class="sol-disp-section" id="disp-process" aria-labelledby="disp-process-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(process.eyebrow)}</p>
        <h2 id="disp-process-title">${escapeHtml(process.title)}</h2>
        <p>${escapeHtml(process.body)}</p>
      </header>
      <ol class="sol-disp-steps" data-stagger>
        ${process.steps
          .map(
            (step, index) => `
          <li class="sol-disp-step" data-reveal>
            <p class="sol-disp-step__num">${padIndex(index)}</p>
            <span class="td-icon" aria-hidden="true">${icon(step.icon)}</span>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.text)}</p>
          </li>
        `
          )
          .join("")}
      </ol>
    </section>
  `;

  const why = page.why;
  const whySection = `
    <section class="sol-disp-section" id="disp-why" aria-labelledby="disp-why-title">
      <header class="sol-disp-head" data-reveal>
        <h2 id="disp-why-title">${escapeHtml(why.title)}</h2>
        <p>${escapeHtml(why.body)}</p>
      </header>
      <ul class="sol-disp-why" data-stagger>
        ${why.items
          .map(
            (item) => `
          <li data-reveal>
            <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
            <div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.text)}</p>
            </div>
          </li>
        `
          )
          .join("")}
      </ul>
    </section>
  `;

  const cta = page.cta;
  const ctaSection = `
    <section class="sol-disp-cta" id="disp-cta" aria-labelledby="disp-cta-title" data-reveal>
      <p class="sol-disp-eyebrow sol-disp-eyebrow--on-dark">${escapeHtml(cta.eyebrow)}</p>
      <h2 id="disp-cta-title">${escapeHtml(cta.title)}</h2>
      <p>${escapeHtml(cta.body)}</p>
      <div class="sol-disp-cta__actions">
        ${renderDispBtn(cta.primary, "primary")}
        ${renderDispBtn(cta.secondary, "ghost")}
      </div>
    </section>
  `;

  return `<div class="sol-disp">${hero}${rangeGrid}${setupSection}${casesSection}${processSection}${whySection}${ctaSection}</div>`;
}

function renderItLink(cta, onDark = false) {
  if (!cta?.href || !cta.label) return "";
  const dark = onDark ? " sol-it-card__link--on-dark" : "";
  return `
    <a class="sol-it-card__link${dark}" href="${escapeHtml(hrefFor(cta.href))}">
      ${escapeHtml(cta.label)}
      <span aria-hidden="true">${icon("arrowRight")}</span>
    </a>
  `;
}

function renderItCard(card) {
  if (!card) return "";
  const onDark = card.tone === "red" || card.tone === "charcoal";
  return `
    <article class="sol-it-card sol-it-card--${escapeHtml(card.tone)} sol-it-card--${escapeHtml(card.id)}" data-reveal>
      <span class="td-icon" aria-hidden="true">${icon(card.icon)}</span>
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(card.text)}</p>
      ${renderItLink(card.cta, onDark)}
    </article>
  `;
}

function renderIt(page) {
  const cards = page.work.cards;
  const visual = page.work.visual;
  const practice = page.practice;
  const process = page.process;
  const support = page.support;
  const why = page.why;
  const cta = page.cta;

  const hero = `
    <header class="sol-disp-hero sol-it-hero" data-reveal>
      ${renderCrumbs(page.crumb)}
      <div class="sol-it-hero__main">
        <h1 class="sol-disp-hero__title">${escapeHtml(page.title)}</h1>
        <p>${escapeHtml(page.body)}</p>
      </div>
      <p class="sol-it-hero__aside">${escapeHtml(page.tagline)}</p>
    </header>
  `;

  const workSection = `
    <section class="sol-disp-section" id="it-work" aria-labelledby="it-work-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(page.work.eyebrow)}</p>
        <h2 id="it-work-title">${escapeHtml(page.work.title)}</h2>
        <p>${escapeHtml(page.work.body)}</p>
      </header>
      <div class="sol-it-grid" data-stagger>
        ${renderItCard(cards.app)}
        <figure class="sol-it-visual mod mod--cut-tr" data-reveal>
          <img
            src="${escapeHtml(resolveSitePath(visual.image))}"
            alt="${escapeHtml(visual.imageAlt)}"
            width="960"
            height="640"
            decoding="async"
            loading="lazy"
          />
        </figure>
        ${renderItCard(cards.erp)}
        ${renderItCard(cards.host)}
        ${renderItCard(cards.web)}
        ${renderItCard(cards.live)}
        ${renderItCard(cards.custom)}
      </div>
    </section>
  `;

  const practiceSection = `
    <section class="sol-disp-section sol-disp-setup" id="it-practice" aria-labelledby="it-practice-title">
      ${renderDispMedia(practice, "sol-disp-setup__media")}
      <div class="sol-disp-setup__copy" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(practice.eyebrow)}</p>
        <h2 id="it-practice-title">${escapeHtml(practice.title)}</h2>
        <p>${escapeHtml(practice.body)}</p>
        <ul class="sol-disp-points">
          ${practice.points
            .map(
              (point) => `
            <li>
              <span class="td-icon" aria-hidden="true">${icon(point.icon)}</span>
              <div>
                <h3>${escapeHtml(point.title)}</h3>
                <p>${escapeHtml(point.text)}</p>
              </div>
            </li>
          `
            )
            .join("")}
        </ul>
      </div>
    </section>
  `;

  const processSection = `
    <section class="sol-disp-section" id="it-process" aria-labelledby="it-process-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(process.eyebrow)}</p>
        <h2 id="it-process-title">${escapeHtml(process.title)}</h2>
        <p>${escapeHtml(process.body)}</p>
      </header>
      <ol class="sol-disp-steps sol-it-steps" data-stagger>
        ${process.steps
          .map(
            (step, index) => `
          <li class="sol-disp-step" data-reveal>
            <p class="sol-disp-step__num">${padIndex(index)}</p>
            <span class="td-icon" aria-hidden="true">${icon(step.icon)}</span>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.text)}</p>
          </li>
        `
          )
          .join("")}
      </ol>
    </section>
  `;

  const supportSection = `
    <section class="sol-disp-section" id="it-support" aria-labelledby="it-support-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(support.eyebrow)}</p>
        <h2 id="it-support-title">${escapeHtml(support.title)}</h2>
        <p>${escapeHtml(support.body)}</p>
      </header>
      <ul class="sol-disp-cases sol-it-apps" data-stagger>
        ${support.items
          .map(
            (item) => `
          <li>
            <article class="sol-disp-case${item.image ? "" : " sol-it-app--plain"}" data-reveal>
              ${item.image ? renderDispMedia({ ...item, imageFit: "contain" }) : ""}
              ${item.image ? "" : `<span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>`}
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.text)}</p>
            </article>
          </li>
        `
          )
          .join("")}
      </ul>
    </section>
  `;

  const whySection = `
    <section class="sol-disp-section" id="it-why" aria-labelledby="it-why-title">
      <header class="sol-disp-head" data-reveal>
        <h2 id="it-why-title">${escapeHtml(why.title)}</h2>
        <p>${escapeHtml(why.body)}</p>
      </header>
      <ul class="sol-disp-why" data-stagger>
        ${why.items
          .map(
            (item) => `
          <li data-reveal>
            <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
            <div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.text)}</p>
            </div>
          </li>
        `
          )
          .join("")}
      </ul>
    </section>
  `;

  const ctaSection = `
    <section class="sol-disp-cta" id="it-cta" aria-labelledby="it-cta-title" data-reveal>
      <p class="sol-disp-eyebrow sol-disp-eyebrow--on-dark">${escapeHtml(cta.eyebrow)}</p>
      <h2 id="it-cta-title">${escapeHtml(cta.title)}</h2>
      <p>${escapeHtml(cta.body)}</p>
      <div class="sol-disp-cta__actions">
        ${renderDispBtn(cta.primary, "primary")}
        ${renderDispBtn(cta.secondary, "ghost")}
      </div>
    </section>
  `;

  return `<div class="sol-disp sol-it-page">${hero}${workSection}${practiceSection}${processSection}${supportSection}${whySection}${ctaSection}</div>`;
}

function renderBrandMedia(item, extraClass = "") {
  const cut = "mod mod--cut-tr";
  if (item.image) {
    return renderDispMedia(item, extraClass);
  }

  return `
    <figure class="sol-disp-media sol-disp-media--empty sol-brand-ph ${cut} ${extraClass}" data-reveal>
      <span class="sol-brand-ph__inner">
        ${item.icon ? `<span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>` : ""}
        <span>${escapeHtml(item.title)}</span>
      </span>
    </figure>
  `;
}

function renderBranding(page) {
  const practices = page.practices;
  const approach = page.approach;
  const applications = page.applications;
  const process = page.process;
  const why = page.why;
  const cta = page.cta;

  const hero = `
    <header class="sol-disp-hero sol-it-hero sol-brand-hero" data-reveal>
      ${renderCrumbs(page.crumb)}
      <div class="sol-it-hero__main">
        <h1 class="sol-disp-hero__title">
          <span class="sol-page__title-stack">
            <span class="sol-page__title-line">Branding &amp;</span>
            <span class="sol-page__title-line">Communications</span>
          </span>
        </h1>
        <p>${escapeHtml(page.body)}</p>
        ${renderDispBtn(page.heroCta, "primary")}
      </div>
      <p class="sol-it-hero__aside">${escapeHtml(page.tagline)}</p>
    </header>
  `;

  const practicesSection = `
    <section class="sol-disp-section" id="brand-practices" aria-labelledby="brand-practices-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(practices.eyebrow)}</p>
        <h2 id="brand-practices-title">${escapeHtml(practices.title)}</h2>
        <p>${escapeHtml(practices.body)}</p>
      </header>
      <ul class="sol-brand-practices" data-stagger>
        ${practices.items
          .map(
            (item, index) => `
          <li>
            <article class="sol-brand-practice" data-reveal>
              ${renderBrandMedia(item)}
              <p class="sol-disp-eq__num">${padIndex(index)}</p>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.text)}</p>
            </article>
          </li>
        `
          )
          .join("")}
      </ul>
      <aside class="sol-brand-punch mod mod--cut-tr" data-reveal>
        <p>${escapeHtml(practices.aside[0])}</p>
        <p>${escapeHtml(practices.aside[1])}</p>
      </aside>
    </section>
  `;

  const approachSection = `
    <section class="sol-disp-section sol-disp-setup" id="brand-approach" aria-labelledby="brand-approach-title">
      ${renderBrandMedia({ ...approach, title: approach.mediaTitle || approach.title }, "sol-disp-setup__media")}
      <div class="sol-disp-setup__copy" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(approach.eyebrow)}</p>
        <h2 id="brand-approach-title">${escapeHtml(approach.title)}</h2>
        <p>${escapeHtml(approach.body)}</p>
        <ul class="sol-disp-points">
          ${approach.points
            .map(
              (point) => `
            <li>
              <span class="td-icon" aria-hidden="true">${icon(point.icon)}</span>
              <div>
                <h3>${escapeHtml(point.title)}</h3>
                <p>${escapeHtml(point.text)}</p>
              </div>
            </li>
          `
            )
            .join("")}
        </ul>
        ${renderDispBtn(approach.cta, "primary")}
      </div>
    </section>
  `;

  const applicationsSection = `
    <section class="sol-disp-section" id="brand-applications" aria-labelledby="brand-applications-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(applications.eyebrow)}</p>
        <h2 id="brand-applications-title">${escapeHtml(applications.title)}</h2>
        <p>${escapeHtml(applications.body)}</p>
      </header>
      <ul class="sol-disp-cases" data-stagger>
        ${applications.items
          .map(
            (item) => `
          <li>
            <article class="sol-disp-case" data-reveal>
              ${renderBrandMedia(item)}
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.text)}</p>
            </article>
          </li>
        `
          )
          .join("")}
      </ul>
      <div class="sol-disp-section__cta" data-reveal>${renderDispBtn(applications.cta, "primary")}</div>
    </section>
  `;

  const processSection = `
    <section class="sol-disp-section" id="brand-process" aria-labelledby="brand-process-title">
      <header class="sol-disp-head" data-reveal>
        <p class="sol-disp-eyebrow">${escapeHtml(process.eyebrow)}</p>
        <h2 id="brand-process-title">${escapeHtml(process.title)}</h2>
        <p>${escapeHtml(process.body)}</p>
      </header>
      <ol class="sol-disp-steps" data-stagger>
        ${process.steps
          .map(
            (step, index) => `
          <li class="sol-disp-step" data-reveal>
            <p class="sol-disp-step__num">${padIndex(index)}</p>
            <span class="td-icon" aria-hidden="true">${icon(step.icon)}</span>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.text)}</p>
          </li>
        `
          )
          .join("")}
      </ol>
    </section>
  `;

  const whySection = `
    <section class="sol-disp-section" id="brand-why" aria-labelledby="brand-why-title">
      <header class="sol-disp-head" data-reveal>
        <h2 id="brand-why-title">${escapeHtml(why.title)}</h2>
        <p>${escapeHtml(why.body)}</p>
      </header>
      <ul class="sol-disp-why" data-stagger>
        ${why.items
          .map(
            (item) => `
          <li data-reveal>
            <span class="td-icon" aria-hidden="true">${icon(item.icon)}</span>
            <div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.text)}</p>
            </div>
          </li>
        `
          )
          .join("")}
      </ul>
    </section>
  `;

  const ctaSection = `
    <section class="sol-disp-cta" id="brand-cta" aria-labelledby="brand-cta-title" data-reveal>
      <p class="sol-disp-eyebrow sol-disp-eyebrow--on-dark">${escapeHtml(cta.eyebrow)}</p>
      <h2 id="brand-cta-title">${escapeHtml(cta.title)}</h2>
      <p>${escapeHtml(cta.body)}</p>
      <div class="sol-disp-cta__actions">
        ${renderDispBtn(cta.primary, "primary")}
        ${renderDispBtn(cta.secondary, "ghost")}
      </div>
    </section>
  `;

  return `<div class="sol-disp sol-brand-page">${hero}${practicesSection}${approachSection}${applicationsSection}${processSection}${whySection}${ctaSection}</div>`;
}

function renderEvents(page) {
  const bandOrder = ["Celebration", "Business", "Support"];
  const bands = bandOrder
    .map((band) => {
      const items = page.categories.filter((c) => c.band === band);
      if (!items.length) return "";
      return `
        <div class="sol-event-band" data-reveal>
          <h2 class="sol-event-band__title">${escapeHtml(band)}</h2>
          <div class="sol-cards sol-cards--2" data-stagger>
            ${items
              .map(
                (item) => `
              <article class="sol-card sol-card--text mod mod--cut-${item.cut}" data-reveal>
                <header class="sol-card__head">
                  <span class="td-icon">${icon(item.icon)}</span>
                  <h2 class="sol-card__title">${escapeHtml(item.title)}</h2>
                </header>
                <p class="sol-card__text">${escapeHtml(item.text)}</p>
              </article>
            `
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");

  return `
    ${renderIntro(page)}
    <section class="sol-section sol-event-bands" aria-label="Event categories">
      ${bands}
    </section>
    ${renderEnquiry(true)}
  `;
}

function renderHub() {
  const page = solutionsHub;
  const stack = page.title
    .map((line) => `<span class="sol-page__title-line">${escapeHtml(line)}</span>`)
    .join("");
  const featured = page.items.find((item) => item.featured) || page.items[0];
  const rest = page.items.filter((item) => item !== featured);

  return `
    <header class="sol-intro" data-reveal>
      <p class="sol-page__marker">
        <span class="sol-page__marker-label">${escapeHtml(page.markerLabel)}</span>
      </p>
      <h1 class="sol-page__title">
        <span class="sol-page__title-stack">${stack}</span>
      </h1>
      <p class="sol-page__body">${escapeHtml(page.lede)}</p>
    </header>
    <section class="sol-section sol-directory" aria-label="Solutions">
      <a class="sol-directory__featured mod mod--cut-${featured.cut}" data-reveal href="${escapeHtml(featured.href)}">
        <span class="td-icon">${icon(featured.icon)}</span>
        <div>
          <h2 class="sol-card__title">${escapeHtml(featured.title)}</h2>
          <p class="sol-card__text">${escapeHtml(featured.text)}</p>
        </div>
        <span class="sol-card__cta">Explore <span aria-hidden="true">→</span></span>
      </a>
      <ul class="sol-directory__rows" data-stagger>
        ${rest
          .map(
            (item) => `
          <li data-reveal>
            <a class="sol-directory__row" href="${escapeHtml(item.href)}">
              <span class="td-icon">${icon(item.icon)}</span>
              <span class="sol-directory__row-copy">
                <strong>${escapeHtml(item.title)}</strong>
                <span>${escapeHtml(item.text)}</span>
              </span>
              <span class="sol-directory__arrow" aria-hidden="true">→</span>
            </a>
          </li>
        `
          )
          .join("")}
      </ul>
    </section>
    ${renderEnquiry(false)}
  `;
}

const renderers = {
  hub: renderHub,
  "pre-event": renderPreEvent,
  exhibitions: renderExhibitions,
  display: renderDisplay,
  it: renderIt,
  branding: renderBranding,
  events: renderEvents,
};

function initSolutions() {
  const mount = document.querySelector("[data-solutions-page]");
  if (!mount) return;

  const id = mount.getAttribute("data-solutions-page");
  const renderer = renderers[id];
  if (!renderer) {
    console.error(`Unknown solutions page: ${id}`);
    return;
  }

  const page = id === "hub" ? null : pages[id];
  if (id !== "hub" && !page) {
    console.error(`Missing solutions data: ${id}`);
    return;
  }

  const pageRoot = document.querySelector(".sol-page");
  if (pageRoot && id !== "hub") {
    pageRoot.classList.add("sol-page--quiet");
  }

  const bannerSource = id === "hub" ? solutionsHub : page;
  if (pageRoot) {
    mountPageBanner(pageRoot, bannerFromPage(bannerSource));
  }

  mount.innerHTML = id === "hub" ? renderer() : renderer(page);
  initReveal(pageRoot || document);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSolutions);
} else {
  initSolutions();
}

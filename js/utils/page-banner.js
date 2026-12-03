function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function joinTitle(title) {
  if (Array.isArray(title)) {
    return title.filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }
  return String(title || "").trim();
}

export function renderPageBanner({ eyebrow = "", title = "", label } = {}) {
  const aria = escapeHtml(label || eyebrow || title);
  const eyebrowHtml = eyebrow
    ? `<p class="page-banner__eyebrow">${escapeHtml(eyebrow)}</p>`
    : "";
  const titleHtml = title
    ? `<p class="page-banner__title">${escapeHtml(title)}</p>`
    : "";

  return `
    <section class="page-banner" aria-label="${aria}">
      <div class="page-banner__texture" aria-hidden="true"></div>
      <div class="page-banner__rail">
        ${eyebrowHtml}
        ${titleHtml}
      </div>
    </section>
  `;
}

export function bannerFromPage(page) {
  if (!page) return null;
  if (page.banner?.eyebrow || page.banner?.title) {
    return {
      eyebrow: page.banner.eyebrow || "",
      title: page.banner.title || "",
      label: page.banner.label || page.banner.eyebrow || page.banner.title,
    };
  }

  const crumbLabel = page.crumb?.length ? page.crumb[page.crumb.length - 1]?.label : "";
  const eyebrow = page.markerLabel || crumbLabel || "";
  let title = page.tagline || page.kicker || "";
  if (!title) title = joinTitle(page.title);
  if (!eyebrow && !title) return null;

  return {
    eyebrow: eyebrow || title,
    title: title || eyebrow,
    label: eyebrow || title,
  };
}

export function mountPageBanner(root, data) {
  if (!root || !data) return;
  const html = renderPageBanner(data);
  const slot = root.querySelector("[data-page-banner]");
  if (slot) {
    slot.outerHTML = html;
    return;
  }
  root.querySelectorAll(":scope > .page-banner").forEach((el) => el.remove());
  root.insertAdjacentHTML("afterbegin", html);
}

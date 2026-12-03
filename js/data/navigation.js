/**
 * Single source of truth for shell navigation labels and hrefs.
 * Descriptions are structural one-liners for mega menu UI only.
 * Routes with built: false render as non-link labels until pages exist.
 */

export const contactInfo = {
  phone: "+91 88666 65566",
  phoneHref: "tel:+918866665566",
  email: "shail@teamdsr.co.in",
  emailHref: "mailto:shail@teamdsr.co.in",
  website: "www.teamdsr.co.in",
  websiteHref: "https://www.teamdsr.co.in",
  legalName: "TEAM DSR Executorrs LLP",
  tagline: "Corporate Website × Interactive Experience",
  reach: "Across India · Across the Globe",
};

/** Header / footer CTA — kept off the center nav to avoid duplicating Contact. */
export const primaryCta = {
  id: "contact",
  label: "Discuss Your Project",
  href: "/contact",
  icon: "phone",
};

export const navigation = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: "home",
  },
  {
    id: "about",
    label: "About",
    href: "/about",
    icon: "building",
    pitch: "Who we are and how we execute.",
    children: [
      {
        id: "about-overview",
        label: "Overview",
        href: "/about",
        icon: "idCard",
        description: "Who we are and how we execute",
      },
      {
        id: "about-expansion",
        label: "Our Expansion",
        href: "/about/expansion",
        icon: "mapPin",
        description: "National and global footprint",
      },
      {
        id: "about-values",
        label: "Values",
        href: "/about/values",
        icon: "check",
        description: "Vision, mission, and how we work",
      },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    href: "/solutions",
    icon: "layers",
    pitch: "Six practice areas covering planning, show day, and digital support.",
    children: [
      {
        id: "sol-pre-event",
        label: "Pre-Event Administration",
        href: "/solutions/pre-event-administration",
        icon: "clipboard",
        description: "Operations before show day",
      },
      {
        id: "sol-exhibitions",
        label: "Exhibitions & Events",
        href: "/solutions/exhibitions-events",
        icon: "booth",
        description: "Trade shows and on-ground delivery",
      },
      {
        id: "sol-display",
        label: "Display Rental Solution",
        href: "/solutions/display-rental",
        icon: "monitor",
        description: "Screens, AV, and technical setup",
      },
      {
        id: "sol-it",
        label: "IT Services",
        href: "/solutions/it-services",
        icon: "cpu",
        description: "Web, apps, hosting, and ERP",
      },
      {
        id: "sol-branding",
        label: "Branding & Communications",
        href: "/solutions/branding-communications",
        icon: "palette",
        description: "Identity, UI/UX, and campaigns",
      },
      {
        id: "sol-events",
        label: "Other Events",
        href: "/solutions/events",
        icon: "calendar",
        description: "Corporate, launches, and celebrations",
      },
    ],
  },
  {
    id: "systems",
    label: "Systems",
    href: "/systems/expo-erp",
    icon: "cpu",
    pitch: "Purpose-built tools for exhibition operations and visitor flow.",
    children: [
      {
        id: "sys-expo",
        label: "Expo ERP",
        href: "/systems/expo-erp",
        icon: "gear",
        description: "Exhibition lifecycle platform",
      },
      {
        id: "sys-expo-modules",
        label: "Expo ERP Modules",
        href: "/systems/expo-erp#modules",
        icon: "grid",
        description: "Deep module-by-module control",
      },
      {
        id: "sys-vrms",
        label: "VRMS",
        href: "/systems/vrms",
        icon: "users",
        description: "Visitor registration and access",
      },
    ],
  },
  {
    id: "projects",
    label: "Projects",
    href: "/projects/clients",
    icon: "briefcase",
    pitch: "Selected execution and the organizations we work with.",
    children: [
      {
        id: "proj-clients",
        label: "Clients",
        href: "/projects/clients",
        icon: "users",
        description: "Organizations we have worked with",
      },
      {
        id: "proj-portfolio",
        label: "Portfolio",
        href: "/projects/portfolio",
        icon: "grid",
        description: "Selected execution and delivery",
      },
    ],
  },
];

/** @param {{ built?: boolean }} item */
export function isNavBuilt(item) {
  return item.built !== false;
}

export function getItemsWithChildren() {
  return navigation.filter((item) => item.children?.length);
}

export function getPrimaryCta() {
  return primaryCta;
}

export function normalizePathname(pathname) {
  let path = String(pathname || "/").split("#")[0].split("?")[0];
  path = path.replace(/\/index\.html$/i, "");
  if (path.length > 1) path = path.replace(/\/$/, "");
  return path || "/";
}

/**
 * @param {{ id?: string, href?: string, children?: Array<{ href?: string }> }} item
 * @param {string} [pathname]
 */
export function isNavItemActive(item, pathname) {
  const current = normalizePathname(
    pathname ?? (typeof location !== "undefined" ? location.pathname : "/")
  );
  const href = normalizePathname((item.href || "").split("#")[0]);

  if (item.id === "home" || href === "/") {
    return current === "/";
  }

  if (item.children?.length) {
    if (current === href || current.startsWith(`${href}/`)) return true;
    return item.children.some((child) => isNavItemActive(child, current));
  }

  return current === href;
}

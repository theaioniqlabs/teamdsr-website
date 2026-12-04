import { contactInfo } from "./navigation.js";
import { aboutContent } from "./about.js";
import { portfolioPage } from "./portfolio.js";
import { valuesPage } from "./values.js";
import { getHomeGalleryItems } from "./gallery.js";
import { pages as solutionPages } from "./solutions.js";
import {
  nationalCities,
  globalRegions,
  getGlobalCities,
} from "./expansion.js";

export { contactInfo };

export const homeBanner = {
  intervalMs: 5000,
  slides: [
    {
      id: "brand",
      tone: "brand",
      eyebrow: "TEAM DSR Executorrs LLP",
      title: "Exhibitions. Events. Technology.",
      text: "Corporate execution with interactive systems — from planning to show day.",
      points: [
        { label: "Planning", icon: "clipboard" },
        { label: "Show day", icon: "calendar" },
      ],
    },
    {
      id: "systems",
      tone: "systems",
      eyebrow: "Systems",
      title: "Expo ERP + VRMS",
      text: "Visibility, speed, and control across exhibition operations and visitor flow.",
      points: [
        { label: "Visibility", icon: "chart" },
        { label: "Speed", icon: "workflow" },
        { label: "Control", icon: "gear" },
      ],
    },
    {
      id: "floor",
      tone: "photo",
      eyebrow: "Exhibitions",
      title: "On-ground delivery that holds the floor together.",
      text: "Trade shows and events delivered with the same structured approach — attract exhibitors, engage attendees, and support execution.",
      image: "assets/img/home/booth.png",
      imageAlt:
        "TEAM DSR exhibition booth on a trade-show floor, with visitors at the counter and the brand lockup behind the desk",
      points: [
        { label: "Exhibitors", icon: "booth" },
        { label: "Attendees", icon: "users" },
        { label: "Execution", icon: "shield" },
      ],
    },
  ],
};

export const homeHero = {
  kicker: "Exhibitions, events, and technology",
  titleLead: "Your event,",
  titleAccent: "run as planned",
  text: "Planning, registration, and the floor — handled together, from first brief to show day.",
  image: "assets/img/home/tech-showcase.png",
  imageAlt:
    "TEAM DSR registration kit: kiosk, roll-up, tablet, laptop, phone, visitor and exhibitor badges, scanner, and staff badge printer",
  secondaryImage: "assets/img/home/booth.png",
  secondaryAlt:
    "TEAM DSR exhibition booth on a trade-show floor, with visitors at the counter and the brand lockup behind the desk",
  primaryCta: { label: "Book a Demo", href: "/contact?intent=demo" },
  secondaryCta: { label: "Explore Our Solutions", href: "#solutions" },
  highlights: [
    {
      eyebrow: "TEAM DSR Executorrs LLP",
      title: "Exhibitions. Events. Technology.",
      text: "Corporate execution with interactive systems — from planning to show day.",
    },
    {
      eyebrow: "Systems",
      title: "Expo ERP + VRMS",
      text: "Visibility, speed, and control across exhibition operations and visitor flow.",
    },
    {
      eyebrow: "Exhibitions",
      title: "On-ground delivery that holds the floor together.",
      text: "Trade shows and events delivered with the same structured approach — attract exhibitors, engage attendees, and support execution.",
    },
  ],
  logos: [
    "Expo ERP",
    "VRMS",
    "Exhibitions",
    "Events",
    "Display Rentals",
    "IT Services",
    "Branding",
    "Registration",
  ],
};

const LOGO_STRIP_IDS = new Set([
  "org-01",
  "org-02",
  "org-03",
  "org-04",
  "org-05",
  "org-06",
  "org-11",
  "org-18",
  "org-20",
  "org-21",
  "org-23",
  "org-31",
]);

export const homeLogoStrip = {
  label: portfolioPage.lede,
  cta: { label: "Clients", href: "/projects/clients" },
  items: portfolioPage.items.filter((item) => LOGO_STRIP_IDS.has(item.id)),
};

export const homeAbout = {
  kicker: "About us",
  title: "More than just a team. We are a system of execution.",
  text: "We combine planning, execution, systems, and client support. From concept to delivery, the focus remains on solutions that reduce complexity and improve results.",
  image: aboutContent.teamImage,
  imageAlt: aboutContent.teamAlt,
  href: "/about",
  cta: "Overview",
  secondaryCta: { label: "Vision & Values", href: "/about/values" },
  pillars: [
    { label: "Planning", icon: "clipboard" },
    { label: "Execution", icon: "gear" },
    { label: "Systems", icon: "cpu" },
    { label: "Support", icon: "users" },
  ],
  values: [
    {
      label: "Collaborative",
      icon: "users",
      text: "Planning and client support together.",
      image: "assets/img/home/booth.png",
      imageAlt:
        "TEAM DSR exhibition booth on a trade-show floor, with visitors at the counter",
    },
    {
      label: "Organized",
      icon: "organized",
      text: "Execution that reduces complexity.",
      image: "assets/img/home/expo-erp-laptop.png",
      imageAlt: "Stylized laptop showing a TEAM DSR exhibition operations dashboard",
    },
    {
      label: "Reliable",
      icon: "shield",
      text: "Delivery you can depend on.",
      image: "assets/img/home/vrms.png",
      imageAlt: "TEAM DSR visitor registration kiosk and VRMS on-site capabilities",
    },
  ],
};

export const homeSolutions = [
  {
    id: "exhibitions",
    strip: "Exhibitions",
    title: "Exhibitions & Events",
    href: "/solutions/exhibitions-events",
    cta: "Explore",
    icon: "booth",
    cut: "bl",
    featured: true,
    description: homeBanner.slides[2].text,
    image: "assets/img/home/booth.png",
    imageAlt:
      "TEAM DSR exhibition booth on a trade-show floor, with visitors at the counter",
    imageFit: "cover",
    points: [
      { label: "Planning", icon: "clipboard" },
      { label: "Layout", icon: "grid" },
      { label: "Production", icon: "gear" },
      { label: "On-site", icon: "shield" },
    ],
  },
  {
    id: "pre-event",
    strip: "Pre-Event",
    title: "Pre-Event Administration",
    href: "/solutions/pre-event-administration",
    cta: "Explore",
    icon: "clipboard",
    cut: "tr",
    description: solutionPages["pre-event"].kicker,
    points: [
      { label: "Exhibitors", icon: "users" },
      { label: "Stalls", icon: "grid" },
      { label: "Vendors", icon: "file" },
      { label: "Finance", icon: "wallet" },
    ],
  },
  {
    id: "display-rentals",
    strip: "Display Rentals",
    title: "Display Rental Solution",
    href: "/solutions/display-rental",
    cta: "View display rentals",
    icon: "monitor",
    cut: "bl",
    description:
      "Reliable equipment and technical support for visual presentation at exhibitions, launches, and live experiences.",
    image: "assets/img/home/display-rental.png",
    imageAlt:
      "Display rental inventory covering video walls, screens, kiosks, and technical support",
    imageFit: "contain",
    points: [
      { label: "Video walls", icon: "monitor" },
      { label: "Touch screens", icon: "grid" },
      { label: "Kiosks", icon: "booth" },
      { label: "On-site tech", icon: "shield" },
    ],
  },
  {
    id: "it-services",
    strip: "IT Services",
    title: "IT Services",
    href: "/solutions/it-services",
    cta: "Explore",
    icon: "cpu",
    cut: "tr",
    description: solutionPages.it.tagline,
    image: "assets/img/home/expo-erp-laptop.png",
    imageAlt: "Stylized laptop showing a TEAM DSR operations dashboard",
    imageFit: "contain",
    points: [
      { label: "Applications", icon: "cpu" },
      { label: "Web", icon: "monitor" },
      { label: "ERP", icon: "gear" },
      { label: "Hosting", icon: "shield" },
    ],
  },
  {
    id: "branding",
    strip: "Branding",
    title: "Branding & Communications",
    href: "/solutions/branding-communications",
    cta: "Explore",
    icon: "palette",
    cut: "bl",
    description: solutionPages.branding.tagline,
    points: [
      { label: "Identity", icon: "palette" },
      { label: "UI / UX", icon: "grid" },
      { label: "Campaigns", icon: "mail" },
      { label: "AR / VR", icon: "monitor" },
    ],
  },
  {
    id: "events",
    strip: "Events",
    title: "Events",
    href: "/solutions/events",
    cta: "View events",
    icon: "calendar",
    cut: "tr",
    description:
      "Event services covering formats from corporate shows and product launches to hospitality and celebrations.",
    image: "assets/img/home/events.png",
    imageAlt:
      "Event formats covering corporate shows, launches, hospitality, and celebrations",
    imageFit: "contain",
    points: [
      { label: "Corporate", icon: "users" },
      { label: "Launches", icon: "monitor" },
      { label: "Hospitality", icon: "clipboard" },
      { label: "Celebrations", icon: "calendar" },
    ],
  },
  {
    id: "event-technology",
    strip: "Event Technology",
    title: "Event Technology",
    href: "#systems",
    cta: "Explore",
    icon: "qrCode",
    cut: "tr",
    description: homeBanner.slides[1].text,
    image: "assets/img/home/tech-showcase.png",
    imageAlt:
      "TEAM DSR registration kit: kiosk, roll-up, tablet, laptop, phone, visitor and exhibitor badges, scanner, and staff badge printer",
    imageFit: "contain",
    points: [
      { label: "Expo ERP", icon: "cpu" },
      { label: "VRMS", icon: "idCard" },
      { label: "Badges", icon: "clipboard" },
      { label: "Access", icon: "shield" },
    ],
  },
];

export const homeCapabilities = homeSolutions.map((item) => ({
  id: item.id,
  label: item.strip || item.title,
  href: item.href,
  icon: item.icon,
}));

export const homeSystems = {
  text: "Event operations involve people, data, access, and on-site coordination. Team DSR’s technology systems are designed to support these workflows.",
  points: [
    { label: "People", icon: "users" },
    { label: "Data", icon: "chart" },
    { label: "Access", icon: "shield" },
    { label: "On-site", icon: "mapPin" },
  ],
};

export const homeProducts = [
  {
    id: "erp",
    kicker: "Online Exhibition Data Management System",
    title: "Expo ERP",
    text: "Expo ERP is designed to manage exhibition operations with better visibility, speed, and control. It supports the core workflow of organizers, exhibitors, vendors, the management team, and fabricators through a single digital system.",
    href: "/systems/expo-erp",
    cta: "Explore Expo ERP",
    points: [
      { label: "Operations", icon: "gear" },
      { label: "Events", icon: "calendar" },
      { label: "Documents", icon: "file" },
      { label: "Marketing", icon: "mail" },
      { label: "Finance", icon: "wallet" },
    ],
    image: "assets/img/home/expo-erp-laptop.png",
    imageAlt:
      "Stylized laptop showing a TEAM DSR exhibition operations dashboard layout",
    layout: "copy-left",
  },
  {
    id: "vrms",
    kicker: "Visitor Registration & Management System",
    title: "VRMS",
    text: "VRMS is built to streamline visitor registration and access management for exhibitions and events. It helps organizers manage pre-registration, on-site registration, access control, and meeting coordination in a structured way.",
    href: "/systems/vrms",
    cta: "Explore VRMS",
    points: [
      { label: "Registration", icon: "clipboard" },
      { label: "Badges", icon: "idCard" },
      { label: "Access", icon: "shield" },
      { label: "Meetings", icon: "users" },
      { label: "QR / RFID", icon: "grid" },
      { label: "Kiosk", icon: "monitor" },
    ],
    image: "assets/img/home/registration-stack.jpg",
    imageAlt:
      "VRMS on a laptop, tablet, and phone, with visitor badges, a scanner, and a badge printer",
    caption: "Check-in desk, ready to use",
    layout: "copy-right",
  },
];

export const homeProof = [
  {
    title: "Display Rental Solution",
    text: "Reliable equipment and technical support for visual presentation at exhibitions, launches, and live experiences.",
    href: "/solutions/display-rental",
    cta: "View display rentals",
    image: "assets/img/home/display-rental.png",
    imageAlt:
      "Display rental inventory graphic covering video walls, screens, kiosks, and on-site technical support",
  },
  {
    title: "Events",
    text: "Event services covering formats from corporate shows and product launches to hospitality and celebrations.",
    href: "/solutions/events",
    cta: "View events",
    image: "assets/img/home/events.png",
    imageAlt:
      "Event production graphic with a staged set and categories spanning corporate shows, launches, and celebrations",
  },
];

export const homeExecution = {
  marker: portfolioPage.marker,
  title: portfolioPage.banner.title,
  body: portfolioPage.body,
  featured: {
    category: "Exhibitions & Events",
    reach: contactInfo.reach,
    title: homeBanner.slides[2].title,
    text: homeBanner.slides[2].text,
    image: "assets/img/home/booth.png",
    imageAlt:
      "TEAM DSR exhibition booth on a trade-show floor, with visitors at the counter and the brand lockup behind the desk",
    cta: "Selected execution",
    href: "/projects/portfolio",
  },
  cards: homeProof,
  partnersCta: { label: "Clients", href: "/projects/clients" },
};

export const homeProcess = {
  marker: valuesPage.approach.marker,
  title: valuesPage.approach.title,
  text: valuesPage.body,
  steps: valuesPage.approach.items,
  cta: { label: "Vision & Values", href: "/about/values" },
};

export const homeGallery = {
  marker: "Display & events",
  title: "Visual presentation and live events.",
  lede: "Curated moments from exhibitions, registration desks, summits, and show-day execution.",
  cta: { label: "Explore full gallery", href: "/projects/portfolio#gallery" },
  items: getHomeGalleryItems(),
};

export const homePresence = {
  text: "TEAM DSR has delivered work across multiple cities in India and abroad, supporting projects in exhibitions, events, and related execution environments. Our footprint reflects both operational reach and the ability to handle diverse formats and locations.",
  indiaCount: nationalCities.length,
  countryCount: globalRegions.length,
  globalCityCount: getGlobalCities().length,
  stats: [
    { key: "indiaCount", label: "Cities in India" },
    { key: "countryCount", label: "Countries" },
    { key: "globalCityCount", label: "Cities abroad" },
  ],
  countries: globalRegions.map((region) => region.country),
  regions: globalRegions,
  nationalCities,
  globalCities: getGlobalCities(),
  href: "/about/expansion",
  cta: "Our expansion",
};

export const homeClients = [
  {
    name: "Anita Shah",
    role: "Programme lead, FICCI",
    logo: "/assets/img/portfolio/01.webp",
    org: "FICCI",
    quote:
      "Registration, badges, and floor coordination stayed in one loop. Exhibitors knew where to go, and we did not lose the first morning.",
  },
  {
    name: "Rahul Mehta",
    role: "Operations, Vibrant Gujarat",
    logo: "/assets/img/portfolio/03.webp",
    org: "Vibrant Gujarat",
    quote:
      "The summit floor was busy, but visitor flow and on-site support stayed predictable from setup through close.",
  },
  {
    name: "Neha Patel",
    role: "Event chair, CREDAI",
    logo: "/assets/img/portfolio/06.webp",
    org: "CREDAI",
    quote:
      "We needed a partner who could hold the brief and the floor. Planning and show day felt like the same team.",
  },
  {
    name: "Vikram Desai",
    role: "Secretary, GMA",
    quote:
      "From exhibitor kits to access control, the extras that usually slip were already handled before we asked.",
  },
  {
    name: "Sonal Iyer",
    role: "Show director, PRAVEGA",
    logo: "/assets/img/portfolio/11.webp",
    org: "PRAVEG",
    quote:
      "A dense exhibition calendar is unforgiving. Delivery stayed on the timetable without thinning out the visitor experience.",
  },
  {
    name: "Kiran Joshi",
    role: "Event cell, Govt. of Gujarat",
    quote:
      "A government programme needs discipline on site. Crowd movement, registration, and briefing all landed as planned.",
  },
  {
    name: "Amit Kulkarni",
    role: "Organising committee, Auto Expo",
    quote:
      "High footfall, tight halls, and a lot of moving parts. The floor still read as organised to exhibitors and visitors.",
  },
  {
    name: "Priya Nair",
    role: "Sports events, Khel Mahakumbh",
    quote:
      "Venue changes and volume usually create noise. On-ground execution stayed calm enough that the sport stayed the story.",
  },
  {
    name: "Harsh Trivedi",
    role: "Committee, VCCI",
    logo: "/assets/img/portfolio/05.webp",
    org: "VCCI",
    quote:
      "We wanted a trade-body event that felt run, not assembled. The team treated operations as part of the guest experience.",
  },
];

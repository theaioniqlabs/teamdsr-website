/**
 * Expo ERP copy from TD Profile_2026 (3).pdf, pages 7–8.
 */

export const expoErpIntro = {
  marker: "05",
  markerLabel: "Expo ERP System",
  title: ["Expo", "ERP"],
  kicker: "Online Exhibition Data Management System",
  banner: {
    eyebrow: "Expo ERP",
    title: "One system. Complete control.",
  },
  body: "Expo ERP is designed to manage exhibition operations with better visibility, speed, and control. It supports the core workflow of organizers, exhibitors, vendors, management team and fabricators through a single digital system.",
  punchLabel: "One System.",
  punchLine: "Complete Control.",
};

export const capabilityGroups = [
  {
    id: "core",
    title: "Core Operations",
    icon: "gear",
    cut: "bl",
    items: [
      "Production Module",
      "Exhibitor Module",
      "Vendor Module",
      "Fabricator Module",
    ],
  },
  {
    id: "event",
    title: "Event Management",
    icon: "laptop",
    cut: "tr",
    items: [
      "Dynamic Layout Creation",
      "Stall Booking",
      "Management Team Module",
      "Interested Visitor",
      "Data Management",
    ],
  },
  {
    id: "docs",
    title: "Document & Support",
    icon: "file",
    cut: "bl",
    items: [
      "Dynamic Possession Letter",
      "Gate Pass Creation",
      "Extra Furniture Ordering System",
    ],
  },
  {
    id: "mkt",
    title: "Marketing & Communication",
    icon: "rocket",
    cut: "tr",
    items: [
      "Dynamic Promotional Image & Videos Creation",
      "Email & SMS Integration",
    ],
  },
  {
    id: "fin",
    title: "Financial Management",
    icon: "wallet",
    cut: "bl",
    items: [
      "Online Payment Integration",
      "PI & Invoice Generation",
      "Account Management",
    ],
  },
];

export const expoUsers = [
  {
    title: "Organizers",
    icon: "clipboard",
    text: "Plan the show, see stall status, and keep every team on the same record.",
  },
  {
    title: "Exhibitors",
    icon: "users",
    text: "Book a stall, upload company details, and download letters from one login.",
  },
  {
    title: "Vendors",
    icon: "package",
    text: "Get assigned work, send updates, and keep service orders in one place.",
  },
  {
    title: "Management",
    icon: "chart",
    text: "Read reports and dashboards without chasing files across teams.",
  },
  {
    title: "Fabricators",
    icon: "pen",
    text: "Submit stall designs, track approval, and collect entry passes.",
  },
];

export const expoHelps = [
  {
    title: "See the show clearly",
    icon: "monitor",
    text: "Exhibitors, stalls, vendors, and payments sit in one system — so status is easy to check.",
  },
  {
    title: "Move work faster",
    icon: "workflow",
    text: "Booking, letters, badges, and orders follow one path from first form to show day.",
  },
  {
    title: "Keep control",
    icon: "shield",
    text: "Approvals, access, and accounts stay with the people running the hall.",
  },
];

export const expoMedia = {
  laptop: {
    image: "assets/img/home/expo-erp-laptop.png",
    imageAlt:
      "Laptop showing a TEAM DSR exhibition operations dashboard with stall, report, and payment views",
    caption: "Show operations on one screen.",
  },
  floor: {
    image: "assets/img/home/booth.png",
    imageAlt:
      "TEAM DSR exhibition booth on a trade-show floor, with visitors at the counter",
    title: "Built for the hall",
    text: "Expo ERP is the record behind the floor — stalls, people, papers, and payments — so the team is not working from scattered files.",
  },
};

export const expoModules = [
  {
    number: "01",
    title: "Exhibitor Management",
    icon: "users",
    cut: "tr",
    theme: "charcoal",
    span: "wide",
    text: "Bring exhibitors in and keep their company record in one place.",
    items: [
      "Exhibitor Onboarding",
      "Exhibitor Login",
      "Company Profile Management",
      "Upload Company Logo",
      "Upload Product Catalogue",
      "Upload Social Media Links",
      "Directory Information",
      "View Complimentary Product List",
      "Download Exhibitor Manual",
    ],
  },
  {
    number: "02",
    title: "Stall Booking & Allocation",
    icon: "grid",
    cut: "bl",
    theme: "primary",
    text: "See which stalls are free, book space, and issue allotment letters.",
    items: [
      "Book / Block Stall",
      "View Stall Availability",
      "Select Booth",
      "Generate Allotment Letter",
      "Stall Payment Management",
      "Download Possession Letter",
    ],
  },
  {
    number: "03",
    title: "Payments & Accounts",
    icon: "wallet",
    cut: "tr",
    theme: "surface",
    text: "Take payments, follow up, and keep accounts with the show record.",
    items: [
      "Online Payment",
      "Banking & Accounting",
      "Payment Entry",
      "Payment Follow-ups",
      "Challan (Print / Digital)",
    ],
  },
  {
    number: "04",
    title: "Badge & Pass Management",
    icon: "shield",
    cut: "bl",
    theme: "muted",
    span: "wide",
    text: "Issue badges and passes for owners, staff, fabricators, and vehicles.",
    items: [
      {
        label: "Badges",
        children: ["Owner Badge", "Staff Badge", "Temporary Staff Badge"],
      },
      {
        label: "Passes",
        children: ["Fabricator Pass", "Car Pass", "Food Pass"],
      },
    ],
  },
  {
    number: "05",
    title: "Service Orders",
    icon: "clipboard",
    cut: "tr",
    theme: "surface",
    text: "Order extra furniture, power, and vendor services against the stall.",
    items: ["Extra Furniture", "Extra Electricity", "Vendor Services"],
  },
  {
    number: "06",
    title: "Fabricator Management",
    icon: "pen",
    cut: "bl",
    theme: "charcoal",
    text: "Choose a fabricator, submit stall design, and track approval.",
    items: [
      "Select Fabricator",
      "Stall Design Submission",
      "Stall Design Status",
      "Download Design Approval Letter",
      "Fabricator Entry Passes",
    ],
  },
  {
    number: "07",
    title: "Visitor Engagement",
    icon: "users",
    cut: "tr",
    theme: "surface",
    text: "Share registration links, invite VIPs, and track visitor enquiries.",
    items: [
      "Dynamic Visitor Registration Links",
      "Exhibitor Branding Registration Page",
      "VIP Invitations",
      "Visitor Inquiry Management",
    ],
  },
  {
    number: "08",
    title: "Marketing Tools",
    icon: "palette",
    cut: "bl",
    theme: "muted",
    text: "Create promotional images and run simple campaign messages.",
    items: [
      "Promotional Image Downloads",
      "Bulk WhatsApp Campaigns",
      "Exhibitor Branding Assets",
    ],
  },
  {
    number: "09",
    title: "Team Dashboard",
    icon: "monitor",
    cut: "tr",
    theme: "primary",
    span: "wide",
    text: "Give vendors, management, and marketing their own login and reports.",
    items: [
      {
        label: "Vendor Login",
        children: ["Assigned Work", "Reports"],
      },
      {
        label: "Management Login",
        children: ["Reports", "Dashboard"],
      },
      {
        label: "Marketing Login",
        children: ["Campaign Reports", "Lead Reports"],
      },
    ],
  },
  {
    number: "10",
    title: "Reports & Analytics",
    icon: "file",
    cut: "bl",
    theme: "charcoal",
    span: "full",
    text: "See exhibitor, sales, payment, visitor, and vendor reports in one view.",
    items: [
      "Exhibitor Reports",
      "Sales Reports",
      "Payment Reports",
      "Visitor Reports",
      "Vendor Reports",
      "Management Dashboard",
    ],
  },
];

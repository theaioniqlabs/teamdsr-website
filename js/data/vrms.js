/**
 * VRMS copy — Visitor Registration / Management System.
 * Capability mosaic follows the profile collage (Asset 31).
 */

export const vrmsIntro = {
  markerLabel: "VRMS System",
  title: ["VRMS"],
  kicker: "Visitor Registration & Management System",
  banner: {
    eyebrow: "VRMS",
    title: "Visitor registration and access, from one system.",
  },
  body: "Register visitors before the show or at the door. Print badges, scan them in, and see who is on the floor — without switching tools.",
  punchLabel: "One System.",
  punchLine: "Complete Control.",
};

export const vrmsMosaic = {
  photo: {
    src: "assets/img/home/registration-stack.jpg",
    alt: "VRMS on a laptop, tablet, and phone, with visitor badges, a scanner, and a badge printer",
    caption: "Check-in desk, ready to use",
  },
  tiles: {
    reg: {
      id: "reg",
      tone: "light",
      cut: "tr",
      icon: "check",
      title: "Registration",
      text: "Sign people in online or at the venue. Numbers update as they arrive.",
      items: [
        {
          title: "Mobile based",
          text: "Visitors can register from a phone — no long form at the desk.",
        },
      ],
    },
    scan: {
      id: "scan",
      tone: "light",
      cut: "bl",
      icon: "shield",
      title: "Barcode, QR & RFID",
      text: "Scan a badge, QR code, or RFID tag so entry is fast and the record is right.",
    },
    b2b: {
      id: "b2b",
      tone: "overlay",
      cut: "tr",
      icon: "users",
      title: "B2B meeting setup",
      text: "Book buyer–seller meetings and keep the day on one list.",
    },
    access: {
      id: "access",
      tone: "primary",
      cut: "bl",
      icon: "scanLine",
      title: "Access control & tracking",
      text: "See who is inside, when they entered, and print a report after the show.",
    },
    face: {
      id: "face",
      tone: "light",
      icon: "scanFace",
      title: "Face check",
      text: "Confirm a visitor without handing over a badge — useful at busy gates.",
    },
    pay: {
      id: "pay",
      tone: "light",
      icon: "wallet",
      title: "Payment gateway",
      text: "Take registration fees in the same system, with a normal card flow.",
    },
    kiosk: {
      id: "kiosk",
      tone: "primary",
      cut: "tr",
      icon: "monitor",
      title: "Self-registration kiosk",
      text: "Let visitors check in on a kiosk so the desk stays clear.",
    },
    badge: {
      id: "badge",
      tone: "light",
      cut: "bl",
      icon: "idCard",
      title: "Badge generation",
      kicker: "Digital & print",
      text: "Make a badge on screen and print it at the desk in one step.",
    },
    notify: {
      id: "notify",
      tone: "light",
      icon: "mail",
      title: "Messages",
      kicker: "SMS / Email / WhatsApp",
      text: "Send the pass, a reminder, or a change the way people already read messages.",
    },
    search: {
      id: "search",
      tone: "light",
      icon: "booth",
      title: "Find exhibitors",
      kicker: "Category-wise search",
      text: "Help visitors look up stalls by category instead of walking the hall.",
    },
  },
};

export const vrmsFlow = {
  marker: "How it works",
  title: "From sign-up to the floor",
  text: "Three simple steps. The same visitor record follows them from the form to the gate.",
  steps: [
    {
      icon: "clipboardCheck",
      title: "Register",
      text: "People sign up online, on a phone, or at a kiosk. You get one list, not three.",
    },
    {
      icon: "qrCode",
      title: "Identify",
      text: "Print a badge or scan QR, RFID, or a face. The door knows who is coming in.",
    },
    {
      icon: "messageSquare",
      title: "Follow up",
      text: "Send updates, set meetings, and see who came — after the hall closes.",
    },
  ],
};

export const vrmsAudience = {
  marker: "Who it helps",
  title: "Built for the show team",
  items: [
    {
      icon: "organized",
      title: "Organizers",
      text: "One visitor list, live counts, and a report you can send to the client.",
    },
    {
      icon: "clipboard",
      title: "Registration desk",
      text: "Shorter queues. Badges print as people arrive. Less paper on the table.",
    },
    {
      icon: "shield",
      title: "Security",
      text: "Know who is on the floor and stop a badge that should not get in.",
    },
    {
      icon: "users",
      title: "Exhibitors",
      text: "Meet the right visitors and see interest against your stall.",
    },
  ],
};

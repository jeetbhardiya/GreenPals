/* GreenPals site settings. Change these before going live. */
window.GP_CONFIG = {
  // WhatsApp Business number with country code and no "+" or spaces, e.g. "919812345678".
  // Orders and "message us" buttons open a chat with this number. Leave empty until it's set up.
  whatsappNumber: "",

  // Public email shown on the site.
  email: "hello@greenpals.in",

  // Instagram handle without "@". @greenpals and @greenpals.in were taken on 12 Dec 2026; confirm before launch.
  instagram: "greenpalsindia",

  // Optional: a form endpoint (Formspree, Google Apps Script web app, etc.) that accepts a JSON POST.
  // When set, sign-ups, contact messages and orders are also sent there.
  formEndpoint: "",

  // "preorder" shows pre-order wording on buttons and checkout; "live" switches to normal ordering.
  mode: "preorder",

  // Kit prices include shipping in India (from the unit economics). Set false to show shipping as "Calculated on WhatsApp".
  freeShipping: true
};

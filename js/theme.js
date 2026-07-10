const ACCENTS = [
  { key: "indigo", swatch: "#6D7CFF" },
  { key: "purple", swatch: "#B06BFF" },
  { key: "cyan", swatch: "#16B6CC" },
  { key: "green", swatch: "#17B07E" },
  { key: "orange", swatch: "#F2812C" },
  { key: "pink", swatch: "#EC4899" },
];

const Theme = {
  getTheme() {
    return localStorage.getItem("gvs.theme") || "dark";
  },
  getAccent() {
    return localStorage.getItem("gvs.accent") || "indigo";
  },
  setTheme(t) {
    localStorage.setItem("gvs.theme", t);
    document.documentElement.setAttribute("data-theme", t);
    window.dispatchEvent(new CustomEvent("gvs:theme"));
  },
  setAccent(a) {
    localStorage.setItem("gvs.accent", a);
    document.documentElement.setAttribute("data-accent", a);
    window.dispatchEvent(new CustomEvent("gvs:theme"));
  },
  toggleTheme() {
    Theme.setTheme(Theme.getTheme() === "dark" ? "light" : "dark");
  },
  apply() {
    document.documentElement.setAttribute("data-theme", Theme.getTheme());
    document.documentElement.setAttribute("data-accent", Theme.getAccent());
  },
};

// Apply immediately (before first paint) to avoid a flash of default theme.
Theme.apply();

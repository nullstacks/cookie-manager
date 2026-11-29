const preview = document.querySelector(".preview-controls");
const picture = document.querySelector("[data-preview-image]");
const description = document.querySelector("[data-preview-copy]");
const views = {
  list: {
    filename: "cookie-list-light.png",
    height: 438,
    alt: "Cookie Manager showing the current site's cookie list, search and filter counts.",
    text: "Find cookies by name, value, or domain. Filter by session, persistent, Secure, or HttpOnly."
  },
  edit: {
    filename: "cookie-editor-dark.png",
    height: 600,
    alt: "Cookie Manager’s inline editor with fields for a cookie name, value, domain, and other options.",
    text: "Expand a cookie to edit its value, scope, expiry, SameSite, or other flags."
  },
  settings: {
    filename: "cookie-settings-dark.png",
    height: 506,
    alt: "Cookie Manager settings with theme, accent, sort, and export controls.",
    text: "Choose a theme and accent, change the sort order, and set where exports go."
  }
};

const controls = Array.from(preview.querySelectorAll("button"));
for (const button of controls) {
  button.addEventListener("click", () => {
    const view = views[button.dataset.preview];
    picture.height = view.height;
    picture.alt = view.alt;
    picture.src = "art/" + view.filename;
    description.textContent = view.text;
    for (const control of controls) control.setAttribute("aria-pressed", String(control === button));
  });
}
preview.hidden = false;

const example = document.querySelector("[data-example]");
const samplePage = example.querySelector(".sample-page");
const toggle = example.querySelector("[data-theme-toggle]");
const label = example.querySelector("[data-theme-label]");
const value = example.querySelector("[data-value]");
const status = example.querySelector("[data-status]");
toggle.addEventListener("click", () => {
  const dark = samplePage.dataset.theme === "light";
  const theme = dark ? "dark" : "light";
  samplePage.dataset.theme = theme;
  label.textContent = dark ? "Dark appearance" : "Light appearance";
  toggle.textContent = dark ? "Set to light" : "Set to dark";
  value.textContent = theme;
  status.textContent = "Sample theme changed to " + theme + ".";
});
toggle.hidden = false;

const canvas = document.querySelector("[data-mascot]");
const pixels = canvas.getContext("2d");
const mascot = document.createElement("button");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
mascot.type = "button";
mascot.setAttribute("aria-label", "Tap the cookie mascot");
canvas.before(mascot);
mascot.append(canvas);
mascot.parentElement.hidden = false;

function drawCookie(x = 0, y = 0, excited = false) {
  pixels.clearRect(0, 0, 24, 24);
  const box = (left, top, width, height, color) => {
    pixels.fillStyle = color;
    pixels.fillRect(left, top, width, height);
  };
  box(6, 3, 12, 18, "#63384b");
  box(4, 5, 16, 14, "#63384b");
  box(3, 8, 18, 8, "#63384b");
  box(7, 4, 10, 16, "#ba714e");
  box(5, 6, 14, 12, "#d79257");
  box(4, 8, 16, 7, "#d79257");
  box(6, 6, 12, 10, "#f3b665");
  box(8, 5, 7, 2, "#ffd886");
  box(9, 18, 6, 2, "#d79257");
  for (const [left, top] of [[8, 7], [13, 6], [17, 9], [5, 13], [15, 17]]) {
    box(left, top, 2, 2, "#925055");
  }
  for (const left of [7, 13]) {
    box(left, 10, 4, 4, "#fff5d7");
    box(left + 1 + x, 11 + y, 2, 2, "#3c2645");
  }
  box(10, 15, 3, excited ? 2 : 1, "#823c4e");
}

drawCookie();
let frame;
let reaction;
window.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || reduced.matches) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    drawCookie(Math.abs(x) > 16 ? Math.sign(x) : 0, Math.abs(y) > 16 ? Math.sign(y) : 0);
  });
}, { passive: true });

mascot.addEventListener("click", () => {
  drawCookie(0, 0, true);
  clearTimeout(reaction);
  reaction = setTimeout(drawCookie, 500);
  if (reduced.matches) return;
  for (const animation of canvas.getAnimations()) animation.cancel();
  canvas.animate([
    { transform: "none" },
    { transform: "translateY(-5px) rotate(18deg)" },
    { transform: "rotate(-13deg)" },
    { transform: "none" }
  ], { duration: 420, easing: "ease-out" });
});

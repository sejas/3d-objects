const languages = document.querySelectorAll(".languages button");
const labels = document.querySelectorAll("[data-es]");
for (const label of labels) label.dataset.en = label.textContent;

function setLanguage(lang) {
  document.documentElement.lang = lang;
  for (const button of languages)
    button.setAttribute("aria-pressed", button.lang === lang);
  for (const label of labels) label.textContent = label.dataset[lang];
  document
    .querySelectorAll(".thumbs")
    .forEach((group) =>
      group.setAttribute("aria-label", lang === "es" ? "Vistas" : "Views"),
    );
  document.querySelectorAll("article a").forEach((link) => {
    const url = new URL(link.href);
    url.searchParams.set("lang", lang);
    link.href = url.href;
  });
}
function language() {
  const requested = new URLSearchParams(location.search).get("lang");
  if (requested === "es" || requested === "en") return requested;
  return navigator.language.startsWith("es") ? "es" : "en";
}
for (const button of languages)
  button.addEventListener("click", () => {
    const url = new URL(location.href);
    url.searchParams.set("lang", button.lang);
    history.replaceState(null, "", url);
    setLanguage(button.lang);
  });
setLanguage(language());

for (const plate of document.querySelectorAll(".plate")) {
  const image = plate.querySelector(".render");
  const buttons = [...plate.querySelectorAll(".thumbs button")];
  const status = plate.querySelector("[aria-live]");
  let current = 0;
  function show(index) {
    current = (index + buttons.length) % buttons.length;
    const choice = buttons[current];
    image.src = choice.querySelector("img").src;
    buttons.forEach((button, i) =>
      button.setAttribute("aria-pressed", i === current),
    );
    status.textContent = choice.textContent.trim();
  }
  buttons.forEach((button, i) =>
    button.addEventListener("click", () => show(i)),
  );
  plate
    .querySelector(".prev")
    .addEventListener("click", () => show(current - 1));
  plate
    .querySelector(".next")
    .addEventListener("click", () => show(current + 1));
  plate.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") show(current + 1);
    if (event.key === "ArrowLeft") show(current - 1);
  });
  let start;
  plate.addEventListener("touchstart", (event) => (start = event.touches[0]), {
    passive: true,
  });
  plate.addEventListener("touchend", (event) => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
      show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
}

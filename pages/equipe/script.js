"use strict";

document.body.dataset.page = "team";

const menuButton = document.querySelector("#menuBtn");
const nav = document.querySelector("#nav");
const badge = document.querySelector("#badge");

const setMenuOpen = (opened) => {
  nav.classList.toggle("open", opened);
  menuButton.setAttribute("aria-expanded", String(opened));
  menuButton.setAttribute("aria-label", opened ? "Fechar menu" : "Abrir menu");
};

menuButton.addEventListener("click", () =>
  setMenuOpen(!nav.classList.contains("open")),
);
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});
document.addEventListener("click", (event) => {
  if (
    nav.classList.contains("open") &&
    !nav.contains(event.target) &&
    !menuButton.contains(event.target)
  ) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenuOpen(false);
    menuButton.focus();
  }
});

try {
  const state = JSON.parse(localStorage.getItem("nutri-agendamento") || "{}");
  const count = Object.values(state.itens || {}).reduce(
    (total, quantity) => total + quantity,
    0,
  );
  badge.textContent = String(count);
  badge.hidden = count === 0;
} catch {
  badge.textContent = "0";
  badge.hidden = true;
}

"use strict";

document.body.dataset.page = "team";

const menuButton = document.querySelector("#menuBtn");
const nav = document.querySelector("#nav");
const badge = document.querySelector("#badge");

menuButton.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(opened));
  menuButton.setAttribute("aria-label", opened ? "Fechar menu" : "Abrir menu");
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) nav.classList.remove("open");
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

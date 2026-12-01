"use strict";

const passwordField = document.querySelector("#password");
const togglePassword = document.querySelector("#togglePassword");
const loginForm = document.querySelector("#loginForm");
const loginMessage = document.querySelector("#loginMessage");

togglePassword.addEventListener("click", () => {
  const visible = passwordField.type === "password";
  passwordField.type = visible ? "text" : "password";
  togglePassword.textContent = visible ? "Ocultar" : "Mostrar";
  togglePassword.setAttribute(
    "aria-label",
    visible ? "Ocultar senha" : "Mostrar senha",
  );
  togglePassword.setAttribute("aria-pressed", String(visible));
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loginMessage.textContent =
    "A tela está pronta, mas o acesso ainda não está conectado a um sistema de contas.";
});

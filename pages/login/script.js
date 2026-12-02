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

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "";
  const email = document.querySelector("#email").value.trim().toLowerCase();
  const password = passwordField.value;

  try {
    const accounts = JSON.parse(localStorage.getItem("nutri-contas") || "[]");
    const account = accounts.find((item) => item.email === email);
    if (!account) {
      loginMessage.textContent = "Não encontramos esse cadastro. Crie sua conta para continuar.";
      return;
    }
    if (account.senha !== (await hashPassword(password))) {
      loginMessage.textContent = "E-mail ou senha incorretos.";
      return;
    }
    sessionStorage.setItem("nutri-sessao", account.email);
    loginMessage.textContent = `Acesso confirmado. Olá, ${account.nome}.`;
  } catch {
    loginMessage.textContent = "Não foi possível acessar seus dados neste navegador.";
  }
});

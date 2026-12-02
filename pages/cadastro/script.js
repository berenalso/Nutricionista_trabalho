"use strict";

const signupForm = document.querySelector("#signupForm");
const formMessage = document.querySelector("#formMessage");

async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (value) =>
    value.toString(16).padStart(2, "0"),
  ).join("");
}

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.className = "form-message";

  const name = document.querySelector("#name").value.trim();
  const email = document.querySelector("#email").value.trim().toLowerCase();
  const password = document.querySelector("#password").value;
  const confirmPassword = document.querySelector("#confirmPassword").value;

  if (password !== confirmPassword) {
    formMessage.textContent = "As senhas não são iguais. Confira e tente novamente.";
    formMessage.classList.add("error");
    return;
  }

  try {
    const accounts = JSON.parse(localStorage.getItem("nutri-contas") || "[]");
    if (accounts.some((account) => account.email === email)) {
      formMessage.textContent = "Já existe uma conta com esse e-mail. Entre ou use outro e-mail.";
      formMessage.classList.add("error");
      return;
    }

    accounts.push({ nome: name, email, senha: await hashPassword(password) });
    localStorage.setItem("nutri-contas", JSON.stringify(accounts));
    formMessage.textContent = "Conta criada. Agora você já pode entrar com seu e-mail e senha.";
    signupForm.reset();
  } catch {
    formMessage.textContent = "Não foi possível salvar seu cadastro neste navegador.";
    formMessage.classList.add("error");
  }
});

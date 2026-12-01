"use strict";

/* ---------- Dados ---------- */
const SERVICOS = [
  { id: 1, ico: "🥗", titulo: "Consulta Avulsa", cat: "Consultas", mod: "Presencial", preco: 120, desc: "Avaliação completa e plano alimentar inicial.", det: ["Anamnese e histórico alimentar", "Plano alimentar personalizado", "Duração: 60 minutos"] },
  { id: 2, ico: "💻", titulo: "Consulta Online", cat: "Consultas", mod: "Online", preco: 100, desc: "Mesma avaliação, por videochamada.", det: ["Videochamada com link por WhatsApp", "Plano alimentar em PDF", "Duração: 50 minutos"] },
  { id: 3, ico: "📅", titulo: "Acompanhamento Trimestral", cat: "Planos", mod: "Online", preco: 390, desc: "3 meses de acompanhamento com retornos mensais.", det: ["3 consultas online", "Ajustes no plano a cada retorno", "Suporte por WhatsApp"] },
  { id: 4, ico: "🤝", titulo: "Acompanhamento Presencial", cat: "Planos", mod: "Presencial", preco: 450, desc: "3 meses de consultas no consultório com bioimpedância.", det: ["3 consultas presenciais", "Bioimpedância em cada retorno", "Suporte por WhatsApp"] },
  { id: 5, ico: "🏃", titulo: "Nutrição Esportiva", cat: "Especialidades", mod: "Presencial", preco: 160, desc: "Estratégia alimentar para treino e competição.", det: ["Avaliação da rotina de treino", "Plano de pré e pós-treino", "Orientação sobre suplementos"] },
  { id: 6, ico: "📊", titulo: "Bioimpedância", cat: "Avaliações", mod: "Presencial", preco: 80, desc: "Análise de gordura, massa muscular e hidratação.", det: ["Exame em 15 minutos", "Relatório impresso", "Jejum de 4 horas recomendado"] }
];
const SLOTS = ["08:00", "09:00", "10:00", "11:00", "14:00", "15:00", "16:00", "17:00"];
const CUPOM = { codigo: "PRIMEIRA10", pct: 0.1 };
const KEY = "nutri-agendamento", KEY_OCUP = "nutri-ocupados";

/* ---------- Utilidades ---------- */
const $ = (s) => document.querySelector(s);
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const br = (s) => s.split("-").reverse().join("/");
function load(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) || padrao; } catch { return padrao; } }
function store(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignora */ } }
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
let toastTimer;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2200); }

/* ---------- Estado ---------- */
let st = load(KEY, { itens: {}, data: null, hora: null, cupom: false });
let ocupados = load(KEY_OCUP, []);
let filtro = "Todos";
const salvar = () => store(KEY, st);
const idsValidos = new Set(SERVICOS.map((s) => String(s.id)));
st.itens = Object.fromEntries(Object.entries(st.itens || {}).filter(([id, q]) => idsValidos.has(id) && Number.isInteger(q) && q > 0));
if (st.data && !proximosDias().some((d) => iso(d) === st.data)) { st.data = null; st.hora = null; }
if (st.hora && !SLOTS.includes(st.hora)) st.hora = null;

/* ---------- Menu ---------- */
$("#menuBtn").addEventListener("click", () => {
  const aberto = $("#nav").classList.toggle("open");
  $("#menuBtn").setAttribute("aria-expanded", aberto);
});
$("#nav").addEventListener("click", () => { $("#nav").classList.remove("open"); });

/* ---------- Serviços ---------- */
function renderCards() {
  const lista = SERVICOS.filter((s) => filtro === "Todos" || s.mod === filtro);
  $("#cards").innerHTML = lista.map((s) => `
    <article class="card">
      <span class="ico" aria-hidden="true">${s.ico}</span>
      <div class="tags"><span class="tag">${s.cat}</span><span class="tag ${s.mod === "Online" ? "online" : ""}">${s.mod}</span></div>
      <h3>${s.titulo}</h3>
      <p>${s.desc}</p>
      <span class="price">${brl(s.preco)}</span>
      <div class="row-btn">
        <button class="btn ghost" data-det="${s.id}">Detalhes</button>
        <button class="btn" data-add="${s.id}">Adicionar</button>
      </div>
    </article>`).join("");
}
document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
  filtro = c.dataset.f;
  document.querySelectorAll(".chip").forEach((x) => {
    x.classList.toggle("on", x === c);
    x.setAttribute("aria-pressed", String(x === c));
  });
  renderCards();
}));
$("#cards").addEventListener("click", (e) => {
  const add = e.target.dataset.add, det = e.target.dataset.det;
  if (add) adicionar(+add);
  if (det) abrirModal(+det);
});
function abrirModal(id) {
  const s = SERVICOS.find((x) => x.id === id);
  $("#mBody").innerHTML = `
    <h3 id="mTitle">${s.ico} ${s.titulo}</h3>
    <div class="tags"><span class="tag">${s.cat}</span><span class="tag ${s.mod === "Online" ? "online" : ""}">${s.mod}</span></div>
    <p>${s.desc}</p>
    <ul>${s.det.map((d) => `<li>${d}</li>`).join("")}</ul>
    <p class="price">${brl(s.preco)}</p>
    <button class="btn" id="mAdd">Adicionar ao agendamento</button>`;
  $("#mAdd").onclick = () => { adicionar(id); $("#modal").close(); };
  $("#modal").showModal();
}
$("#mClose").addEventListener("click", () => $("#modal").close());
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") $("#modal").close(); });

/* ---------- Calculadora ---------- */
$("#calcForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const p = +$("#peso").value, h = +$("#altura").value, i = +$("#idade").value;
  const imc = p / ((h / 100) ** 2);
  const faixa = imc < 18.5 ? "abaixo do peso" : imc < 25 ? "peso adequado" : imc < 30 ? "sobrepeso" : "obesidade";
  const tmb = 10 * p + 6.25 * h - 5 * i + ($("#sexo").value === "m" ? 5 : -161);
  $("#calcOut").textContent = `IMC ${imc.toFixed(1)} (${faixa}) · TMB aproximada de ${Math.round(tmb)} kcal/dia. Valores de referência, não substituem a consulta.`;
});

/* ---------- Agenda ---------- */
function proximosDias() {
  const dias = [], d = new Date();
  while (dias.length < 14) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) dias.push(new Date(d)); }
  return dias;
}
function ocupado(data, hora) {
  const soma = [...(data + hora)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return soma % 3 === 0 || ocupados.includes(`${data}|${hora}`);
}
function renderAgenda() {
  $("#dates").innerHTML = proximosDias().map((d) => {
    const v = iso(d), nome = d.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "");
    return `<button class="date ${st.data === v ? "on" : ""}" data-d="${v}" aria-pressed="${st.data === v}">${nome}<br>${pad(d.getDate())}/${pad(d.getMonth() + 1)}</button>`;
  }).join("");
  $("#times").innerHTML = st.data ? SLOTS.map((h) => {
    const oc = ocupado(st.data, h);
    return `<button class="time ${st.hora === h ? "on" : ""}" data-h="${h}" aria-pressed="${st.hora === h}" ${oc ? "disabled aria-label=\"" + h + " ocupado\"" : ""}>${h}</button>`;
  }).join("") : "";
  const txt = st.data && st.hora ? `Selecionado: ${br(st.data)} às ${st.hora}.` : st.data ? "Agora escolha um horário." : "Nenhum horário selecionado.";
  $("#slotInfo").textContent = txt;
  $("#resumoSlot").textContent = st.data && st.hora ? `Data e horário: ${br(st.data)} às ${st.hora}` : "Escolha data e horário na Agenda.";
}
$("#dates").addEventListener("click", (e) => {
  const b = e.target.closest(".date"); if (!b) return;
  st.data = b.dataset.d; st.hora = null; salvar(); renderAgenda();
});
$("#times").addEventListener("click", (e) => {
  const b = e.target.closest(".time"); if (!b || b.disabled) return;
  st.hora = b.dataset.h; salvar(); renderAgenda();
});

/* ---------- Resumo ---------- */
function adicionar(id) { st.itens[id] = (st.itens[id] || 0) + 1; salvar(); renderResumo(); toast("Adicionado ao agendamento"); }
function totais() {
  const sub = Object.entries(st.itens).reduce((a, [id, q]) => a + SERVICOS.find((s) => s.id === +id).preco * q, 0);
  const desc = st.cupom ? sub * CUPOM.pct : 0;
  return { sub, desc, total: sub - desc };
}
function renderResumo() {
  const ids = Object.keys(st.itens);
  $("#cartList").innerHTML = ids.length ? ids.map((id) => {
    const s = SERVICOS.find((x) => x.id === +id), q = st.itens[id];
    return `<div class="item"><div><b>${s.titulo}</b><br><small>${s.mod} · ${brl(s.preco)} por sessão</small></div>
      <div class="qty"><button data-m="${id}" aria-label="Diminuir">−</button><span>${q}</span><button data-p="${id}" aria-label="Aumentar">+</button></div>
      <div><b>${brl(s.preco * q)}</b></div><button class="link" data-r="${id}">Remover</button></div>`;
  }).join("") : `<p class="muted">Nenhum serviço escolhido. Adicione um em <a href="#servicos">Serviços</a>.</p>`;
  const t = totais();
  $("#sub").textContent = brl(t.sub); $("#desc").textContent = "− " + brl(t.desc); $("#total").textContent = brl(t.total);
  $("#badge").textContent = Object.values(st.itens).reduce((a, b) => a + b, 0);
  renderParcelas();
}
$("#cartList").addEventListener("click", (e) => {
  const { m, p, r } = e.target.dataset;
  if (p) st.itens[p]++;
  if (m && --st.itens[m] <= 0) delete st.itens[m];
  if (r) delete st.itens[r];
  salvar(); renderResumo();
});
$("#applyCoupon").addEventListener("click", () => {
  const ok = $("#cupom").value.trim().toUpperCase() === CUPOM.codigo;
  st.cupom = ok; salvar();
  $("#cupomMsg").textContent = ok ? "Cupom aplicado: 10% de desconto." : "Cupom inválido.";
  renderResumo();
});

/* ---------- Pagamento ---------- */
function parcelaInfo(n, total) {
  const v = n <= 3 ? total : total * Math.pow(1.0199, n);
  return { v, parcela: v / n, juros: n > 3 };
}
function renderParcelas() {
  const total = totais().total, atual = $("#parcelas").value || "1";
  $("#parcelas").innerHTML = [1, 2, 3, 4, 5, 6].map((n) => {
    const i = parcelaInfo(n, total);
    return `<option value="${n}" ${String(n) === atual ? "selected" : ""}>${n}x de ${brl(i.parcela)} ${i.juros ? "(com juros, total " + brl(i.v) + ")" : "sem juros"}</option>`;
  }).join("");
}
const forma = () => document.querySelector("input[name=pay]:checked").value;
function trocarForma() {
  const f = forma();
  $("#cardBox").hidden = f === "pix"; $("#pixBox").hidden = f !== "pix"; $("#parcelaBox").hidden = f !== "credito";
}
document.querySelectorAll("input[name=pay]").forEach((r) => r.addEventListener("change", trocarForma));
$("#copyPix").addEventListener("click", () => { navigator.clipboard?.writeText($("#pixCode").textContent); toast("Código PIX copiado"); });
$("#qr").innerHTML = Array.from({ length: 196 }, (_, i) => `<i class="${(i * 7 + (i % 5) * 3) % 4 === 0 ? "w" : ""}"></i>`).join("");

/* ---------- Máscaras e validação ---------- */
$("#cpf").addEventListener("input", (e) => {
  const d = e.target.value.replace(/\D/g, "").slice(0, 11);
  e.target.value = d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
});
$("#cnum").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "); });
$("#cval").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4).replace(/(\d{2})(\d)/, "$1/$2"); });
function cpfOk(c) {
  c = c.replace(/\D/g, "");
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (let t = 9; t < 11; t++) {
    let s = 0;
    for (let i = 0; i < t; i++) s += c[i] * (t + 1 - i);
    if (((s * 10) % 11) % 10 !== +c[t]) return false;
  }
  return true;
}
const erro = (id, msg) => { $("#e-" + id).textContent = msg || ""; return !msg; };
function validar() {
  const contato = $("#contato").value.trim();
  let ok = true;
  ok = erro("nome", $("#nome").value.trim().split(/\s+/).length < 2 ? "Informe nome e sobrenome." : "") && ok;
  ok = erro("cpf", cpfOk($("#cpf").value) ? "" : "CPF inválido.") && ok;
  ok = erro("contato", /^\S+@\S+\.\S+$/.test(contato) || contato.replace(/\D/g, "").length >= 10 ? "" : "Informe um e-mail ou WhatsApp com DDD.") && ok;
  ok = erro("objetivo", $("#objetivo").value ? "" : "Selecione seu objetivo.") && ok;
  const cartao = forma() !== "pix";
  ok = erro("cnum", !cartao || $("#cnum").value.replace(/\D/g, "").length === 16 ? "" : "Informe os 16 dígitos.") && ok;
  const m = $("#cval").value.match(/^(\d{2})\/(\d{2})$/);
  const agora = new Date(), anoValidade = m ? 2000 + +m[2] : 0;
  const validadeFutura = m && +m[1] >= 1 && +m[1] <= 12 &&
    (anoValidade > agora.getFullYear() || (anoValidade === agora.getFullYear() && +m[1] >= agora.getMonth() + 1));
  ok = erro("cval", !cartao || validadeFutura ? "" : "Informe uma validade futura no formato MM/AA.") && ok;
  ok = erro("ccvv", !cartao || /^\d{3}$/.test($("#ccvv").value) ? "" : "3 dígitos.") && ok;
  let geral = "";
  if (!Object.keys(st.itens).length) geral = "Adicione ao menos um serviço.";
  else if (!st.data || !st.hora) geral = "Escolha data e horário na Agenda.";
  return erro("geral", geral) && ok;
}

/* ---------- Finalização ---------- */
$("#payForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!validar()) return;
  const t = totais(), f = forma(), n = +$("#parcelas").value;
  const pagto = f === "pix" ? "PIX" : f === "debito" ? "Cartão de débito" : `Cartão de crédito em ${n}x de ${brl(parcelaInfo(n, t.total).parcela)}`;
  const total = f === "credito" ? parcelaInfo(n, t.total).v : t.total;
  const servicos = Object.entries(st.itens).map(([id, q]) => `${SERVICOS.find((s) => s.id === +id).titulo} (${q}x)`).join(", ");
  $("#receipt").innerHTML = `
    <h3>✓ Agendamento confirmado</h3>
    <dl>
      <dt>Código</dt><dd>NL-${Math.floor(100000 + Math.random() * 900000)}</dd>
      <dt>Data e horário</dt><dd>${br(st.data)} às ${st.hora}</dd>
      <dt>Serviços</dt><dd>${servicos}</dd>
      <dt>Paciente</dt><dd>${escapeHTML($("#nome").value.trim())} · CPF ${escapeHTML($("#cpf").value)}</dd>
      <dt>Contato</dt><dd>${escapeHTML($("#contato").value.trim())}</dd>
      <dt>Objetivo</dt><dd>${escapeHTML($("#objetivo").value)}</dd>
      <dt>Pagamento</dt><dd>${pagto}</dd>
      <dt>Total</dt><dd><b>${brl(total)}</b></dd>
    </dl>
    <button class="btn ghost" id="novo">Fazer novo agendamento</button>`;
  ocupados.push(`${st.data}|${st.hora}`); store(KEY_OCUP, ocupados);
  $("#checkout").hidden = true; $("#receipt").hidden = false;
  st = { itens: {}, data: null, hora: null, cupom: false }; salvar();
  renderResumo(); renderAgenda();
  $("#receipt").scrollIntoView({ behavior: "smooth", block: "center" });
  $("#novo").onclick = () => { $("#receipt").hidden = true; $("#checkout").hidden = false; $("#payForm").reset(); trocarForma(); location.hash = "#servicos"; };
});

/* ---------- Início ---------- */
renderCards(); renderAgenda(); renderResumo(); trocarForma();
if (st.cupom) $("#cupomMsg").textContent = "Cupom aplicado: 10% de desconto.";


document.body.dataset.page = "home";
document.body.classList.add("page-inicio");

("use strict");

const SERVICOS = [
  {
    id: 1,
    ico: "🥗",
    titulo: "Consulta Avulsa",
    cat: "Consultas",
    mod: "Presencial",
    preco: 120,
    desc: "Avaliação completa e plano alimentar inicial.",
    det: [
      "Anamnese e histórico alimentar",
      "Plano alimentar personalizado",
      "Duração: 60 minutos",
    ],
  },
  {
    id: 2,
    ico: "💻",
    titulo: "Consulta Online",
    cat: "Consultas",
    mod: "Online",
    preco: 100,
    desc: "Avaliação e orientação por videochamada.",
    det: [
      "Videochamada com link demonstrativo",
      "Plano alimentar personalizado",
      "Duração: 50 minutos",
    ],
  },
  {
    id: 3,
    ico: "📅",
    titulo: "Acompanhamento Trimestral",
    cat: "Planos",
    mod: "Online",
    preco: 390,
    desc: "Três meses de acompanhamento com retornos mensais.",
    det: [
      "3 consultas online",
      "Ajustes no plano a cada retorno",
      "Acompanhamento entre as consultas",
    ],
  },
  {
    id: 4,
    ico: "🤝",
    titulo: "Acompanhamento Presencial",
    cat: "Planos",
    mod: "Presencial",
    preco: 450,
    desc: "Três meses de consultas no consultório.",
    det: [
      "3 consultas presenciais",
      "Bioimpedância demonstrativa",
      "Acompanhamento entre as consultas",
    ],
  },
  {
    id: 5,
    ico: "🏃",
    titulo: "Nutrição Esportiva",
    cat: "Especialidades",
    mod: "Presencial",
    preco: 160,
    desc: "Estratégia alimentar para treino e competição.",
    det: [
      "Avaliação da rotina de treino",
      "Plano de pré e pós-treino",
      "Orientação individualizada",
    ],
  },
  {
    id: 6,
    ico: "📊",
    titulo: "Bioimpedância",
    cat: "Avaliações",
    mod: "Presencial",
    preco: 80,
    desc: "Avaliação demonstrativa de composição corporal.",
    det: [
      "Avaliação em 15 minutos",
      "Resultados explicados na consulta",
      "Agendamento presencial",
    ],
  },
];
const SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];
const KEY = "nutri-agendamento",
  KEY_OCUP = "nutri-ocupados",
  KEY_PACIENTE = "nutri-paciente",
  KEY_RECIBO = "nutri-recibo";
const $ = (selector) => document.querySelector(selector);
const brl = (value) =>
  Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
const pad = (value) => String(value).padStart(2, "0");
const iso = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const brDate = (value) =>
  value ? value.split("-").reverse().join("/") : "Data não escolhida";
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* armazenamento opcional */
  }
};
const escapeHTML = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const getState = () => {
  const state = read(KEY, { itens: {}, data: null, hora: null, cupom: false });
  const validIds = new Set(SERVICOS.map((service) => String(service.id)));
  state.itens = Object.fromEntries(
    Object.entries(state.itens || {}).filter(
      ([id, qty]) => validIds.has(id) && Number.isInteger(qty) && qty > 0,
    ),
  );
  return state;
};
let state = getState();
let toastTimer;
if (state.data && !upcomingDates().some((date) => iso(date) === state.data)) {
  state.data = null;
  state.hora = null;
}
if (state.hora && !SLOTS.includes(state.hora)) state.hora = null;

function saveState() {
  write(KEY, state);
  updateBadge();
}
function updateBadge() {
  const badge = $("#badge");
  if (badge)
    badge.textContent = Object.values(state.itens).reduce(
      (sum, qty) => sum + qty,
      0,
    );
}
function toast(message) {
  const element = $("#toast");
  if (!element) return;
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2200);
}
function totalValues() {
  const subtotal = Object.entries(state.itens).reduce(
    (sum, [id, qty]) =>
      sum +
      (SERVICOS.find((service) => service.id === Number(id))?.preco || 0) * qty,
    0,
  );
  const discount = state.cupom ? subtotal * 0.1 : 0;
  return { subtotal, discount, total: subtotal - discount };
}
function serviceNames() {
  return Object.entries(state.itens).map(
    ([id, qty]) =>
      `${SERVICOS.find((service) => service.id === Number(id))?.titulo || "Serviço"} (${qty}x)`,
  );
}

const menuButton = $("#menuBtn"),
  nav = $("#nav");
if (menuButton && nav)
  menuButton.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(opened));
    menuButton.setAttribute(
      "aria-label",
      opened ? "Fechar menu" : "Abrir menu",
    );
  });
if (nav)
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) nav.classList.remove("open");
  });
updateBadge();

/* Home search: send the selected filters to the service list. */
if (document.body.dataset.page === "home") {
  let modality = "Todos";
  document.querySelectorAll(".mode-option").forEach((button) => {
    button.addEventListener("click", () => {
      modality = button.dataset.mode;
      document.querySelectorAll(".mode-option").forEach((option) => {
        option.classList.toggle("active", option === button);
        option.setAttribute("aria-pressed", String(option === button));
      });
    });
  });
  $("#homeSearch").addEventListener("submit", (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    const query = $("#homeSearchQuery").value.trim();
    if (query) params.set("q", query);
    if (modality !== "Todos") params.set("mod", modality);
    const suffix = params.toString();
    location.href = `../servicos/index.html${suffix ? `?${suffix}` : ""}`;
  });
}

/* Services page */
if (document.body.dataset.page === "services") {
  let filter = "Todos";
  let query = "";
  const cards = $("#cards");
  const normalize = (value) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const drawCards = () => {
    const matches = SERVICOS.filter((service) => {
      const matchesMode = filter === "Todos" || service.mod === filter;
      const searchable = normalize(
        `${service.titulo} ${service.cat} ${service.desc} ${service.mod}`,
      );
      return matchesMode && (!query || searchable.includes(normalize(query)));
    });
    cards.innerHTML = matches
      .map(
        (service) => `
      <article class="card"><span class="ico" aria-hidden="true">${service.ico}</span>
        <div class="tags"><span class="tag">${service.cat}</span><span class="tag ${service.mod === "Online" ? "online" : ""}">${service.mod}</span></div>
        <h2>${service.titulo}</h2><p>${service.desc}</p><span class="price">${brl(service.preco)}</span>
        <div class="row-btn"><button class="btn ghost" data-details="${service.id}">Detalhes</button><button class="btn" data-add="${service.id}">Adicionar</button></div></article>`,
      )
      .join("");
    $("#resultCount").textContent =
      `${matches.length} ${matches.length === 1 ? "atendimento encontrado" : "atendimentos encontrados"}.`;
    if (!matches.length) {
      cards.innerHTML = `<p class="empty-results">Nenhum atendimento corresponde à busca. Tente outro termo ou remova os filtros.</p>`;
    }
  };
  const params = new URLSearchParams(location.search);
  const requestedMode = params.get("mod");
  if (["Online", "Presencial"].includes(requestedMode)) filter = requestedMode;
  query = params.get("q")?.trim() || "";
  $("#serviceQuery").value = query;
  document.querySelectorAll(".chip").forEach((button) => {
    const active = button.dataset.f === filter;
    button.classList.toggle("on", active);
    button.setAttribute("aria-pressed", String(active));
  });
  $("#serviceSearchForm").addEventListener("submit", (event) => {
    event.preventDefault();
    query = $("#serviceQuery").value.trim();
    drawCards();
  });
  $("#serviceQuery").addEventListener("input", (event) => {
    query = event.target.value.trim();
    drawCards();
  });
  document.querySelectorAll(".chip").forEach((button) =>
    button.addEventListener("click", () => {
      filter = button.dataset.f;
      document.querySelectorAll(".chip").forEach((chip) => {
        chip.classList.toggle("on", chip === button);
        chip.setAttribute("aria-pressed", String(chip === button));
      });
      drawCards();
    }),
  );
  cards.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const service = SERVICOS.find(
      (item) =>
        item.id === Number(button.dataset.add || button.dataset.details),
    );
    if (!service) return;
    if (button.dataset.add) {
      state.itens[service.id] = (state.itens[service.id] || 0) + 1;
      saveState();
      toast("Adicionado ao agendamento");
    } else {
      $("#mBody").innerHTML =
        `<h2 id="mTitle">${service.ico} ${service.titulo}</h2><div class="tags"><span class="tag">${service.cat}</span><span class="tag">${service.mod}</span></div><p>${service.desc}</p><ul>${service.det.map((detail) => `<li>${detail}</li>`).join("")}</ul><p class="price">${brl(service.preco)}</p><button class="btn" id="modalAdd">Adicionar ao agendamento</button>`;
      $("#modalAdd").onclick = () => {
        state.itens[service.id] = (state.itens[service.id] || 0) + 1;
        saveState();
        $("#modal").close();
        toast("Adicionado ao agendamento");
      };
      $("#modal").showModal();
    }
  });
  $("#mClose").addEventListener("click", () => $("#modal").close());
  $("#modal").addEventListener("click", (event) => {
    if (event.target.id === "modal") $("#modal").close();
  });
  drawCards();
}

/* Interactive calendar page */
function upcomingDates() {
  const dates = [],
    date = new Date();
  while (dates.length < 14) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0) dates.push(new Date(date));
  }
  return dates;
}
function slotIsBusy(date, time) {
  const booked = read(KEY_OCUP, []);
  const checksum = [...(date + time)].reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
  return checksum % 3 === 0 || booked.includes(`${date}|${time}`);
}
if (document.body.dataset.page === "agenda") {
  const datesElement = $("#dates"),
    timesElement = $("#times");
  const drawCalendar = () => {
    datesElement.innerHTML = upcomingDates()
      .map((date) => {
        const value = iso(date),
          label = date
            .toLocaleDateString("pt-BR", { weekday: "short" })
            .replace(".", "");
        return `<button class="date ${state.data === value ? "on" : ""}" data-date="${value}" aria-pressed="${state.data === value}">${label}<br>${pad(date.getDate())}/${pad(date.getMonth() + 1)}</button>`;
      })
      .join("");
    timesElement.innerHTML = state.data
      ? SLOTS.map((time) => {
          const busy = slotIsBusy(state.data, time);
          return `<button class="time ${state.hora === time ? "on" : ""}" data-time="${time}" aria-pressed="${state.hora === time}" ${busy ? `disabled aria-label="${time} ocupado"` : ""}>${time}</button>`;
        }).join("")
      : "";
    $("#slotInfo").textContent =
      state.data && state.hora
        ? `Selecionado: ${brDate(state.data)} às ${state.hora}.`
        : state.data
          ? "Agora escolha um horário."
          : "Escolha uma data para ver os horários.";
  };
  datesElement.addEventListener("click", (event) => {
    const button = event.target.closest("[data-date]");
    if (!button) return;
    state.data = button.dataset.date;
    state.hora = null;
    saveState();
    drawCalendar();
  });
  timesElement.addEventListener("click", (event) => {
    const button = event.target.closest("[data-time]");
    if (!button || button.disabled) return;
    state.hora = button.dataset.time;
    saveState();
    drawCalendar();
  });
  drawCalendar();
}

/* Booking summary page */
if (document.body.dataset.page === "summary") {
  const cart = $("#cartList");
  const drawSummary = () => {
    cart.innerHTML =
      Object.entries(state.itens)
        .map(([id, qty]) => {
          const service = SERVICOS.find((item) => item.id === Number(id));
          if (!service) return "";
          return `<div class="item"><div><b>${service.titulo}</b><br><small>${service.mod} · ${brl(service.preco)} por sessão</small></div><div class="qty"><button data-minus="${id}" aria-label="Diminuir quantidade">−</button><span>${qty}</span><button data-plus="${id}" aria-label="Aumentar quantidade">+</button></div><strong>${brl(service.preco * qty)}</strong><button class="link" data-remove="${id}">Remover</button></div>`;
        })
        .join("") ||
      `<p class="muted">Nenhum serviço escolhido. <a href="../servicos/index.html">Escolher serviço</a>.</p>`;
    const totals = totalValues();
    $("#sub").textContent = brl(totals.subtotal);
    $("#desc").textContent = `− ${brl(totals.discount)}`;
    $("#total").textContent = brl(totals.total);
    $("#resumoSlot").textContent =
      state.data && state.hora
        ? `Data e horário: ${brDate(state.data)} às ${state.hora}`
        : "Data e horário ainda não escolhidos.";
    $("#cupomMsg").textContent = state.cupom
      ? "Cupom PRIMEIRA10 aplicado: 10% de desconto."
      : "";
    updateBadge();
  };
  cart.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const id =
      button.dataset.minus || button.dataset.plus || button.dataset.remove;
    if (!id) return;
    if (button.dataset.remove) delete state.itens[id];
    else if (button.dataset.plus) state.itens[id]++;
    else if (--state.itens[id] <= 0) delete state.itens[id];
    saveState();
    drawSummary();
  });
  $("#applyCoupon").addEventListener("click", () => {
    state.cupom = $("#cupom").value.trim().toUpperCase() === "PRIMEIRA10";
    saveState();
    drawSummary();
    if (!state.cupom)
      $("#cupomMsg").textContent =
        "Cupom inválido. Confira o código e tente novamente.";
  });
  drawSummary();
}

/* Patient details page: keep only in this browser tab session. */
if (document.body.dataset.page === "patient") {
  const patientForm = $("#patientForm"),
    fields = ["nome", "cpf", "contato", "objetivo"];
  const storedPatient = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY_PACIENTE) || "{}");
    } catch {
      return {};
    }
  })();
  fields.forEach((id) => {
    if (storedPatient[id]) $("#" + id).value = storedPatient[id];
  });
  $("#cpf").addEventListener("input", (event) => {
    const digits = event.target.value.replace(/\D/g, "").slice(0, 11);
    event.target.value = digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  });
  patientForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("#nome").value.trim(),
      cpf = $("#cpf").value.replace(/\D/g, ""),
      contact = $("#contato").value.trim();
    const cpfValid = (value) => {
      if (value.length !== 11 || /^(\d)\1+$/.test(value)) return false;
      for (let limit = 9; limit < 11; limit++) {
        let sum = 0;
        for (let index = 0; index < limit; index++)
          sum += Number(value[index]) * (limit + 1 - index);
        if (((sum * 10) % 11) % 10 !== Number(value[limit])) return false;
      }
      return true;
    };
    const errors = {
      nome: name.split(/\s+/).length < 2 ? "Informe nome e sobrenome." : "",
      cpf: cpfValid(cpf) ? "" : "Informe um CPF válido para a simulação.",
      contato:
        /^\S+@\S+\.\S+$/.test(contact) ||
        contact.replace(/\D/g, "").length >= 10
          ? ""
          : "Informe e-mail ou WhatsApp com DDD.",
      objetivo: $("#objetivo").value ? "" : "Selecione seu objetivo.",
    };
    let valid = true;
    Object.entries(errors).forEach(([id, message]) => {
      $("#e-" + id).textContent = message;
      if (message) valid = false;
    });
    if (!Object.keys(state.itens).length) {
      $("#e-geral").textContent = "Adicione um serviço antes de continuar.";
      valid = false;
    } else if (!state.data || !state.hora) {
      $("#e-geral").textContent = "Escolha uma data e horário na agenda.";
      valid = false;
    } else $("#e-geral").textContent = "";
    if (!valid) return;
    const patient = Object.fromEntries(
      fields.map((id) => [id, $("#" + id).value.trim()]),
    );
    try {
      sessionStorage.setItem(KEY_PACIENTE, JSON.stringify(patient));
    } catch {
      /* segue sem salvar */
    }
    location.href = "../pagamento/index.html";
  });
}

/* Simulated payment page */
function installmentInfo(count, amount) {
  const total = count <= 3 ? amount : amount * Math.pow(1.0199, count);
  return { total, each: total / count, interest: count > 3 };
}
if (document.body.dataset.page === "payment") {
  const patient = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY_PACIENTE) || "null");
    } catch {
      return null;
    }
  })();
  const totals = totalValues();
  $("#paymentTotal").textContent = brl(totals.total);
  $("#paymentItems").textContent =
    serviceNames().join(", ") || "Nenhum serviço no resumo.";
  $("#paymentSlot").textContent =
    state.data && state.hora
      ? `${brDate(state.data)} às ${state.hora}`
      : "Data e horário não escolhidos.";
  const installmentSelect = $("#parcelas");
  const refreshInstallments = () => {
    const selected = installmentSelect.value || "1";
    installmentSelect.innerHTML = [1, 2, 3, 4, 5, 6]
      .map((count) => {
        const info = installmentInfo(count, totalValues().total);
        return `<option value="${count}" ${String(count) === selected ? "selected" : ""}>${count}x de ${brl(info.each)} ${info.interest ? `(com juros, total ${brl(info.total)})` : "sem juros"}</option>`;
      })
      .join("");
  };
  const paymentMethod = () => $("input[name=pay]:checked").value;
  const refreshMethod = () => {
    const method = paymentMethod();
    $("#cardBox").hidden = method === "pix";
    $("#pixBox").hidden = method !== "pix";
    $("#parcelaBox").hidden = method !== "credito";
  };
  document
    .querySelectorAll("input[name=pay]")
    .forEach((radio) => radio.addEventListener("change", refreshMethod));
  refreshInstallments();
  refreshMethod();
  $("#cnum").addEventListener("input", (event) => {
    event.target.value = event.target.value
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(\d{4})(?=\d)/g, "$1 ");
  });
  $("#cval").addEventListener("input", (event) => {
    event.target.value = event.target.value
      .replace(/\D/g, "")
      .slice(0, 4)
      .replace(/(\d{2})(\d)/, "$1/$2");
  });
  $("#copyPix").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("#pixCode").textContent);
      toast("Código demonstrativo copiado");
    } catch {
      toast("Selecione e copie o código demonstrativo");
    }
  });
  $("#qr").innerHTML = Array.from(
    { length: 196 },
    (_, index) =>
      `<i class="${(index * 7 + (index % 5) * 3) % 4 === 0 ? "w" : ""}"></i>`,
  ).join("");
  $("#paymentForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const method = paymentMethod(),
      cardRequired = method !== "pix";
    const expiry = $("#cval").value.match(/^(\d{2})\/(\d{2})$/),
      now = new Date();
    const expiryValid =
      expiry &&
      Number(expiry[1]) >= 1 &&
      Number(expiry[1]) <= 12 &&
      (2000 + Number(expiry[2]) > now.getFullYear() ||
        (2000 + Number(expiry[2]) === now.getFullYear() &&
          Number(expiry[1]) >= now.getMonth() + 1));
    const errors = {
      cnum:
        !cardRequired || $("#cnum").value.replace(/\D/g, "").length === 16
          ? ""
          : "Digite os 16 números do cartão.",
      cval:
        !cardRequired || expiryValid
          ? ""
          : "Informe uma validade futura no formato MM/AA.",
      ccvv:
        !cardRequired || /^\d{3}$/.test($("#ccvv").value)
          ? ""
          : "Digite os 3 números do CVV.",
    };
    let valid =
      Boolean(patient) &&
      Object.keys(state.itens).length > 0 &&
      Boolean(state.data && state.hora);
    Object.entries(errors).forEach(([id, message]) => {
      $("#e-" + id).textContent = message;
      if (message) valid = false;
    });
    if (!patient)
      $("#e-geral").textContent =
        "Preencha os dados do paciente antes de continuar.";
    else if (!Object.keys(state.itens).length)
      $("#e-geral").textContent = "Adicione um serviço ao resumo.";
    else if (!state.data || !state.hora)
      $("#e-geral").textContent = "Escolha data e horário na agenda.";
    else $("#e-geral").textContent = "";
    if (!valid) return;
    const count = Number(installmentSelect.value || 1),
      charge =
        method === "credito"
          ? installmentInfo(count, totals.total)
          : { total: totals.total, each: totals.total };
    const paymentLabel =
      method === "pix"
        ? "PIX (simulado)"
        : method === "debito"
          ? "Cartão de débito (simulado)"
          : `Cartão de crédito em ${count}x de ${brl(charge.each)} (simulado)`;
    const receipt = {
      codigo: `NL-${Math.floor(100000 + Math.random() * 900000)}`,
      servicos: serviceNames(),
      paciente: patient,
      data: state.data,
      hora: state.hora,
      pagamento: paymentLabel,
      total: charge.total,
    };
    try {
      sessionStorage.setItem(KEY_RECIBO, JSON.stringify(receipt));
    } catch {
      /* aviso permanece na tela */
    }
    const occupied = read(KEY_OCUP, []);
    occupied.push(`${state.data}|${state.hora}`);
    write(KEY_OCUP, occupied);
    state = { itens: {}, data: null, hora: null, cupom: false };
    saveState();
    location.href = "../confirmacao/index.html";
  });
}

/* Confirmation screen */
if (document.body.dataset.page === "confirmation") {
  const receipt = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY_RECIBO) || "null");
    } catch {
      return null;
    }
  })();
  if (!receipt) {
    $("#receipt").innerHTML =
      `<h2>Nenhuma confirmação nesta sessão</h2><p>Para ver o comprovante, faça uma simulação de agendamento.</p>`;
  } else {
    $("#receipt").innerHTML =
      `<h2>✓ Agendamento confirmado</h2><p>Este comprovante é demonstrativo e não representa uma reserva real.</p><dl><dt>Código</dt><dd>${escapeHTML(receipt.codigo)}</dd><dt>Data e horário</dt><dd>${escapeHTML(brDate(receipt.data))} às ${escapeHTML(receipt.hora)}</dd><dt>Serviços</dt><dd>${receipt.servicos.map(escapeHTML).join(", ")}</dd><dt>Paciente</dt><dd>${escapeHTML(receipt.paciente.nome)} · CPF ${escapeHTML(receipt.paciente.cpf)}</dd><dt>Contato</dt><dd>${escapeHTML(receipt.paciente.contato)}</dd><dt>Objetivo</dt><dd>${escapeHTML(receipt.paciente.objetivo)}</dd><dt>Pagamento</dt><dd>${escapeHTML(receipt.pagamento)}</dd><dt>Total</dt><dd><b>${brl(receipt.total)}</b></dd></dl>`;
    try {
      sessionStorage.removeItem(KEY_PACIENTE);
    } catch {
      /* armazenamento opcional */
    }
  }
}

/* Optional educational calculator */
if (document.body.dataset.page === "extras") {
  $("#calcForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const weight = Number($("#peso").value),
      height = Number($("#altura").value),
      age = Number($("#idade").value);
    const bmi = weight / (height / 100) ** 2;
    const category =
      bmi < 18.5
        ? "abaixo da faixa de referência"
        : bmi < 25
          ? "na faixa de referência"
          : bmi < 30
            ? "acima da faixa de referência"
            : "bem acima da faixa de referência";
    const tmb =
      10 * weight +
      6.25 * height -
      5 * age +
      ($("#sexo").value === "m" ? 5 : -161);
    $("#calcOut").textContent =
      `IMC estimado: ${bmi.toFixed(1)} (${category}). TMB estimada: ${Math.round(tmb)} kcal/dia. São cálculos aproximados para fins educativos.`;
  });
}


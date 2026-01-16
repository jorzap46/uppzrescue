// ===== Helpers =====
const $ = (q) => document.querySelector(q);
const $$ = (q) => [...document.querySelectorAll(q)];

const tips = [
  "Revalora el riesgo a diario en pacientes con inmovilidad o sedación.",
  "Evita arrastrar al paciente: la cizalla acelera el daño tisular.",
  "Descarga talones siempre que sea posible en pacientes encamados.",
  "La inspección diaria de piel detecta Estadio I antes de que progrese.",
  "Controlar humedad (incontinencia/sudor) reduce maceración y riesgo."
];

// ===== Sidebar nav =====
const navItems = $$(".nav-item");
const panels = $$(".panel");

function showPanel(id){
  panels.forEach(p => p.classList.toggle("active", p.id === id));
  navItems.forEach(b => b.classList.toggle("active", b.dataset.target === id));
  // Tip aleatorio
  $("#tipText").textContent = tips[Math.floor(Math.random() * tips.length)];
  // En móvil, cerrar sidebar
  closeSidebar();
}

navItems.forEach(btn => {
  btn.addEventListener("click", () => showPanel(btn.dataset.target));
});

// ===== Mobile sidebar toggle =====
const sidebar = $("#sidebar");
const backdrop = $("#backdrop");
const btnMenu = $("#btnMenu");

function openSidebar(){
  sidebar.classList.add("open");
  backdrop.classList.add("show");
}
function closeSidebar(){
  sidebar.classList.remove("open");
  backdrop.classList.remove("show");
}

btnMenu?.addEventListener("click", openSidebar);
backdrop?.addEventListener("click", closeSidebar);

// ===== Accordion =====
$$(".acc-item").forEach((btn) => {
  btn.addEventListener("click", () => {
    const panel = btn.nextElementSibling;
    const isOpen = panel.classList.contains("show");
    // cerrar otros
    $$(".acc-panel").forEach(p => p.classList.remove("show"));
    if(!isOpen) panel.classList.add("show");
  });
});

// ===== Reposition planner =====
const planOut = $("#planOut");
$("#btnPlan")?.addEventListener("click", () => {
  const intervalo = parseInt($("#intervalo").value, 10);
  const now = new Date();
  // Plan de 8 horas
  const end = new Date(now.getTime() + 8 * 60 * 60 * 1000);

  planOut.innerHTML = "";
  let t = new Date(now);

  let idx = 1;
  while(t <= end){
    const hh = String(t.getHours()).padStart(2,"0");
    const mm = String(t.getMinutes()).padStart(2,"0");
    const label = `${hh}:${mm}`;

    const div = document.createElement("div");
    div.className = "slot";
    div.innerHTML = `<span><b>Turno ${idx}</b> · Cambio de posición</span><span>${label}</span>`;
    planOut.appendChild(div);

    t = new Date(t.getTime() + intervalo * 60 * 60 * 1000);
    idx++;
  }
});

$("#btnClearPlan")?.addEventListener("click", () => {
  planOut.innerHTML = "";
});

// ===== Checklist =====
const checklistItems = [
  { t: "Valoré riesgo (p. ej., Braden) y registré puntaje.", k: "braden" },
  { t: "Inspeccioné piel: sacro, talones, caderas y prominencias óseas.", k: "piel" },
  { t: "Implementé descarga de presión (superficie + reposicionamiento).", k: "presion" },
  { t: "Controlé humedad / incontinencia y protegí piel perilesional.", k: "humedad" },
  { t: "Documenté medidas/estadio/tejido/exudado/dolor.", k: "doc" },
  { t: "Revisé dolor y confort; eduqué sobre fricción/cizalla.", k: "dolor" },
  { t: "Evalué nutrición/hidratación (según protocolo).", k: "nutri" },
  { t: "Verifiqué signos de infección y escalé si correspondía.", k: "inf" }
];

const checklistBox = $("#checklistBox");
const progressOut = $("#progressOut");

function loadChecklist(){
  const saved = JSON.parse(localStorage.getItem("upp_checklist") || "{}");
  checklistBox.innerHTML = "";
  checklistItems.forEach(item => {
    const row = document.createElement("div");
    row.className = "check";
    row.innerHTML = `
      <input type="checkbox" id="c_${item.k}" ${saved[item.k] ? "checked" : ""}/>
      <div class="check-text"><b>${item.t}</b></div>
    `;
    checklistBox.appendChild(row);

    row.querySelector("input").addEventListener("change", (e) => {
      saved[item.k] = e.target.checked;
      localStorage.setItem("upp_checklist", JSON.stringify(saved));
    });
  });
}

$("#btnScore")?.addEventListener("click", () => {
  const saved = JSON.parse(localStorage.getItem("upp_checklist") || "{}");
  const total = checklistItems.length;
  let ok = 0;
  checklistItems.forEach(i => { if(saved[i.k]) ok++; });
  const pct = Math.round((ok/total)*100);
  progressOut.textContent = `Progreso: ${ok}/${total} (${pct}%).`;
});

$("#btnResetChecklist")?.addEventListener("click", () => {
  localStorage.removeItem("upp_checklist");
  progressOut.textContent = "";
  loadChecklist();
});

// ===== Quiz (10) =====
const quiz = [
  {
    q: "1) ¿Qué factor es más directamente responsable de la aparición de UPP?",
    opts: [
      "Temperatura ambiental baja",
      "Presión sostenida sobre prominencias óseas",
      "Consumo de carbohidratos",
      "Higiene frecuente"
    ],
    a: 1
  },
  {
    q: "2) El eritema no blanqueable en piel intacta corresponde típicamente a:",
    opts: ["Estadio II", "Estadio IV", "Estadio I", "No clasificable"],
    a: 2
  },
  {
    q: "3) ¿Cuál práctica aumenta la cizalla?",
    opts: ["Uso de sábana deslizante", "Arrastrar al paciente en cama", "Descargar talones", "Cambios de posición planificados"],
    a: 1
  },
  {
    q: "4) ¿Qué zona es un sitio frecuente de UPP en encamados?",
    opts: ["Orejas", "Talones", "Antebrazos", "Palmas"],
    a: 1
  },
  {
    q: "5) ¿Qué incluye la valoración mínima de una herida?",
    opts: ["Color de ojos del paciente", "Localización y medidas", "Tipo de sangre", "Estilo de caminar"],
    a: 1
  },
  {
    q: "6) Un objetivo clave del apósito (en general) es:",
    opts: ["Secar completamente la herida siempre", "Mantener humedad terapéutica adecuada", "Aumentar fricción", "Impedir evaluación"],
    a: 1
  },
  {
    q: "7) Señal local sugerente de infección es:",
    opts: ["Mejora del dolor", "Exudado purulento y olor nuevo", "Piel seca normal", "Disminución de temperatura local"],
    a: 1
  },
  {
    q: "8) ¿Qué área NO forma parte de la escala Braden?",
    opts: ["Humedad", "Movilidad", "Fricción/cizalla", "Grupo sanguíneo"],
    a: 3
  },
  {
    q: "9) ¿Qué acción es correcta ante riesgo alto?",
    opts: ["No reevaluar para ahorrar tiempo", "Aumentar reposicionamiento y usar superficies de apoyo", "Aplicar masaje sobre eritema", "Arrastrar para movilizar rápido"],
    a: 1
  },
  {
    q: "10) La educación a familia/paciente debe enfatizar:",
    opts: ["Evitar cambios de postura", "Movilidad/inspección de piel/nutrición", "Solo el uso de antibióticos", "No reportar dolor"],
    a: 1
  }
];

const quizBox = $("#quizBox");
const quizOut = $("#quizOut");

function renderQuiz(){
  const saved = JSON.parse(localStorage.getItem("upp_quiz") || "{}");
  quizBox.innerHTML = "";

  quiz.forEach((item, idx) => {
    const wrap = document.createElement("div");
    wrap.className = "q";
    wrap.innerHTML = `<h5>${item.q}</h5><small>Selecciona 1 alternativa</small>`;

    item.opts.forEach((opt, j) => {
      const optId = `q_${idx}_${j}`;
      const row = document.createElement("div");
      row.className = "opt";
      row.innerHTML = `
        <input type="radio" name="q_${idx}" id="${optId}" value="${j}" ${saved[idx] == j ? "checked" : ""}/>
        <label for="${optId}">${opt}</label>
      `;
      wrap.appendChild(row);
    });

    quizBox.appendChild(wrap);

    // save answer
    wrap.querySelectorAll(`input[name="q_${idx}"]`).forEach(r => {
      r.addEventListener("change", (e) => {
        const s = JSON.parse(localStorage.getItem("upp_quiz") || "{}");
        s[idx] = parseInt(e.target.value, 10);
        localStorage.setItem("upp_quiz", JSON.stringify(s));
      });
    });
  });
}

$("#btnQuiz")?.addEventListener("click", () => {
  const saved = JSON.parse(localStorage.getItem("upp_quiz") || "{}");
  let correct = 0;
  quiz.forEach((item, idx) => {
    if (parseInt(saved[idx], 10) === item.a) correct++;
  });
  const total = quiz.length;
  const pct = Math.round((correct/total)*100);
  quizOut.textContent = `Resultado: ${correct}/${total} (${pct}%).`;
});

$("#btnResetQuiz")?.addEventListener("click", () => {
  localStorage.removeItem("upp_quiz");
  quizOut.textContent = "";
  renderQuiz();
});

// ===== Footer year =====
$("#year").textContent = `© ${new Date().getFullYear()}`;

// Init
loadChecklist();
renderQuiz();
showPanel("inicio");

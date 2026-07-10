const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let currentUser = null;
let currentMonth = new Date(); // primer día del mes actual en curso
currentMonth.setDate(1);
let allExpenses = []; // gastos del mes cargado

const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

// ---------- Helpers ----------
function fmtMoney(n){
  return "$" + Math.round(n).toLocaleString("es-AR");
}
function monthKey(date){
  const y = date.getFullYear();
  const m = String(date.getMonth()+1).padStart(2,"0");
  return `${y}-${m}`;
}
function monthRange(date){
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth()+1, 1);
  return {
    start: start.toISOString().slice(0,10),
    end: end.toISOString().slice(0,10)
  };
}
function showToast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(()=> t.classList.remove("show"), 2200);
}

// ---------- Auth ----------
async function checkSession(){
  const { data } = await supabaseClient.auth.getSession();
  if (data.session){
    currentUser = data.session.user;
    showApp();
  } else {
    showLogin();
  }
}

function showLogin(){
  document.getElementById("login-screen").style.display = "flex";
  document.getElementById("app-screen").style.display = "none";
}

function showApp(){
  document.getElementById("login-screen").style.display = "none";
  document.getElementById("app-screen").style.display = "block";
  renderMonthLabel();
  loadMonthData();
}

document.getElementById("login-btn").addEventListener("click", async ()=>{
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const errEl = document.getElementById("login-error");
  errEl.textContent = "";
  if (!email || !password){
    errEl.textContent = "Completá email y contraseña.";
    return;
  }
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error){
    errEl.textContent = "Email o contraseña incorrectos.";
    return;
  }
  currentUser = data.user;
  showApp();
});

document.getElementById("logout-btn").addEventListener("click", async ()=>{
  await supabaseClient.auth.signOut();
  currentUser = null;
  showLogin();
});

// ---------- Month navigation ----------
function renderMonthLabel(){
  document.getElementById("month-label").textContent =
    `${MESES[currentMonth.getMonth()]} ${currentMonth.getFullYear()}`;
}

document.getElementById("prev-month").addEventListener("click", ()=>{
  currentMonth.setMonth(currentMonth.getMonth()-1);
  renderMonthLabel();
  loadMonthData();
});
document.getElementById("next-month").addEventListener("click", ()=>{
  currentMonth.setMonth(currentMonth.getMonth()+1);
  renderMonthLabel();
  loadMonthData();
});

// ---------- Load & render ----------
async function loadMonthData(){
  const { start, end } = monthRange(currentMonth);
  const { data, error } = await supabaseClient
    .from("gastos")
    .select("*")
    .gte("fecha", start)
    .lt("fecha", end)
    .order("fecha", { ascending: false });

  if (error){
    showToast("Error al cargar gastos");
    console.error(error);
    return;
  }
  allExpenses = data || [];
  renderSummary();
  renderCategories();
  renderExpensesList();
}

function renderSummary(){
  const total = allExpenses.reduce((acc,e)=> acc + Number(e.monto), 0);
  document.getElementById("total-amount").textContent = fmtMoney(total);
  const pct = SUELDO_BASE > 0 ? (total / SUELDO_BASE) * 100 : 0;
  document.getElementById("total-bar").style.width = Math.min(pct,100) + "%";
  document.getElementById("total-pct").textContent = `${pct.toFixed(1)}% del sueldo`;
  const resto = SUELDO_BASE - total;
  document.getElementById("total-resto").textContent =
    resto >= 0 ? `Quedan ${fmtMoney(resto)}` : `Excedido en ${fmtMoney(-resto)}`;
}

function renderCategories(){
  const container = document.getElementById("categories-list");
  container.innerHTML = "";

  const totalesPorCategoria = {};
  CATEGORIAS.forEach(c => totalesPorCategoria[c] = 0);
  allExpenses.forEach(e=>{
    if (totalesPorCategoria[e.categoria] === undefined) totalesPorCategoria[e.categoria] = 0;
    totalesPorCategoria[e.categoria] += Number(e.monto);
  });

  // ordenar: primero las que tienen gasto > 0, de mayor a menor
  const catsOrdenadas = Object.keys(totalesPorCategoria)
    .filter(c => totalesPorCategoria[c] > 0)
    .sort((a,b)=> totalesPorCategoria[b]-totalesPorCategoria[a]);

  if (catsOrdenadas.length === 0){
    container.innerHTML = `<div class="empty-state">Todavía no cargaste gastos este mes.</div>`;
    return;
  }

  catsOrdenadas.forEach(cat=>{
    const gastado = totalesPorCategoria[cat];
    const tope = PRESUPUESTO[cat];
    const row = document.createElement("div");
    row.className = "cat-row";

    let barClass = "ok";
    let statusText = "Sin tope definido";
    let statusClass = "none";
    let pct = 0;

    if (tope !== null && tope !== undefined){
      pct = (gastado / tope) * 100;
      if (pct >= 100){
        barClass = "danger"; statusClass="danger";
        statusText = `⚠ Superaste el tope en ${fmtMoney(gastado-tope)}`;
      } else if (pct >= 80){
        barClass = "warn"; statusClass="warn";
        statusText = `Cerca del límite (${pct.toFixed(0)}%)`;
      } else {
        barClass = "ok"; statusClass="ok";
        statusText = `Dentro del presupuesto (${pct.toFixed(0)}%)`;
      }
    }

    row.innerHTML = `
      <div class="cat-row-top">
        <span class="cat-name">${cat}</span>
        <span class="cat-amounts"><b>${fmtMoney(gastado)}</b>${tope ? ` / ${fmtMoney(tope)}` : ""}</span>
      </div>
      <div class="cat-bar-track"><div class="cat-bar-fill ${barClass}" style="width:${Math.min(pct,100)}%"></div></div>
      <div class="cat-status ${statusClass}">${statusText}</div>
    `;
    container.appendChild(row);
  });
}

function renderExpensesList(){
  const container = document.getElementById("expenses-list");
  container.innerHTML = "";
  if (allExpenses.length === 0){
    container.innerHTML = `<div class="empty-state">Sin gastos cargados este mes todavía. Tocá el + para agregar el primero.</div>`;
    return;
  }
  allExpenses.slice(0,15).forEach(e=>{
    const item = document.createElement("div");
    item.className = "expense-item";
    const fecha = new Date(e.fecha + "T00:00:00");
    const fechaStr = fecha.toLocaleDateString("es-AR", { day:"2-digit", month:"short" });
    item.innerHTML = `
      <div class="expense-left">
        <span class="expense-desc">${e.descripcion}</span>
        <span class="expense-meta">${fechaStr} · ${e.categoria}</span>
      </div>
      <div class="expense-row-wrap">
        <span class="expense-amount">${fmtMoney(e.monto)}</span>
        <button class="expense-del" data-id="${e.id}" title="Eliminar">🗑</button>
      </div>
    `;
    container.appendChild(item);
  });

  container.querySelectorAll(".expense-del").forEach(btn=>{
    btn.addEventListener("click", async ()=>{
      const id = btn.getAttribute("data-id");
      if (!confirm("¿Eliminar este gasto?")) return;
      const { error } = await supabaseClient.from("gastos").delete().eq("id", id);
      if (error){ showToast("No se pudo eliminar"); return; }
      showToast("Gasto eliminado");
      loadMonthData();
    });
  });
}

// ---------- Modal: nuevo gasto ----------
const modalOverlay = document.getElementById("modal-overlay");
const inputDesc = document.getElementById("input-desc");
const inputCategoria = document.getElementById("input-categoria");
const suggestionArea = document.getElementById("suggestion-area");

function populateCategoriaSelect(){
  inputCategoria.innerHTML = "";
  CATEGORIAS.forEach(cat=>{
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    inputCategoria.appendChild(opt);
  });
}
populateCategoriaSelect();

function openModal(){
  document.getElementById("input-fecha").value = new Date().toISOString().slice(0,10);
  inputDesc.value = "";
  document.getElementById("input-monto").value = "";
  document.getElementById("modal-error").textContent = "";
  suggestionArea.innerHTML = "";
  inputCategoria.value = "Otro / Sin clasificar";
  modalOverlay.classList.add("open");
  setTimeout(()=> inputDesc.focus(), 100);
}
function closeModal(){
  modalOverlay.classList.remove("open");
}

document.getElementById("open-modal-btn").addEventListener("click", openModal);
document.getElementById("close-modal-btn").addEventListener("click", closeModal);
modalOverlay.addEventListener("click", (e)=>{ if (e.target === modalOverlay) closeModal(); });

inputDesc.addEventListener("input", ()=>{
  const texto = inputDesc.value.trim();
  if (texto.length < 2){ suggestionArea.innerHTML=""; return; }
  const sugerida = sugerirCategoria(texto);
  if (sugerida){
    inputCategoria.value = sugerida;
    suggestionArea.innerHTML = `<div class="suggestion-chip">✨ Sugerido: ${sugerida}</div>`;
  } else {
    suggestionArea.innerHTML = "";
  }
});

document.getElementById("save-expense-btn").addEventListener("click", async ()=>{
  const fecha = document.getElementById("input-fecha").value;
  const descripcion = inputDesc.value.trim();
  const categoria = inputCategoria.value;
  const montoRaw = document.getElementById("input-monto").value;
  const monto = parseFloat(montoRaw);
  const errEl = document.getElementById("modal-error");

  if (!fecha || !descripcion || !montoRaw || isNaN(monto) || monto <= 0){
    errEl.textContent = "Completá fecha, descripción y un monto válido.";
    return;
  }

  const { error } = await supabaseClient.from("gastos").insert({
    fecha, descripcion, categoria, monto
  });

  if (error){
    errEl.textContent = "No se pudo guardar. Intentá de nuevo.";
    console.error(error);
    return;
  }

  closeModal();
  showToast("Gasto guardado ✓");

  // si el gasto es de otro mes, saltar a ese mes; si no, recargar el actual
  const fechaObj = new Date(fecha + "T00:00:00");
  if (monthKey(fechaObj) !== monthKey(currentMonth)){
    currentMonth = new Date(fechaObj.getFullYear(), fechaObj.getMonth(), 1);
    renderMonthLabel();
  }
  loadMonthData();
});

// ---------- Init ----------
checkSession();

// js/pais.js
// Persistencia de progreso del álbum por país usando localStorage

/* ---------- Helpers ---------- */
function normalize(str) {
  if (!str) return "";
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function storageKeyForCountry(countryName) {
  return `album_${normalize(countryName)}`;
}

/* ---------- Parámetros y elementos DOM ---------- */
const params = new URLSearchParams(window.location.search);
const nombreParam = params.get("nombre") || params.get("codigo") || "";

const tituloEl = document.getElementById("tituloPais");
const banderaEl = document.getElementById("banderaPais");
const ranurasContainer = document.getElementById("ranuras");
const volverBtn = document.getElementById("volver");

const btnAgregar = document.getElementById("btn-agregar");
const btnReset = document.getElementById("btn-reset"); // opcional

const contadorRepetidasEl = document.getElementById("contadorRepetidas");


if (!tituloEl || !banderaEl || !ranurasContainer || !volverBtn) {
  console.error("Faltan elementos HTML requeridos en pais.html (verifica ids).");
}

/* ---------- Acción volver ---------- */
volverBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});

/* ---------- Rutas JSON (ajusta si tus JSON están en otra carpeta) ---------- */
const PATH_PAISES_JSON = "paises.json";
const PATH_ESTAMPAS_JSON = "estampas.json";

/* Estado en memoria */
let paisDatos = null;        // datos del país desde paises.json
let estampasParaPais = [];   // array con info de las 20 ranuras (desde estampas.json)
let stateSlots = [];         // estado persistente: array de 20 objetos { numero, nombre, imagen, installed (bool) }

/* ---------- Cargar JSONs y preparar la vista ---------- */
Promise.all([
  fetch(PATH_PAISES_JSON).then(r => r.json()),
  fetch(PATH_ESTAMPAS_JSON).then(r => r.json())
])
.then(([paisesList, estampasData]) => {
  // 1) Mostrar nombre y bandera (buscar en paises.json)
  const paisMatch = paisesList.find(p => normalize(p.nombre) === normalize(nombreParam));
  if (paisMatch) {
    tituloEl.textContent = paisMatch.nombre;
    banderaEl.src = paisMatch.bandera || "";
    banderaEl.alt = `Bandera de ${paisMatch.nombre}`;
  } else {
    tituloEl.textContent = nombreParam || "País";
    console.warn("Pais no encontrado en paises.json:", nombreParam);
  }

  // 2) Obtener lista de estampas para el país (estampas.json con claves por nombre)
  // construimos map normalizado para evitar problemas de acentos/mayus.
  const estampasMap = {};
  for (const key of Object.keys(estampasData)) {
    estampasMap[normalize(key)] = estampasData[key];
  }
  estampasParaPais = estampasMap[normalize(nombreParam)] || [];

  // 3) Cargar estado guardado o inicializarlo
  const key = storageKeyForCountry(nombreParam);
  const saved = localStorage.getItem(key);

  if (saved) {
    try {
      stateSlots = JSON.parse(saved);
      // si por alguna razón no tiene 20, reconstruimos (asegurar longitud)
      if (!Array.isArray(stateSlots) || stateSlots.length !== 20) throw new Error("estado inválido");
    } catch (e) {
      console.warn("Estado guardado inválido — se re-inicializará:", e);
      stateSlots = buildInitialSlots(estampasParaPais);
      saveState(key);
    }
  } else {
    stateSlots = buildInitialSlots(estampasParaPais);
    saveState(key);
  }

  // 4) Renderizar las ranuras según stateSlots
  renderSlots();

})
.catch(err => {
  console.error("Error al cargar JSONs:", err);
  tituloEl.textContent = "Error cargando datos";
});

/* ---------- Funciones para inicializar / guardar / render ---------- */

function buildInitialSlots(estampasArray) {
  const total = 20;
  const result = [];
  for (let i = 0; i < total; i++) {
    const info = estampasArray[i] || null;
    result.push({
      numero: (info && info.numero) ? info.numero : (i + 1),
      nombre: (info && info.nombre) ? info.nombre : `Estampa ${i + 1}`,
      imagen: (info && info.imagen) ? info.imagen : null,
      installed: false,
      repetidas: 0 // 🔹 Nuevo campo
    });
  }
  return result;
}

function saveState(storageKey) {
  const key = storageKey || storageKeyForCountry(nombreParam);
  try {
    localStorage.setItem(key, JSON.stringify(stateSlots));
  } catch (e) {
    console.error("No se pudo guardar en localStorage:", e);
  }
}

function updateTotalRepetidas() {
  if (!contadorRepetidasEl) return;
  const total = stateSlots.reduce((acc, slot) => acc + (slot.repetidas || 0), 0);
  contadorRepetidasEl.textContent = `Total de repetidas: ${total}`;
}


function renderSlots() {
  ranurasContainer.innerHTML = ""; // Limpiar

  stateSlots.forEach((slot, index) => {

    // Contenedor completo por estampa
    const item = document.createElement("div");
    item.className = "item-estampa";

    // ---- RANURA ----
    const ranura = document.createElement("div");
    ranura.className = "ranura";
    ranura.dataset.index = index;

    // Estilo especial para el escudo (slot 0)
    if (index === 0) ranura.classList.add("equipoC");

    if (slot.installed && slot.imagen) {

      const img = document.createElement("img");
      img.src = slot.imagen;
      img.alt = slot.nombre;

      // Para escudo (más horizontal)
      if (index === 0) {
        img.style.width = "100%";
        img.style.height = "auto";
        img.style.objectFit = "contain";
      } else {
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "contain";  // NO recorta, ajusta perfecto
      }

      ranura.appendChild(img);
      ranura.classList.remove("vacia");

    } else {

      ranura.innerHTML = `
        <div class="meta">
          <div class="num">${slot.numero}</div>
          <div class="nombre">${slot.nombre}</div>
        </div>`;
      ranura.classList.add("vacia");
    }

    ranura.addEventListener("click", () => handleSlotClick(index));
    item.appendChild(ranura);

    // ---- CONTROLES DE REPETIDAS (FUERA DE LA RANURA) ----
    const controls = document.createElement("div");
    controls.className = "controls";

    const btnMenos = document.createElement("button");
    btnMenos.textContent = "-";
    btnMenos.className = "btn-rep";

    const countEl = document.createElement("span");
    countEl.textContent = slot.repetidas;
    countEl.className = "count-rep";

    const btnMas = document.createElement("button");
    btnMas.textContent = "+";
    btnMas.className = "btn-rep";

    btnMas.addEventListener("click", (e) => {
      e.stopPropagation();
      slot.repetidas++;
      saveState();
      renderSlots();
    });

    btnMenos.addEventListener("click", (e) => {
      e.stopPropagation();
      if (slot.repetidas > 0) slot.repetidas--;
      saveState();
      renderSlots();
    });

    controls.appendChild(btnMenos);
    controls.appendChild(countEl);
    controls.appendChild(btnMas);
    item.appendChild(controls);

    ranurasContainer.appendChild(item);
  });

  updateTotalRepetidas();
}


/* ---------- Interacciones: click en ranura, agregar, eliminar ---------- */

function handleSlotClick(index) {
  const slot = stateSlots[index];
  if (!slot) return;

  if (slot.imagen) {
    // toggle installed
    slot.installed = !slot.installed;
    saveState();
    renderSlots();
  } else {
    alert("No hay imagen definida para esta ranura.");
  }
}

// Botón "Agregar": buscar primera ranura vacía y llenarla (si tiene imagen definida)
btnAgregar && btnAgregar.addEventListener("click", () => {
  const firstEmpty = stateSlots.findIndex(s => !s.installed);
  if (firstEmpty === -1) {
    alert("Todas las ranuras están llenas.");
    return;
  }
  if (!stateSlots[firstEmpty].imagen) {
    alert("La ranura seleccionada no tiene imagen definida.");
    return;
  }
  stateSlots[firstEmpty].installed = true;
  saveState();
  renderSlots();
});

// Botón Reset para resetear el progreso de cada pais
btnReset && btnReset.addEventListener("click", () => {
  if (!confirm("¿Deseas borrar todo el progreso de este país?")) return;
  const key = storageKeyForCountry(nombreParam);
  localStorage.removeItem(key);
  stateSlots = buildInitialSlots(estampasParaPais);
  saveState(key);
  renderSlots();
});

/* ---------- Función pública opcional para limpiar desde la consola ---------- */
function resetProgress() {
  const key = storageKeyForCountry(nombreParam);
  localStorage.removeItem(key);
  stateSlots = buildInitialSlots(estampasParaPais);
  saveState(key);
  renderSlots();
}
// puedes llamar resetProgress() desde la consola si no añadiste btnReset.

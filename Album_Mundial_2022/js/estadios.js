// js/estadios.js
// Persistencia de progreso del álbum de estadios usando localStorage

/* ---------- Helpers ---------- */
function storageKeyForStadiums() {
  return "album_estadios";
}

/* ---------- Parámetros y elementos DOM ---------- */
const tituloEl = document.getElementById("tituloEstadios");
const ranurasContainer = document.getElementById("contenedorEstadios");
const volverBtn = document.getElementById("volver");

const btnAgregar = document.getElementById("btn-agregar");
const btnReset = document.getElementById("btn-reset");

const contadorRepetidasEl = document.getElementById("contadorRepetidasEstadios");

if (!tituloEl || !ranurasContainer || !volverBtn) {
  console.error("Faltan elementos HTML requeridos en estadios.html (verifica ids).");
}

/* ---------- Acción volver ---------- */
volverBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});

/* ---------- Ruta JSON ---------- */
const PATH_ESTADIOS_JSON = "estadios.json";

/* Estado en memoria */
let estadiosData = [];
let stateSlots = [];

/* ---------- Cargar JSON y preparar la vista ---------- */
fetch(PATH_ESTADIOS_JSON)
  .then(res => res.json())
  .then(data => {
    estadiosData = data.estadios || [];

    const key = storageKeyForStadiums();
    const saved = localStorage.getItem(key);

    if (saved) {
      try {
        stateSlots = JSON.parse(saved);
        if (!Array.isArray(stateSlots) || stateSlots.length !== estadiosData.length) {
          throw new Error("estado inválido");
        }
      } catch (e) {
        console.warn("Estado guardado inválido, se reinicializará:", e);
        stateSlots = buildInitialSlots(estadiosData);
        saveState(key);
      }
    } else {
      stateSlots = buildInitialSlots(estadiosData);
      saveState(key);
    }

    renderSlots();
  })
  .catch(err => {
    console.error("Error al cargar estadios.json:", err);
    tituloEl.textContent = "Error cargando datos";
  });

/* ---------- Funciones ---------- */
function buildInitialSlots(array) {
  return array.map((info, i) => ({
    numero: info.numero || i + 1,
    nombre: info.nombre || `Estadio ${i + 1}`,
    imagen: info.imagen || null,
    installed: false,
    repetidas: 0
  }));
}

function saveState(storageKey) {
  const key = storageKey || storageKeyForStadiums();
  try {
    localStorage.setItem(key, JSON.stringify(stateSlots));
  } catch (e) {
    console.error("No se pudo guardar en localStorage:", e);
  }
}

function actualizarContadorRepetidas() {
  const totalRepetidas = stateSlots.reduce((acc, slot) => acc + (slot.repetidas || 0), 0);
  if (contadorRepetidasEl) {
    contadorRepetidasEl.textContent = `Total de repetidas: ${totalRepetidas}`;
  }
}

/* ---------- NUEVO SISTEMA DE RANURAS ---------- */
function renderSlots() {
  ranurasContainer.innerHTML = "";

  stateSlots.forEach((slot, index) => {
    // Contenedor completo del item
    const item = document.createElement("div");
    item.className = "item-estampaE";

    // Ranura visual
    const ranura = document.createElement("div");
    ranura.className = "ranura ranuraE";
    ranura.dataset.index = index;

    if (slot.installed && slot.imagen) {
      const img = document.createElement("img");
      img.src = slot.imagen;
      img.alt = slot.nombre;
      img.style.width = "100%";
      img.style.height = "100%";
      img.style.objectFit = "contain"; // PARA QUE NO SE RECORTE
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

    /* -------- Controles fuera de la imagen -------- */
    const controls = document.createElement("div");
    controls.className = "controls";

    const btnMenos = document.createElement("button");
    btnMenos.textContent = "-";
    btnMenos.className = "btn-rep";

    const countEl = document.createElement("span");
    countEl.textContent = slot.repetidas || 0;
    countEl.className = "count-rep";

    const btnMas = document.createElement("button");
    btnMas.textContent = "+";
    btnMas.className = "btn-rep";

    btnMas.addEventListener("click", (e) => {
      e.stopPropagation();
      slot.repetidas = (slot.repetidas || 0) + 1;
      saveState();
      renderSlots();
    });

    btnMenos.addEventListener("click", (e) => {
      e.stopPropagation();
      if ((slot.repetidas || 0) > 0) {
        slot.repetidas -= 1;
        saveState();
        renderSlots();
      }
    });

    controls.appendChild(btnMenos);
    controls.appendChild(countEl);
    controls.appendChild(btnMas);

    item.appendChild(controls);
    ranurasContainer.appendChild(item);
  });

  actualizarContadorRepetidas();
}

function handleSlotClick(index) {
  const slot = stateSlots[index];
  if (!slot) return;

  if (slot.imagen) {
    slot.installed = !slot.installed;
    saveState();
    renderSlots();
  } else {
    alert("No hay imagen definida para este estadio.");
  }
}

// Botón agregar
btnAgregar && btnAgregar.addEventListener("click", () => {
  const firstEmpty = stateSlots.findIndex(s => !s.installed);
  if (firstEmpty === -1) {
    alert("Todos los estadios están llenos.");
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

// Botón reset
btnReset && btnReset.addEventListener("click", () => {
  if (!confirm("¿Deseas borrar todo el progreso de los estadios?")) return;
  const key = storageKeyForStadiums();
  localStorage.removeItem(key);
  stateSlots = buildInitialSlots(estadiosData);
  saveState(key);
  renderSlots();
});

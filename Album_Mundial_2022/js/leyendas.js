// js/leyendas.js
// Persistencia de progreso del álbum de estadios usando localStorage

/* HELPERS */
function storageKeyforLeyendas() {
  return "album_leyendas";
}

/* PARAMETROS Y ELEMENTOS DOM */
const tituloEl = document.getElementById("tituloLeyendas");
const ranurasContainer = document.getElementById("contenedorLeyendas");
const volverBtn = document.getElementById("volver");

const btnAgregar = document.getElementById("btn-agregar");
const btnReset = document.getElementById("btn-reset");

const contadorRepetidasEl = document.getElementById("contadorRepetidasLeyendas");

if (!tituloEl || !ranurasContainer || !volverBtn) {
  console.error("Faltan elementos HTML requeridos en leyendas.html (verifica ids).");
}

/* Accion volver */
volverBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});

/* RUTA JSON */
const PATH_LEYENDAS_JSON = "leyendas.json";

/* Estado en memoria */
let leyendasData = [];
let stateSlots = [];

/* Cargar JSON y preparar la vista */
fetch(PATH_LEYENDAS_JSON)
  .then(res => res.json())
  .then(data => {
    leyendasData = data.leyendas || [];

    // Cargar estado guardado
    const key = storageKeyforLeyendas();
    const saved = localStorage.getItem(key);

    if (saved) {
      try {
        stateSlots = JSON.parse(saved);
        if (!Array.isArray(stateSlots) || stateSlots.length !== leyendasData.length) {
          throw new Error("estado invalido");
        }
      } catch (e) {
        console.warn("Estado guardado invalido, se reinicializara:", e);
        stateSlots = buildInitialSlots(leyendasData);
        saveState(key);
      }
    } else {
      stateSlots = buildInitialSlots(leyendasData);
      saveState(key);
    }

    renderSlots();
  })
  .catch(err => {
    console.error("Error al cargar leyendas.json:", err);
    tituloEl.textContent = "Error cargando datos";
  });
  
/* Funciones */
function buildInitialSlots(array) {
  return array.map((info, i) => ({
    numero: info.numero || i + 1,
    nombre: info.nombre || `Leyenda ${i + 1}`,
    imagen: info.imagen || null,
    installed: false,
    repetidas: 0
  }));
}  

function saveState(storageKey) {
  const key = storageKey || storageKeyforLeyendas();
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

/* ---------- Nuevos cambios para las leyendas ---------- */
function renderSlots() {
  ranurasContainer.innerHTML = "";

  stateSlots.forEach((slot, index) => {
    // Contenedor completo del item
    const item = document.createElement("div");
    item.className = "item-estampaE";

    // Ranura visual
    const ranura = document.createElement("div");
    ranura.className = "ranura";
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
    alert("No hay una imagen definida para esta ranura.");
  }
}

// Boton agregar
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

// Botón reset
btnReset && btnReset.addEventListener("click", () => {
  if (!confirm("¿Deseas borrar todo el progreso de las leyendas?")) return;
  const key = storageKeyforLeyendas();
  localStorage.removeItem(key);
  stateSlots = buildInitialSlots(leyendasData);
  saveState(key);
  renderSlots();
});

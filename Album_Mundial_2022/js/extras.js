// js/extras.js
// Persistencia de progreso del álbum de estadios usando localStorage

/* HELPERS */
function storageKeyForExtras() {
  return "album_extras";
}

/* Parametros y elementos DOM */
const tituloEl = document.getElementById("tituloExtras");
const ranurasContainer = document.getElementById("contenedorExtras");
const volverBtn = document.getElementById("volver");

const btnAgregar = document.getElementById("btn-agregar");
const btnReset = document.getElementById("btn-reset");

const contadorRepetidasEl = document.getElementById("contadorRepetidasExtras");


if (!tituloEl || !ranurasContainer || !volverBtn) {
  console.error("Faltan elementos HTML requeridos en extras.html (verifica ids).");
}

/* Accion volver */
volverBtn.addEventListener("click", () => {
  window.location.href = "index.html";
});

/* Ruta JSON */
const PATH_EXTRAS_JSON = "extras.json";

/* Estado en memoria */
let extrasData = [];
let stateSlots = [];

/* Cargar el JSON y preparar la vista bro */
fetch(PATH_EXTRAS_JSON)
  .then(res => res.json())
  .then(data => {
    extrasData = data.extras || [];

    // Cargar estado guardado o inicializar 
    const key = storageKeyForExtras();
    const saved = localStorage.getItem(key);

    if (saved) {
      try {
        stateSlots = JSON.parse(saved);
        if (!Array.isArray(stateSlots) || stateSlots.length !== extrasData.length) {
          throw new Error("Estado invalido");
        }
      } catch (e) {
        console.warn("Estado guardado invalido, se reinicializara:", e);
        stateSlots = buildInitialSlots(extrasData);
        saveState(key);
      }
    } else {
      stateSlots = buildInitialSlots(extrasData);
      saveState(key);
    }

    renderSlots(); 
  })
  .catch(err => {
    console.error("Error al cargar extras.json", err);
    tituloEl.textContent = "Error cargando datos";
  });

/* Funciones */
function buildInitialSlots(array) {
  return array.map((info, i) => ({
    numero: info.numero || i + 1,
    nombre: info.nombre || `Extras ${i + 1}`,
    imagen: info.imagen || null,
    installed: false,
    repetidas: 0 
  }));
}

function saveState(storageKey) {
  const key = storageKey || storageKeyForExtras();
  try {
    localStorage.setItem(key, JSON.stringify(stateSlots));
  } catch (e) {
    console.error("No se pudo guardar en localstorage:", e);
  }
}

function actualizarContadorRepetidas() {
  const totalRepetidas = stateSlots.reduce((acc, slot) => acc + (slot.repetidas || 0), 0);
  if (contadorRepetidasEl) {
    contadorRepetidasEl.textContent = `Total de repetidas: ${totalRepetidas}`;
  }
}

/* ---------- nuevos cambios pa los extras ---------- */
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

    if (index === 6) ranura.classList.add("balon");
    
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
    alert("No hay imagen definida para esta ranura.");
  }
}

// boton agregar
btnAgregar && btnAgregar.addEventListener("click", () => {
  const firstEmpty = stateSlots.findIndex(s => !s.installed);
  if (firstEmpty === -1) {
    alert("Todas las ranuras estan llenas");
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

//BOTON RESETEAR
btnReset && btnReset.addEventListener("click", () => {
  if (!confirm("¿Deseas borrar todas las estampas colocadas?")) return;
  const key = storageKeyForExtras();
  localStorage.removeItem(key);
  stateSlots = buildInitialSlots(extrasData);
  saveState(key);
  renderSlots();
});
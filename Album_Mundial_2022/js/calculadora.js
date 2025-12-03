/* ========== BOTÓN VOLVER ========== */
document.getElementById("volver").addEventListener("click", () => {
  window.location.href = "index.html";
});

/* ========== CALCULADORA BÁSICA ========== */
const pantalla = document.getElementById("pantalla");
const botones = document.querySelectorAll(".btn-calc");

botones.forEach(boton => {
  boton.addEventListener("click", () => {
    const valor = boton.textContent;

    if (valor === "C") {
      pantalla.value = "";
    } else if (valor === "=") {
      try {
        pantalla.value = eval(pantalla.value);
      } catch {
        pantalla.value = "Error";
      }
    } else {
      pantalla.value += valor;
    }
  });
});

/* ========== CALCULADORA MANUAL ========== */
document.getElementById("calcularProgreso").addEventListener("click", () => {
  const total = parseInt(document.getElementById("total").value);
  const pegadas = parseInt(document.getElementById("pegadas").value);
  const resultadoDiv = document.getElementById("resultadoProgreso");

  if (isNaN(total) || isNaN(pegadas) || total <= 0 || pegadas < 0) {
    resultadoDiv.textContent = "Por favor, ingresa valores válidos.";
    return;
  }

  const porcentaje = ((pegadas / total) * 100).toFixed(2);
  resultadoDiv.textContent = `Tienes un ${porcentaje}% del álbum completado.`;
});

/* ========== CALCULADORA AUTOMÁTICA (LocalStorage) ========== */
document.getElementById("btnCalcularAutomatico").addEventListener("click", () => {
  const resultadoDiv = document.getElementById("resultadoAutomatico");
  const barra = document.getElementById("barraProgreso");

  // Limpiar resultados previos
  resultadoDiv.innerHTML = "";
  barra.style.width = "0%";
  barra.style.backgroundColor = "#2a9d8f";

  // Obtener todas las claves de álbum guardadas
  const claves = Object.keys(localStorage).filter(k => k.startsWith("album_"));
  if (claves.length === 0) {
    resultadoDiv.textContent = "No se encontraron datos en el almacenamiento local.";
    return;
  }

  let totalRanuras = 0;
  let completadas = 0;

  claves.forEach(clave => {
    try {
      const datos = JSON.parse(localStorage.getItem(clave));
      if (Array.isArray(datos)) {
        totalRanuras += datos.length;
        completadas += datos.filter(s => s.installed === true || s.tieneEstampa === true || s.completada === true).length;
      }
    } catch {
      console.warn("Error leyendo", clave);
    }
  });

  if (totalRanuras === 0) {
    resultadoDiv.textContent = "No se detectaron estampas registradas.";
    return;
  }

  const porcentaje = ((completadas / totalRanuras) * 100).toFixed(2);
  resultadoDiv.innerHTML = `
    <p>Secciones detectadas: <strong>${claves.length}</strong></p>
    <p>Total de estampas: <strong>${totalRanuras}</strong></p>
    <p>Estampas completadas: <strong>${completadas}</strong></p>
    <p><strong>Progreso total: ${porcentaje}%</strong></p>
  `;

  // 🔹 Actualizar barra visual
  barra.style.width = porcentaje + "%";

  // 🔸 Cambiar color según el progreso
  if (porcentaje < 33) {
    barra.style.backgroundColor = "#e63946"; // rojo
  } else if (porcentaje < 66) {
    barra.style.backgroundColor = "#f4a261"; // naranja
  } else {
    barra.style.backgroundColor = "#2a9d8f"; // verde
  }
});

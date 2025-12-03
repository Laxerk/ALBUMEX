// Cargar lista de países desde un JSON
fetch("paises.json")
  .then(response => response.json())
  .then(paises => {
    const contenedorPaises = document.getElementById("paises");
    const buscador = document.getElementById("buscador");

    function mostrarPaises(lista) {
        contenedorPaises.innerHTML = "";
        lista.forEach(p => {
            const card = document.createElement("div");
            card.classList.add("pais");
            card.innerHTML = `
                <img src="${p.bandera}" alt="${p.nombre}">
                <h3>${p.nombre}</h3>
            `;

            // Redirigir a pais.html con parámetro
            card.addEventListener("click", () => {
                window.location.href = `pais.html?nombre=${encodeURIComponent(p.nombre)}`;
            });

            contenedorPaises.appendChild(card);
        });
    }

    mostrarPaises(paises);

    buscador.addEventListener("input", e => {
        const texto = e.target.value.toLowerCase();
        const filtrados = paises.filter(p => p.nombre.toLowerCase().includes(texto));
        mostrarPaises(filtrados);
    });
  })
  .catch(error => console.error("Error cargando países:", error));

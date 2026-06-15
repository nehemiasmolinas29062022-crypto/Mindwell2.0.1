document.addEventListener("DOMContentLoaded", () => {
    let chartTest = null;
    let chartEmociones = null;

    // Obtenemos el token almacenado del paciente logueado
    const token = localStorage.getItem("token");

    // Configuración por defecto de cabeceras seguras para reutilizar
    const headersSeguros = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };

    // ========================================================
    // 1. CARGAR GRÁFICA DEL TEST DIARIO
    // ========================================================
    async function cargarGraficaTest(todoHistorial = false) {
        try {
            // 🔥 CORREGIDO: URL absoluta apuntando al puerto 3000 y al enrutador nuevo
            const url = `http://localhost:3000/api/estadisticas/test?todoElHistorial=${todoHistorial}`;
            const res = await fetch(url, { headers: headersSeguros });
            
            if (!res.ok) throw new Error("Error obteniendo métricas del test");

            const datos = await res.json();

            const labels = datos.map(d => d.label);
            const valores = datos.map(d => d.value);

            const ctx = document.getElementById('graficaTest').getContext('2d');
            
            if (chartTest) chartTest.destroy();

            chartTest = new Chart(ctx, {
                type: 'pie',
                data: {
                    labels: labels,
                    datasets: [{
                        data: valores,
                        backgroundColor: ['#3498db', '#2ecc71', '#e74c3c', '#f1c40f', '#9b59b6', '#1abc9c']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });
        } catch (error) {
            console.error("No se pudo cargar la gráfica del test:", error);
        }
    }

    // ========================================================
    // 2. CARGAR GRÁFICA DE EMOJIS DEL DIARIO
    // ========================================================
    async function cargarGraficaEmociones() {
        try {
            // 🔥 CORREGIDO: URL absoluta al puerto 3000
            const res = await fetch('http://localhost:3000/api/estadisticas/emociones', { headers: headersSeguros });
            
            if (!res.ok) throw new Error("Error obteniendo métricas de emociones");

            const datos = await res.json();

            const labels = datos.map(d => d.label);
            const valores = datos.map(d => d.value);

            const ctx = document.getElementById('graficaEmociones').getContext('2d');
            
            if (chartEmociones) chartEmociones.destroy();

            chartEmociones = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: valores,
                        backgroundColor: ['#ff7675', '#74b9ff', '#a29bfe', '#ffeaa7', '#55efc4']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });
        } catch (error) {
            console.error("No se pudo cargar la gráfica de emociones:", error);
        }
    }

    // ========================================================
    // 3. NUEVO: CARGAR CARD DE RESUMEN DE TEXTOS DINÁMICOS
    // ========================================================
    async function cargarResumenTextos() {
        try {
            // 🔥 CORREGIDO: Consumimos el endpoint analítico del nuevo controlador
            const res = await fetch('http://localhost:3000/api/estadisticas/resumen', { headers: headersSeguros });
            if (!res.ok) throw new Error("No se pudo procesar el resumen analítico");

            const resumen = await res.json();

            // Seteamos los textos directamente en los ID correspondientes de tu HTML
            document.getElementById("promedio").textContent = resumen.animoPromedio;
            document.getElementById("emocion").textContent = resumen.emocionFrecuente;
            document.getElementById("mejor-dia").textContent = resumen.mejorDiaEnergia;
            
            document.getElementById("estres").textContent = resumen.estresComun;
            document.getElementById("felicidad").textContent = resumen.felicidadComun;
            
            const msgAnalisis = document.getElementById("mensaje-analisis");
            if (msgAnalisis) {
                msgAnalisis.innerHTML = "✨ <i>Tu balance emocional se calcula procesando los factores ambientales que influyeron directamente en tu semana.</i>";
            }

        } catch (error) {
            console.error("Error cargando los textos resumen de estadísticas:", error);
        }
    }

    // ========================================================
    // 4. CAPTURADOR DEL BOTÓN DE HISTORIAL COMPLETO
    // ========================================================
    const btnGenerar = document.getElementById("btn-generar-completo");
    if (btnGenerar) {
        btnGenerar.addEventListener("click", () => {
            // Recarga la gráfica pasando true para traer todo el historial sin filtros de fecha
            cargarGraficaTest(true); 
        });
    }

    // Carga inicial automatizada al abrir la vista
    cargarGraficaTest(false);
    cargarGraficaEmociones();
    cargarResumenTextos(); // 🔥 Ejecutamos la carga analítica de textos
});
document.addEventListener("DOMContentLoaded", () => {
    const preguntasContainer = document.getElementById("preguntas-container");
    const form = document.getElementById("form-test-diario");
    const mensajeDiv = document.getElementById("mensaje");

    // ========================================================
    // 1. BANCO DE PREGUNTAS
    // ========================================================
    const BANCO_PREGUNTAS = [
        { id: 1, tipo: "radio", pregunta: "¿Cómo te sientes ahora?", opciones: ["😊 Feliz", "😐 Neutral", "😢 Triste", "😡 Enojo"] },
        { id: 2, tipo: "checkbox", pregunta: "¿Qué pudo influir en tu estado?", opciones: ["Trabajo", "Casa", "Escuela", "Viajes", "Clima", "Amigos", "Familia", "Dinero"] },
        { id: 3, tipo: "radio", pregunta: "¿Pudiste descansar bien anoche?", opciones: ["Excelente", "Lo normal", "Mal", "Insomnio"] },
        { id: 4, tipo: "radio", pregunta: "¿Realizaste alguna actividad física hoy?", opciones: ["Sí, bastante", "Un poco / Caminata", "No, estuve sedentario"] },
        { id: 5, tipo: "checkbox", pregunta: "¿Qué emociones secundarias sentiste?", opciones: ["Ansiedad", "Paz", "Gratitud", "Frustración", "Estrés", "Entusiasmo"] },
        { id: 6, tipo: "radio", pregunta: "¿Cómo calificarías tu nivel de energía actual?", opciones: ["🔋 Alta", "🪫 Media", "💀 Agotado"] },
        { id: 7, tipo: "radio", pregunta: "¿Has tomado suficiente agua hoy?", opciones: ["Sí, más de 2L", "Lo normal", "Casi nada"] },
        { id: 8, tipo: "checkbox", pregunta: "¿Con quién has interactuado hoy?", opciones: ["Pareja", "Compañeros", "Familia", "Nadie / Solo", "Amigos"] }
    ];

    // ========================================================
    // 2. ALGORITMO DE ALEATORIEDAD BASADO EN LA FECHA
    // ========================================================
    function obtenerPreguntasDelDia() {
        const hoy = new Date();
        const semillaDia = hoy.getFullYear() * 10000 + (hoy.getMonth() + 1) * 100 + hoy.getDate();
        
        let preguntasMezcladas = [...BANCO_PREGUNTAS];
        let lg = preguntasMezcladas.length;
        for (let i = lg - 1; i > 0; i--) {
            const x = Math.sin(semillaDia + i) * 10000;
            const j = Math.floor((x - Math.floor(x)) * (i + 1));
            
            let temp = preguntasMezcladas[i];
            preguntasMezcladas[i] = preguntasMezcladas[j];
            preguntasMezcladas[j] = temp;
        }
        
        return preguntasMezcladas.slice(0, 5);
    }

    const preguntasDelDia = obtenerPreguntasDelDia();

    // ========================================================
    // 3. RENDERIZAR LAS PREGUNTAS EN EL HTML (Estilos arreglados)
    // ========================================================
    function renderizarPreguntas() {
        preguntasContainer.innerHTML = "";

        preguntasDelDia.forEach((p, index) => {
            const preguntaBlock = document.createElement("div");
            preguntaBlock.classList.add("question-block");
            
            preguntaBlock.innerHTML = `
                <h3 style="margin-bottom: 12px; color: #333;">${index + 1}. ${p.pregunta}</h3>
                <div class="options-group">
                    ${p.opciones.map(opcion => `
                        <label class="option-row" style="display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: #f8f9fa; margin-bottom: 8px; border-radius: 6px; cursor: pointer;">
                            <input type="${p.tipo}" 
                                   name="pregunta_${p.id}" 
                                   value="${opcion}" 
                                   ${p.tipo === 'radio' ? 'required' : ''} 
                                   style="transform: scale(1.2); cursor: pointer; margin: 0;">
                            <span class="option-text" style="color: #444; font-weight: 500; font-size: 0.95rem;">${opcion}</span>
                        </label>
                    `).join('')}
                </div>
            `;
            preguntasContainer.appendChild(preguntaBlock);
        });

        configurarLimitesCheckboxes();
    }

    function configurarLimitesCheckboxes() {
        preguntasDelDia.forEach(p => {
            if (p.tipo === "checkbox") {
                const checkboxes = document.querySelectorAll(`input[name="pregunta_${p.id}"]`);
                checkboxes.forEach(cb => {
                    cb.addEventListener("change", () => {
                        const seleccionados = document.querySelectorAll(`input[name="pregunta_${p.id}"]:checked`);
                        if (seleccionados.length > 5) {
                            cb.checked = false;
                            mostrarMensaje("Solo puedes seleccionar un máximo de 5 opciones para esta pregunta.", "error");
                        }
                    });
                });
            }
        });
    }

    // ========================================================
    // 4. GUARDADO DE RESPUESTAS CON AUTENTICACIÓN JWT
    // ========================================================
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const respuestasFinales = [];
        let validacionExitosa = true;

        preguntasDelDia.forEach(p => {
            if (p.tipo === "radio") {
                const seleccionado = document.querySelector(`input[name="pregunta_${p.id}"]:checked`);
                respuestasFinales.push({
                    preguntaId: p.id,
                    preguntaTexto: p.pregunta,
                    respuestas: seleccionado ? [seleccionado.value] : []
                });
            } else if (p.tipo === "checkbox") {
                const seleccionados = document.querySelectorAll(`input[name="pregunta_${p.id}"]:checked`);
                const valores = Array.from(seleccionados).map(cb => cb.value);
                
                if (valores.length === 0) {
                    mostrarMensaje(`Por favor responde la pregunta: "${p.pregunta}"`, "error");
                    validacionExitosa = false;
                }
                
                respuestasFinales.push({
                    preguntaId: p.id,
                    preguntaTexto: p.pregunta,
                    respuestas: valores
                });
            }
        });

        if (!validacionExitosa) return;

        const payload = {
            fecha: new Date().toISOString(),
            respuestasTest: respuestasFinales
        };
        
        const token = localStorage.getItem("token"); 

        try {
            // 🔥 CORREGIDO: Apunta directo al puerto 3000 de tu servidor Node.js
            const res = await fetch('http://localhost:3000/api/test-diario', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (res.ok) {
                mostrarMensaje("¡Test del día guardado con éxito! ☁️", "success");
                renderizarPreguntas(); 
                form.reset();
            } else {
                console.error("Error devuelto por el backend:", data);
                mostrarMensaje(`Error: ${data.mensaje || "No se pudo procesar en el servidor"}`, "error");
            }
        } catch (err) {
            console.error("Fallo de red total:", err);
            
            let historial = JSON.parse(localStorage.getItem("historialTests")) || [];
            historial.push(payload);
            localStorage.setItem("historialTests", JSON.stringify(historial));

            mostrarMensaje("Guardado de forma local (Sin conexión al servidor).", "success");
            form.reset();
        }
    });

    function mostrarMensaje(texto, tipo) {
        mensajeDiv.textContent = texto;
        mensajeDiv.className = "";
        mensajeDiv.classList.add("mensaje-alerta", `mensaje-${tipo}`);
        if (tipo === "success") {
            setTimeout(() => { mensajeDiv.textContent = ""; mensajeDiv.className = ""; }, 3000);
        }
    }

    renderizarPreguntas();
});
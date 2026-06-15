const parametros = new URLSearchParams(window.location.search);
const psicologoId = parametros.get("psicologo");

// Token de autenticación
const token = localStorage.getItem("token") || sessionStorage.getItem("token");

console.log("Token detectado en frontend:", token ? "Sí existe ✅" : "No existe ❌");

// Selectores de los botones de acción
const deleteChatBtn = document.getElementById("delete-chat");
const simularCitasBtn = document.getElementById("simular_citas");

/* =========================
   CARGAR INFO PSICÓLOGO
========================= */
async function cargarPsicologo() {
    try {
        if (!psicologoId) return;

        const response = await fetch(`http://localhost:3000/api/psicologos/${psicologoId}`);
        if (!response.ok) throw new Error("Psicólogo no encontrado");

        const psicologo = await response.json();
        document.getElementById("chat-name").textContent = psicologo.nombre;
    } catch (error) {
        console.error("Error en cargarPsicologo:", error);
        document.getElementById("chat-name").textContent = "Error cargando chat";
    }
}

/* =========================
   LISTA DE CHATS (CORREGIDA 🛠️)
========================= */
async function cargarListaChats() {
    try {
        const response = await fetch(`http://localhost:3000/api/mensajes/mis-chats`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const chats = await response.json();
        const lista = document.getElementById("chat-users");
        if (!lista) return;
        lista.innerHTML = "";

        if (response.status === 401 || response.status === 403) {
            lista.innerHTML = "<p class='error-message'>Sesión expirada. Inicia sesión nuevamente.</p>";
            return;
        }

        if (!chats || !Array.isArray(chats)) {
            console.error("El backend no devolvió un array válido:", chats);
            lista.innerHTML = "<p class='error-message'>No tienes chats activos.</p>";
            return;
        }

        const eliminadosRaw = JSON.parse(localStorage.getItem("chats_eliminados")) || [];
        const eliminados = eliminadosRaw.map(id => Number(id));
        
        const chatsFiltrados = chats.filter(chat => !eliminados.includes(Number(chat.psicologo_id)));

        if (chatsFiltrados.length === 0) {
            lista.innerHTML = "<p class='empty-message'>No tienes chats activos.</p>";
            return;
        }

        chatsFiltrados.forEach(chat => {
            const nombrePsicologo = chat.psicologos ? chat.psicologos.nombre : "Psicólogo";
            const activo = (psicologoId && Number(psicologoId) === Number(chat.psicologo_id)) ? "active" : "";

            lista.innerHTML += `
                <div class="chat-user ${activo}" onclick="abrirChat(${chat.psicologo_id})">
                    ${nombrePsicologo}
                </div>
            `;
        });
    } catch (error) {
        console.error("Error en cargarListaChats:", error);
    }
}

function abrirChat(id) {
    window.location.href = `chats.html?psicologo=${id}`;
}

/* =========================
   CARGAR MENSAJES (CRONOLOGÍA CORREGIDA)
========================= */
async function cargarMensajes() {
    try {
        if (!psicologoId) return;

        const response = await fetch(`http://localhost:3000/api/mensajes?psicologo=${psicologoId}`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (!response.ok) throw new Error("Error cargando mensajes");

        const mensajes = await response.json();
        const chat = document.getElementById("chat-messages");
        if (!chat) return;
        chat.innerHTML = "";

        const historialSimuladoKey = `historial_simulado_chat_${psicologoId}`;
        const mensajesSimulados = JSON.parse(localStorage.getItem(historialSimuladoKey)) || [];

        if ((!mensajes || mensajes.length === 0) && mensajesSimulados.length === 0) {
            chat.innerHTML = `<p class="empty-message">No hay mensajes aún.</p>`;
            return;
        }

        const historialUnificado = [];

        if (mensajes && Array.isArray(mensajes)) {
            mensajes.forEach(m => {
                historialUnificado.push({
                    tipo: "real",
                    timestamp: new Date(m.fecha || m.created_at || Date.now()).getTime(),
                    datos: m
                });
            });
        }

        mensajesSimulados.forEach(simMsg => {
            historialUnificado.push({
                tipo: "simulado",
                timestamp: simMsg.timestampCreacion || simMsg.id,
                datos: simMsg
            });
        });

        historialUnificado.sort((a, b) => a.timestamp - b.timestamp);

        historialUnificado.forEach(item => {
            if (item.tipo === "real") {
                const m = item.datos;
                const tipoMensaje = m.remitente === "usuario" ? "user" : "bot";
                chat.innerHTML += `
                    <div class="message ${tipoMensaje}">
                        ${m.mensaje}
                    </div>
                `;
            } else if (item.tipo === "simulado") {
                inyectarTarjetaPropuestaHTML(item.datos, chat);
            }
        });

        chat.scrollTop = chat.scrollHeight;
    } catch (error) {
        console.error("Error en cargarMensajes:", error);
    }
}

/* =========================
   ENVIAR MENSAJE
========================= */
async function enviarMensaje() {
    const input = document.getElementById("message-input");
    if (!input) return;
    
    const texto = input.value.trim();
    if (!texto) return;

    try {
        const response = await fetch("http://localhost:3000/api/mensajes", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                psicologo_id: Number(psicologoId),
                mensaje: texto
            })
        });

        if (!response.ok) throw new Error("No se pudo enviar el mensaje");

        input.value = "";
        
        const eliminados = JSON.parse(localStorage.getItem("chats_eliminados")) || [];
        const index = eliminados.indexOf(Number(psicologoId));
        if (index > -1) {
            eliminados.splice(index, 1);
            localStorage.setItem("chats_eliminados", JSON.stringify(eliminados));
        }

        await cargarMensajes();
        await cargarListaChats();
    } catch (error) {
        console.error("Error en enviarMensaje:", error);
        alert("No se pudo enviar el mensaje.");
    }
}

/* =========================
   GESTIÓN DE INTERFAZ Y ELIMINACIÓN
========================= */
function gestionarVisibilidadBotones() {
    if (!psicologoId) {
        if (deleteChatBtn) deleteChatBtn.style.display = "none";
        if (simularCitasBtn) simularCitasBtn.style.display = "none";
    } else {
        if (deleteChatBtn) deleteChatBtn.style.display = "inline-block";
        if (simularCitasBtn) simularCitasBtn.style.display = "inline-block";
    }
}

if (deleteChatBtn) {
    deleteChatBtn.addEventListener("click", () => {
        if (!psicologoId) return;

        const nombreChat = document.getElementById("chat-name").textContent;
        if (confirm(`¿Estás seguro de que deseas ocultar la conversación con: ${nombreChat}?`)) {
            const eliminados = JSON.parse(localStorage.getItem("chats_eliminados")) || [];
            
            if (!eliminados.includes(Number(psicologoId))) {
                eliminados.push(Number(psicologoId));
                localStorage.setItem("chats_eliminados", JSON.stringify(eliminados));
            }

            localStorage.removeItem(`historial_simulado_chat_${psicologoId}`);

            document.getElementById("chat-name").textContent = "Selecciona un chat";
            const chatContenedor = document.getElementById("chat-messages");
            if (chatContenedor) chatContenedor.innerHTML = `<p class="empty-message">No hay mensajes aún.</p>`;

            alert("Chat eliminado con éxito.");
            window.location.href = "chats.html";
        }
    });
}

/* =========================
   SIMULACIÓN DE CITAS (DÍAS ALEATORIOS)
========================= */
if (simularCitasBtn) {
    simularCitasBtn.addEventListener("click", () => {
        if (!psicologoId) return;

        const hoy = new Date();
        const añoActual = hoy.getFullYear();
        const mesActual = hoy.getMonth();

        const ultimoDiaMes = new Date(añoActual, mesActual + 1, 0).getDate();
        const diaMinimo = Math.min(hoy.getDate() + 1, ultimoDiaMes);
        const diaAleatorio = Math.floor(Math.random() * (ultimoDiaMes - diaMinimo + 1)) + diaMinimo;

        const fechaCita = new Date(añoActual, mesActual, diaAleatorio);
        const citaIdUnico = Date.now();
        const nombrePsicologo = document.getElementById("chat-name").textContent;

        const nuevaPropuesta = {
            id: citaIdUnico,
            timestampCreacion: Date.now(),
            psicologoId: Number(psicologoId),
            nombrePsicologo: nombrePsicologo,
            fechaISO: fechaCita.toISOString(),
            fechaLegible: fechaCita.toLocaleDateString(),
            hora: "03:00 PM",
            descripcion: "Sesión terapéutica simulada desde el panel de Mensajería.",
            estado: "pendiente"
        };

        const historialSimuladoKey = `historial_simulado_chat_${psicologoId}`;
        const mensajesSimulados = JSON.parse(localStorage.getItem(historialSimuladoKey)) || [];
        
        mensajesSimulados.push(nuevaPropuesta);
        localStorage.setItem(historialSimuladoKey, JSON.stringify(mensajesSimulados));

        cargarMensajes();
    });
}

function inyectarTarjetaPropuestaHTML(data, contenedorChat) {
    const card = document.createElement("div");
    card.className = "message bot propuesta-tarjeta-container";
    card.style = "background:#fcf8e3; border-left:5px solid #f1c40f; padding:12px; margin:10px 0; border-radius:6px; color:#333; clear:both; float:left; width: 85%; box-shadow: 0 2px 4px rgba(0,0,0,0.08);";

    if (data.estado === "pendiente") {
        card.innerHTML = `
            <h4 style="margin:0 0 5px 0; color:#b7791f; font-size:14px;">📅 Encuesta de Confirmación de Cita</h4>
            <p style="margin:3px 0; font-size:13px;"><strong>Horario sugerido:</strong> ${data.fechaLegible} a las ${data.hora}</p>
            <p style="margin:3px 0; font-size:12px; color:#666;"><strong>Detalle:</strong> ${data.descripcion}</p>
            <div style="margin-top:8px;">
                <button onclick="responderCitaSimulada(${data.id}, 'confirmada')" style="background:#2ecc71; color:white; border:none; padding:4px 10px; cursor:pointer; border-radius:4px; font-size:12px; font-weight:bold; margin-right:5px;">Aceptar</button>
                <button onclick="responderCitaSimulada(${data.id}, 'cancelada')" style="background:#e74c3c; color:white; border:none; padding:4px 10px; cursor:pointer; border-radius:4px; font-size:12px; font-weight:bold;">Rechazar</button>
            </div>
        `;
    } else if (data.estado === "confirmada") {
        card.style.borderLeft = "5px solid #2ecc71";
        card.style.background = "#eefaf1";
        card.innerHTML = `
            <h4 style="margin:0 0 4px 0; color:#276749; font-size:14px;">✅ Cita Confirmada por el Paciente</h4>
            <p style="margin:0; font-size:12px;">La cita del <strong>${data.fechaLegible} (${data.hora})</strong> fue añadida con éxito a tu Agenda Principal.</p>
        `;
    } else {
        card.style.borderLeft = "5px solid #e74c3c";
        card.style.background = "#fdf2f2";
        card.innerHTML = `
            <h4 style="margin:0 0 4px 0; color:#9b2c2c; font-size:14px;">❌ Cita Cancelada / Rechazada</h4>
            <p style="margin:0; font-size:12px;">Has declinado la propuesta horaria para el ${data.fechaLegible}.</p>
        `;
    }

    contenedorChat.appendChild(card);
}

/* =========================
   RESPONDER CITA SIMULADA (VALIDACIÓN DE DUPLICADOS CORREGIDA 🚀)
========================= */
window.responderCitaSimulada = function(idPropuesta, nuevoEstado) {
    const historialSimuladoKey = `historial_simulado_chat_${psicologoId}`;
    const mensajesSimulados = JSON.parse(localStorage.getItem(historialSimuladoKey)) || [];

    const idx = mensajesSimulados.findIndex(m => m.id === idPropuesta);
    if (idx !== -1) {
        const propuestaTarget = mensajesSimulados[idx];

        // Solo validamos duplicados si el usuario está intentando "Aceptar" (confirmar) la cita
        if (nuevoEstado === 'confirmada') {
            const citasIndex = JSON.parse(localStorage.getItem("citas_simuladas_chat")) || [];
            
            // Extraemos solo la parte de la fecha (AAAA-MM-DD) para comparar limpiamente los días
            const fechaDiaNuevo = propuestaTarget.fechaISO.split('T')[0];

            // Comprobamos si ya existe una cita confirmada en ese mismo día (excluyendo la propuesta actual)
            const diaOcupado = citasIndex.some(c => {
                const fechaDiaExistente = c.fecha_hora.split('T')[0];
                return fechaDiaExistente === fechaDiaNuevo && c.estado === 'confirmada' && c.id !== idPropuesta;
            });

            if (diaOcupado) {
                alert(`⚠️ Ya tienes una cita confirmada asignada para el día ${propuestaTarget.fechaLegible}. Elige otra fecha o rechaza esta propuesta.`);
                return; // Frenamos la ejecución para que no se guarde el duplicado
            }
        }

        // Si pasa la validación (o si es una cancelación), procesamos el estado normalmente
        mensajesSimulados[idx].estado = nuevoEstado;
        localStorage.setItem(historialSimuladoKey, JSON.stringify(mensajesSimulados));

        const citasIndex = JSON.parse(localStorage.getItem("citas_simuladas_chat")) || [];
        
        const estructuraCitaParaCalendario = {
            id: idPropuesta,
            usuario_id: 1,
            psicologo_id: Number(psicologoId),
            fecha_hora: propuestaTarget.fechaISO,
            descripcion: propuestaTarget.descripcion,
            estado: nuevoEstado,
            psicologos: { nombre: propuestaTarget.nombrePsicologo }
        };

        const existeIdx = citasIndex.findIndex(c => c.id === idPropuesta);
        if (existeIdx !== -1) {
            citasIndex[existeIdx].estado = nuevoEstado;
        } else {
            citasIndex.push(estructuraCitaParaCalendario);
        }

        localStorage.setItem("citas_simuladas_chat", JSON.stringify(citasIndex));
        
        if (nuevoEstado === 'confirmada') {
            alert("¡Cita aceptada y sincronizada!");
        } else {
            alert("Propuesta de cita rechazada.");
        }
        
        cargarMensajes();
    }
};

/* =========================
   LISTENERS
========================= */
const btnEnviar = document.getElementById("send-message");
if (btnEnviar) btnEnviar.addEventListener("click", enviarMensaje);

const inputMensaje = document.getElementById("message-input");
if (inputMensaje) {
    inputMensaje.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            enviarMensaje();
        }
    });
}

/* =========================
   CARGA INICIAL
========================= */
document.addEventListener("DOMContentLoaded", async () => {
    if (!token) {
        alert("Debes iniciar sesión primero.");
        window.location.href = "login.html";
        return;
    }

    gestionarVisibilidadBotones();
    await cargarListaChats();

    if (psicologoId) {
        console.log("Cargando chat activo de psicólogo:", psicologoId);
        await cargarPsicologo();
        await cargarMensajes();
    } else {
        console.log("Estado neutral. Buscando primer chat renderizado...");
        const primerChat = document.querySelector(".chat-user");
        
        if (primerChat) {
            const coincidenciaId = primerChat.getAttribute("onclick").match(/\d+/);
            if (coincidenciaId) {
                abrirChat(coincidenciaId[0]);
            }
        } else {
            document.getElementById("chat-name").textContent = "Selecciona un chat";
            const chatContenedor = document.getElementById("chat-messages");
            if (chatContenedor) {
                chatContenedor.innerHTML = `<p class="empty-message">Selecciona un especialista desde el Inicio para iniciar una conversación.</p>`;
            }
        }
    }
});
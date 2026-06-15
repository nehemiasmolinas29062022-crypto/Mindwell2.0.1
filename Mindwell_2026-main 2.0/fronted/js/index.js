// ==========================================
// CONFIGURACIÓN GLOBAL Y SELECTORES HTML
// ==========================================
const calendarGrid = document.getElementById("calendar-days-grid");
const currentMonthYearText = document.getElementById("current-month-year");
const prevMonthBtn = document.getElementById("prev-month-btn");
const nextMonthBtn = document.getElementById("next-month-btn");
const appointmentContainer = document.getElementById("appointment-list-container");

const psychologistContainer = document.getElementById("lista-psicologos");
const buscadorPsicologos = document.getElementById("search-input");

let currentDate = new Date();
let citasGlobales = [];
const TOKEN = localStorage.getItem("token");

// ==========================================
// 1. LÓGICA DEL CALENDARIO Y CITAS
// ==========================================

async function cargarCitasUsuario() {
    try {
        const response = await fetch("http://localhost:3000/api/usuarios/mis-citas", {
            headers: { "Authorization": `Bearer ${TOKEN}` }
        });

        if (response.ok) {
            citasGlobales = await response.json();
        } else {
            console.warn("No se pudieron traer citas del backend. Usando citasMindwell del localStorage.");
            citasGlobales = [];
        }
    } catch (error) {
        console.error("Error al cargar citas desde backend:", error);
        citasGlobales = [];
    } finally {
        const citasMindwell = JSON.parse(localStorage.getItem("citasMindwell")) || [];

        citasMindwell.forEach(citaNueva => {
            if (!citasGlobales.some(c => c.id === citaNueva.id)) {
                citasGlobales.push(citaNueva);
            }
        });

        renderizarCalendario();
    }
}

function renderizarCalendario() {
    if (!calendarGrid) return;

    calendarGrid.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const meses = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    currentMonthYearText.innerText = `${meses[month]} ${year}`;

    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < (firstDayIndex === 0 ? 6 : firstDayIndex - 1); i++) {
        const emptyCell = document.createElement("div");
        emptyCell.classList.add("calendar-day", "empty");
        calendarGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= totalDays; day++) {
        const dayCell = document.createElement("div");
        dayCell.classList.add("calendar-day");
        dayCell.innerText = day;

        const citasDelDia = citasGlobales.filter(cita => {
            const fechaCita = new Date(cita.fecha_hora);
            return (
                fechaCita.getDate() === day &&
                fechaCita.getMonth() === month &&
                fechaCita.getFullYear() === year
            );
        });

        if (citasDelDia.length > 0) {
            dayCell.classList.add("has-appointment", `status-${citasDelDia[0].estado}`);
        }

        dayCell.addEventListener("click", () => {
            document.querySelectorAll(".calendar-day").forEach(d => d.classList.remove("selected"));
            dayCell.classList.add("selected");
            mostrarDetallesCita(day, citasDelDia);
        });

        calendarGrid.appendChild(dayCell);
    }
}

function mostrarDetallesCita(dia, citas) {
    if (!appointmentContainer) return;

    if (citas.length === 0) {
        appointmentContainer.innerHTML = `
            <div class="cita-empty-card">
                <div class="cita-empty-icon">📅</div>
                <h3>Sin citas programadas</h3>
                <p>No tienes ninguna cita para el día ${dia}.</p>
            </div>
        `;
        return;
    }

    appointmentContainer.innerHTML = "";

    citas.forEach(cita => {
        const fechaObj = new Date(cita.fecha_hora);

        const horaFormateada = fechaObj.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        const card = document.createElement("div");
        card.className = `cita-estado-card card-status-${cita.estado}`;

        card.innerHTML = `
            <div class="cita-estado-header">
                <div>
                    <span class="cita-label">Cita programada</span>
                    <h3>${cita.psicologos?.nombre || "Psicólogo MindWell"}</h3>
                    <p>${cita.psicologos?.especialidad || "Psicólogo General"}</p>
                </div>

                <span class="cita-badge badge-${cita.estado}">
                    ${cita.estado}
                </span>
            </div>

            <div class="cita-estado-info">
                <div class="cita-info-item">
                    <span>📅</span>
                    <div>
                        <small>Fecha</small>
                        <strong>${fechaObj.toLocaleDateString()}</strong>
                    </div>
                </div>

                <div class="cita-info-item">
                    <span>⏰</span>
                    <div>
                        <small>Hora</small>
                        <strong>${horaFormateada}</strong>
                    </div>
                </div>

                <div class="cita-info-item">
                    <span>📝</span>
                    <div>
                        <small>Motivo</small>
                        <strong>${cita.descripcion || cita.tipo || "Sin descripción"}</strong>
                    </div>
                </div>
            </div>
        `;

        if (cita.estado === "pendiente") {
            const actionsDiv = document.createElement("div");
            actionsDiv.className = "cita-acciones";

            actionsDiv.innerHTML = `
                <p>El psicólogo te ha enviado esta propuesta de cita.</p>

                <div class="cita-botones">
                    <button class="btn-confirm" data-id="${cita.id}">
                        Confirmar cita
                    </button>

                    <button class="btn-cancel" data-id="${cita.id}">
                        Cancelar cita
                    </button>
                </div>
            `;

            actionsDiv.querySelector(".btn-confirm").addEventListener("click", () => {
                responderCita(cita.id, "confirmada", dia);
            });

            actionsDiv.querySelector(".btn-cancel").addEventListener("click", () => {
                responderCita(cita.id, "cancelada", dia);
            });

            card.appendChild(actionsDiv);
        }

        appointmentContainer.appendChild(card);
    });
}

async function responderCita(citaId, nuevoEstado, diaSeleccionado) {
    try {
        const index = citasGlobales.findIndex(c => c.id === citaId);

        if (index !== -1) {
            citasGlobales[index].estado = nuevoEstado;
        }

        const citasMindwell = JSON.parse(localStorage.getItem("citasMindwell")) || [];
        const idxMindwell = citasMindwell.findIndex(c => c.id === citaId);

        if (idxMindwell !== -1) {
            citasMindwell[idxMindwell].estado = nuevoEstado;
            localStorage.setItem("citasMindwell", JSON.stringify(citasMindwell));
        }

        renderizarCalendario();

        const citasActualizadas = citasGlobales.filter(c => {
            const f = new Date(c.fecha_hora);
            return (
                f.getDate() === diaSeleccionado &&
                f.getMonth() === currentDate.getMonth() &&
                f.getFullYear() === currentDate.getFullYear()
            );
        });

        mostrarDetallesCita(diaSeleccionado, citasActualizadas);

        await fetch("http://localhost:3000/api/citas/responder", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${TOKEN}`
            },
            body: JSON.stringify({
                citaId,
                nuevoEstado
            })
        });

    } catch (error) {
        console.error("Error al responder cita:", error);
    }
}

prevMonthBtn?.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderizarCalendario();
});

nextMonthBtn?.addEventListener("click", () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderizarCalendario();
});

// ==========================================
// 2. LÓGICA DE PSICÓLOGOS
// ==========================================

async function buscarPsicologosBackend(busqueda = "") {
    try {
        if (!psychologistContainer) return;

        const response = await fetch("http://localhost:3000/api/psicologos");

        if (!response.ok) {
            throw new Error("Error al traer psicólogos");
        }

        const psicologos = await response.json();
        psychologistContainer.innerHTML = "";

        const filtrados = psicologos.filter(p =>
            p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
            (p.especialidad || "").toLowerCase().includes(busqueda.toLowerCase())
        );

        if (filtrados.length === 0) {
            psychologistContainer.innerHTML = `
                <p class="empty-message">No se encontraron especialistas.</p>
            `;
            return;
        }

        filtrados.forEach(p => {
            const card = document.createElement("div");
            card.classList.add("psychologist-card");

            const tieneFotoValida =
                p.foto_url &&
                typeof p.foto_url === "string" &&
                p.foto_url.trim() !== "";

            const rutaImagen = tieneFotoValida
                ? p.foto_url
                : "../img/fotospsiclogos.png";

            card.innerHTML = `
                <img 
                    src="${rutaImagen}" 
                    alt="${p.nombre}" 
                    class="psychologist-photo" 
                    onerror="this.src='../img/fotospsiclogos.png'; this.onerror=null;"
                >

                <div class="psychologist-details">
                    <h4>${p.nombre}</h4>
                    <p>${p.especialidad || "Psicólogo General"}</p>
                    <small>⭐ ${p.rating || "4.5"}</small>
                    <br><br>

                    <button 
                        class="chat-btn" 
                        onclick="navegarAlChat(${p.id}, '${p.nombre}')"
                        style="border:none;cursor:pointer;"
                    >
                        Contactar
                    </button>
                </div>
            `;

            psychologistContainer.appendChild(card);
        });

    } catch (error) {
        console.error(error);

        if (psychologistContainer) {
            psychologistContainer.innerHTML = `
                <p class="empty-message">Error al conectar con el servidor.</p>
            `;
        }
    }
}

function navegarAlChat(psicologoId, nombrePsicologo) {
    window.location.href = `chats.html?psicologo=${psicologoId}&nombre=${encodeURIComponent(nombrePsicologo)}`;
}

if (buscadorPsicologos) {
    buscadorPsicologos.addEventListener("input", e => {
        buscarPsicologosBackend(e.target.value);
    });
}

// ==========================================
// ARRANCAR TODO AL CARGAR LA PÁGINA
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    cargarCitasUsuario();
    buscarPsicologosBackend();
});
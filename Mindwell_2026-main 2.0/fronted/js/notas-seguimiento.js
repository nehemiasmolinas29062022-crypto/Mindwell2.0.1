const API_NOTAS = "http://localhost:3000/api/notas-clinicas";

// Por ahora usamos paciente 1 y psicólogo 6.
// Después lo haremos dinámico con el id del paciente y el usuario logueado.
const PACIENTE_ID = 1;
const PSICOLOGO_ID = Number(localStorage.getItem("usuarioId")) || 6;

let notasClinicas = [];
let notaSeleccionada = null;

const listaNotas = document.getElementById("listaNotas");
const detalleNota = document.getElementById("detalleNota");
const contadorNotas = document.getElementById("contadorNotas");

const modalNota = document.getElementById("modalNota");
const abrirModalNota = document.getElementById("abrirModalNota");
const cerrarModalNota = document.getElementById("cerrarModalNota");
const cancelarNota = document.getElementById("cancelarNota");
const formNotaClinica = document.getElementById("formNotaClinica");

function formatearFecha(fecha) {
    const f = new Date(fecha);
    return f.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function normalizarNota(nota) {
    return {
        id: nota.id,
        fecha: nota.fecha,
        titulo: nota.titulo,
        estado: nota.estado_emocional || "Sin estado",
        nivel: nota.nivel_emocional || 0,
        duracion: nota.duracion || "Sin duración",
        tipo: nota.tipo_sesion || "Sin tipo",
        observaciones: nota.observaciones || "Sin observaciones registradas.",
        intervenciones: nota.intervenciones || "Sin intervenciones registradas.",
        plan: nota.plan_seguimiento || "Sin plan de seguimiento registrado."
    };
}

async function cargarNotasDesdeBackend() {
    try {
        const response = await fetch(`${API_NOTAS}/${PACIENTE_ID}`);

        if (!response.ok) {
            throw new Error("No se pudieron cargar las notas clínicas.");
        }

        const data = await response.json();

        notasClinicas = data.map(normalizarNota);

        if (notasClinicas.length > 0) {
            notaSeleccionada = notasClinicas[0].id;
        } else {
            notaSeleccionada = null;
        }

        renderNotas();
        renderDetalle();

    } catch (error) {
        console.error("Error cargando notas:", error);

        listaNotas.innerHTML = `
            <div class="pacientes-vacio">
                No se pudieron cargar las notas clínicas.
            </div>
        `;

        detalleNota.innerHTML = `
            <div class="pacientes-vacio">
                Error al conectar con el servidor.
            </div>
        `;
    }
}

function renderNotas() {
    listaNotas.innerHTML = "";
    contadorNotas.textContent = `${notasClinicas.length} notas`;

    if (notasClinicas.length === 0) {
        listaNotas.innerHTML = `
            <div class="pacientes-vacio">
                No hay notas clínicas registradas.
            </div>
        `;

        return;
    }

    notasClinicas.forEach((nota) => {
        const item = document.createElement("div");

        item.className = `
            expediente-note timeline-note 
            ${nota.id === notaSeleccionada ? "active" : ""}
        `;

        item.innerHTML = `
            <div class="timeline-dot"></div>

            <div class="timeline-content">
                <small>${formatearFecha(nota.fecha)}</small>
                <strong>${nota.titulo}</strong>
                <p>Estado ${nota.estado.toLowerCase()} · Nivel ${nota.nivel}/10</p>
            </div>
        `;

        item.addEventListener("click", () => {
            notaSeleccionada = nota.id;
            renderNotas();
            renderDetalle();
        });

        listaNotas.appendChild(item);
    });
}

function renderDetalle() {
    if (!notaSeleccionada) {
        detalleNota.innerHTML = `
            <div class="pacientes-vacio">
                Selecciona o registra una nota clínica.
            </div>
        `;
        return;
    }

    const nota = notasClinicas.find(n => n.id === notaSeleccionada);
    if (!nota) return;

    detalleNota.innerHTML = `
        <div class="expediente-detail-head">
            <div>
                <small>Nota seleccionada</small>
                <h2>${nota.titulo}</h2>
                <p>${nota.tipo} · ${nota.duracion}</p>
            </div>

            <span class="expediente-status">${nota.estado}</span>
        </div>

        <div class="expediente-meta expediente-meta-compacta">
            <div>
                <small>Fecha</small>
                <strong>${formatearFecha(nota.fecha)}</strong>
            </div>

            <div>
                <small>Tipo</small>
                <strong>${nota.tipo}</strong>
            </div>

            <div>
                <small>Duración</small>
                <strong>${nota.duracion}</strong>
            </div>

            <div>
                <small>Nivel emocional</small>

                <div class="nivel-emocional-box">
                    <div class="nivel-emocional-barra">
                        <div 
                            class="nivel-emocional-fill" 
                            style="width:${nota.nivel * 10}%">
                        </div>
                    </div>

                    <strong>${nota.nivel}/10</strong>
                </div>
            </div>
        </div>

        <div class="expediente-secciones-grid">
            <div class="expediente-section">
                <h3>Observaciones clínicas</h3>
                <p>${nota.observaciones}</p>
            </div>

            <div class="expediente-section">
                <h3>Intervenciones realizadas</h3>
                <p>${nota.intervenciones}</p>
            </div>

            <div class="expediente-section expediente-section-wide">
                <h3>Plan de seguimiento</h3>
                <p>${nota.plan}</p>
            </div>
        </div>
    `;
}

async function guardarNotaEnBackend(nuevaNota) {
    const response = await fetch(API_NOTAS, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(nuevaNota)
    });

    if (!response.ok) {
        throw new Error("No se pudo guardar la nota clínica.");
    }

    return await response.json();
}

abrirModalNota.addEventListener("click", () => {
    modalNota.classList.add("activo");
});

cerrarModalNota.addEventListener("click", () => {
    modalNota.classList.remove("activo");
});

cancelarNota.addEventListener("click", () => {
    modalNota.classList.remove("activo");
    formNotaClinica.reset();
});

formNotaClinica.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
        const nuevaNota = {
            paciente_id: PACIENTE_ID,
            psicologo_id: PSICOLOGO_ID,
            titulo: document.getElementById("notaTitulo").value,
            fecha: document.getElementById("notaFecha").value,
            duracion: document.getElementById("notaDuracion").value,
            tipo_sesion: document.getElementById("notaTipo").value,
            estado_emocional: document.getElementById("notaEstado").value,
            nivel_emocional: Number(document.getElementById("notaNivel").value),
            observaciones: document.getElementById("notaObservaciones").value,
            intervenciones: document.getElementById("notaIntervenciones").value,
            plan_seguimiento: document.getElementById("notaPlan").value
        };

        const notaGuardada = await guardarNotaEnBackend(nuevaNota);

        const notaNormalizada = normalizarNota(notaGuardada);

        notasClinicas.unshift(notaNormalizada);
        notaSeleccionada = notaNormalizada.id;

        renderNotas();
        renderDetalle();

        modalNota.classList.remove("activo");
        formNotaClinica.reset();

        alert("Nota clínica guardada correctamente.");

    } catch (error) {
        console.error("Error guardando nota:", error);
        alert("No se pudo guardar la nota clínica.");
    }
});

document.addEventListener("DOMContentLoaded", () => {
    cargarNotasDesdeBackend();
});
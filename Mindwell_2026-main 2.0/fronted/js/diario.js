// /fronted/js/diario.js

// Elementos extraídos del DOM
const calendarGrid = document.getElementById("calendar-days-grid");
const monthLabel = document.getElementById("current-month-year");
const monthTitle = document.getElementById("current-month-year-title");

const entryDisplayDate = document.getElementById("entry-display-date");
const entryDisplayText = document.getElementById("entry-display-text");

const newEntryBtn = document.getElementById("new-entry-btn");
const entryModal = document.getElementById("entry-modal");
const modalDateLabel = document.getElementById("modal-date");
const diaryEntryTextarea = document.getElementById("diary-entry-text");
const emotionSelectionContainer = document.getElementById("emotion-selection");
const cancelEntryBtn = document.getElementById("cancel-entry-btn");
const saveEntryBtn = document.getElementById("save-entry-btn");

// Variables globales de la interfaz
let currentDate = new Date();
let selectedDateStr = null; // Guardará "YYYY-MM-DD"
let emocionSeleccionadaId = null; 
let todasLasEntradas = []; // Historial de notas del usuario en sesión

const token = localStorage.getItem("token") || sessionStorage.getItem("token");

// Mapeo para tus caritas dinámicas de la base de datos
const EMOCIONES_MAP = {
    1: { nombre: "feliz", icono: "😊" },
    2: { nombre: "triste", icono: "😢" },
    3: { nombre: "enojado", icono: "😡" },
    4: { nombre: "ansioso", icono: "😰" },
    5: { nombre: "neutral", icono: "😐" }
};

const MONTH_NAMES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

/* ========================================================
   PETICIONES AL SERVIDOR
======================================================== */
async function cargarHistorialDiario() {
    if (!token) return;

    try {
        const response = await fetch(`http://localhost:3000/api/diario/historial`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (response.ok) {
            todasLasEntradas = await response.json();
        } else {
            console.error("Error al obtener el historial.");
        }
    } catch (error) {
        console.error("Error de red al consultar el diario:", error);
    }
}

async function guardarEntradaServidor(fecha, contenido, emocionId) {
    try {
        const response = await fetch(`http://localhost:3000/api/diario/crear`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ fecha, contenido, emocionId })
        });

        if (response.ok) {
            alert("¡Entrada guardada de forma individual!");
            closeModal();
            await actualizarVistaDiario();
        } else {
            alert("Error al intentar procesar la entrada.");
        }
    } catch (error) {
        console.error("Error al enviar la nota:", error);
    }
}

/* ========================================================
   LOGICA DEL CALENDARIO
======================================================== */
async function actualizarVistaDiario() {
    await cargarHistorialDiario();
    renderCalendar();
    actualizarPanelDetalle();
}

function renderCalendar() {
    calendarGrid.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    const textoMesAnio = `${MONTH_NAMES[month]} ${year}`;
    if (monthLabel) monthLabel.textContent = textoMesAnio;
    if (monthTitle) monthTitle.textContent = textoMesAnio;

    const daysOfWeek = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"];
    daysOfWeek.forEach(d => {
        const el = document.createElement("div");
        el.textContent = d;
        el.classList.add("day-name");
        calendarGrid.appendChild(el);
    });

    for (let i = 0; i < firstDayIndex; i++) {
        calendarGrid.appendChild(document.createElement("div"));
    }

    for (let d = 1; d <= lastDate; d++) {
        const dayElement = document.createElement("div");
        dayElement.textContent = d;
        dayElement.classList.add("day-number");

        const mesFormateado = String(month + 1).padStart(2, '0');
        const diaFormateado = String(d).padStart(2, '0');
        const cadenaFechaDia = `${year}-${mesFormateado}-${diaFormateado}`;

        // Verificamos si la fecha del registro en la BD coincide con el día del calendario
        const entradaExistente = todasLasEntradas.find(e => {
            const fechaBD = new Date(e.fecha).toISOString().split('T')[0];
            return fechaBD === cadenaFechaDia;
        });

        // Si hay una carita guardada para este día, la renderizamos
        if (entradaExistente && entradaExistente.emocion_id) {
            const idEmocion = entradaExistente.emocion_id;
            if (EMOCIONES_MAP[idEmocion]) {
                const emojiSpan = document.createElement("span");
                emojiSpan.className = "day-emoji";
                emojiSpan.textContent = EMOCIONES_MAP[idEmocion].icono;
                dayElement.appendChild(emojiSpan);
            }
        }

        if (selectedDateStr === cadenaFechaDia) {
            dayElement.classList.add("selected-day");
        }

        dayElement.addEventListener("click", () => {
            document.querySelectorAll(".day-number").forEach(el => el.classList.remove("selected-day"));
            dayElement.classList.add("selected-day");

            selectedDateStr = cadenaFechaDia;
            actualizarPanelDetalle();
        });

        calendarGrid.appendChild(dayElement);
    }
}

function actualizarPanelDetalle() {
    if (!selectedDateStr) {
        entryDisplayDate.textContent = "Selecciona una fecha";
        entryDisplayText.textContent = "Selecciona un día en el calendario o crea una nueva entrada.";
        newEntryBtn.disabled = true;
        return;
    }

    newEntryBtn.disabled = false;
    const partes = selectedDateStr.split("-");
    
    const entrada = todasLasEntradas.find(e => {
        const fechaBD = new Date(e.fecha).toISOString().split('T')[0];
        return fechaBD === selectedDateStr;
    });

    entryDisplayDate.textContent = `${partes[2]} de ${MONTH_NAMES[parseInt(partes[1]) - 1]} del ${partes[0]}`;

    if (entrada && entrada.contenido) {
        let emocionTexto = "No especificado";
        if (entrada.emocion_id && EMOCIONES_MAP[entrada.emocion_id]) {
            emocionTexto = EMOCIONES_MAP[entrada.emocion_id].nombre.toUpperCase();
        }
        entryDisplayText.innerHTML = `<strong>Estado de ánimo:</strong> ${emocionTexto}<br><br>${entrada.contenido}`;
    } else {
        entryDisplayText.textContent = "No hay notas escritas hoy. Haz clic en '+ Nueva Entrada'.";
    }
}

/* ========================================================
   CONTROL DEL MODAL
======================================================== */
function openModal() {
    if (!selectedDateStr) return;
    
    const partes = selectedDateStr.split("-");
    modalDateLabel.textContent = `${partes[2]}/${partes[1]}/${partes[0]}`;
    
    const entradaExistente = todasLasEntradas.find(e => {
        const fechaBD = new Date(e.fecha).toISOString().split('T')[0];
        return fechaBD === selectedDateStr;
    });

    if (entradaExistente) {
        diaryEntryTextarea.value = entradaExistente.contenido || "";
        emocionSeleccionadaId = entradaExistente.emocion_id || null;
    } else {
        diaryEntryTextarea.value = "";
        emocionSeleccionadaId = null;
    }

    renderSelectorEmociones();
    validarBotonGuardar();
    entryModal.classList.add("active");
}

function closeModal() {
    entryModal.classList.remove("active");
}

function renderSelectorEmociones() {
    emotionSelectionContainer.innerHTML = "";
    
    Object.keys(EMOCIONES_MAP).forEach(id => {
        const idNum = Number(id);
        const btnEmotion = document.createElement("button");
        btnEmotion.type = "button";
        btnEmotion.style = "font-size: 24px; background: none; border: 2px solid transparent; border-radius: 6px; padding: 5px; cursor: pointer; margin-right: 8px; transition: 0.2s;";
        btnEmotion.textContent = EMOCIONES_MAP[idNum].icono;
        btnEmotion.title = EMOCIONES_MAP[idNum].nombre;

        if (emocionSeleccionadaId === idNum) {
            btnEmotion.style.borderColor = "var(--color-light-blue)";
            btnEmotion.style.backgroundColor = "#e8f4fd";
        }

        btnEmotion.addEventListener("click", () => {
            emocionSeleccionadaId = idNum;
            renderSelectorEmociones();
        });

        emotionSelectionContainer.appendChild(btnEmotion);
    });
}

function validarBotonGuardar() {
    saveEntryBtn.disabled = diaryEntryTextarea.value.trim() === "";
}

/* ========================================================
   ASIGNACIÓN DE ESCUCHADORES DE EVENTOS
======================================================== */
diaryEntryTextarea.addEventListener("input", validarBotonGuardar);
newEntryBtn.addEventListener("click", openModal);
cancelEntryBtn.addEventListener("click", closeModal);

saveEntryBtn.addEventListener("click", () => {
    if (!selectedDateStr) return;
    guardarEntradaServidor(selectedDateStr, diaryEntryTextarea.value.trim(), emocionSeleccionadaId);
});

document.getElementById("prev-month-btn").onclick = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    actualizarVistaDiario();
};

document.getElementById("next-month-btn").onclick = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    actualizarVistaDiario();
};

document.addEventListener("DOMContentLoaded", () => {
    if (!token) {
        alert("Inicia sesión para acceder a tu diario personal.");
        window.location.href = "login.html";
        return;
    }
    newEntryBtn.disabled = true; 
    actualizarVistaDiario();
});
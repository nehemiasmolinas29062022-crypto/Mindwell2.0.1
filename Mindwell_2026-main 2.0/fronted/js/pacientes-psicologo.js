const PSICOLOGO_ID = Number(localStorage.getItem("usuarioId")) || 6;
const API_PACIENTES = `http://localhost:3000/api/pacientes?psicologo_id=${PSICOLOGO_ID}`;

const listaPacientes = document.getElementById("listaPacientes");
const buscarPaciente = document.getElementById("buscarPaciente");
const filtroPaciente = document.getElementById("filtroPaciente");

let pacientes = [];

document.addEventListener("DOMContentLoaded", () => {
    cargarPacientes();
});

async function cargarPacientes() {
    try {
        const response = await fetch(API_PACIENTES);

        if (!response.ok) {
            throw new Error("No se pudieron cargar los pacientes.");
        }

        pacientes = await response.json();
        renderPacientes();

    } catch (error) {
        console.error("Error cargando pacientes:", error);

        listaPacientes.innerHTML = `
            <div class="pacientes-vacio">
                No se pudieron cargar los pacientes.
            </div>
        `;
    }
}

function iniciales(nombre) {
    return nombre
        .split(" ")
        .map(p => p[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();
}

function formatearFecha(fecha) {
    if (!fecha) return "Sin registro";

    const f = new Date(fecha);

    return f.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function renderPacientes() {
    const texto = buscarPaciente.value.toLowerCase().trim();

    const filtrados = pacientes.filter(paciente => {
        return (
            paciente.nombre.toLowerCase().includes(texto) ||
            paciente.email.toLowerCase().includes(texto)
        );
    });

    listaPacientes.innerHTML = "";

    if (filtrados.length === 0) {
        listaPacientes.innerHTML = `
            <div class="pacientes-vacio">
                No se encontraron pacientes.
            </div>
        `;
        return;
    }

    filtrados.forEach(paciente => {
        const fila = document.createElement("div");
        fila.className = "pacientes-row";

        fila.innerHTML = `
            <span class="paciente-info">
                <div class="paciente-avatar">${iniciales(paciente.nombre)}</div>
                <div class="paciente-texto">
                    <strong>${paciente.nombre}</strong>
                    <small>${paciente.email}</small>
                </div>
            </span>

            <span>—</span>
            <span>${formatearFecha(paciente.fecha_registro)}</span>
            <span>Sin datos</span>

            <span>
                <button class="btn-ver-paciente" onclick="verPaciente(${paciente.id})">
                    Ver perfil
                </button>
            </span>
        `;

        listaPacientes.appendChild(fila);
    });
}

function verPaciente(id) {
    window.location.href = `perfil-paciente.html?id=${id}`;
}

buscarPaciente.addEventListener("input", renderPacientes);

if (filtroPaciente) {
    filtroPaciente.addEventListener("change", renderPacientes);
}
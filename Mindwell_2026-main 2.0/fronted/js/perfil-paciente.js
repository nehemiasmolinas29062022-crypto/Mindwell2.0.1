const API_PERFIL = "http://localhost:3000/api/perfil-paciente";
const PACIENTE_ID = 1;

const btnInfoToggle = document.getElementById("btnInfoToggle");
const infoGeneralExtra = document.getElementById("infoGeneralExtra");

const estadoActual = document.getElementById("perfilEstadoActual");
const resumenEstado = document.getElementById("perfilResumenEstado");
const resumenTexto = document.getElementById("perfilResumenTexto");
const ultimaNota = document.getElementById("perfilUltimaNota");

const adherencia = document.getElementById("perfilAdherencia");
const riesgo = document.getElementById("perfilRiesgo");
const proceso = document.getElementById("perfilProceso");

const graficaLinea = document.getElementById("perfilGraficaLinea");
const graficaPuntos = document.getElementById("perfilGraficaPuntos");

btnInfoToggle.addEventListener("click", () => {
    infoGeneralExtra.classList.toggle("activo");
});

document.addEventListener("DOMContentLoaded", cargarPerfilPaciente);

async function cargarPerfilPaciente() {
    try {
        const response = await fetch(`${API_PERFIL}/${PACIENTE_ID}/resumen`);

        if (!response.ok) {
            throw new Error("No se pudo cargar el resumen del paciente.");
        }

        const data = await response.json();

        estadoActual.textContent = data.estadoGeneral || "Sin estado";
        resumenEstado.textContent = data.estadoGeneral || "Sin estado";
        resumenTexto.textContent = data.resumen || "Sin resumen reciente.";

        adherencia.textContent = data.adherencia || "Sin datos";
        riesgo.textContent = data.riesgo || "Sin datos";
        proceso.textContent = data.proceso || "Sin datos";

        if (data.ultimaNota && data.ultimaNota.fecha) {
            ultimaNota.textContent = formatearFecha(data.ultimaNota.fecha);
        } else {
            ultimaNota.textContent = "Sin fecha";
        }

        renderGrafica(data.grafica || []);

    } catch (error) {
        console.error("Error cargando perfil del paciente:", error);
    }
}

function renderGrafica(grafica) {
    if (!graficaLinea || !graficaPuntos) return;

    if (!grafica || grafica.length === 0) return;

    const ultimos = grafica.slice(-8);

    const ancho = 520;
    const inicioX = 20;

    const espacio = ultimos.length > 1
        ? ancho / (ultimos.length - 1)
        : 0;

    const puntos = ultimos.map((item, index) => {
        const nivel = Number(item.nivel || 0);
        const x = inicioX + index * espacio;
        const y = 160 - nivel * 12;

        return { x, y, nivel };
    });

    graficaLinea.setAttribute(
        "points",
        puntos.map(p => `${p.x},${p.y}`).join(" ")
    );

    graficaPuntos.innerHTML = "";

    puntos.forEach(punto => {
        const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");

        circle.setAttribute("cx", punto.x);
        circle.setAttribute("cy", punto.y);
        circle.setAttribute("r", "4");
        circle.setAttribute("fill", "#ffffff");
        circle.setAttribute("stroke", "#6c63ff");
        circle.setAttribute("stroke-width", "3");

        graficaPuntos.appendChild(circle);
    });
}

function formatearFecha(fecha) {
    const f = new Date(fecha);

    return f.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}
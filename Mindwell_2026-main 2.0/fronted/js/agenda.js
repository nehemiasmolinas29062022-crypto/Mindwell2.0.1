const API_CITAS = "http://localhost:3000/api/citas";

const PSICOLOGO_ID = 1;

const modal = document.getElementById("modalCita");
const cerrarModal = document.getElementById("cerrarModal");
const formCita = document.getElementById("formCita");
const fechaTexto = document.getElementById("fechaTexto");

const miniMesAnio = document.getElementById("miniMesAnio");
const miniDias = document.getElementById("miniDias");

const prevMes = document.getElementById("prevMes");
const nextMes = document.getElementById("nextMes");

const prevGrande = document.getElementById("prevGrande");
const nextGrande = document.getElementById("nextGrande");
const tituloGrande = document.getElementById("tituloGrande");
const calendarioGrande = document.getElementById("calendarioGrande");

const filtroEstado = document.getElementById("filtroEstado");

let fechaActual = new Date();
let fechaSeleccionada = null;
let citas = [];

const meses = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

document.addEventListener("DOMContentLoaded", async () => {
  await cargarCitas();
  renderTodo();
});

prevMes.addEventListener("click", cambiarMesAnterior);
nextMes.addEventListener("click", cambiarMesSiguiente);
prevGrande.addEventListener("click", cambiarMesAnterior);
nextGrande.addEventListener("click", cambiarMesSiguiente);
cerrarModal.addEventListener("click", cerrarFormulario);

filtroEstado.addEventListener("change", () => {
  renderCalendarioGrande();
  renderListaPendientes();
});

formCita.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (!fechaSeleccionada) {
    alert("Selecciona una fecha primero.");
    return;
  }

  const fechaKey = formatoFechaKey(fechaSeleccionada);
  const hora = document.getElementById("horaCita").value;
  const nombrePaciente = document.getElementById("nombrePaciente").value.trim();
  const tipoSesion = document.getElementById("tipoSesion").value.trim();

  if (!nombrePaciente || !hora || !tipoSesion) {
    alert("Completa todos los campos obligatorios.");
    return;
  }

  const fechaHora = `${fechaKey}T${hora}:00`;

  const yaExiste = citas.some(cita => cita.fecha === fechaKey);

  if (yaExiste) {
    alert("Este día ya tiene una cita agendada.");
    cerrarFormulario();
    return;
  }

  try {
    const response = await fetch(API_CITAS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        psicologo_id: PSICOLOGO_ID,
        nombre_paciente: nombrePaciente,
        fecha_hora: fechaHora,
        descripcion: tipoSesion
      })
    });

    if (!response.ok) {
      throw new Error("No se pudo guardar la cita.");
    }

    const citaGuardada = await response.json();

    citas.push(normalizarCita(citaGuardada));

    cerrarFormulario();
    renderTodo();

    alert("Cita guardada correctamente.");

  } catch (error) {
    console.error("Error guardando cita:", error);
    alert("No se pudo guardar la cita.");
  }
});

async function cargarCitas() {
  try {
    const response = await fetch(`${API_CITAS}?psicologo_id=${PSICOLOGO_ID}`);

    if (!response.ok) {
      throw new Error("No se pudieron cargar las citas.");
    }

    const data = await response.json();
    citas = data.map(cita => normalizarCita(cita));

  } catch (error) {
    console.error("Error cargando citas:", error);
    citas = [];
  }
}

function normalizarCita(cita) {
  const fechaObj = new Date(cita.fecha_hora);
  const fechaKey = formatoFechaKey(fechaObj);

  return {
    id: cita.id,
    fecha: fechaKey,
    fecha_hora: cita.fecha_hora,
    nombre: cita.nombre_paciente || cita.usuarios?.nombre || "Paciente",
    hora: fechaObj.toTimeString().slice(0, 5),
    tipo: cita.descripcion || "Cita",
    estado: cita.estado || "pendiente"
  };
}

function cambiarMesAnterior() {
  fechaActual.setMonth(fechaActual.getMonth() - 1);
  renderTodo();
}

function cambiarMesSiguiente() {
  fechaActual.setMonth(fechaActual.getMonth() + 1);
  renderTodo();
}

function renderTodo() {
  renderMiniCalendario();
  renderCalendarioGrande();
  renderListaPendientes();
}

function renderMiniCalendario() {
  miniDias.innerHTML = "";

  const anio = fechaActual.getFullYear();
  const mes = fechaActual.getMonth();

  miniMesAnio.textContent = `${meses[mes]} ${anio}`;

  const primerDia = new Date(anio, mes, 1);
  const ultimoDia = new Date(anio, mes + 1, 0);

  let inicioSemana = primerDia.getDay();
  inicioSemana = inicioSemana === 0 ? 7 : inicioSemana;

  for (let i = 1; i < inicioSemana; i++) {
    const vacio = document.createElement("span");
    vacio.classList.add("empty");
    miniDias.appendChild(vacio);
  }

  for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
    const fecha = new Date(anio, mes, dia);
    const fechaKey = formatoFechaKey(fecha);

    const span = document.createElement("span");
    span.textContent = dia;
    span.classList.add("mini-dia");

    const citaDelDia = citas.find(cita => cita.fecha === fechaKey);

    if (citaDelDia) {
      span.classList.add("con-cita", citaDelDia.estado);
    }

    span.addEventListener("click", () => {
      if (citaDelDia) {
        alert("Este día ya tiene una cita agendada.");
        return;
      }

      fechaSeleccionada = fecha;
      fechaTexto.value = formatoFechaBonita(fechaSeleccionada);
      modal.classList.add("activo");
    });

    miniDias.appendChild(span);
  }
}

function renderCalendarioGrande() {
  calendarioGrande.innerHTML = "";

  const anio = fechaActual.getFullYear();
  const mes = fechaActual.getMonth();

  tituloGrande.textContent = `${meses[mes]} ${anio}`;

  ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].forEach(dia => {
    const head = document.createElement("div");
    head.classList.add("cell", "head");
    head.textContent = dia;
    calendarioGrande.appendChild(head);
  });

  const primerDia = new Date(anio, mes, 1);
  const ultimoDia = new Date(anio, mes + 1, 0);

  let inicioSemana = primerDia.getDay();
  inicioSemana = inicioSemana === 0 ? 7 : inicioSemana;

  for (let i = 1; i < inicioSemana; i++) {
    const vacio = document.createElement("div");
    vacio.classList.add("cell", "vacia");
    calendarioGrande.appendChild(vacio);
  }

  for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
    const fecha = new Date(anio, mes, dia);
    const fechaKey = formatoFechaKey(fecha);

    const celda = document.createElement("div");
    celda.classList.add("cell", "dia-grande");

    const numero = document.createElement("span");
    numero.classList.add("numero-dia");
    numero.textContent = dia;
    celda.appendChild(numero);

    const cita = citas.find(c => c.fecha === fechaKey);
    const filtro = filtroEstado.value;

    if (cita && (filtro === "todos" || cita.estado === filtro)) {
      celda.classList.add("ocupada", cita.estado);

      celda.innerHTML = `
        <div class="cita-full">
          <div class="cita-header">
            <span class="cita-estado">${formatoEstado(cita.estado)}</span>
          </div>
          <strong>${cita.nombre}</strong>
          <span>${cita.hora}</span>
          <small>${cita.tipo}</small>
        </div>
      `;
    }

    calendarioGrande.appendChild(celda);
  }
}

function renderListaPendientes() {
  const lista = document.getElementById("listaCitasPendientes");
  if (!lista) return;

  const filtro = filtroEstado.value;

  let titulo = "Todas las citas";
  if (filtro === "pendiente") titulo = "Citas pendientes";
  if (filtro === "confirmada") titulo = "Citas confirmadas";
  if (filtro === "cancelada") titulo = "Citas canceladas";

  const tituloCard = document.querySelector(".agenda-pendientes h3");
  if (tituloCard) tituloCard.textContent = titulo;

  const citasFiltradas = citas
    .filter(cita => filtro === "todos" || cita.estado === filtro)
    .sort((a, b) => new Date(a.fecha_hora) - new Date(b.fecha_hora));

  if (citasFiltradas.length === 0) {
    lista.innerHTML = `<p class="pendiente-vacio">No hay ${titulo.toLowerCase()}.</p>`;
    return;
  }

  lista.innerHTML = "";

  citasFiltradas.forEach(cita => {
    const fecha = new Date(cita.fecha_hora);

    const item = document.createElement("div");
    item.className = `pendiente-item pendiente-${cita.estado}`;

    item.innerHTML = `
      <div class="pendiente-fecha">
        <strong>${fecha.getDate()}</strong>
        <span>${fecha.toLocaleString("es-ES", { month: "short" })}</span>
      </div>

      <div class="pendiente-info">
        <h4>${cita.nombre}</h4>
        <p>${cita.hora} · ${cita.tipo}</p>
        <small>${formatoEstado(cita.estado)}</small>
      </div>
    `;

    lista.appendChild(item);
  });
}

function cerrarFormulario() {
  modal.classList.remove("activo");
  formCita.reset();
}

function formatoFechaKey(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function formatoFechaBonita(fecha) {
  return `${fecha.getDate()} de ${meses[fecha.getMonth()]} de ${fecha.getFullYear()}`;
}

function formatoEstado(estado) {
  if (estado === "pendiente") return "Pendiente";
  if (estado === "confirmada") return "Confirmada";
  if (estado === "cancelada") return "Cancelada";
  return estado;
}
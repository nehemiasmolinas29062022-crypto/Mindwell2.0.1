const express = require("express");
const cors = require("cors");

// Importación de Middlewares del Sistema (Vecinos de carpeta)
const logger = require("./middlewares/logger");
const errorHandler = require("./middlewares/errorHandler");

// Importación de Rutas (Vecinos de carpeta)
const usuariosRoutes = require("./routes/usuarios");
const diarioRoutes = require("./routes/diario");
const psicologosRoutes = require("./routes/psicologosRoutes");
const mensajesRoutes = require("./routes/mensajesRoutes");
const citasRoutes = require("./routes/citasRoutes");
const pacientesRoutes = require("./routes/pacientesRoutes");
const perfilPacienteRoutes = require("./routes/perfilPacienteRoutes");
const notasClinicasRoutes = require("./routes/notasClinicasRoutes");

// Rutas del Test Diario (Solo maneja el formulario)
const diarioTestRoutes = require("./routes/test"); 

// 🔥 NUEVA IMPORTACIÓN: Rutas exclusivas de Estadísticas
const estadisticasRoutes = require("./routes/estadisticaruta"); 

const app = express();

// Configuración de Middlewares Globales
app.use(cors());
app.use(express.json());
app.use(logger);

// Declaración y Montaje de Endpoints
app.use("/api/mensajes", mensajesRoutes);
app.use("/api/citas", citasRoutes);
app.use("/api/pacientes", pacientesRoutes);
app.use("/api/perfil-paciente", perfilPacienteRoutes);
app.use("/api/notas-clinicas", notasClinicasRoutes);
app.use("/api/psicologos", psicologosRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/diario", diarioRoutes);

// Vinculamos las rutas de guardado del Test Diario (/api/test-diario)
app.use("/api", diarioTestRoutes); 

// 🔥 NUEVO MONTAJE: Vinculamos el enrutador analítico a su prefijo exclusivo
// Esto habilitará automáticamente tus nuevos endpoints:
// - GET  /api/estadisticas/test
// - GET  /api/estadisticas/emociones
// - GET  /api/estadisticas/resumen
app.use("/api/estadisticas", estadisticasRoutes); 

// Ruta base de prueba para comprobar el estado de salud de la API
app.get("/", (req, res) => {
    res.send("Servidor funcionando 🚀");
});

// Middleware Global de Errores (Siempre va al final de las rutas)
app.use(errorHandler);

module.exports = app;
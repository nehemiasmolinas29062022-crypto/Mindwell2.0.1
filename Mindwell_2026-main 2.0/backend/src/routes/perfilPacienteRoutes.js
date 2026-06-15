const express = require("express");
const router = express.Router();

const {
    obtenerResumenPerfilPaciente
} = require("../controllers/perfilPacienteController");

router.get("/:pacienteId/resumen", obtenerResumenPerfilPaciente);

module.exports = router;
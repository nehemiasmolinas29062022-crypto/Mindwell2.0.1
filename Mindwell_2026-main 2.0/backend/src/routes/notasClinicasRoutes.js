const express = require("express");

const router = express.Router();

const {
    obtenerNotas,
    crearNota
} = require("../controllers/notasClinicasController");

router.get("/:pacienteId", obtenerNotas);

router.post("/", crearNota);

module.exports = router;
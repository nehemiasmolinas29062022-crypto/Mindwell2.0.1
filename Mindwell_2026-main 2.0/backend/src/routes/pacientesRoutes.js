const express = require("express");
const router = express.Router();

const {
    obtenerPacientes
} = require("../controllers/pacientesController");

router.get("/", obtenerPacientes);

module.exports = router;
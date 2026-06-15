const express = require("express");
const router = express.Router();

const {
    obtenerCitas,
    crearCita
} = require("../controllers/citasController");

router.get("/", obtenerCitas);
router.post("/", crearCita);

module.exports = router;
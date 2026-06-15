const express = require("express");
const router = express.Router();
const diarioController = require("../controllers/diarioController");
const verificarToken = require("../middlewares/auth"); // Tu middleware de seguridad

// Rutas protegidas para el Diario Personal
router.post("/crear", verificarToken, diarioController.crearEntrada);
router.get("/historial", verificarToken, diarioController.obtenerHistorial);

// Ruta protegida para el Test Diario
router.post("/test", verificarToken, diarioController.guardarTest);

// Catálogo público/autenticado de emociones
router.get("/emociones", verificarToken, diarioController.obtenerEmociones);

module.exports = router;
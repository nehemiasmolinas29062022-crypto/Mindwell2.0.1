const express = require('express');
const router = express.Router();
const verificarToken = require('../middlewares/auth');

// Importamos el nuevo controlador analítico
const estadisticasController = require('../controllers/estadisticacontroller');

// All endpoints protegidos por el validador de JWT
router.get('/test', verificarToken, estadisticasController.obtenerEstadisticasTest);
router.get('/emociones', verificarToken, estadisticasController.obtenerEstadisticasEmociones);
router.get('/resumen', verificarToken, estadisticasController.obtenerResumenMetricas);

module.exports = router;
const express = require('express');
const router = express.Router();

// 1. Importamos el middleware de autenticación
const verificarToken = require('../middlewares/auth'); 

// 2. Importamos el controlador que acabamos de crear
const testController = require('../controllers/testController');

// ========================================================
// DEFINICIÓN DE RUTAS (Protegidas por JWT)
// ========================================================

// POST: Guardar entrada del test diario
router.post('/test-diario', verificarToken, testController.guardarTestDiario);

// GET: Obtener las métricas para la gráfica de pastel del test
router.get('/estadisticas/test', verificarToken, testController.obtenerEstadisticasTest);

// GET: Obtener las métricas de emojis para la gráfica de dona del diario
router.get('/estadisticas/emociones', verificarToken, testController.obtenerEstadisticasEmociones);

module.exports = router;
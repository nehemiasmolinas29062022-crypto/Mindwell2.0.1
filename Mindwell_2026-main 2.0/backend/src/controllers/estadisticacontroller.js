const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * GET: Obtiene las métricas de factores influyentes para la gráfica de pastel del test.
 */
exports.obtenerEstadisticasTest = async (req, res) => {
    const usuarioId = req.usuario.id || req.usuario.userId; 
    const { todoElHistorial } = req.query;

    try {
        let filtroFecha = {};
        if (todoElHistorial !== 'true') {
            const haceSeisDias = new Date();
            haceSeisDias.setDate(haceSeisDias.getDate() - 6);
            haceSeisDias.setHours(0, 0, 0, 0); 
            filtroFecha = { gte: haceSeisDias };
        }

        // Filtramos por la pregunta de influencias ambientales
        const resultado = await prisma.test_respuestas.groupBy({
            by: ['respuesta'],
            where: {
                usuario_id: parseInt(usuarioId), 
                pregunta: { contains: "¿Qué pudo influir" },
                fecha: filtroFecha
            },
            _count: { respuesta: true }
        });

        const dataGrafica = resultado.map(item => ({
            label: item.respuesta,
            value: item._count.respuesta
        }));

        return res.status(200).json(dataGrafica);
    } catch (error) {
        console.error("❌ Error en estadisticasController (obtenerEstadisticasTest):", error);
        return res.status(500).json({ mensaje: error.message });
    }
};

/**
 * GET: Obtiene el conteo de emojis registrados en las emociones del diario.
 */
exports.obtenerEstadisticasEmociones = async (req, res) => {
    const usuarioId = req.usuario.id || req.usuario.userId; 

    try {
        const conteoEmociones = await prisma.diario_emociones.groupBy({
            by: ['emocion_id'],
            where: {
                diario: { usuario_id: parseInt(usuarioId) }
            },
            _count: { emocion_id: true }
        });

        const emocionesDetalle = await prisma.emociones.findMany();

        const dataGraficaEmociones = conteoEmociones.map(item => {
            const emocion = emocionesDetalle.find(e => e.id === item.emocion_id); 
            return {
                label: emocion ? `${emocion.icono} ${emocion.nombre}` : "Desconocido",
                value: item._count.emocion_id
            };
        });

        return res.status(200).json(dataGraficaEmociones);
    } catch (error) {
        console.error("❌ Error en estadisticasController (obtenerEstadisticasEmociones):", error);
        return res.status(500).json({ mensaje: error.message });
    }
};

/**
 * GET: Procesa los textos resumidos y destacados del test semanal del paciente.
 * 🔥 OPTIMIZADO: Clasificación inteligente por conjuntos semánticos para evitar valores vacíos.
 */
exports.obtenerResumenMetricas = async (req, res) => {
    const usuarioId = req.usuario.id || req.usuario.userId;

    try {
        const haceSieteDias = new Date();
        haceSieteDias.setDate(haceSieteDias.getDate() - 7);

        const respuestas = await prisma.test_respuestas.findMany({
            where: {
                usuario_id: parseInt(usuarioId),
                fecha: { gte: haceSieteDias }
            }
        });

        // Valores iniciales por defecto
        let animoPromedio = "Estable";
        let emocionFrecuente = "Ninguna registrada";
        let mejorDiaEnergia = "No calculado";
        let estresComun = "Ninguno";
        let felicidadComun = "Ninguna";

        if (respuestas.length > 0) {
            
            // 1. Mapeo global de frecuencias de palabras/conceptos individuales guardados
            const mapeoFrecuencias = {};
            
            respuestas.forEach(r => {
                // Separamos en caso de que existan respuestas múltiples separadas por comas
                const partes = r.respuesta.split(', ');
                partes.forEach(p => {
                    const textoLimpio = p.trim();
                    if (textoLimpio) {
                        mapeoFrecuencias[textoLimpio] = (mapeoFrecuencias[textoLimpio] || 0) + 1;
                    }
                });
            });

            // 2. Diccionarios semánticos de clasificación adaptados a tus datos de interfaz reales
            const opcionesEstres = ["ansiedad", "frustración", "frustracion", "estrés", "estres", "enojo", "agotado", "nadie / solo", "no, estuve sedentario"];
            const opcionesFelicidad = ["feliz", "paz", "gratitud", "entusiasmo", "sí, bastante", "si, bastante", "alta"];

            let maxVotosEstres = 0;
            let maxVotosFelicidad = 0;

            // 3. Clasificación dinámica del factor de bienestar o malestar más repetido de la semana
            Object.keys(mapeoFrecuencias).forEach(concepto => {
                const conteo = mapeoFrecuencias[concepto];
                const conceptoMinuscula = concepto.toLowerCase();

                // Evaluar si es un estresor latente
                if (opcionesEstres.some(opcion => conceptoMinuscula.includes(opcion))) {
                    if (conteo > maxVotosEstres) {
                        maxVotosEstres = conteo;
                        estresComun = concepto;
                    }
                }

                // Evaluar si es un potenciador de felicidad
                if (opcionesFelicidad.some(opcion => conceptoMinuscula.includes(opcion))) {
                    if (conteo > maxVotosFelicidad) {
                        maxVotosFelicidad = conteo;
                        felicidadComun = concepto;
                    }
                }
            });

            // 4. Helper flexible para métricas superiores usando búsquedas por palabras clave parciales
            const obtenerMasRepetidoPorPregunta = (keyword) => {
                const filtrados = respuestas.filter(r => 
                    r.pregunta.toLowerCase().includes(keyword.toLowerCase())
                );
                if (filtrados.length === 0) return null;
                
                const cont = {};
                filtrados.forEach(f => {
                    f.respuesta.split(', ').forEach(p => { 
                        const texto = p.trim();
                        if(texto) cont[texto] = (cont[texto] || 0) + 1; 
                    });
                });
                return Object.keys(cont).reduce((a, b) => cont[a] > cont[b] ? a : b, null);
            };

            // Ejecución de filtros flexibles de extracción de datos
            animoPromedio = obtenerMasRepetidoPorPregunta("sientes") || obtenerMasRepetidoPorPregunta("ánimo") || animoPromedio;
            emocionFrecuente = obtenerMasRepetidoPorPregunta("emoción") || obtenerMasRepetidoPorPregunta("secundaria") || emocionFrecuente;
            
            const energia = obtenerMasRepetidoPorPregunta("energía") || obtenerMasRepetidoPorPregunta("energia") || obtenerMasRepetidoPorPregunta("actividad");
            if (energia) mejorDiaEnergia = energia;
        }

        // Retorno estructurado al frontend
        return res.status(200).json({
            animoPromedio,
            emocionFrecuente,
            mejorDiaEnergia,
            estresComun,
            felicidadComun
        });

    } catch (error) {
        console.error("❌ Error en estadisticasController (obtenerResumenMetricas):", error);
        return res.status(500).json({ mensaje: error.message });
    }
};
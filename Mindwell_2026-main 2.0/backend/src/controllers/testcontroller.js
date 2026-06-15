const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Guarda las respuestas del test diario de un usuario de forma privada.
 */
exports.guardarTestDiario = async (req, res) => {
    // Capturamos el ID del usuario extraído del Token por el middleware
    const usuarioId = req.usuario.id || req.usuario.userId; 
    const { respuestasTest } = req.body; 

    // 🛡️ Validación de seguridad previa
    if (!respuestasTest || !Array.isArray(respuestasTest)) {
        return res.status(400).json({ 
            success: false, 
            mensaje: "El formato de las respuestas enviado es inválido o está vacío." 
        });
    }

    try {
        // Ejecutamos la transacción en lote
        await prisma.$transaction(
            respuestasTest.map(r => {
                const respuestaTexto = Array.isArray(r.respuestas) 
                    ? r.respuestas.join(', ') 
                    : String(r.respuestas || '');

                return prisma.test_respuestas.create({
                    data: {
                        usuario_id: parseInt(usuarioId),
                        pregunta: r.preguntaTexto,
                        respuesta: respuestaTexto,
                        fecha: new Date() // Marca de tiempo estándar
                    }
                });
            })
        );

        return res.status(200).json({ 
            success: true, 
            mensaje: "Test guardado con éxito de forma privada." 
        });

    } catch (error) {
        console.error("❌ ERROR EN CONTROLADOR (guardarTestDiario):", error);
        return res.status(500).json({ 
            success: false, 
            mensaje: `Error en base de datos: ${error.message}` 
        });
    }
};

/**
 * Obtiene las estadísticas agrupadas de las respuestas del test.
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

        const resultado = await prisma.test_respuestas.groupBy({
            by: ['respuesta'],
            where: {
                usuario_id: parseInt(usuarioId), 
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
        console.error("❌ ERROR EN CONTROLADOR (obtenerEstadisticasTest):", error);
        return res.status(500).json({ mensaje: error.message });
    }
};

/**
 * Obtiene el conteo de las emociones registradas en el diario del paciente.
 */
exports.obtenerEstadisticasEmociones = async (req, res) => {
    const usuarioId = req.usuario.id || req.usuario.userId; 

    try {
        const conteoEmociones = await prisma.diario_emociones.groupBy({
            by: ['emocion_id'],
            where: {
                diario: {
                    usuario_id: parseInt(usuarioId) 
                }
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
        console.error("❌ ERROR EN CONTROLADOR (obtenerEstadisticasEmociones):", error);
        return res.status(500).json({ mensaje: error.message });
    }
};
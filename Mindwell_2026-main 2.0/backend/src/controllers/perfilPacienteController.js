const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const obtenerResumenPerfilPaciente = async (req, res) => {
    try {
        const { pacienteId } = req.params;

        const notas = await prisma.notas_clinicas.findMany({
            where: {
                paciente_id: Number(pacienteId)
            },
            orderBy: {
                fecha: "desc"
            },
            take: 8
        });

        const emocionesDiario = await prisma.diario_emociones.findMany({
            where: {
                diario: {
                    usuario_id: Number(pacienteId)
                }
            },
            include: {
                emociones: true,
                diario: true
            },
            orderBy: {
                diario: {
                    fecha: "desc"
                }
            },
            take: 20
        });

        const respuestasTest = await prisma.test_respuestas.findMany({
            where: {
                usuario_id: Number(pacienteId)
            },
            orderBy: {
                fecha: "desc"
            },
            take: 20
        });

        const ultimaNota = notas[0] || null;

        const promedioNotas = notas.length
            ? notas.reduce((acc, nota) => acc + Number(nota.nivel_emocional || 0), 0) / notas.length
            : 0;

        const emocionesNegativas = emocionesDiario.filter(item => {
            const nombre = item.emociones?.nombre?.toLowerCase() || "";

            return (
                nombre.includes("triste") ||
                nombre.includes("ansiedad") ||
                nombre.includes("estres") ||
                nombre.includes("estrés") ||
                nombre.includes("enojo") ||
                nombre.includes("frustr")
            );
        }).length;

        let estadoGeneral = "Estable";
        let riesgo = "Bajo";
        let adherencia = "Alta";

        if (promedioNotas < 5 || emocionesNegativas >= 5) {
            estadoGeneral = "Bajo";
            riesgo = "Alto";
            adherencia = "Baja";
        } else if (promedioNotas < 7 || emocionesNegativas >= 3) {
            estadoGeneral = "Medio";
            riesgo = "Moderado";
            adherencia = "Media";
        }

        const grafica = notas
            .slice()
            .reverse()
            .map(nota => ({
                fecha: nota.fecha,
                nivel: nota.nivel_emocional || 0,
                estado: nota.estado_emocional || "Sin estado"
            }));

        res.json({
            paciente_id: Number(pacienteId),
            estadoGeneral,
            riesgo,
            adherencia,
            proceso: "En seguimiento",
            resumen:
                ultimaNota?.observaciones ||
                "No hay observaciones recientes registradas.",
            ultimaNota: ultimaNota
                ? {
                    fecha: ultimaNota.fecha,
                    titulo: ultimaNota.titulo,
                    estado: ultimaNota.estado_emocional,
                    nivel: ultimaNota.nivel_emocional
                }
                : null,
            diario: {
                totalEmocionesRegistradas: emocionesDiario.length,
                emocionesNegativas
            },
            test: {
                totalRespuestas: respuestasTest.length
            },
            grafica
        });

    } catch (error) {
        console.error("Error obteniendo perfil del paciente:", error);
        res.status(500).json({
            mensaje: "Error obteniendo resumen del perfil del paciente"
        });
    }
};

module.exports = {
    obtenerResumenPerfilPaciente
};
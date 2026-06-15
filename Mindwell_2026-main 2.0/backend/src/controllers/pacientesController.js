const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const obtenerPacientes = async (req, res) => {
    try {
        const psicologoId = Number(req.query.psicologo_id);

        const pacientes = await prisma.usuarios.findMany({
            where: {
                rol: "paciente",
                citas: {
                    some: psicologoId
                        ? { psicologo_id: psicologoId }
                        : {}
                }
            },
            select: {
                id: true,
                nombre: true,
                email: true,
                fecha_registro: true,
                citas: {
                    orderBy: {
                        fecha_hora: "asc"
                    },
                    select: {
                        fecha_hora: true,
                        estado: true,
                        descripcion: true,
                        psicologo_id: true
                    }
                }
            },
            orderBy: {
                nombre: "asc"
            }
        });

        const resultado = pacientes.map(paciente => {
            const hoy = new Date();

            const citasPasadas = paciente.citas.filter(c =>
                c.fecha_hora && new Date(c.fecha_hora) < hoy
            );

            const citasFuturas = paciente.citas.filter(c =>
                c.fecha_hora && new Date(c.fecha_hora) >= hoy
            );

            return {
                id: paciente.id,
                nombre: paciente.nombre,
                email: paciente.email,
                fecha_registro: paciente.fecha_registro,
                ultimaCita: citasPasadas.length
                    ? citasPasadas[citasPasadas.length - 1].fecha_hora
                    : null,
                proximaCita: citasFuturas.length
                    ? citasFuturas[0].fecha_hora
                    : null,
                estado: citasFuturas.length
                    ? citasFuturas[0].estado
                    : "sin cita"
            };
        });

        res.json(resultado);

    } catch (error) {
        console.error("Error obteniendo pacientes:", error);
        res.status(500).json({
            mensaje: "Error obteniendo pacientes"
        });
    }
};

module.exports = {
    obtenerPacientes
};
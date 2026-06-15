const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const obtenerCitas = async (req, res) => {
    try {
        const psicologoId = Number(req.query.psicologo_id);

        const citas = await prisma.citas.findMany({
            where: psicologoId ? { psicologo_id: psicologoId } : {},
            include: {
                usuarios: {
                    select: {
                        id: true,
                        nombre: true,
                        email: true
                    }
                }
            },
            orderBy: {
                fecha_hora: "asc"
            }
        });

        res.json(citas);

    } catch (error) {
        console.error("Error obteniendo citas:", error);
        res.status(500).json({
            mensaje: "Error obteniendo citas"
        });
    }
};

const crearCita = async (req, res) => {
    try {
        const {
            psicologo_id,
            nombre_paciente,
            fecha_hora,
            descripcion
        } = req.body;

        const cita = await prisma.citas.create({
            data: {
                psicologo_id: Number(psicologo_id),
                nombre_paciente,
                fecha_hora: new Date(fecha_hora),
                descripcion,
                estado: "pendiente"
            }
        });

        res.status(201).json(cita);

    } catch (error) {
        console.error("Error creando cita:", error);
        res.status(500).json({
            mensaje: "Error creando cita"
        });
    }
};

module.exports = {
    obtenerCitas,
    crearCita
};
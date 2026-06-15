const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Obtener notas de un paciente
const obtenerNotas = async (req, res) => {
    try {
        const { pacienteId } = req.params;

        const notas = await prisma.notas_clinicas.findMany({
            where: {
                paciente_id: Number(pacienteId)
            },
            orderBy: {
                fecha: 'desc'
            }
        });

        res.json(notas);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error obteniendo notas clínicas"
        });
    }
};

// Crear nota clínica
const crearNota = async (req, res) => {
    try {
        const {
            paciente_id,
            psicologo_id,
            titulo,
            fecha,
            duracion,
            tipo_sesion,
            estado_emocional,
            nivel_emocional,
            observaciones,
            intervenciones,
            plan_seguimiento
        } = req.body;

        const nota = await prisma.notas_clinicas.create({
            data: {
                paciente_id,
                psicologo_id,
                titulo,
                fecha: new Date(fecha),
                duracion,
                tipo_sesion,
                estado_emocional,
                nivel_emocional,
                observaciones,
                intervenciones,
                plan_seguimiento
            }
        });

        res.status(201).json(nota);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            mensaje: "Error creando nota clínica"
        });
    }
};

module.exports = {
    obtenerNotas,
    crearNota
};
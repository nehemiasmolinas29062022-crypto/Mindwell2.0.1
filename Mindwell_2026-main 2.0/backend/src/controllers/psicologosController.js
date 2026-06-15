const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const obtenerPsicologos = async (req, res) => {
    try {
        const psicologos = await prisma.psicologos.findMany();
        res.json(psicologos);
    } catch (error) {
        console.error("Error en obtenerPsicologos:", error);
        res.status(500).json({
            mensaje: "Error obteniendo psicólogos"
        });
    }
};

const obtenerPsicologoPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        const psicologo = await prisma.psicologos.findUnique({
            where: { id: id }
        });

        if (!psicologo) {
            return res.status(404).json({
                mensaje: "Psicólogo no encontrado"
            });
        }

        res.json(psicologo);
    } catch (error) {
        console.error("Error en obtenerPsicologoPorId:", error);
        res.status(500).json({
            mensaje: "Error obteniendo psicólogo"
        });
    }
};

module.exports = {
    obtenerPsicologos,
    obtenerPsicologoPorId
};
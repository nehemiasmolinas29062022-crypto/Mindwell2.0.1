const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

/* =========================
   GUARDAR MENSAJE
========================= */
const guardarMensaje = async (req, res) => {
    try {
        const { psicologo_id, mensaje } = req.body;
        const usuario_id = req.usuario.id;

        if (!psicologo_id || !mensaje) {
            return res.status(400).json({ mensaje: "Faltan campos obligatorios" });
        }

        const nuevoMensaje = await prisma.mensajes.create({
            data: {
                usuario_id: usuario_id,
                psicologo_id: Number(psicologo_id),
                mensaje: mensaje,
                remitente: "usuario"
            }
        });

        res.json(nuevoMensaje);
    } catch (error) {
        console.error("Error en guardarMensaje:", error);
        res.status(500).json({ mensaje: "Error guardando mensaje" });
    }
};

/* =========================
   OBTENER MENSAJES CHAT
========================= */
const obtenerMensajes = async (req, res) => {
    try {
        const { psicologo } = req.query;
        const usuario_id = req.usuario.id;

        if (!psicologo) {
            return res.status(400).json({ mensaje: "Falta el ID del psicólogo" });
        }

        const mensajes = await prisma.mensajes.findMany({
            where: {
                usuario_id: usuario_id,
                psicologo_id: Number(psicologo)
            },
            orderBy: { fecha: "asc" }
        });

        res.json(mensajes);
    } catch (error) {
        console.error("Error en obtenerMensajes:", error);
        res.status(500).json({ mensaje: "Error cargando mensajes" });
    }
};

/* =========================
   LISTA DE MIS CHATS
========================= */
const obtenerChatsUsuario = async (req, res) => {
    try {
        const usuario_id = req.usuario.id;

        const chats = await prisma.mensajes.findMany({
            where: {
                usuario_id: usuario_id 
            },
            distinct: ["psicologo_id"],
            include: {
                psicologos: true
            },
            orderBy: { fecha: "desc" }
        });

        res.json(chats || []);
    } catch (error) {
        console.error("Error en obtenerChatsUsuario:", error);
        res.status(500).json([]);
    }
};

module.exports = {
    guardarMensaje,
    obtenerMensajes,
    obtenerChatsUsuario
};
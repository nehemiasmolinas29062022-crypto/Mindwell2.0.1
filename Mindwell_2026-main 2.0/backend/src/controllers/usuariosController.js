const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();

// LOGIN
const login = async (req, res) => {
try {
const { email, password } = req.body;


    const usuario = await prisma.usuarios.findUnique({
        where: { email }
    });

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    const passwordCorrecta = await bcrypt.compare(
        password,
        usuario.password
    );

    if (!passwordCorrecta) {
        return res.status(401).json({
            mensaje: "Contraseña incorrecta"
        });
    }

    const token = jwt.sign(
        {
            id: usuario.id,
            email: usuario.email,
            rol: usuario.rol
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "8h"
        }
    );

    res.json({
        mensaje: "Login exitoso",
        token,
        usuario
    });

} catch (error) {
    console.error("Error en login:", error);

    res.status(500).json({
        error: "Error interno"
    });
}


};

// REGISTER
const register = async (req, res) => {
try {


    const { nombre, email, password } = req.body;

    const usuarioExiste = await prisma.usuarios.findUnique({
        where: { email }
    });

    if (usuarioExiste) {
        return res.status(400).json({
            mensaje: "El usuario ya existe"
        });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const nuevoUsuario = await prisma.usuarios.create({
        data: {
            nombre,
            email,
            password: passwordHash
        }
    });

    res.status(201).json({
        mensaje: "Usuario registrado",
        usuario: nuevoUsuario
    });

} catch (error) {
    console.error("Error en register:", error);

    res.status(500).json({
        error: "Error interno"
    });
}


};

// RECUPERAR CONTRASEÑA
const recuperarPassword = async (req, res) => {
try {


    const { email, nuevaPassword } = req.body;

    const usuario = await prisma.usuarios.findUnique({
        where: { email }
    });

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    const passwordHash = await bcrypt.hash(
        nuevaPassword,
        10
    );

    await prisma.usuarios.update({
        where: { email },
        data: {
            password: passwordHash
        }
    });

    res.json({
        mensaje: "Contraseña actualizada"
    });

} catch (error) {
    console.error("Error en recuperarPassword:", error);

    res.status(500).json({
        mensaje: "Error interno"
    });
}


};

// OBTENER PACIENTES
const obtenerPacientes = async (req, res) => {
try {


    const pacientes = await prisma.usuarios.findMany({
        where: {
            rol: "paciente"
        },
        select: {
            id: true,
            nombre: true,
            email: true
        },
        orderBy: {
            nombre: "asc"
        }
    });

    res.json(pacientes);

} catch (error) {

    console.error("Error obteniendo pacientes:", error);

    res.status(500).json({
        mensaje: "Error obteniendo pacientes"
    });
}


};

module.exports = {
login,
register,
recuperarPassword,
obtenerPacientes
};

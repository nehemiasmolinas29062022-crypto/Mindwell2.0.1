const express = require("express");
const router = express.Router();
const usuariosController = require("../controllers/usuariosController");

router.get("/pacientes", usuariosController.obtenerPacientes);

// Ruta para Login: http://localhost:3000/api/usuarios/login
router.post("/login", usuariosController.login);

// Ruta para Registro: http://localhost:3000/api/usuarios/register
router.post("/register", usuariosController.register);

//Ruta para Recuperar contrasena
router.put("/recuperar", usuariosController.recuperarPassword);

module.exports = router;


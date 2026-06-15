const express =
require("express");

const router =
express.Router();

const { 
guardarMensaje,
obtenerMensajes,
obtenerChatsUsuario 
} = require("../controllers/mensajesController");

const verificarToken = require("../middlewares/auth");

router.get("/mis-chats", verificarToken, obtenerChatsUsuario);

router.post("/", verificarToken, guardarMensaje);

router.get("/",verificarToken, obtenerMensajes);


module.exports = router;
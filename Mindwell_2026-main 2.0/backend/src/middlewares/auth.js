// middlewares/auth.js
const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
    // 1. Leer la cabecera de la petición
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Extrae el token del "Bearer TOKEN"

    // 2. Si no hay token, bloquear el paso de inmediato
    if (!token) {
        return res.status(401).json({ mensaje: "Acceso denegado. Inicia sesión primero." });
    }

    try {
        // 3. Verificar si el token es real y vigente
        const verificado = jwt.verify(token, process.env.JWT_SECRET);
        
        // 4. ¡ESTA ES LA MAGIA! Guardamos los datos del usuario dentro de 'req.usuario'
        req.usuario = verificado; 
        
        // 5. Darle permiso de continuar al controlador
        next(); 
    } catch (error) {
        res.status(403).json({ mensaje: "Sesión inválida o expirada." });
    }
};

module.exports = verificarToken;
// Carga las variables de entorno desde la raíz (.env está dos niveles arriba)
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const app = require("./app"); // Importa la app que configuramos al lado

const PORT = process.env.PORT || 3000;

// Enciende los motores del servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor de MindWell corriendo en http://localhost:${PORT}`);
});
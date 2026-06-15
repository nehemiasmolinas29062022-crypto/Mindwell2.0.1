const db = require("../../db");

const diarioController = {
    // 1. Guardar o actualizar una entrada y su emoción vinculada (Seguro por Token)
    crearEntrada: (req, res) => {
        const usuario_id = req.usuario.id; // Extraído de forma segura del token
        const { contenido, fecha, emocionId } = req.body; // fecha viene en formato 'YYYY-MM-DD'

        if (!fecha || !contenido) {
            return res.status(400).json({ error: "La fecha y el contenido son obligatorios." });
        }

        // Primero verificamos si ya existe una entrada para ese día de ese usuario
        const sqlBuscar = "SELECT id FROM diario WHERE usuario_id = ? AND DATE(fecha) = DATE(?)";
        
        db.query(sqlBuscar, [usuario_id, fecha], (err, rows) => {
            if (err) return res.status(500).json({ error: err.message });

            if (rows.length > 0) {
                // SI YA EXISTE: Actualizamos la nota existente
                const diario_id = rows[0].id;
                const sqlUpdate = "UPDATE diario SET contenido = ? WHERE id = ?";

                db.query(sqlUpdate, [contenido, diario_id], (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    
                    // Actualizamos la emoción: primero borramos la anterior y luego insertamos la nueva
                    db.query("DELETE FROM diario_emociones WHERE diario_id = ?", [diario_id], (err) => {
                        if (err) return res.status(500).json({ error: err.message });

                        if (emocionId) {
                            const sqlEmo = "INSERT INTO diario_emociones (diario_id, emocion_id) VALUES (?, ?)";
                            db.query(sqlEmo, [diario_id, emocionId], (err) => {
                                if (err) return res.status(500).json({ error: err.message });
                                return res.status(200).json({ message: "Entrada y emoción actualizadas" });
                            });
                        } else {
                            return res.status(200).json({ message: "Entrada actualizada" });
                        }
                    });
                });

            } else {
                // SI NO EXISTE: Insertamos una nueva fila
                const sqlInsert = "INSERT INTO diario (usuario_id, contenido, fecha) VALUES (?, ?, ?)";
                
                db.query(sqlInsert, [usuario_id, contenido, fecha], (err, result) => {
                    if (err) return res.status(500).json({ error: err.message });
                    
                    const nuevo_diario_id = result.insertId;

                    // Si el usuario seleccionó una emoción, la guardamos en la tabla intermedia
                    if (emocionId) {
                        const sqlEmo = "INSERT INTO diario_emociones (diario_id, emocion_id) VALUES (?, ?)";
                        db.query(sqlEmo, [nuevo_diario_id, emocionId], (err) => {
                            if (err) return res.status(500).json({ error: err.message });
                            return res.status(201).json({ message: "Entrada y emoción creadas con éxito" });
                        });
                    } else {
                        return res.status(201).json({ message: "Entrada creada con éxito" });
                    }
                });
            }
        });
    },

    // 2. Obtener el historial completo con emociones del usuario autenticado
    obtenerHistorial: (req, res) => {
        const usuario_id = req.usuario.id; // Extraído de forma segura del token

        // Consulta usando LEFT JOIN para traer el contenido del diario junto al ID de la emoción si existe
        const sql = `
            SELECT d.id, d.fecha, d.contenido, de.emocion_id 
            FROM diario d
            LEFT JOIN diario_emociones de ON d.id = de.diario_id
            WHERE d.usuario_id = ? 
            ORDER BY d.fecha DESC
        `;

        db.query(sql, [usuario_id], (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    },

    // 3. Guardar Test Diario (Asegurado por Token)
    guardarTest: (req, res) => {
        const usuario_id = req.usuario.id; // Extraído de forma segura del token
        const { respuestas, puntaje, fecha } = req.body;
        
        const fechaTest = fecha || new Date().toISOString().split('T')[0];

        const sql = "INSERT INTO test_respuestas (usuario_id, pregunta, respuesta, fecha) VALUES (?, ?, ?, ?)";
        db.query(sql, [usuario_id, "Resultados del Test", JSON.stringify(respuestas), fechaTest], (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: "Test guardado correctamente" });
        });
    },

    // 4. Obtener catálogo de emociones
    obtenerEmociones: (req, res) => {
        db.query("SELECT * FROM emociones", (err, results) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(results);
        });
    }
};

module.exports = diarioController;
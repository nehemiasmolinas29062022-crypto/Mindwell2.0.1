const express = require("express");

const router = express.Router();

const {

    obtenerPsicologos,
    obtenerPsicologoPorId

} = require(
    "../controllers/psicologosController"
);

router.get(
    "/",
    obtenerPsicologos
);

router.get(
    "/:id",
    obtenerPsicologoPorId
);

module.exports = router;
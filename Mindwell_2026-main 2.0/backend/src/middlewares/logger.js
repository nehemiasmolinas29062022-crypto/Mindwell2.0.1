const logger = (req, res, next) => {
    const timestamp = new Date().toISOString();
    const start = Date.now();

    console.log(`[${timestamp}] ${req.method} ${req.originalUrl} - IP: ${req.ip}`);

    res.on("finish", () => {const duration = Date.now() - start;

        console.log(`[${timestamp}] Respuesta: ${res.statusCode} - ${duration}ms`);
    });

    next();
};

module.exports = logger;
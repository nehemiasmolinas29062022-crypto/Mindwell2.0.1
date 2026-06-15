const formularioLogin = document.getElementById('formulario-login');

if (formularioLogin) {
    formularioLogin.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const contenedorMensaje = document.getElementById('mensaje-login');

        try {
            const response = await fetch('http://localhost:3000/api/usuarios/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                // 1. Guardamos el token inalterable para las consultas seguras
                localStorage.setItem('token', data.token);

                // 2. CORRECCIÓN: Guardamos los datos extras del usuario de forma segura
               if (data.usuario && data.usuario.id) {
                localStorage.setItem('usuarioId', data.usuario.id);
                localStorage.setItem('nombreUsuario', data.usuario.nombre);
                localStorage.setItem('rolUsuario', data.usuario.rol);
                }
 
                contenedorMensaje.style.color = "#4caf50";
                contenedorMensaje.textContent = "¡Bienvenido! Entrando...";

                // Redirigimos después de guardar todo bien en el disco del navegador
                setTimeout(() => {
               if (data.usuario.rol === "psicologo") {
                window.location.href = "psicologo/agenda.html";
             } else {
                window.location.href = "index.html";
       }
   }, 1000);

            } else {
                contenedorMensaje.style.color = "#f44336";
                contenedorMensaje.textContent = data.mensaje || "Credenciales incorrectas";
            }

        } catch (error) {
            console.error("Error en peticion login:", error);
            contenedorMensaje.style.color = "#f44336";
            contenedorMensaje.textContent = "Error de conexión con el servidor.";
        }
    });
}

// Animación Login/Register
const container = document.querySelector(".container");
const btnSignIn = document.getElementById("btn-sign-in");
const btnSignUp = document.getElementById("btn-sign-up");

if (btnSignIn && btnSignUp) {
    btnSignIn.addEventListener("click", () => {
        container.classList.remove("toggle");
    });

    btnSignUp.addEventListener("click", () => {
        container.classList.add("toggle");
    });
}

// Loader Inicial
window.addEventListener("load", () => {
    const loader = document.querySelector(".loader");
    const containerAnim = document.querySelector(".container");

    setTimeout(() => {
        if(loader) loader.style.opacity = "0";
        setTimeout(() => {
            if(loader) loader.style.display = "none";
            if(containerAnim) containerAnim.classList.remove("hidden");
        }, 300);
    }, 800);
});

// Loader en links de navegación
document.addEventListener("DOMContentLoaded", () => {
    const links = document.querySelectorAll("a");

    links.forEach(link => {
        if (!link.target) {
            link.addEventListener("click", e => {
                const href = link.getAttribute("href");

                if (href && !href.startsWith("#") && !href.startsWith("javascript")) {
                    e.preventDefault();

                    const loader = document.querySelector(".loader");
                    const containerAnim = document.querySelector(".container");

                    if(loader) {
                        loader.style.display = "flex";
                        loader.style.opacity = "1";
                    }
                    if(containerAnim) containerAnim.classList.add("hidden");

                    setTimeout(() => {
                        window.location.href = href;
                    }, 500);
                }
            });
        }
    });
});

// Limpieza de inputs al cargar
window.addEventListener("load", () => {
    document.querySelectorAll("input").forEach(input => {
        input.value = "";
    });
});
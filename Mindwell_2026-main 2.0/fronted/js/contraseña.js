//Recuperar contraseña
const formulario =
document.getElementById("form-recuperar");

formulario.addEventListener("submit",
async (e) => {

    e.preventDefault();

    const email =
    document.getElementById("email").value;

    const nuevaPassword =
    document.getElementById("nuevaPassword").value;

    const mensaje =
    document.getElementById("mensaje-recuperar");

    try {

        const response = await fetch( "http://localhost:3000/api/usuarios/recuperar",
            {
                method: "PUT", headers: { "Content-Type":"application/json"}, body: JSON.stringify({ email, nuevaPassword })
            }
        );

        const data = await response.json();

     
      if(response.ok){ mensaje.style.color = "green"; mensaje.textContent = "Guardado";

    setTimeout(() => {

        // Redirige al login
        window.location.href = "../html/login.html";}, 2000);
}else {
            mensaje.style.color = "red"; mensaje.textContent = data.mensaje;
        }

    } catch(error){
        console.log(error); mensaje.style.color = "red"; mensaje.textContent = "Error de conexión";
    }

});

window.onload = () => {

    document.querySelectorAll("input")
    .forEach(input => {

        input.value = "";

    });

};

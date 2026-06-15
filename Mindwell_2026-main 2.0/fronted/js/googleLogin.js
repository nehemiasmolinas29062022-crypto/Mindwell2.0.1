import {auth, googleProvider, signInWithPopup} from "./firebase.js";

const btnGoogle = document.getElementById("btn-google");

if(btnGoogle){

    btnGoogle.addEventListener("click",
    async () => { try {
         const result = await signInWithPopup( auth,googleProvider);
         const user = result.user; console.log(user);
         localStorage.setItem("googleUser",
JSON.stringify({nombre: user.displayName, email: user.email, foto: user.photoURL
}));

const loader =
document.querySelector(".loader");

const container =
document.querySelector(".container");

loader.style.display = "flex";
loader.style.opacity = "1";

container.classList.add("hidden");

setTimeout(() => {window.location.href ="../html/index.html";}, 1000);

/*alert("Bienvenido " + user.displayName);
 window.location.href = "../html/index.html";*/

        } catch(error){
        if(error.code !== "auth/cancelled-popup-request"){console.log(error);
          alert("Error con Google Login");
           } 
        }
    });
}
  
document.getElementById("btn-facebook")?.addEventListener("click", () => {
  alert("Inicio con Facebook próximamente");
});

document.getElementById("btn-instagram")?.addEventListener("click", () => {
  alert("Inicio con Instagram próximamente");
});

document.getElementById("btn-tiktok")?.addEventListener("click", () => {
  alert("Inicio con TikTok próximamente");
});
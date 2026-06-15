import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {getAuth, GoogleAuthProvider, signInWithPopup
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyB_SEg68DdKPLgwpHVf0Eoff998X5CSi1U",
    authDomain: "mindwell-70278.firebaseapp.com",
    projectId: "mindwell-70278",
    storageBucket: "mindwell-70278.firebasestorage.app",
    messagingSenderId: "746924433267",
    appId: "1:746924433267:web:b452c3ccfb81ecaab36f06",
    measurementId: "G-JKC17JRD5X"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
    prompt: "select_account"
});

export { auth,googleProvider,signInWithPopup
};
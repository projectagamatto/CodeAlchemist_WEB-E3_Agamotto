import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig =
{
  apiKey: "AIzaSyAAmC2THYg5AAm_do8RXGvRNGita81dRxI",
  authDomain: "aero-club-inventory-tracker.firebaseapp.com",
  projectId: "aero-club-inventory-tracker",
  storageBucket: "aero-club-inventory-tracker.firebasestorage.app",
  messagingSenderId: "378307563623",
  appId: "1:378307563623:web:018cb77c0153233b9404c2"
};

// 
const ADMIN_EMAIL = "projectagamatto@gmail.com";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

const loginBtn = document.getElementById("loginBtn");
const loginMsg = document.getElementById("loginMsg");

// opens the Google sign-in popup
loginBtn.onclick = function ()
{
    signInWithPopup(auth, provider)
    .catch(function (err)
    {
        loginMsg.textContent = err.message;
        loginMsg.style.color = "red";
    });
};

// 
onAuthStateChanged(auth,
    function (user)
    {
        if (user === null)
        {
            return; 
        }

        
        if (user.email === ADMIN_EMAIL)
        {
            window.location.href = "admin.html";
        }
        else
        {
            window.location.href = "user.html";
        }
    }
);

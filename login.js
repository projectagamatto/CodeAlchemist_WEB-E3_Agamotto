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

// put the admin's Google email here (must be the SAME as in admin.js)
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

// runs when the page loads AND whenever someone signs in or out
onAuthStateChanged(auth,
    function (user)
    {
        if (user === null)
        {
            return; // not signed in: stay on this page and show the button
        }

        // signed in: send admin to admin panel, everyone else to user panel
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

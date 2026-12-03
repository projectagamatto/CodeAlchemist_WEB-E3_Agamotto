import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc, query, where, orderBy, serverTimestamp, updateDoc, increment } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"; // ★ NEW

const firebaseConfig =
{
  apiKey: "AIzaSyAAmC2THYg5AAm_do8RXGvRNGita81dRxI",
  authDomain: "aero-club-inventory-tracker.firebaseapp.com",
  projectId: "aero-club-inventory-tracker",
  storageBucket: "aero-club-inventory-tracker.firebasestorage.app",
  messagingSenderId: "378307563623",
  appId: "1:378307563623:web:018cb77c0153233b9404c2"
};

const ADMIN_EMAIL = "projectagamatto@gmail.com"; 

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);//

const colRef = collection(db, "parts");
const requestRef = collection(db, "requests");

// Page elements (ids from admin.html)
const addparts     = document.getElementById("itemForm");
const delparts     = document.getElementById("delete");
const partsList    = document.getElementById("partsList");
const pendingList  = document.getElementById("pendingList");
const approvedList = document.getElementById("approvedList");
const adminMsg     = document.getElementById("adminMsg");
const overdueList  = document.getElementById("overdueList");
const logoutBtn    = document.getElementById("logoutBtn"); //

let allParts = [];

// 
document.body.style.display = "none";

// 
onAuthStateChanged(auth,
    function (user)
    {
        if (user === null || user.email !== ADMIN_EMAIL)
        {
            window.location.href = "login.html"; 
            return;
        }

        document.body.style.display = "block"; 
        startListeners();   
    }                   
);

// 
logoutBtn.onclick = function ()
{
    signOut(auth); // 
};

// gives a date as "YYYY-MM-DD", n days from today (0 = today)
function dateString(n)
{
    const d = new Date();
    d.setDate(d.getDate() + n);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
}

function showAdminMsg(text, colour)
{
    adminMsg.textContent = text;
    adminMsg.style.color = colour;
}

// 
function startListeners()
{
    onSnapshot(colRef,
        function (snapshot)
        {
            let parts = [];
            for (let i = 0; i < snapshot.docs.length; i++)
            {
                const d = snapshot.docs[i];
                const item = d.data();
                item.id = d.id;
                parts.push(item);
            }
            allParts = parts;

            partsList.innerHTML = "";
            for (let i = 0; i < parts.length; i++)
            {
                const li = document.createElement("li");
                li.textContent = parts[i].Name + " - " + parts[i].Stock + " in stock (id: " + parts[i].id + ")";
                partsList.appendChild(li);
            }
        },
        function (error)
        {
            console.log(error.message);
        }
    );

    const pendingQuery = query(requestRef, where("status", "==", "pending"), orderBy("createdAt"));

    onSnapshot(pendingQuery,
        function (snapshot)
        {
            pendingList.innerHTML = "";

            for (let i = 0; i < snapshot.docs.length; i++)
            {
                const reqId = snapshot.docs[i].id;
                const req = snapshot.docs[i].data();

                const li = document.createElement("li");
                li.textContent = req.studentName + " wants " + req.qty + " x " + req.partName + "  ";

                const dueLabel = document.createElement("span");
dueLabel.textContent = " return by ";

const dueBox = document.createElement("input");
dueBox.type = "date";
dueBox.value = dateString(7);   // default: one week from today
dueBox.min = dateString(0);     // can't pick a past date
dueBox.className = "dueBox";

                const approveBtn = document.createElement("button");
                approveBtn.textContent = "Approve";
                approveBtn.className = "approveBtn";
                approveBtn.onclick = function ()
                {
                    approveRequest(reqId, req,dueBox.value);
                };

                const rejectBtn = document.createElement("button");
                rejectBtn.textContent = "Reject";
                rejectBtn.className = "rejectBtn";
                rejectBtn.onclick = function ()
                {
                    updateDoc(doc(db, "requests", reqId), { status: "rejected" })
                    .catch(function (err) { showAdminMsg(err.message, "red"); });
                };

                li.appendChild(dueLabel);
                li.appendChild(dueBox);
                li.appendChild(approveBtn);
                li.appendChild(rejectBtn);
                pendingList.appendChild(li);
            }
        },
        function (error)
        {
            console.log(error.message);
        }
    );

    const approvedQuery = query(requestRef, where("status", "==", "approved"));

    onSnapshot(approvedQuery,
        function (snapshot)
        {
            approvedList.innerHTML = "";
            overdueList.innerHTML = "";
            const today = dateString(0);

            for (let i = 0; i < snapshot.docs.length; i++)
            {
                const reqId = snapshot.docs[i].id;
                const req = snapshot.docs[i].data();

                const li = document.createElement("li");
                li.textContent = req.studentName + " has " + req.qty + " x " + req.partName + "  ";
                if (req.dueDate)
{
    li.textContent = li.textContent + "(due " + req.dueDate + ")  ";

    if (req.dueDate < today)   // due date already passed
    {
        li.className = "overdue";
        li.textContent = li.textContent + "OVERDUE  ";

        const o = document.createElement("li");
        o.textContent = req.studentName + " - " + req.qty + " x " + req.partName + " (was due " + req.dueDate + ")";
        overdueList.appendChild(o);
    }
}

                const damagedBox = document.createElement("input");
                damagedBox.type = "checkbox";

                const damagedLabel = document.createElement("span");
                damagedLabel.textContent = " damaged ";

                const returnBtn = document.createElement("button");
                returnBtn.textContent = "Mark returned";
                returnBtn.className = "returnBtn";  
                returnBtn.onclick = function ()
                {
                    returnRequest(reqId, req, damagedBox.checked);
                };

                li.appendChild(damagedBox);
                li.appendChild(damagedLabel);
                li.appendChild(returnBtn);
                approvedList.appendChild(li);
            }
            if (overdueList.children.length === 0)
{
    overdueList.innerHTML = "<li>No overdue items</li>";
}
        },
        function (error)
        {
            console.log(error.message);
        }
    );
}
// 

addparts.onsubmit =
function (event)
{
    event.preventDefault();

    addDoc(colRef,
        {
            Name: addparts.itemName.value,
            Stock: Number(addparts.itemQuantity.value),
            LastStocked: serverTimestamp()
        }
    )
    .then(function ()
    {
        addparts.reset();
        showAdminMsg("Part added", "green");
    })
    .catch(function (err)
    {
        showAdminMsg(err.message, "red");
    });
};

delparts.onsubmit =
function (event)
{
    event.preventDefault();

    const docRef = doc(db, "parts", delparts.deleteItem.value);
    deleteDoc(docRef)
    .then(function ()
    {
        delparts.reset();
        showAdminMsg("Part deleted", "green");
    })
    .catch(function (err)
    {
        showAdminMsg(err.message, "red");
    });
};

function findPart(id)
{
    for (let i = 0; i < allParts.length; i++)
    {
        if (allParts[i].id === id)
        {
            return allParts[i];
        }
    }
    return null;
}

function approveRequest(reqId, req, dueDate)
{
    if (dueDate === "")
    {
        showAdminMsg("Please choose a return date", "red");
        return;
    }

    const part = findPart(req.partId);

    if (part === null)
    {
        showAdminMsg("This part no longer exists", "red");
        return;
    }
    if (req.qty > part.Stock)
    {
        showAdminMsg("Not enough " + part.Name + " in stock (" + part.Stock + " left)", "red");
        return;
    }

    updateDoc(doc(db, "parts", req.partId), { Stock: increment(-req.qty) })
    .catch(function (err) { showAdminMsg(err.message, "red"); });

    updateDoc(doc(db, "requests", reqId), { status: "approved", approvedAt: serverTimestamp(), dueDate: dueDate })
.catch(function (err) { showAdminMsg(err.message, "red"); });

    showAdminMsg("Approved " + req.qty + " x " + req.partName + " for " + req.studentName, "green");
}

function returnRequest(reqId, req, damaged)
{
    if (!damaged)
    {
        updateDoc(doc(db, "parts", req.partId), { Stock: increment(req.qty) })
        .catch(function (err) { showAdminMsg(err.message, "red"); });
    }

    updateDoc(doc(db, "requests", reqId), { status: "returned", damaged: damaged, returnedAt: serverTimestamp() })
    .catch(function (err) { showAdminMsg(err.message, "red"); });

    showAdminMsg(req.partName + " returned by " + req.studentName, "green");
}

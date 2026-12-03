import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, collection, onSnapshot, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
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


const app=initializeApp(firebaseConfig);
const db=getFirestore();
const auth=getAuth(app); // 

const colRef=collection(db,"parts");
const requestRef=collection(db,"requests");

//
const cardBox=document.getElementById("cardBox");
const errormsg=document.getElementById("errormsg");
const cartBox=document.getElementById("cart");
const cartItems=document.getElementById("cartItems");
const requestBtn=document.getElementById("requestOrder");
const welcome=document.getElementById("welcome");     //
const logoutBtn=document.getElementById("logoutBtn"); // 
const searchBox=document.getElementById("searchBox");
const categoryFilter=document.getElementById("categoryFilter");

let cart=[];
let currentUser=null; //
let allParts=[];


// 
onAuthStateChanged(auth,
    function(user)
    {
        if(user===null)
        {
            window.location.href="login.html";//
            
            return;
        }

        currentUser=user;
        welcome.textContent="Signed in as "+getName();
    }
);

// 
function getName()
{
    if(currentUser.displayName)
    {
        return currentUser.displayName;
    }
    return currentUser.email;
}

// 
logoutBtn.onclick=function()
{
    signOut(auth);
}


onSnapshot(colRef,
    function(snapshot)
    {
        let parts=[];
        for(let i=0;i<snapshot.docs.length;i++)
        {
            const doc=snapshot.docs[i];
            const item=doc.data();
            item.id=doc.id;
            parts.push(item);

        }

       allParts=parts;
       showParts();

       onSnapshot(colRef,
    function(snapshot)
    {
        let parts=[];
        for(let i=0;i<snapshot.docs.length;i++)
        {
            const doc=snapshot.docs[i];
            const item=doc.data();
            item.id=doc.id;
            parts.push(item);

        }

        allParts=parts;
        showParts();
    }
)
},



    function(error)
    {
        console.log(error.message);
    }

);

searchBox.oninput=showParts;
categoryFilter.onchange=showParts;

function showParts()
{
    const searchText=searchBox.value.trim().toLowerCase();
    const chosenCategory=categoryFilter.value;

    cardBox.innerHTML="";
    let shown=0;

    for (let i=0;i<allParts.length;i++)
    {
        const part=allParts[i];

        // skip if the name doesn't contain the search text
        if(!String(part.Name).toLowerCase().includes(searchText))
        {
            continue;
        }

        // skip if a category is chosen and it doesn't match
        if(chosenCategory!=="All" && part.Category!==chosenCategory)
        {
            continue;
        }

        shown=shown+1;

        const card=document.createElement("div");
        card.className="card";

        const title=document.createElement("h3");
        title.textContent=part.Name;

        const stock=document.createElement("p");
        stock.textContent=part.Stock+" in stock";

        const qtyBox=document.createElement("input");
        qtyBox.placeholder="Ex: 10";
        qtyBox.type="number";
        qtyBox.min=0;

        const addBtn=document.createElement("button");
        addBtn.textContent="Add to Cart";
        addBtn.onclick=function()
        {
            addToCart(part,qtyBox);
        }

        card.appendChild(title);

        if(part.Category)
        {
            const cat=document.createElement("p");
            cat.className="cardCategory";
            cat.textContent=part.Category;
            card.appendChild(cat);
        }

        card.appendChild(stock);
        card.appendChild(qtyBox);
        card.appendChild(addBtn);
        cardBox.appendChild(card);
    }

    if(shown===0)
    {
        cardBox.textContent="No parts found";
    }
}

function showMsg(text,colour)
{
    errormsg.textContent=text;
    errormsg.style.color=colour;
}

function addToCart(part,qtyBox)
{
    const qty=Number(qtyBox.value);//

    if(!Number.isInteger(qty) || qty<=0)
    {
        showMsg("Please enter a valid quantity","red");
        return;
    }

    let alreadyInCart=0;
    for(let i=0;i<cart.length;i++)
    {
        if(cart[i].id===part.id)
        {
            alreadyInCart=alreadyInCart+cart[i].qty;
        }

    }

    if(qty+alreadyInCart>part.Stock)
    {
        showMsg("Only " + (part.Stock - alreadyInCart) + " " + part.Name + " left", "red");
        return;
    }

    cart.push({ id: part.id, name: part.Name, qty: qty });//
    showMsg(qty + " " + part.Name + " added to cart", "green");
    qtyBox.value = ""; //
    showCart();
}

function showCart()
{
    cartItems.innerHTML="";//

    for(let i=0;i<cart.length;i++)
    {
        const li=document.createElement("li");
        li.textContent=cart[i].qty + "x" + cart[i].name;
        cartItems.appendChild(li);
    }
}


requestBtn.onclick=function()
{
    // 
    // 
    if(currentUser===null)
    {
        showMsg("Please wait, still checking your login","red");
        return;
    }
    const name=getName();

    if(cart.length===0)
    {
        showMsg("Please add items to cart","red");
        return;
    }

    for(let i=0;i<cart.length;i++)
    {
        addDoc(requestRef,
            {
                studentName: name,
                studentUid: currentUser.uid, // 
                partId: cart[i].id,
                partName: cart[i].name,
                qty: cart[i].qty,
                status: "pending",
                createdAt: serverTimestamp()
            }
        )

        .catch(function(err)
        {
             showMsg("Could not send request: " + err.message, "red");
        }
        );
    }

    cart = [];
    showCart();
    showMsg("Request sent! Waiting for admin approval.", "green");
}

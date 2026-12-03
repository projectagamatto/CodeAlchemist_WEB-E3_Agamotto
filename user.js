import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc, query, where, orderBy, serverTimestamp, updateDoc, increment } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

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

const colRef=collection(db,"parts");
const requestRef=collection(db,"requests");//for now request is not a collection but firebase will make it as soon as we add a document to it

const userName=document.getElementById("userName");
const cardBox=document.getElementById("cardBox");
const errormsg=document.getElementById("errormsg");
const cartBox=document.getElementById("cart");
const cartItems=document.getElementById("cartItems");
const requestBtn=document.getElementById("requestOrder");

let cart=[];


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

        cardBox.innerHTML="";//clear the cardBox before adding new cards

        for (let i=0;i<parts.length;i++)
        {
            const part=parts[i];

            const card=document.createElement("div");//makes a div with "cards" class in html
            card.className="card";

            const title=document.createElement("h3");//add a part name to the card
            title.textContent=part.Name;
            
            const stock=document.createElement("p");//display how many is in stock
            stock.textContent=part.Stock+" in stock";

            const qtyBox=document.createElement("input");//makes an input box for the user to enter the quantity they want to add to cart
            qtyBox.placeholder="Ex: 10";
            qtyBox.type="number";
            qtyBox.min=0;

            const addBtn=document.createElement("button");//makes a button for the user to add the part to the cart
            addBtn.textContent="Add to Cart";

            addBtn.onclick=function()
            {
                addToCart(part,qtyBox);
            }

            //appendChild puts all the elements into the card div
            card.appendChild(title);
            card.appendChild(stock);
            card.appendChild(qtyBox);
            card.appendChild(addBtn);
            cardBox.appendChild(card);//append the card to the cardBox div  

        }
    },

    function(error)
    {
        console.log(error.message);
    }

);

function showMsg(text,colour)
{
    errormsg.textContent=text;
    errormsg.style.color=colour;
}

function addToCart(part,qtyBox)
{
    const qty=Number(qtyBox.value);//get the value of the input box and convert it to a number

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

    cart.push({ id: part.id, name: part.Name, qty: qty });//add into the cart array 
    showMsg(qty + " " + part.Name + " added to cart", "green");
    qtyBox.value = ""; //clear the input box after adding to cart
    showCart();
}

function showCart()
{
    cartItems.innerHTML="";//clear the cartItems before adding new items

    for(let i=0;i<cart.length;i++)
    {
        const li=document.createElement("li");
        li.textContent=cart[i].qty + "x" + cart[i].name;
        cartItems.appendChild(li);
    }
}


requestBtn.onclick=function()
{
    const name=userName.value.trim();

    if(name==="")
    {
        showMsg("Please enter your name","red");
        return;
    }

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

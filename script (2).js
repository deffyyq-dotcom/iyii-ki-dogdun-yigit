import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import {
    getDatabase,
    ref,
    push,
    onValue,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-database.js";

const firebaseConfig = {
    apiKey: "AIzaSyBPZ4lbT4TlpQr3C9VzR8ufCzZPLdr8GIs",
    authDomain: "dogum-gunu-300c1.firebaseapp.com",
    databaseURL: "https://dogum-gunu-300c1-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "dogum-gunu-300c1",
    storageBucket: "dogum-gunu-300c1.firebasestorage.app",
    messagingSenderId: "487258719151",
    appId: "1:487258719151:web:4ffe2dc77a30f9a344e55a",
    measurementId: "G-80QCY4GTLP"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);


// ==========================
// ELEMENTLER
// ==========================

const openButton = document.getElementById("open-letter-button");
const closeButton = document.getElementById("close-modal");
const modal = document.getElementById("letter-modal");

const form = document.getElementById("letter-form");

const nameInput = document.getElementById("name");
const messageInput = document.getElementById("message");

const lettersContainer = document.getElementById("letters");

const readModal = document.getElementById("read-modal");
const closeReadButton = document.getElementById("close-read-modal");

const readName = document.getElementById("read-name");
const readMessage = document.getElementById("read-message");


// ==========================
// MEKTUP MODALINI AÇ
// ==========================

openButton.addEventListener("click", () => {
    modal.classList.add("active");
});


// ==========================
// MEKTUP MODALINI KAPAT
// ==========================

closeButton.addEventListener("click", () => {
    modal.classList.remove("active");
});


// Modal dışına tıklayınca kapat
modal.addEventListener("click", (event) => {

    if (event.target === modal) {
        modal.classList.remove("active");
    }

});


// ==========================
// MEKTUP GÖNDER
// ==========================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) {
        alert("Lütfen ismini ve mesajını yaz.");
        return;
    }

    const sendButton = document.getElementById("send-button");

    sendButton.disabled = true;
    sendButton.textContent = "Gönderiliyor...";

    try {

        await push(ref(db, "letters"), {

            name: name,
            message: message,
            createdAt: serverTimestamp()

        });

        alert("Notun Yiğit'e bırakıldı. ❤️");

        form.reset();

        modal.classList.remove("active");

    } catch (error) {

        console.error("Firebase hatası:", error);

        alert("Not gönderilirken bir hata oluştu.");

    } finally {

        sendButton.disabled = false;
        sendButton.textContent = "Mektubu Bırak";

    }

});


// ==========================
// FIREBASE'DEN MEKTUPLARI ÇEK
// ==========================

const lettersRef = ref(db, "letters");

onValue(lettersRef, (snapshot) => {

    lettersContainer.innerHTML = "";

    if (!snapshot.exists()) {

        lettersContainer.innerHTML = `
            <div class="loading">
                Henüz bırakılmış bir not yok.
            </div>
        `;

        return;
    }

    const letters = [];

    snapshot.forEach((childSnapshot) => {

        letters.push({
            id: childSnapshot.key,
            ...childSnapshot.val()
        });

    });


    // Yeniler önce
    letters.reverse();


    letters.forEach((letter) => {

        const letterCard = document.createElement("div");

        letterCard.className = "letter-card";

        const preview = document.createElement("p");

        preview.className = "letter-preview";

        preview.textContent =
            letter.message.length > 120
                ? letter.message.substring(0, 120) + "..."
                : letter.message;


        const author = document.createElement("span");

        author.className = "letter-author";

        author.textContent = `— ${letter.name}`;


        letterCard.appendChild(preview);
        letterCard.appendChild(author);


        // Nota tıklayınca aç
        letterCard.addEventListener("click", () => {

            readName.textContent = letter.name;

            readMessage.textContent = letter.message;

            readModal.classList.add("active");

        });


        lettersContainer.appendChild(letterCard);

    });

});


// ==========================
// OKUMA MODALINI KAPAT
// ==========================

closeReadButton.addEventListener("click", () => {

    readModal.classList.remove("active");

});


readModal.addEventListener("click", (event) => {

    if (event.target === readModal) {
        readModal.classList.remove("active");
    }

});

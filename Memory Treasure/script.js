// ==========================
// 🔥 FIREBASE CONFIG
// ==========================
const firebaseConfig = {
  apiKey: "AI//zaSyDYitQsAuECHNakdVBA4EP_nRQX02g3SdM",
  authDomain: "memory-treasure.firebaseapp.com",
  projectId: "memory-treasure",
  storageBucket: "memory-treasure.firebasestorage.app",
  messagingSenderId: "976453053353",
  appId: "1:976453053353:web:553139851d6460899032b8"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();


// ==========================
// 🌙 DARK MODE
// ==========================
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}


// ==========================
// 🖼 IMAGE HANDLING (BASE64)
// ==========================
let imageBase64 = "";

const fileInput = document.getElementById("file");

if (fileInput) {
  fileInput.addEventListener("change", function () {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = function () {
      imageBase64 = reader.result;
    };

    reader.readAsDataURL(file);
  });
}


// ==========================
// 🚀 PAGE LOAD
// ==========================
document.addEventListener("DOMContentLoaded", () => {

  const form = document.getElementById("memoryForm");

  // 👉 SAVE MEMORY
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = document.getElementById("studentName").value;
      const text = document.getElementById("memoryText").value;
      const date = document.getElementById("Date").value;
      const category = document.getElementById("category").value;

      try {
        await db.collection("memories").add({
          name: name,
          text: text,
          date: date,
          category: category,
          image: imageBase64,
          createdAt: new Date()
        });

        alert("✅ Saved to cloud!");
        form.reset();
        imageBase64 = "";

        loadMemories();

      } catch (error) {
        console.error(error);
        alert("❌ Error saving");
      }
    });
  }

  loadMemories();
});


// ==========================
// 📦 LOAD MEMORIES
// ==========================
async function loadMemories() {

  const container = document.getElementById("memoryList");
  if (!container) return;

  container.innerHTML = "Loading...";

  try {
    const snapshot = await db.collection("memories").orderBy("createdAt", "desc").get();

    container.innerHTML = "";

    snapshot.forEach(doc => {
      const memory = doc.data();

      const card = document.createElement("div");
      card.className = "memory-card";

      const today = new Date();
      const unlockDate = memory.date ? new Date(memory.date) : null;

      if (unlockDate && today < unlockDate) {
        // 🔒 LOCKED MEMORY
        card.innerHTML = `
          <h3>🔒 Locked Memory</h3>
          <p>Opens on: ${memory.date}</p>
          <p>Category: ${memory.category || "N/A"}</p>
        `;
      } else {
        // 📖 UNLOCKED MEMORY
        card.innerHTML = `
          <h3>${memory.name}</h3>
          <p>${memory.text}</p>
          ${memory.image ? `<img src="${memory.image}" width="200">` : ""}
          <p><strong>Date:</strong> ${memory.date || "No date"}</p>
          <p><strong>Category:</strong> ${memory.category || "N/A"}</p>
          <button onclick="deleteMemory('${doc.id}')">Delete</button>
        `;
      }

      container.appendChild(card);
    });

  } catch (error) {
    console.error(error);
    container.innerHTML = "Error loading memories";
  }
}


// ==========================
// 🗑 DELETE MEMORY
// ==========================
async function deleteMemory(id) {
  try {
    await db.collection("memories").doc(id).delete();
    loadMemories();
  } catch (error) {
    console.error("Delete error:", error);
  }
}
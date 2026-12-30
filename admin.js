
import { db, auth } from "./firebase.js";

import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

document.querySelector("#year").textContent = new Date().getFullYear();

const loginPanel = document.querySelector("#loginPanel");
const dashboard = document.querySelector("#dashboard");
const loginMessage = document.querySelector("#loginMessage");
const bookingList = document.querySelector("#bookingList");

let allBookings = [];
let activeFilter = "all";
let unsubscribe = null;

// LOGIN ADMIN
document.querySelector("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  loginMessage.textContent = "Sedang log masuk...";
  loginMessage.className = "message";

  const data = new FormData(e.currentTarget);

  try {
    await signInWithEmailAndPassword(
      auth,
      data.get("email"),
      data.get("password")
    );
  } catch (err) {
    console.error(err);
    loginMessage.textContent = "Login gagal: " + err.message;
    loginMessage.className = "message error";
  }
});

// LOGOUT
document.querySelector("#logoutButton").addEventListener("click", () => {
  signOut(auth);
});

// SEMAK STATUS LOGIN
onAuthStateChanged(auth, (user) => {
  loginPanel.hidden = !!user;
  dashboard.hidden = !user;

  if (user) {
    startBookings();
  } else if (unsubscribe) {
    unsubscribe();
    unsubscribe = null;
  }
});

// PAPAR TEMPAHAN
function startBookings() {
  if (unsubscribe) unsubscribe();

  const q = query(
    collection(db, "bookings"),
    orderBy("createdAt", "desc")
  );

  unsubscribe = onSnapshot(q, (snap) => {
    allBookings = snap.docs.map((d) => ({
      id: d.id,
      ...d.data()
    }));

    render();
  }, (err) => {
    console.error(err);
    bookingList.textContent =
      "Tidak dapat membaca tempahan. Semak Firestore Rules.";
  });
}

// FILTER TEMPAHAN
document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeFilter = btn.dataset.filter;

    document.querySelectorAll(".filter").forEach((b) => {
      b.classList.toggle("active", b === btn);
    });

    render();
  });
});

// ELAK HTML BERBAHAYA
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

// FORMAT NOMBOR WHATSAPP MALAYSIA
function whatsappNumber(phone = "") {
  let number = String(phone).replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = "60" + number.slice(1);
  }

  return number;
}

// PAPAR SENARAI
function render() {
  const items = allBookings.filter((b) =>
    activeFilter === "all" || b.status === activeFilter
  );

    document.querySelector("#countPending").textContent =
    allBookings.filter(b => b.status === "pending").length;

  document.querySelector("#countApproved").textContent =
    allBookings.filter(b => b.status === "approved").length;

  document.querySelector("#countRejected").textContent =
    allBookings.filter(b => b.status === "rejected").length;
  if (!items.length) {
    bookingList.innerHTML =
      '<p class="muted">Tiada tempahan dalam kategori ini.</p>';
    return;
  }

  bookingList.innerHTML = items.map((b) => {
    const code = b.bookingCode || b.id;
    const number = whatsappNumber(b.phone);

    const message =
      `Salam ${b.customerName}, tempahan anda di DNR Motorworks telah diluluskan. ` +
      `Rujukan: ${code}. Kenderaan: ${b.vehicle}. Servis: ${b.service}. ` +
      `Tarikh: ${b.date}. Masa: ${b.time}. Terima kasih.`;

    const whatsappLink =
      `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

    return `
      <article class="booking-card">

        <div class="booking-card-head">
          <div>
            <span class="status ${escapeHtml(b.status)}">
              ${escapeHtml(b.status || "pending")}
            </span>
            <h3>${escapeHtml(b.customerName)}</h3>
          </div>

          <small>
            ${escapeHtml(b.date)} · ${escapeHtml(b.time)}
          </small>
        </div>

        <div class="booking-details">
          <p><b>Telefon:</b> ${escapeHtml(b.phone)}</p>
          <p><b>Kenderaan:</b> ${escapeHtml(b.vehicle)}</p>
          <p><b>Servis:</b> ${escapeHtml(b.service)}</p>
          <p><b>Catatan:</b> ${escapeHtml(b.notes || "-")}</p>
          <p class="ref">
            <b>Rujukan:</b> ${escapeHtml(code)}
          </p>
        </div>

        <div class="booking-actions">

          ${b.status !== "approved" ? `
            <button class="button button-red"
              data-id="${escapeHtml(b.id)}"
              data-status="approved">
              APPROVE
            </button>
          ` : ""}

          ${b.status !== "rejected" ? `
            <button class="button button-outline"
              data-id="${escapeHtml(b.id)}"
              data-status="rejected">
              REJECT
            </button>
          ` : ""}

          ${b.status !== "pending" ? `
            <button class="button button-outline"
              data-id="${escapeHtml(b.id)}"
              data-status="pending">
              SET PENDING
            </button>
          ` : ""}

          ${b.status === "approved" && number ? `
            <a class="button button-red"
              href="${whatsappLink}"
              target="_blank"
              rel="noopener">
              WHATSAPP PELANGGAN
            </a>
          ` : ""}

        </div>
      </article>
    `;
  }).join("");

  bookingList.querySelectorAll("button[data-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;

      try {
        await updateDoc(
          doc(db, "bookings", btn.dataset.id),
          {
            status: btn.dataset.status,
            updatedAt: new Date()
          }
        );
      } catch (err) {
        alert("Status gagal dikemas kini. Semak Firestore Rules.");
        console.error(err);
      } finally {
        btn.disabled = false;
      }
    });
  });
}

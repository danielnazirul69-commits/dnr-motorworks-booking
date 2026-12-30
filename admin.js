import { db, auth } from "./firebase.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

document.querySelector("#year").textContent = new Date().getFullYear();
const loginPanel = document.querySelector("#loginPanel");
const dashboard = document.querySelector("#dashboard");
const loginMessage = document.querySelector("#loginMessage");
const bookingList = document.querySelector("#bookingList");
let allBookings = [], activeFilter = "all", unsubscribe = null;

document.querySelector("#loginForm").addEventListener("submit", async e => {
  e.preventDefault(); loginMessage.textContent = "Sedang log masuk...";
  const data = new FormData(e.currentTarget);
  try { await signInWithEmailAndPassword(auth, data.get("email"), data.get("password")); }
  catch (err) { loginMessage.textContent = "Log masuk gagal. Semak email dan password admin."; loginMessage.className = "message error"; }
});
document.querySelector("#logoutButton").addEventListener("click", () => signOut(auth));
onAuthStateChanged(auth, user => {
  loginPanel.hidden = !!user; dashboard.hidden = !user;
  if (user) startBookings(); else if (unsubscribe) { unsubscribe(); unsubscribe = null; }
});

function startBookings() {
  if (unsubscribe) unsubscribe();
  const q = query(collection(db, "bookings"), orderBy("createdAt", "desc"));
  unsubscribe = onSnapshot(q, snap => {
    allBookings = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    render();
  }, err => { bookingList.textContent = "Tidak dapat membaca tempahan. Semak Firestore Security Rules."; console.error(err); });
}
document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click", () => {
  activeFilter = btn.dataset.filter;
  document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === btn));
  render();
}));
function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function render() {
  const items = allBookings.filter(b => activeFilter === "all" || b.status === activeFilter);
  if (!items.length) { bookingList.innerHTML = '<p class="muted">Tiada tempahan dalam kategori ini.</p>'; return; }
  bookingList.innerHTML = items.map(b => `<article class="booking-card">
    <div class="booking-card-head"><div><span class="status ${escapeHtml(b.status)}">${escapeHtml(b.status || "pending")}</span><h3>${escapeHtml(b.customerName)}</h3></div><small>${escapeHtml(b.date)} · ${escapeHtml(b.time)}</small></div>
    <div class="booking-details"><p><b>Telefon:</b> ${escapeHtml(b.phone)}</p><p><b>Kenderaan:</b> ${escapeHtml(b.vehicle)}</p><p><b>Servis:</b> ${escapeHtml(b.service)}</p><p><b>Catatan:</b> ${escapeHtml(b.notes || "-")}</p><p class="ref"><b>Rujukan:</b> ${escapeHtml(b.bookingCode || b.id)}
    <div class="booking-actions">${b.status !== "approved" ? `<button class="button button-red" data-id="${escapeHtml(b.id)}" data-status="approved">APPROVE</button>` : ""}${b.status !== "rejected" ? `<button class="button button-outline" data-id="${escapeHtml(b.id)}" data-status="rejected">REJECT</button>` : ""}${b.status !== "pending" ? `<button class="button button-outline" data-id="${escapeHtml(b.id)}" data-status="pending">SET PENDING</button>` : ""}</div>
  </article>`).join("");
  bookingList.querySelectorAll("button[data-id]").forEach(btn => btn.addEventListener("click", async () => {
    btn.disabled = true;
    try { await updateDoc(doc(db, "bookings", btn.dataset.id), { status: btn.dataset.status, updatedAt: new Date() }); }
    catch (e) { alert("Status tidak berjaya dikemas kini. Sila semak rules."); console.error(e); }
    finally { btn.disabled = false; }
  }));
}

import { db } from "./firebase.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.querySelector("#bookingForm");
const message = document.querySelector("#formMessage");
const submit = document.querySelector("#submitButton");
const dateInput = document.querySelector("#bookingDate");
const timeSelect = form.elements.time;
document.querySelector("#year").textContent = new Date().getFullYear();

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
dateInput.min = localToday;

// Contoh waktu operasi. Ubah senarai ini mengikut waktu operasi sebenar bengkel.
["09:00","10:00","11:00","12:00","14:00","15:00","16:00","17:00"].forEach(t => {
  const option = document.createElement("option");
  option.value = t; option.textContent = t; timeSelect.append(option);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  if (!form.reportValidity()) return;
  submit.disabled = true; submit.textContent = "MENGHANTAR...";
  const data = Object.fromEntries(new FormData(form).entries());
  const phoneDigits = data.phone.replace(/\D/g, "");
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    message.textContent = "Sila masukkan nombor telefon yang sah.";
    message.className = "message error"; submit.disabled = false; submit.innerHTML = 'HANTAR TEMPAHAN <b>↗</b>'; return;
  }
  try {
    const ref = await addDoc(collection(db, "bookings"), {
      customerName: data.customerName.trim(), phone: data.phone.trim(),
      vehicle: data.vehicle.trim(), service: data.service, date: data.date,
      time: data.time, notes: data.notes.trim(), status: "pending",
      createdAt: serverTimestamp()
    });
    message.className = "message success";
    message.textContent = `Permintaan berjaya dihantar. Nombor rujukan anda: ${ref.id}. Sila simpan nombor ini. Tempahan belum disahkan sehingga diluluskan oleh admin.`;
    form.reset(); dateInput.min = localToday;
  } catch (error) {
    console.error(error);
    message.className = "message error";
    message.textContent = "Tempahan belum dapat dihantar. Sila cuba lagi sebentar atau hubungi 013-8456956.";
  } finally {
    submit.disabled = false; submit.innerHTML = 'HANTAR TEMPAHAN <b>↗</b>';
  }
});
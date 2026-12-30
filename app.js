
import { db } from "./firebase.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const form = document.querySelector("#bookingForm");
const message = document.querySelector("#formMessage");
const submit = document.querySelector("#submitButton");
const dateInput = document.querySelector("#bookingDate");

document.querySelector("#year").textContent = new Date().getFullYear();

const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
dateInput.min = localToday;

function generateBookingCode(date) {
  const datePart = date.replaceAll("-", "").slice(2);
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let randomPart = "";

  for (let i = 0; i < 5; i++) {
    randomPart += characters[Math.floor(Math.random() * characters.length)];
  }

  return `DNR-${datePart}-${randomPart}`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";

  if (!form.reportValidity()) return;

  submit.disabled = true;
  submit.textContent = "MENGHANTAR...";

  const data = Object.fromEntries(new FormData(form).entries());
  const phoneDigits = data.phone.replace(/\D/g, "");

  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    message.textContent = "Sila masukkan nombor telefon yang sah.";
    message.className = "message error";
    submit.disabled = false;
    submit.innerHTML = 'HANTAR TEMPAHAN <b>↗</b>';
    return;
  }

  try {
    const bookingCode = generateBookingCode(data.date);

    await addDoc(collection(db, "bookings"), {
      bookingCode,
      customerName: data.customerName.trim(),
      phone: data.phone.trim(),
      vehicle: data.vehicle.trim(),
      service: data.service,
      date: data.date,
      time: data.time,
      notes: data.notes.trim(),
      status: "pending",
      createdAt: serverTimestamp()
    });

    message.className = "message success";
    message.textContent = `Tempahan berjaya dihantar. Nombor rujukan anda: ${bookingCode}. Sila simpan nombor ini. Tempahan belum disahkan sehingga diluluskan oleh admin.`;

    form.reset();
    dateInput.min = localToday;

  } catch (error) {
    console.error(error);
    message.className = "message error";
    message.textContent = "Tempahan belum dapat dihantar. Sila cuba lagi sebentar atau hubungi 013-8456956.";
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'HANTAR TEMPAHAN <b>↗</b>';
  }
});

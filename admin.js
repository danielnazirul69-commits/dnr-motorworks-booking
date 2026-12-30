
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function render() {
  const items = allBookings.filter(b =>
    activeFilter === "all" || b.status === activeFilter
  );

  if (!items.length) {
    bookingList.innerHTML = '<p class="muted">Tiada tempahan dalam kategori ini.</p>';
    return;
  }

  bookingList.innerHTML = items.map(b => {
    const code = b.bookingCode || b.id;
    const phone = String(b.phone || "").replace(/\D/g, "");
    const whatsappPhone = phone.startsWith("0")
      ? "60" + phone.slice(1)
      : phone;

    const message = `Assalamualaikum ${b.customerName}.

Tempahan anda di DNR Motorworks telah DILULUSKAN.

No. Rujukan: ${code}
Kenderaan: ${b.vehicle}
Servis: ${b.service}
Tarikh: ${b.date}
Masa: ${b.time}

Terima kasih kerana memilih DNR Motorworks.`;

    const whatsappLink = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`;

    return `<article class="booking-card">
      <div class="booking-card-head">
        <div>
          <span class="status ${escapeHtml(b.status)}">${escapeHtml(b.status || "pending")}</span>
          <h3>${escapeHtml(b.customerName)}</h3>
        </div>
        <small>${escapeHtml(b.date)} · ${escapeHtml(b.time)}</small>
      </div>

      <div class="booking-details">
        <p><b>Telefon:</b> ${escapeHtml(b.phone)}</p>
        <p><b>Kenderaan:</b> ${escapeHtml(b.vehicle)}</p>
        <p><b>Servis:</b> ${escapeHtml(b.service)}</p>
        <p><b>Catatan:</b> ${escapeHtml(b.notes || "-")}</p>
        <p class="ref"><b>Rujukan:</b> ${escapeHtml(code)}</p>
      </div>

      <div class="booking-actions">
        ${b.status !== "approved" ? `<button class="button button-red" data-id="${escapeHtml(b.id)}" data-status="approved">APPROVE</button>` : ""}

        ${b.status !== "rejected" ? `<button class="button button-outline" data-id="${escapeHtml(b.id)}" data-status="rejected">REJECT</button>` : ""}

        ${b.status !== "pending" ? `<button class="button button-outline" data-id="${escapeHtml(b.id)}" data-status="pending">SET PENDING</button>` : ""}

        ${b.status === "approved" && whatsappPhone ? `<a class="button button-red" href="${escapeHtml(whatsappLink)}" target="_blank" rel="noopener">WHATSAPP PELANGGAN</a>` : ""}
      </div>
    </article>`;
  }).join("");

  bookingList.querySelectorAll("button[data-id]").forEach(btn => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;

      try {
        await updateDoc(doc(db, "bookings", btn.dataset.id), {
          status: btn.dataset.status,
          updatedAt: new Date()
        });
      } catch (e) {
        alert("Status tidak berjaya dikemas kini. Sila semak rules.");
        console.error(e);
      } finally {
        btn.disabled = false;
      }
    });
  });
}

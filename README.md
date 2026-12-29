# DNR Motorworks Booking Website

Website starter berkod untuk DNR Motorworks. Reka bentuk hitam + merah, pelanggan boleh menghantar permintaan tempahan, dan admin boleh approve/reject melalui dashboard.

## Kandungan
- `index.html` — laman utama dan borang tempahan pelanggan
- `admin.html` — dashboard admin
- `styles.css` — reka bentuk responsive
- `app.js` — proses hantar tempahan
- `admin.js` — login dan pengurusan status
- `firebase.js` — sambungan Firebase (perlu isi konfigurasi)
- `firestore.rules` — peraturan database
- `firebase.json` — konfigurasi Firebase Hosting

## Penting sebelum digunakan
Fail ini ialah starter website. Untuk tempahan pelanggan dari telefon berbeza disimpan secara online, sambungkan projek Firebase anda dahulu. Jangan kongsi password admin.

## Langkah 1 — Cipta Firebase
1. Buka https://console.firebase.google.com/ dan log masuk akaun Google.
2. Tekan **Add project** dan namakan projek, contoh `dnr-motorworks-booking`.
3. Dalam Project Overview, tekan ikon Web `</>` untuk tambah Web App.
4. Salin konfigurasi Firebase yang diberi.
5. Buka `firebase.js` dan gantikan semua nilai `GANTI_DENGAN_...` dengan konfigurasi sebenar.

## Langkah 2 — Aktifkan database dan admin
1. Firebase Console → **Firestore Database** → Create database.
2. Pilih production mode.
3. Firebase Console → **Authentication** → Get started → Sign-in method → aktifkan **Email/Password**.
4. Authentication → Users → Add user. Cipta email dan password admin anda.
5. Firebase Console → Firestore Database → Rules. Salin kandungan `firestore.rules` dan tekan Publish.

Nota: rules ini menganggap mana-mana akaun Firebase Authentication yang berjaya log masuk sebagai admin. Jangan aktifkan pendaftaran awam untuk Authentication; cipta akaun admin sendiri sahaja. Untuk keselamatan produksi yang lebih tinggi, hadkan akses admin menggunakan custom claims.

## Langkah 3 — Uji di komputer
1. Pasang Node.js dan Firebase CLI: `npm install -g firebase-tools`
2. Buka terminal dalam folder projek.
3. Jalankan `firebase login`
4. Jalankan `firebase use --add` dan pilih projek Firebase anda.
5. Jalankan `firebase emulators:start` untuk ujian setempat (perlu setup emulator), atau deploy terus selepas konfigurasi.
6. Untuk deploy: `firebase deploy --only firestore:rules,hosting`
7. Firebase akan berikan URL percuma seperti `https://PROJECT_ID.web.app`.

## Perkara yang perlu disemak sebelum launch
- Tukar waktu operasi dalam `app.js` (senarai masa contoh).
- Semak senarai servis di `index.html`.
- Semak nombor telefon di `index.html`.
- Tetapkan proses notifikasi pelanggan (contohnya WhatsApp) jika diperlukan.
- Tambah pengesahan slot supaya dua pelanggan tidak boleh menempah slot sama. Versi ini menerima permintaan dan admin perlu menyemak konflik sebelum approve.

## Nota fungsi
- Tempahan baharu berstatus `pending`.
- Admin boleh tukar kepada `approved`, `rejected` atau `pending`.
- Pelanggan menerima ID rujukan selepas menghantar tempahan.
- Pelanggan belum menerima notifikasi automatik apabila status berubah dalam versi asas ini.


## Logo asal DNR Motorworks
Fail logo yang dibekalkan disimpan di `assets/dnr-motorworks-original-logo.png` dan digunakan terus pada header serta bahagian utama website. Imej logo disalin tanpa mengubah reka bentuk atau kandungan asalnya.

# Integrasi Higgsfield

Integrasi memakai SDK resmi `@higgsfield/client/v2` di Node.js. Semua endpoint
model bisa diberikan sebagai string beserta objek input sesuai skema modelnya;
integrasi tidak menetapkan daftar model atau mengubah parameter input.

## Menambahkan kredensial

SDK sudah tercantum di `package.json`; jalankan `npm install` saat menyiapkan
checkout baru. Tambahkan baris berikut ke `.env.local` yang sudah ada:

```dotenv
HF_CREDENTIALS=key-id:key-secret
```

Ganti kedua bagian dengan API key ID dan API key secret dari
[Higgsfield Console](https://console.higgsfield.ai). Jangan menimpa
`.env.local` yang berisi konfigurasi
database dan sesi. Jangan memakai awalan `NEXT_PUBLIC_` atau memasukkan
kredensial ke Git. Restart server pengembangan setelah mengubah environment.
Pada deployment, tambahkan `HF_CREDENTIALS` melalui pengaturan environment server.

```bash
npm run higgsfield -- --check
```

Pemeriksaan ini tidak mengakses jaringan dan tidak menguji validitas key,
saldo, atau akses model. Exit code `1` berarti kredensial kosong atau formatnya
belum sesuai; nilai key tidak ditampilkan. Proyek tetap dapat dibangun tanpa key.

## Menjalankan model

Temukan endpoint dan skema input terbaru di
[Console](https://console.higgsfield.ai) dan dokumentasi model tersebut.
Katalog model tidak disalin ke kode agar model baru dapat langsung dipakai.
Ketersediaan tetap mengikuti akses akun dan lingkungan API model, termasuk
perbedaan production dan preview.

Contoh endpoint dari dokumentasi resmi SDK:

```bash
npm run higgsfield -- --model higgsfield-ai/soul/v2/standard --input examples/higgsfield/soul.json
```

Untuk model lain, ganti `--model` dengan endpoint model dan `--input` dengan
berkas JSON berisi parameter model tersebut. Input diteruskan langsung ke SDK,
termasuk parameter gambar, video, atau audio. Jika model memerlukan media,
gunakan URL media yang dapat diakses Higgsfield sesuai skema model;
path berkas lokal bukan URL media dan tidak diunggah otomatis.

Perintah generasi memakai kredit API. Hasil dicetak sebagai JSON asli API,
termasuk `status`, `request_id`, serta `images`, `video`, atau keluaran lainnya
yang dikembalikan model. Status `failed` dan `nsfw` menghasilkan exit code `1`.

Secara bawaan, SDK menunggu hasil dengan polling maksimal 10 menit dan timeout
120 detik per permintaan HTTP. Pengiriman tidak diulang otomatis untuk menghindari
pengiriman berbayar ganda ketika respons jaringan hilang. Timeout lokal tidak
membatalkan generasi yang sedang berjalan di Higgsfield.

```bash
npm run higgsfield -- --model higgsfield-ai/soul/v2/standard --input examples/higgsfield/soul.json --no-wait
```

`--no-wait` mengembalikan tanda terima tanpa menunggu generasi selesai. Simpan
`request_id`; status dapat diperiksa melalui `GET /requests/{request_id}/status`
dengan autentikasi `Authorization: Key <key-id>:<key-secret>` sesuai
[dokumentasi status](https://docs.higgsfield.ai/docs/api-reference/requests/get-request-status).
Hanya permintaan yang masih dalam antrean dapat dibatalkan melalui `cancel_url`.

## Memakai di kode server Next.js

```js
import { generateHiggsfield } from "@/lib/higgsfield/server";

const result = await generateHiggsfield({
  model: "higgsfield-ai/soul/v2/standard",
  input: { prompt: "Editorial portrait in soft daylight" },
  withPolling: true,
});

if (result.status === "completed") {
  console.log(result.images?.[0]?.url);
}
```

Gunakan runtime Node.js dan impor dari `server.js`; penanda `server-only`
mencegah modul ini diimpor komponen klien. Untuk skrip Node.js mandiri, gunakan
`src/lib/higgsfield/index.mjs` dan muat environment terlebih dahulu.
Kredensial baru dibutuhkan saat klien dibuat, bukan saat modul diimpor.

Untuk kendali SDK langsung, `getHiggsfieldClient()` mengembalikan instance
resmi dengan metode `subscribe`. Argumen kedua menerima konfigurasi SDK seperti
`pollInterval` dan `maxPollTime`. Gunakan `withPolling: false` untuk pekerjaan
yang melebihi batas waktu hosting. Jangan mencatat objek error SDK lengkap;
objek error transport dapat memuat header autentikasi.

Integrasi ini menyediakan modul server dan CLI. Belum ada halaman UI atau
endpoint HTTP aplikasi untuk generasi. Jika menambahkan route berbayar,
terapkan autentikasi dan pembatasan penggunaan aplikasi sebelum memanggil modul.

## Verifikasi

```bash
node --test tests/higgsfield.test.mjs
npm run higgsfield -- --check
```

Pengujian memakai server HTTP lokal dan kredensial tiruan untuk memeriksa SDK,
payload model bebas, autentikasi, polling, dan respons gagal tanpa biaya API.
Akses Higgsfield sesungguhnya perlu diuji setelah kredensial ditambahkan.

Referensi: [SDK resmi](https://docs.higgsfield.ai/docs/how-to/sdk),
[kode SDK](https://github.com/higgsfield-ai/higgsfield-js), dan
[panduan penemuan model](https://docs.higgsfield.ai/docs/llms.txt).

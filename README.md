# Intip File MediaFire

Website untuk preview dan download file dari link MediaFire.

## Fitur

- Preview gambar, video, audio, PDF, dan teks
- Info file: nama, ukuran, tanggal unggah, jumlah unduhan
- Tombol unduh, salin link, dan buka di MediaFire
- Daftar file dalam folder (tanpa subfolder)
- Riwayat 5 file terakhir
- Mode terang dan gelap mengikuti perangkat

## Kebutuhan

Node.js 18 atau lebih baru. Tidak perlu install dependency.

## Struktur

```
├── server.js          # server dan API
├── package.json
└── public/
    └── index.html     # tampilan website
```

## Menjalankan

```bash
npm start
```

Buka `http://localhost:3000`. Port bisa diganti lewat variabel `PORT`.

## API

| Endpoint | Fungsi |
|---|---|
| `/api/info?key=KEY` | Info file |
| `/api/folder?key=KEY` | Daftar file dalam folder |
| `/api/stream?key=KEY` | Preview file |
| `/api/stream?key=KEY&dl=1` | Unduh file |

## Deploy

Gunakan hosting yang mendukung Node.js (Render, Railway, atau VPS) dengan start command `npm start`. Hosting statis seperti GitHub Pages tidak bisa dipakai.

## Catatan

- Unduhan melewati server, jadi memakai bandwidth server.
- Preview dan unduhan bisa gagal jika MediaFire mengubah halamannya atau memblokir server.
- Gunakan hanya untuk file yang boleh kamu akses dan bagikan.

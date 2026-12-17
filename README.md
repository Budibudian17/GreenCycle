<p align="center">
  <img src="prototype/coverreadme.webp" alt="GreenTrash cover" width="100%">
</p>

<p align="center">
  <img src="landing-page/public/images/GreenTrashCrop.webp" alt="GreenTrash logo" width="180">
</p>

<h1 align="center">GreenTrash</h1>

<p align="center">
  <strong>Bank sampah digital untuk menghubungkan nasabah, pengepul, dan admin dalam satu alur layanan yang lebih transparan.</strong>
</p>

<p align="center">
  <a href="landing-page/README.md">Dokumentasi landing page</a> ·
  <a href="prototype/README.md">Catatan prototype lama</a> ·
  <a href="#quick-start">Quick start</a>
</p>

---

## Tentang

GreenTrash adalah workspace UI/UX dan prototipe bank sampah digital. Proyek ini merancang pengalaman digital untuk alur setor sampah: nasabah mengajukan penjemputan, pengepul menimbang bersama nasabah, admin memverifikasi setoran di gudang, lalu saldo masuk ke akun pengguna.

Repository ini berisi tiga bagian utama:

| Folder | Fungsi |
| --- | --- |
| `landing-page/` | Landing page utama berbasis Astro, Tailwind CSS, dan Hummingbird UI. Ini yang dibangun untuk deployment Vercel. |
| `dashboard-template/` | Sumber dashboard admin/user berbasis Spark Admin Bootstrap. |
| `prototype/` | Prototype HTML/JS awal beserta cover README untuk referensi visual. |

## Fitur yang sedang diprototipkan

- Landing page informatif dengan alur layanan, panduan, FAQ, dan konten edukasi pemilahan sampah.
- Dashboard untuk role **Nasabah**, **Pengepul**, dan **Admin**.
- Pengajuan setoran sampah dengan estimasi berat, foto, alamat, dan jadwal penjemputan.
- Penimbangan aktual oleh pengepul dengan konfirmasi PIN dari nasabah.
- Verifikasi admin sebelum saldo masuk ke wallet pengguna.
- Alur penarikan saldo melalui transfer bank, e-wallet, atau ambil tunai.
- UI dashboard yang responsif dengan data demo berbasis `localStorage`.

> Catatan: dashboard saat ini adalah prototipe same-browser. Login role bersifat demo dan belum menggunakan autentikasi produksi.

## Struktur proyek

```text
GreenTrash/
├── landing-page/          # Astro landing page + copy deployable dashboard
│   ├── public/dashboard/  # Versi dashboard yang ikut ter-deploy
│   ├── public/images/     # Logo, background, dan aset publik
│   └── src/               # Komponen, data konten, halaman, dan style
├── dashboard-template/    # Sumber dashboard Spark Admin
├── prototype/             # Prototype HTML awal + coverreadme.webp
├── vercel.json            # Konfigurasi build Vercel
└── README.md              # Dokumentasi utama repository
```

## Quick start

### Landing page

Butuh Node.js 20.19+ atau 22.12+ dan pnpm.

```bash
pnpm --dir landing-page install
pnpm --dir landing-page dev
```

Buka `http://localhost:4321` untuk development.

Build dan preview production:

```bash
pnpm --dir landing-page build
pnpm --dir landing-page preview
```

### Prototype lama

Buka file berikut langsung di browser untuk melihat prototype awal:

```text
prototype/login.html
```

Prototype ini disimpan sebagai referensi. Landing page Vercel dibangun dari folder `landing-page/`, bukan dari `prototype/`.

## Deployment

Root `vercel.json` sudah dikonfigurasi untuk:

1. Install dependency dengan `npx --yes pnpm@10 --dir landing-page install --frozen-lockfile`
2. Build project Astro dengan `npx --yes pnpm@10 --dir landing-page run build`
3. Serve hasil build dari `landing-page/dist/`

Jadi domain Vercel akan menampilkan landing page di path `/`.

## Panduan edit cepat

- **Konten landing page:** `landing-page/src/data/site.ts`
- **Komponen section:** `landing-page/src/components/`
- **Style/theme:** `landing-page/src/styles/global.css`
- **Dashboard source:** `dashboard-template/`
- **Dashboard deployable copy:** `landing-page/public/dashboard/`
- **Aset publik landing page:** `landing-page/public/images/`
- **Foto landing page:** `landing-page/src/assets/photos/`

Jika mengubah dashboard, sinkronkan perubahan dari `dashboard-template/` ke `landing-page/public/dashboard/` karena keduanya dipakai bersama oleh prototype.

## Tech stack

- [Astro](https://astro.build) — static site generation
- [Tailwind CSS](https://tailwindcss.com) — styling
- [Hummingbird UI](https://hummingbirdui.com) — komponen UI
- [Bootstrap](https://getbootstrap.com) + Spark Admin — dashboard template
- Vanilla JavaScript + `localStorage` — prototype interactivity

## Lisensi

Proyek ini menggunakan template dan aset pihak ketiga sesuai lisensi masing-masing. Detail atribusi template tersedia di `landing-page/README.md` dan `dashboard-template/README.md`.

import type { ImageMetadata } from 'astro';
import type { IconName } from './icons';
import case1 from '../assets/photos/stepnasabah5.webp';
import case3 from '../assets/photos/stepnasabah3.webp';
import case4 from '../assets/photos/stepnasabah2.webp';
import case5 from '../assets/photos/stepnasabah1.webp';
import case6 from '../assets/photos/stepnasabah4.webp';
import collectorTeam from '../assets/photos/steppengepul1.webp';
import collectorConfirmation from '../assets/photos/steppengepul2.webp';
import collectorPickup from '../assets/photos/steppengepul3.webp';
import adminRequests from '../assets/photos/stepadmin1.webp';
import adminMembers from '../assets/photos/stepadmin2.webp';
import adminTransactions from '../assets/photos/stepadmin3.webp';
import benefit1 from '../assets/photos/manfaat1.webp';
import benefit2 from '../assets/photos/manfaat2.webp';
import benefit3 from '../assets/photos/manfaat3.webp';

export const site = {
  name: 'GreenTrash',
  title: 'GreenTrash – Bank Sampah Digital',
  description:
    'Ajukan setoran sampah, timbang bersama pengepul, dan terima saldo setelah admin mengonfirmasi sampah di gudang.',
};

export type NavLink = { label: string; href: string; icon: IconName; desc: string };
export type NavItem = {
  label: string;
  href: string;
  children?: NavLink[];
  promo?: { title: string; text: string; href: string };
};

export const nav: NavItem[] = [
  {
    label: 'Layanan',
    href: '#services',
    children: [
      { label: 'Setor sampah', href: '#work', icon: 'route', desc: 'Cek harga, ajukan setoran, dan pilih jadwal' },
      { label: 'Untuk nasabah', href: '#faq', icon: 'users', desc: 'Ajukan setoran dan hadir saat penimbangan' },
      {
        label: 'Untuk pengepul',
        href: '#services',
        icon: 'users',
        desc: 'Jemput, timbang bersama nasabah, lalu setor ke gudang',
      },
      { label: 'Untuk admin', href: '#work', icon: 'users', desc: 'Verifikasi pengajuan dan konfirmasi setoran di gudang' },
      { label: 'Panduan memilah', href: '#blog', icon: 'book-open', desc: 'Mulai dari sampah yang terpilah' },
    ],
    promo: { title: 'Sampahmu punya nilai', text: 'Mulai kelola dari rumah dengan GreenTrash', href: '#about' },
  },
  {
    label: 'Tentang',
    href: '#about',
    children: [
      {
        label: 'Tentang GreenTrash',
        href: '#about',
        icon: 'users',
        desc: 'Bank sampah digital untuk nasabah, pengepul, dan admin',
      },
      { label: 'Cara kerja', href: '#work', icon: 'route', desc: 'Dari pengajuan hingga saldo dapat ditarik' },
      { label: 'Prinsip GreenTrash', href: '#testimonials', icon: 'message-square-quote', desc: 'Pengelolaan sampah yang lebih praktis' },
    ],
  },
  {
    label: 'Cara Kerja',
    href: '#work',
    children: [
      { label: 'Cek harga & ajukan', href: '#work', icon: 'search', desc: 'Pilih kategori dan isi detail setoran' },
      {
        label: 'Timbang & konfirmasi PIN',
        href: '#work',
        icon: 'mouse-pointer-click',
        desc: 'Nasabah hadir dan menyetujui berat aktual',
      },
      { label: 'Konfirmasi gudang', href: '#work', icon: 'users', desc: 'Admin mengonfirmasi sebelum saldo masuk' },
    ],
    promo: {
      title: 'Dari setoran ke saldo',
      text: 'Nasabah, pengepul, dan admin menjalankan satu alur yang transparan',
      href: '#work',
    },
  },
  {
    label: 'Panduan',
    href: '#blog',
    children: [
      { label: 'Panduan nasabah', href: '#blog', icon: 'book-open', desc: 'Persiapkan sampah untuk dijemput' },
      { label: 'Pertanyaan umum', href: '#faq', icon: 'circle-help', desc: 'Kenali layanan GreenTrash' },
    ],
  },
  { label: 'Kontak', href: '#contact' },
];

export type Case = {
  title: string;
  label: string;
  category: string;
  image: ImageMetadata | string;
};

export const cases: Case[] = [
  {
    title: 'Login, cek harga, dan pilih kategori sampah',
    label: 'Langkah 01 · Nasabah',
    category: 'nasabah',
    image: case4,
  },
  {
    title: 'Isi estimasi berat (opsional) dan unggah foto',
    label: 'Langkah 02 · Nasabah',
    category: 'nasabah',
    image: case5,
  },
  {
    title: 'Masukkan alamat dan jadwal, lalu kirim pengajuan',
    label: 'Langkah 03 · Nasabah',
    category: 'nasabah',
    image: case3,
  },
  {
    title: 'Konfirmasi wajib hadir saat penimbangan',
    label: 'Langkah 04 · Nasabah',
    category: 'nasabah',
    image: case6,
  },
  {
    title: 'Simpan kode booking dan PIN rahasia 4 digit',
    label: 'Langkah 05 · Nasabah',
    category: 'nasabah',
    image: case1,
  },
  {
    title: 'Terima tugas dan alamat dari Admin',
    label: 'Langkah 01 · Pengepul',
    category: 'pengepul',
    image: collectorTeam,
  },
  {
    title: 'Datang sesuai jadwal, nasabah wajib hadir',
    label: 'Langkah 02 · Pengepul',
    category: 'pengepul',
    image: collectorConfirmation,
  },
  {
    title: 'Timbang per kategori, input berat, validasi PIN',
    label: 'Langkah 03 · Pengepul',
    category: 'pengepul',
    image: collectorPickup,
  },
  {
    title: 'Verifikasi foto dan lokasi, tolak atau setujui',
    label: 'Langkah 01 · Admin',
    category: 'admin',
    image: adminRequests,
  },
  {
    title: 'Tugaskan pengepul aktif untuk pengajuan',
    label: 'Langkah 02 · Admin',
    category: 'admin',
    image: adminMembers,
  },
  {
    title: 'Cek setoran di gudang, konfirmasi, lalu saldo masuk',
    label: 'Langkah 03 · Admin',
    category: 'admin',
    image: adminTransactions,
  },
  {
    title: 'Mulai dari rumah',
    label: 'Manfaat memilah',
    category: 'manfaat',
    image: benefit1,
  },
  {
    title: 'Saldo bertambah setelah setoran diterima di gudang',
    label: 'Manfaat GreenTrash',
    category: 'manfaat',
    image: benefit2,
  },
  {
    title: 'Sampah terpilah lebih mudah dikelola',
    label: 'Manfaat memilah',
    category: 'manfaat',
    image: benefit3,
  },
];

export const categories = [
  { id: 'nasabah', label: 'Nasabah', count: cases.filter((item) => item.category === 'nasabah').length },
  { id: 'pengepul', label: 'Pengepul', count: cases.filter((item) => item.category === 'pengepul').length },
  { id: 'admin', label: 'Admin', count: cases.filter((item) => item.category === 'admin').length },
  { id: 'manfaat', label: 'Manfaat', count: cases.filter((item) => item.category === 'manfaat').length },
];

export const testimonials = [
  {
    quote: 'Nasabah mengecek harga, memilih jenis sampah, lalu menentukan alamat dan jadwal penjemputan.',
    name: 'Ajukan setoran dengan jelas',
    role: 'Sertakan foto dan estimasi berat jika sudah diketahui.',
  },
  {
    quote: 'Nasabah wajib hadir saat pengepul menimbang dan menyetujui berat dengan PIN rahasia.',
    name: 'Penimbangan transparan',
    role: 'Berat aktual dan nilai setoran dicek bersama sebelum sampah diangkut.',
  },
  {
    quote: 'Memilah sampah dari rumah adalah langkah kecil menuju lingkungan yang lebih bersih.',
    name: 'Mulai dari kebiasaan',
    role: 'Pilah sampah sebelum mengajukan penjemputan.',
  },
];

export const faqs = [
  {
    q: 'Apa yang perlu disiapkan untuk mengajukan setoran?',
    a: 'Login dan cek harga terbaru, pilih kategori sampah, lalu isi estimasi berat (opsional), foto, alamat, dan jadwal penjemputan. Konfirmasi bahwa kamu akan hadir saat penimbangan. Setelah pengajuan dikirim, sistem membuat kode booking dan PIN rahasia 4 digit.',
  },
  {
    q: 'Kenapa nasabah wajib hadir saat penimbangan?',
    a: 'Pengepul menimbang setiap kategori dan memasukkan berat aktual di hadapan nasabah; sistem menghitung nilai setoran. Jika nasabah tidak ada atau tidak setuju, transaksi dapat dibatalkan dengan bukti lokasi. Jika setuju, nasabah memberikan PIN untuk konfirmasi.',
  },
  {
    q: 'Bagaimana prosesnya sampai saldo masuk?',
    a: 'Admin memeriksa foto dan lokasi, lalu menolak pengajuan yang tidak layak dengan alasan atau menugaskan pengepul aktif. Setelah penimbangan dan konfirmasi PIN, sampah dibawa ke gudang. Saldo masuk saat admin mencocokkan setoran dan mengonfirmasi penerimaan.',
  },
  {
    q: 'Bagaimana cara menarik saldo?',
    a: 'Ajukan penarikan melalui menu saldo dengan mengisi nominal dan memilih transfer bank, e-wallet, atau ambil tunai. Admin memproses pembayaran dan mengunggah bukti; saldo dipotong setelah penarikan berhasil.',
  },
];

export const posts = [
  {
    title: 'Panduan mengajukan setoran',
    excerpt:
      'Cek harga, pilih kategori, unggah foto, atur jadwal, dan pastikan kamu siap hadir saat penimbangan.',
    color: 'bg-info',
    readTime: 'Panduan nasabah',
  },
  {
    title: 'Penimbangan dan konfirmasi PIN',
    excerpt:
      'Pengepul mencatat berat aktual per kategori. Nasabah memeriksa hasilnya dan mengonfirmasi dengan PIN sebelum sampah diangkut.',
    color: 'bg-danger',
    readTime: 'Alur layanan',
  },
  {
    title: 'Dari gudang sampai saldo cair',
    excerpt:
      'Admin mencocokkan setoran di gudang, mengonfirmasi saldo, lalu memproses penarikan yang diajukan nasabah.',
    color: 'bg-secondary',
    readTime: 'Panduan admin',
  },
];

export const footer = {
  about:
    'GreenTrash menghubungkan proses pengajuan, penjemputan, penimbangan, konfirmasi gudang, hingga pencairan saldo.',
  social: [],
  columns: [
    {
      title: 'Jelajahi',
      links: [
        { label: 'Tentang GreenTrash', href: '#about' },
        { label: 'Cara kerja', href: '#work' },
        { label: 'Layanan', href: '#services' },
        { label: 'Pertanyaan umum', href: '#faq' },
        { label: 'Kontak', href: '#contact' },
      ],
    },
    {
      title: 'Peran',
      links: [
        { label: 'Nasabah', href: '#faq' },
        { label: 'Pengepul', href: '#services' },
        { label: 'Admin', href: '#work' },
        { label: 'Pemilahan sampah', href: '#blog' },
        { label: 'Penjemputan', href: '#work' },
      ],
    },
    {
      title: 'Panduan',
      links: [
        { label: 'Cara memilah sampah', href: '#blog' },
        { label: 'Ajukan penjemputan', href: '#work' },
        { label: 'Ketentuan layanan', href: '#faq' },
      ],
    },
  ],
  contact: [
    { icon: 'circle-help', label: 'Cek harga sampah, jadwal penjemputan, dan metode penarikan saldo yang tersedia.' },
  ],
} as const;


// Budget Rumah — data layer: categories, the monthly plan, example
// transactions for an Indonesian household, savings goals and saving tips.
// All figures are in Rupiah. Nothing here is fetched: it is all local.

export const CATEGORIES = [
  { id: "makan", name: "Makan", color: "#d96c3f" },
  { id: "transportasi", name: "Transportasi", color: "#4a90d9" },
  { id: "rumah", name: "Rumah", color: "#7a6cc9" },
  { id: "pendidikan", name: "Pendidikan", color: "#2f9e6e" },
  { id: "kesehatan", name: "Kesehatan", color: "#d94a7a" },
  { id: "hiburan", name: "Hiburan", color: "#d9a03c" },
  { id: "tabungan", name: "Tabungan", color: "#1f6b4a" },
  { id: "darurat", name: "Dana Darurat", color: "#5b8a72" },
];

export const MONTHS = [
  { id: "2026-09", label: "September 2026" },
  { id: "2026-10", label: "Oktober 2026" },
  { id: "2026-11", label: "November 2026" },
];

export const MONTHLY_INCOME = 7500000;

// The monthly plan: every rupiah of the salary has a job.
export const DEFAULT_BUDGETS = {
  makan: 2500000,
  transportasi: 800000,
  rumah: 1500000,
  pendidikan: 700000,
  kesehatan: 400000,
  hiburan: 300000,
  tabungan: 1000000,
  darurat: 300000,
};

// Example transactions. One household, three months, real-life spending.
// type: "in" for income, "out" for spending.
export const SEED_TRANSACTIONS = [
  // ---- November 2026 ----
  { id: "t-nov-01", date: "2026-11-01", type: "in", category: null, note: "Gaji bulanan", amount: 7500000 },
  { id: "t-nov-02", date: "2026-11-01", type: "out", category: "pendidikan", note: "SPP sekolah anak", amount: 500000 },
  { id: "t-nov-03", date: "2026-11-01", type: "out", category: "tabungan", note: "Transfer ke tabungan", amount: 1000000 },
  { id: "t-nov-04", date: "2026-11-01", type: "out", category: "darurat", note: "Transfer ke dana darurat", amount: 300000 },
  { id: "t-nov-05", date: "2026-11-02", type: "out", category: "makan", note: "Belanja pasar minggu 1", amount: 425000 },
  { id: "t-nov-06", date: "2026-11-02", type: "out", category: "hiburan", note: "Langganan streaming", amount: 149000 },
  { id: "t-nov-07", date: "2026-11-03", type: "out", category: "transportasi", note: "Bensin motor", amount: 120000 },
  { id: "t-nov-08", date: "2026-11-04", type: "out", category: "rumah", note: "Listrik PLN", amount: 425000 },
  { id: "t-nov-09", date: "2026-11-05", type: "out", category: "makan", note: "Beras 10 kg + minyak goreng", amount: 185000 },
  { id: "t-nov-10", date: "2026-11-06", type: "out", category: "rumah", note: "Air PDAM", amount: 115000 },
  { id: "t-nov-11", date: "2026-11-07", type: "out", category: "kesehatan", note: "Obat flu + vitamin", amount: 135000 },
  { id: "t-nov-12", date: "2026-11-08", type: "out", category: "makan", note: "Belanja pasar minggu 2", amount: 410000 },
  { id: "t-nov-13", date: "2026-11-09", type: "out", category: "rumah", note: "Internet + TV kabel", amount: 350000 },
  { id: "t-nov-14", date: "2026-11-10", type: "out", category: "transportasi", note: "Bensin motor", amount: 110000 },
  { id: "t-nov-15", date: "2026-11-11", type: "out", category: "pendidikan", note: "Buku + alat tulis anak", amount: 145000 },
  { id: "t-nov-16", date: "2026-11-12", type: "out", category: "makan", note: "Ayam + telur + sayur", amount: 165000 },
  { id: "t-nov-17", date: "2026-11-13", type: "out", category: "hiburan", note: "Nonton bioskop sekeluarga", amount: 180000 },
  { id: "t-nov-18", date: "2026-11-14", type: "out", category: "transportasi", note: "Ojek online ke kantor", amount: 85000 },
  { id: "t-nov-19", date: "2026-11-15", type: "out", category: "makan", note: "Belanja pasar minggu 3", amount: 395000 },
  { id: "t-nov-20", date: "2026-11-16", type: "out", category: "rumah", note: "Iuran kebersihan + keamanan", amount: 150000 },
  { id: "t-nov-21", date: "2026-11-17", type: "out", category: "transportasi", note: "Bensin motor", amount: 115000 },
  { id: "t-nov-22", date: "2026-11-18", type: "out", category: "kesehatan", note: "Periksa dokter anak", amount: 200000 },
  { id: "t-nov-23", date: "2026-11-19", type: "out", category: "makan", note: "Makan siang kantor (4x)", amount: 140000 },
  { id: "t-nov-24", date: "2026-11-20", type: "out", category: "rumah", note: "Perbaikan keran bocor", amount: 180000 },
  { id: "t-nov-25", date: "2026-11-21", type: "out", category: "transportasi", note: "Parkir + tol", amount: 95000 },
  { id: "t-nov-26", date: "2026-11-21", type: "out", category: "hiburan", note: "Jajan akhir pekan", amount: 95000 },
  { id: "t-nov-27", date: "2026-11-22", type: "out", category: "makan", note: "Belanja pasar minggu 4", amount: 380000 },
  { id: "t-nov-28", date: "2026-11-23", type: "out", category: "rumah", note: "Pulsa + kuota internet", amount: 120000 },
  { id: "t-nov-29", date: "2026-11-24", type: "out", category: "transportasi", note: "Bensin motor", amount: 110000 },
  { id: "t-nov-30", date: "2026-11-25", type: "out", category: "makan", note: "Gas LPG + bumbu dapur", amount: 95000 },
  { id: "t-nov-31", date: "2026-11-26", type: "out", category: "transportasi", note: "Ojek online", amount: 75000 },
  { id: "t-nov-32", date: "2026-11-27", type: "out", category: "makan", note: "Buah + susu anak", amount: 120000 },
  // ---- Oktober 2026 ----
  { id: "t-okt-01", date: "2026-10-01", type: "in", category: null, note: "Gaji bulanan", amount: 7500000 },
  { id: "t-okt-02", date: "2026-10-01", type: "out", category: "pendidikan", note: "SPP sekolah anak", amount: 500000 },
  { id: "t-okt-03", date: "2026-10-01", type: "out", category: "tabungan", note: "Transfer ke tabungan", amount: 1000000 },
  { id: "t-okt-04", date: "2026-10-01", type: "out", category: "darurat", note: "Transfer ke dana darurat", amount: 300000 },
  { id: "t-okt-05", date: "2026-10-03", type: "out", category: "makan", note: "Belanja pasar minggu 1", amount: 430000 },
  { id: "t-okt-06", date: "2026-10-05", type: "out", category: "rumah", note: "Listrik PLN", amount: 410000 },
  { id: "t-okt-07", date: "2026-10-08", type: "out", category: "transportasi", note: "Bensin motor (2x)", amount: 210000 },
  { id: "t-okt-08", date: "2026-10-10", type: "out", category: "makan", note: "Belanja pasar minggu 2", amount: 395000 },
  { id: "t-okt-09", date: "2026-10-12", type: "out", category: "kesehatan", note: "Obat + vitamin", amount: 120000 },
  { id: "t-okt-10", date: "2026-10-15", type: "out", category: "makan", note: "Belanja pasar minggu 3 + beras", amount: 520000 },
  { id: "t-okt-11", date: "2026-10-17", type: "out", category: "rumah", note: "Internet + TV kabel", amount: 350000 },
  { id: "t-okt-12", date: "2026-10-19", type: "out", category: "transportasi", note: "Bensin + parkir", amount: 185000 },
  { id: "t-okt-13", date: "2026-10-21", type: "out", category: "hiburan", note: "Langganan streaming + jajan", amount: 215000 },
  { id: "t-okt-14", date: "2026-10-24", type: "out", category: "makan", note: "Belanja pasar minggu 4", amount: 375000 },
  { id: "t-okt-15", date: "2026-10-26", type: "out", category: "rumah", note: "Air PDAM + iuran RT", amount: 260000 },
  { id: "t-okt-16", date: "2026-10-28", type: "out", category: "pendidikan", note: "Les tambahan anak", amount: 120000 },
  // ---- September 2026 ----
  { id: "t-sep-01", date: "2026-09-01", type: "in", category: null, note: "Gaji bulanan", amount: 7500000 },
  { id: "t-sep-02", date: "2026-09-01", type: "out", category: "pendidikan", note: "SPP sekolah anak", amount: 500000 },
  { id: "t-sep-03", date: "2026-09-01", type: "out", category: "tabungan", note: "Transfer ke tabungan", amount: 1000000 },
  { id: "t-sep-04", date: "2026-09-01", type: "out", category: "darurat", note: "Transfer ke dana darurat", amount: 300000 },
  { id: "t-sep-05", date: "2026-09-05", type: "out", category: "makan", note: "Belanja pasar minggu 1", amount: 415000 },
  { id: "t-sep-06", date: "2026-09-06", type: "out", category: "rumah", note: "Listrik PLN", amount: 398000 },
  { id: "t-sep-07", date: "2026-09-12", type: "out", category: "makan", note: "Belanja pasar minggu 2", amount: 388000 },
  { id: "t-sep-08", date: "2026-09-15", type: "out", category: "transportasi", note: "Bensin motor (2x)", amount: 205000 },
  { id: "t-sep-09", date: "2026-09-19", type: "out", category: "makan", note: "Belanja pasar minggu 3 + beras", amount: 505000 },
  { id: "t-sep-10", date: "2026-09-22", type: "out", category: "kesehatan", note: "Periksa gigi anak", amount: 175000 },
  { id: "t-sep-11", date: "2026-09-26", type: "out", category: "makan", note: "Belanja pasar minggu 4", amount: 362000 },
  { id: "t-sep-12", date: "2026-09-28", type: "out", category: "rumah", note: "Internet + air PDAM", amount: 462000 },
];

export const SEED_GOALS = [
  {
    id: "g-haji",
    name: "Dana Haji",
    note: "Target berangkat 2032 — setoran awal + cicilan bulanan",
    target: 60000000,
    saved: 12500000,
  },
  {
    id: "g-darurat",
    name: "Dana Darurat",
    note: "Cadangan 2 bulan pengeluaran, untuk keadaan tak terduga",
    target: 15000000,
    saved: 6000000,
  },
  {
    id: "g-laptop",
    name: "Laptop Anak",
    note: "Untuk belajar online dan tugas sekolah",
    target: 8000000,
    saved: 2400000,
  },
];

// Practical tips for surviving rising prices.
export const TIPS = [
  {
    title: "Masak di rumah",
    body: "Masak sendiri bisa memangkas biaya makan sampai 40% dibanding jajan di luar.",
  },
  {
    title: "Belanja ke pasar tradisional",
    body: "Sayur dan lauk di pasar pagi biasanya 20-30% lebih murah dari supermarket.",
  },
  {
    title: "Bandingkan harga sebelum beli",
    body: "Cek dua atau tiga tempat sebelum membeli barang besar — selisihnya bisa ratusan ribu rupiah.",
  },
  {
    title: "Pangkas langganan yang jarang dipakai",
    body: "Satu langganan tak terpakai sama dengan Rp150 ribu per bulan terbuang.",
  },
  {
    title: "Bawa bekal ke kantor",
    body: "Bekal lima hari seminggu bisa menghemat sampai Rp500 ribu sebulan.",
  },
  {
    title: "Beli kebutuhan pokok dalam jumlah besar",
    body: "Beras, minyak, dan gula lebih murah dalam kemasan besar saat ada promo.",
  },
  {
    title: "Naik angkutan umum atau berbagi tumpangan",
    body: "Angkutan umum tiga kali seminggu bisa memotong biaya bensin sampai Rp200 ribu sebulan.",
  },
  {
    title: "Sisihkan tabungan begitu gajian masuk",
    body: "Pindahkan 10-15% gaji ke tabungan begitu gajian masuk, sebelum habis untuk hal lain.",
  },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null;
}

export function monthLabel(monthId) {
  const m = MONTHS.find((x) => x.id === monthId);
  return m ? m.label : monthId;
}

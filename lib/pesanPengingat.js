// Templat pesan pribadi dari admin kepada peserta yang kurang aktif.
// Murni teks (tanpa akses server) agar bisa dipakai di halaman admin maupun di komponen klien.
export const ALASAN = {
  login: "Jarang masuk",
  hadir: "Kehadiran rendah",
  kuis: "Jarang mengerjakan kuis",
};

export const PANGGILAN = ["Akhi", "Ukhti", "Mas", "Mbak", "Bapak", "Ibu"];

export function sapaan(jk, pilihan = "") {
  if (PANGGILAN.includes(pilihan)) return pilihan;
  return jk === "Akhwat" ? "Ukhti" : jk === "Ikhwan" ? "Akhi" : "Saudara/i";
}

const lamaLogin = (p) => (p.hariLogin == null ? "belum pernah masuk ke website KB-UMM" : `sudah ${p.hariLogin} hari belum masuk ke website KB-UMM`);

// p: { nama, jk, alasan: ["login","hadir","kuis"], hariLogin, persen, hadir, total, kuisSelesai, kuisTerbit }
export function susunPesanPengingat(p, situs = "") {
  const nama = String(p.nama || "").trim();
  const kalimat = [];
  if (p.alasan.includes("login")) kalimat.push(`kami melihat Anda ${lamaLogin(p)}`);
  if (p.alasan.includes("hadir")) kalimat.push(`kehadiran Anda baru ${p.persen}% (${p.hadir} dari ${p.total} pertemuan)`);
  if (p.alasan.includes("kuis")) kalimat.push(`kuis yang sudah dikerjakan baru ${p.kuisSelesai} dari ${p.kuisTerbit}`);
  const gabung = kalimat.length > 1 ? `${kalimat.slice(0, -1).join(", ")}, dan ${kalimat[kalimat.length - 1]}` : kalimat[0] || "kami merindukan kehadiran Anda";
  const awal = gabung.charAt(0).toUpperCase() + gabung.slice(1);

  const out = [
    "Bismillahirrahmanirrahim.",
    `Assalamu'alaikum warahmatullahi wabarakatuh, ${sapaan(p.jk, p.panggilan)} ${nama}.`,
    "",
    "Semoga Allah senantiasa menjaga Anda dan keluarga dalam kesehatan, keselamatan, dan kelapangan. Bagaimana kabarnya hari ini?",
    "",
    `Kami dari tim KB-UMM merindukan Anda di kelas. ${awal}. Kami menyampaikannya bukan untuk menyalahkan, tetapi karena kami peduli dan ingin Anda tetap bersama kami dalam menuntut ilmu.`,
    "",
    "Kami memahami setiap kita punya kesibukan dan ujian masing-masing. Jika ada kendala (waktu, sinyal, cara memakai website, lupa password, atau hal lain), silakan sampaikan kepada kami. Insya Allah kami bantu semampu kami.",
    "",
    "Rasulullah ﷺ bersabda, amalan yang paling dicintai Allah adalah yang terus-menerus walaupun sedikit (HR. Bukhari dan Muslim). Tidak mengapa pelan-pelan, yang penting kembali melangkah. Semoga Allah memudahkan dan meneguhkan kita di atas jalan ilmu.",
  ];
  if (situs) out.push("", `Kapan pun Anda siap, kelas menunggu di sini:\n${situs}`);
  out.push("", "Jazakumullahu khairan atas kesabaran dan perhatian Anda. Wassalamu'alaikum warahmatullahi wabarakatuh.", "", "Admin KB-UMM · Rumah Dakwah Malang & Pesantren Online");
  return out.join("\n");
}

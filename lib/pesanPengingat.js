// Templat pesan pribadi dari admin kepada peserta yang kurang aktif.
// Murni teks (tanpa akses server) agar bisa dipakai di halaman admin maupun di komponen klien.
export const ALASAN = {
  hadir: "Kehadiran rendah",
  kuis: "Jarang mengerjakan kuis",
};

export const PANGGILAN = ["Akhi", "Ukhti", "Mas", "Mbak", "Bapak", "Ibu"];

export function sapaan(jk, pilihan = "") {
  if (PANGGILAN.includes(pilihan)) return pilihan;
  return jk === "Akhwat" ? "Ukhti" : jk === "Ikhwan" ? "Akhi" : "Saudara/i";
}


// p: { nama, jk, panggilan, alasan: ["hadir","kuis"], hadir, total, kuisSelesai, kuisTerbit }
// Data keaktifan (hari login, persen hadir, dst.) tampil di kartu admin, bukan di pesan, agar pesan terasa hangat dan tidak menghakimi.
export function susunPesanPengingat(p, situs = "") {
  const pg = sapaan(p.jk, p.panggilan);
  const nama = `${pg} ${String(p.nama || "").trim()}`.trim();
  const pernahHadir = (p.hadir || 0) > 0;
  const hanyaKuis = p.alasan.length === 1 && p.alasan[0] === "kuis";
  const senang = pernahHadir ? `${nama} sudah sempat mengikuti pertemuan kelas` : `${nama} sudah bergabung bersama kami`;
  const data = [];
  if (p.alasan.includes("hadir")) data.push(`kehadiran ${pg} baru ${p.hadir} dari ${p.total} pertemuan`);
  if (p.alasan.includes("kuis")) data.push(`kuis yang sudah dikerjakan baru ${p.kuisSelesai} dari ${p.kuisTerbit}`);
  const kalimatData = data.length ? ` Kami melihat ${data.join(" dan ")}, dan kami ingin ${pg} tetap bersama kami.` : "";
  const lanjut = hanyaKuis
    ? "bisa melanjutkan belajar dengan mengerjakan satu kuis terlebih dahulu, sesuai waktu yang tersedia"
    : "bisa melanjutkan belajar dari satu materi atau satu kuis terlebih dahulu, sesuai waktu yang tersedia";
  const out = [
    "Bismillahirrahmanirrahim.",
    "",
    `Assalamu’alaikum warahmatullahi wabarakatuh, ${nama}.`,
    "",
    `Apa kabar, ${nama}? Semoga Allah senantiasa menjaga ${pg} dan keluarga serta memudahkan segala urusan.`,
    "",
    `Kami dari tim KBA-UMM (Kuliah Bahasa Arab Untuk Meraih Mahabatullah) ingin menyapa. Kami senang ${senang}.${kalimatData} Jika ada waktu luang, ${pg} ${lanjut}.`,
    "",
    `Jika ada kendala untuk mengikuti kelas atau masuk ke website, silakan kabari kami, ya, ${pg}. Insya Allah kami siap membantu.`,
    "",
    "Rasulullah ﷺ bersabda bahwa amalan yang paling dicintai Allah adalah yang dilakukan secara rutin meskipun sedikit. (HR. Bukhari dan Muslim)",
    "",
    "Semoga Allah memudahkan langkah kita dalam menuntut ilmu dan memberkahi setiap waktu yang kita luangkan untuk belajar.",
  ];
  if (situs) out.push("", `Materi dan kuis dapat diakses melalui website kelas KB-UMM:\n${situs}`);
  out.push("", `Jazakallahu khairan, ${nama}. Semoga kita bisa belajar bersama lagi.`, "", "Wassalamu’alaikum warahmatullahi wabarakatuh.", "", "Admin KB-UMM", "Rumah Dakwah Malang & Pesantren Online");
  return out.join("\n");
}

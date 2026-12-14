"use client";
import { useRef, useState } from "react";
import { idYouTube } from "@/lib/youtube";

const CONTOH = `01:40 — Pembukaan kelas, salam, dan doa pembuka
04:48 — Faedah dan nasihat belajar
09:38 — Praktik mencari isim dalam Al-Qur'an
20:09 — Pembahasan tanda isim dan mudhaf mudhaf ilaih
32:28 — Menghafal dhomir orang ketiga
55:55 — Murajaah bersama dan doa penutup
`;
const PERMINTAAN = `Buatkan pembagian waktu (timestamp) untuk video ini berdasarkan pembahasannya. Tulis satu baris satu pembahasan dengan format persis seperti contoh berikut, tanpa kalimat pembuka dan tanpa penjelasan lain:

${CONTOH}
Gunakan menit:detik (atau jam:menit:detik bila lebih dari satu jam), urut dari awal video, dan judul pembahasan singkat dalam bahasa Indonesia.`;

async function salin(teks) {
  try { await navigator.clipboard.writeText(teks); return true; } catch {}
  try {
    const t = document.createElement("textarea"); t.value = teks; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select(); const ok = document.execCommand("copy"); t.remove(); if (ok) return true;
  } catch {}
  window.prompt("Salin teks ini:", teks); return false;
}

// Dua tombol: (1) Salin link video + format permintaan, (2) Buka Gemini (isi yang sama ikut tersalin), lalu tinggal Tempel.
export default function SalinFormatBab({ idVideo }) {
  const akar = useRef(null);
  const [pesan, setPesan] = useState(null);
  const susun = () => {
    const form = akar.current?.closest("form");
    const id = idYouTube(idVideo || form?.querySelector('input[name="link"]')?.value || "");
    return { id, teks: id ? `Video: https://www.youtube.com/watch?v=${id}\n\n${PERMINTAAN}` : PERMINTAAN };
  };
  const tandai = (id, buka) => setPesan(id
    ? { ok: buka ? "Link video dan format sudah tersalin, Gemini terbuka di tab baru. Di Gemini cukup Tempel lalu kirim." : "Link video dan format sudah tersalin. Buka Gemini lalu Tempel." }
    : { galat: "Format tersalin, tetapi link YouTube belum terisi. Isi dulu kolom tautan, lalu tekan tombol lagi supaya link ikut tersalin." });
  const klikSalin = async () => { const { id, teks } = susun(); await salin(teks); tandai(id, false); };
  const klikGemini = () => {
    const { id, teks } = susun();
    if (id) window.open("https://gemini.google.com/app", "_blank", "noopener"); // dibuka dulu agar tidak diblokir peramban
    salin(teks).then(() => tandai(id, true));
  };
  return (
    <div ref={akar} className="rounded-2xl bg-hijau-muda/60 p-3">
      <p className="mb-2 text-sm font-medium text-hijau-tua">Buat daftar menit dengan Gemini</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={klikSalin} className="min-h-[48px] rounded-full border-2 border-kuning bg-kuning/30 px-4 text-sm font-semibold text-hijau-tua hover:bg-kuning/50">1. Salin link dan format</button>
        <button type="button" onClick={klikGemini} className="min-h-[48px] rounded-full bg-hijau px-4 text-sm font-semibold text-white hover:bg-hijau-tua">2. Buka Gemini</button>
      </div>
      {pesan?.galat && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{pesan.galat}</p>}
      {pesan?.ok && <p role="status" className="mt-2 rounded-xl bg-white px-3 py-2 text-sm text-hijau-tua">{pesan.ok}</p>}
      <p className="mt-2 text-xs leading-relaxed text-tinta/65">Di Gemini: Tempel, kirim, lalu salin jawabannya dan tempel di kolom daftar menit di bawah. Format baris: <span className="font-mono">menit — pembahasan</span>, contoh <span className="font-mono">04:48 — Faedah dan nasihat belajar</span>. Video harus berstatus Publik atau Tidak Publik.</p>
    </div>
  );
}

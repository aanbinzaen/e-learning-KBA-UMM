"use client";
import { useRef, useState, useTransition } from "react";
import { buatDaftarMenit } from "@/app/guru/actions";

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

// Tombol bantu: admin/pengajar tinggal salin contoh format atau permintaan siap tempel untuk AI (ChatGPT, Gemini, dll.).
export default function SalinFormatBab({ idVideo }) {
  const [tanda, setTanda] = useState("");
  const [proses, mulai] = useTransition();
  const [pesan, setPesan] = useState(null);
  const akar = useRef(null);
  const otomatis = () => {
    const form = akar.current?.closest("form");
    const kolom = form?.querySelector('textarea[name="bab"]');
    const link = idVideo || form?.querySelector('input[name="link"]')?.value || "";
    if (!kolom) return;
    if (kolom.value.trim() && !window.confirm("Daftar menit yang sudah ada akan diganti hasil AI. Lanjutkan?")) return;
    setPesan(null);
    mulai(async () => {
      const h = await buatDaftarMenit(link);
      if (h?.galat) { setPesan({ galat: h.galat }); return; }
      const atur = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      atur.call(kolom, h.teks); kolom.dispatchEvent(new Event("input", { bubbles: true }));
      setPesan({ ok: `${h.jumlah} pembahasan dibuat. Baca dan perbaiki dulu bila perlu, lalu tekan Simpan.` });
    });
  };
  const ketuk = async (kunci, teks) => { await salin(teks); setTanda(kunci); setTimeout(() => setTanda(""), 2500); };
  return (
    <div ref={akar} className="rounded-2xl bg-hijau-muda/60 p-3">
      <p className="mb-2 text-sm font-medium text-hijau-tua">Bingung menulisnya? Salin format lalu isi.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => ketuk("f", CONTOH)} className="min-h-[44px] rounded-full border-2 border-hijau/30 bg-white px-4 text-sm font-medium text-hijau hover:bg-hijau-muda">{tanda === "f" ? "Format tersalin" : "Salin contoh format"}</button>
        <button type="button" onClick={() => ketuk("p", PERMINTAAN)} className="min-h-[44px] rounded-full border-2 border-kuning bg-kuning/30 px-4 text-sm font-medium text-hijau-tua hover:bg-kuning/50">{tanda === "p" ? "Permintaan tersalin" : "Salin permintaan untuk AI"}</button>
      </div>
      <button type="button" onClick={otomatis} disabled={proses} className="mt-2 min-h-[48px] w-full rounded-full bg-hijau px-4 text-sm font-semibold text-white hover:bg-hijau-tua disabled:opacity-60">{proses ? "AI sedang menyimak video… (bisa sampai 1 menit)" : "Buat daftar menit otomatis (AI)"}</button>
      {pesan?.galat && <p role="alert" className="mt-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{pesan.galat}</p>}
      {pesan?.ok && <p role="status" className="mt-2 rounded-xl bg-white px-3 py-2 text-sm text-hijau-tua">{pesan.ok}</p>}
      <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-xl bg-white p-3 font-mono text-xs leading-relaxed text-tinta/80">{CONTOH.trim()}</pre>
      <p className="mt-2 text-xs leading-relaxed text-tinta/65">Satu baris satu pembahasan: <b>menit — pembahasan</b>. Tombol kedua berisi permintaan siap tempel ke ChatGPT atau Gemini, supaya daftar menit dari video langsung dibuatkan dalam format ini.</p>
    </div>
  );
}

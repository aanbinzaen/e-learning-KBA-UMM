import { keDetik } from "@/lib/youtube";

// Membaca teks "01:40 — Pembukaan ..." (satu baris satu bab) menjadi [{detik, judul}].
// Menerima awalan tanda daftar (* - •), tebal/miring markdown, pemisah — – - : |, serta menit.detik atau jam:menit:detik.
const BARIS = /^\s*(?:[*•\-–]\s+)?[*_`\[(]*\s*(\d{1,2}(?:[:.]\d{2}){1,2})\s*[\])*_`]*\s*(?:[—–\-:|]+\s*)?(.+?)\s*$/;
export function bacaBab(teks) {
  const hasil = [];
  for (const baris of String(teks || "").split(/\r?\n/)) {
    const m = baris.match(BARIS);
    if (!m) continue;
    const detik = keDetik(m[1]);
    const judul = m[2].replace(/[*_`]+/g, "").replace(/\s+/g, " ").trim();
    if (detik == null || Number.isNaN(detik) || !judul) continue;
    hasil.push({ detik, judul: judul.slice(0, 300) });
  }
  hasil.sort((a, b) => a.detik - b.detik);
  return hasil;
}
export const rapikanBab = (teks) => String(teks || "").replace(/\r\n?/g, "\n").trim().slice(0, 8000);

"use client";
import { useState } from "react";

// Satu tautan: kirim langsung ke WhatsApp atau salin pesannya. Pesan memuat tautan situs yang langsung membawa peserta ke tujuan.
export default function TombolBagikan({ label, path, pesan }) {
  const [tersalin, setTersalin] = useState(false);
  const teks = () => pesan.replace("{link}", `${window.location.origin}${path}`);
  const kirimWa = () => window.open(`https://wa.me/?text=${encodeURIComponent(teks())}`, "_blank", "noopener");
  async function salin() {
    try { await navigator.clipboard.writeText(teks()); }
    catch { const t = document.createElement("textarea"); t.value = teks(); document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    setTersalin(true); setTimeout(() => setTersalin(false), 2200);
  }
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm font-medium text-hijau-tua">{label}</span>
      <span className="flex shrink-0 gap-2">
        <button type="button" onClick={kirimWa} className="rounded-full bg-[#25D366] px-3.5 py-1.5 text-[13px] font-semibold text-white">WhatsApp</button>
        <button type="button" onClick={salin} className="rounded-full border border-hijau/30 px-3.5 py-1.5 text-[13px] font-medium text-hijau">{tersalin ? "Tersalin ✓" : "Salin"}</button>
      </span>
    </div>
  );
}

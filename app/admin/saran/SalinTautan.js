"use client";
import { useState } from "react";

export default function SalinTautan() {
  const [ok, setOk] = useState(false);
  const url = () => `${window.location.origin}/saran`;
  const salin = async () => {
    try { await navigator.clipboard.writeText(url()); setOk(true); setTimeout(() => setOk(false), 2500); } catch { window.prompt("Salin tautan ini:", url()); }
  };
  const wa = () => {
    const teks = `Assalamu'alaikum warahmatullahi wabarakatuh.\nBapak/Ibu/Akhi/Ukhti peserta KB-UMM, bila ada saran, kendala, atau usulan tentang pembelajaran, silakan disampaikan lewat Kotak Saran berikut. Tidak perlu login dan tidak perlu menulis nama, jadi tidak perlu sungkan:\n${url()}\n\nJazakumullahu khairan.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(teks)}`, "_blank", "noopener");
  };
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={salin} className="btn-hijau">{ok ? "Tautan tersalin" : "Salin tautan Kotak Saran"}</button>
      <button type="button" onClick={wa} className="btn-kuning">Bagikan lewat WhatsApp</button>
    </div>
  );
}

"use client";
import { useState } from "react";
import { ALASAN, PANGGILAN, sapaan, susunPesanPengingat } from "@/lib/pesanPengingat";

export default function KartuPengingat({ p: dasar, panggilanBawaan = "" }) {
  const [panggilan, setPanggilan] = useState(sapaan(dasar.jk, panggilanBawaan));
  const p = { ...dasar, panggilan };
  const [buka, setBuka] = useState(false);
  const [teks, setTeks] = useState(null);
  const [tersalin, setTersalin] = useState(false);
  const pesan = () => teks ?? susunPesanPengingat(p, typeof window !== "undefined" ? window.location.origin : "");
  const ganti = (v) => { setPanggilan(v); setTeks(null); };
  const bukaPesan = () => { if (teks == null) setTeks(pesan()); setBuka((b) => !b); };
  const kirimWa = () => window.open(`https://wa.me/${p.whatsapp}?text=${encodeURIComponent(pesan())}`, "_blank", "noopener");
  // Tanpa nomor tersimpan: WhatsApp terbuka dengan pesan siap, admin tinggal memilih kontak peserta.
  const kirimPilihKontak = () => window.open(`https://wa.me/?text=${encodeURIComponent(pesan())}`, "_blank", "noopener");
  async function salin() {
    const t = pesan();
    try { await navigator.clipboard.writeText(t); }
    catch { const e = document.createElement("textarea"); e.value = t; document.body.appendChild(e); e.select(); document.execCommand("copy"); e.remove(); }
    setTersalin(true); setTimeout(() => setTersalin(false), 2200);
  }
  const merah = "rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700";
  return (
    <div className="kartu space-y-3 !p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-hijau-tua">{p.nama}</p>
          <p className="text-xs text-tinta/65">{p.kode} · {p.kelas} · {p.grup}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">{p.alasan.map((a) => <span key={a} className={merah}>{ALASAN[a]}</span>)}</div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-2xl bg-hijau-muda/60 p-2"><p className="text-xs text-tinta/65">Kehadiran</p><p className="text-sm font-bold text-hijau-tua">{p.total ? `${p.persen}% (${p.hadir}/${p.total})` : "-"}</p></div>
        <div className="rounded-2xl bg-hijau-muda/60 p-2"><p className="text-xs text-tinta/65">Kuis dikerjakan</p><p className="text-sm font-bold text-hijau-tua">{p.kuisTerbit ? `${p.kuisSelesai}/${p.kuisTerbit}` : "-"}</p></div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 text-sm text-tinta/75">Panggil:
          <select value={panggilan} onChange={(e) => ganti(e.target.value)} className="rounded-full border border-hijau/30 bg-white px-3 py-1.5 text-sm font-medium text-hijau" aria-label={`Panggilan untuk ${p.nama}`}>{PANGGILAN.map((x) => <option key={x}>{x}</option>)}</select></label>
        {p.whatsapp
          ? <button type="button" onClick={kirimWa} className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white">Kirim pesan pribadi (WhatsApp)</button>
          : <button type="button" onClick={kirimPilihKontak} className="rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white">Kirim lewat WhatsApp (pilih kontak)</button>}
        {!p.whatsapp && <span className="basis-full text-xs text-tinta/60">Nomor belum tersimpan. WhatsApp terbuka dengan pesan siap, pilih kontak {p.nama.split(" ")[0]} lalu kirim. Isi nomornya di bagian "Isi nomor WhatsApp" di bawah agar lain kali langsung terhubung.</span>}
        <button type="button" onClick={salin} className="rounded-full border border-hijau/30 px-4 py-2 text-sm font-medium text-hijau">{tersalin ? "Tersalin ✓" : "Salin pesan"}</button>
        <button type="button" onClick={bukaPesan} className="rounded-full px-3 py-2 text-sm font-medium text-hijau underline">{buka ? "Tutup" : "Lihat / ubah pesan"}</button>
      </div>
      {buka && <textarea value={teks ?? ""} onChange={(e) => setTeks(e.target.value)} rows={14} className="input !py-3 text-sm leading-relaxed" aria-label={`Pesan untuk ${p.nama}`} />}
    </div>
  );
}

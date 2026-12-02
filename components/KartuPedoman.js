"use client";
import { useRef, useState } from "react";

// Video pedoman penggunaan per peran. Berkas ada di /public/video. Daftar bagian memudahkan melompat ke topik yang dicari.
const DATA = {
  peserta: {
    judul: "Pedoman untuk Peserta", durasi: "2 mnt 19 dtk",
    bab: [["Buka link website", 6], ["Masuk dengan kode", 15], ["Pasang seperti aplikasi (Android)", 25], ["Pasang seperti aplikasi (iPhone)", 35], ["Aktifkan notifikasi", 45], ["Masuk kelas", 54], ["Absen jika tertinggal", 63], ["Absen & kuis lewat tautan WhatsApp", 72], ["Nonton rekaman", 80], ["Kerjakan kuis", 90], ["Lihat rapor", 101], ["Unduh faidah jadi flyer", 110], ["Materi, pengumuman & profil", 121]],
  },
  pengajar: {
    judul: "Pedoman untuk Pengajar", durasi: "2 mnt 14 dtk",
    bab: [["Masuk sebagai pengajar", 6], ["Beranda pengajar", 15], ["Buat kelas baru", 25], ["Pasang link Zoom / Meet", 35], ["Buka absen", 44], ["Tambah rekaman", 55], ["Tambah materi", 65], ["Buat kuis", 74], ["Faidah jadi flyer", 86], ["Bagikan tautan ke WhatsApp", 97], ["Reels & video pendek", 107], ["Kirim pengumuman", 118]],
  },
  admin: {
    judul: "Pedoman untuk Admin", durasi: "3 mnt 19 dtk",
    bab: [["Masuk sebagai admin", 6], ["Beranda & 8 tugas utama", 15], ["1 · Kirim notifikasi", 26], ["2 · Pengingat peserta", 37], ["3 · Bagikan tautan", 49], ["4 · Pengumuman & flyer", 60], ["5 · Tambah peserta", 71], ["6 · Edit, reset & hapus akun", 83], ["7 · Reels", 95], ["8 · Faidah", 106], ["Kelas & grup", 116], ["Impor peserta", 127], ["Kode & password awal", 138], ["Rekap absensi", 148], ["Laporan & rapor", 159], ["Tampilan beranda & profil publik", 169], ["Akun master", 181]],
  },
};

const mmss = (d) => `${Math.floor(d / 60)}:${String(d % 60).padStart(2, "0")}`;

export default function KartuPedoman({ peran }) {
  const d = DATA[peran];
  const ref = useRef(null);
  const [buka, setBuka] = useState(false);
  if (!d) return null;
  const src = `/video/pedoman-${peran}.mp4`;
  const lompat = (detik) => { const v = ref.current; if (!v) return; v.currentTime = detik; v.play().catch(() => {}); v.scrollIntoView({ block: "center", behavior: "smooth" }); };
  return (
    <section className="kartu !p-3" aria-label={d.judul}>
      <button type="button" onClick={() => setBuka((b) => !b)} aria-expanded={buka} className="flex w-full items-center gap-3 text-left">
        <span className="relative h-16 w-11 shrink-0 overflow-hidden rounded-xl bg-hijau">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/video/pedoman-${peran}.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/25"><svg width="22" height="22" viewBox="0 0 24 24" fill="#F5B800" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold leading-snug text-hijau-tua">Video pedoman penggunaan</span>
          <span className="block text-xs text-tinta/70">{d.judul} · {d.durasi}</span>
        </span>
        <span className="shrink-0 rounded-full bg-kuning px-3.5 py-1.5 text-[13px] font-bold text-hijau-tua">{buka ? "Tutup" : "Tonton"}</span>
      </button>
      {buka && (
        <div className="mt-3 space-y-3">
          <video ref={ref} controls playsInline preload="metadata" poster={`/video/pedoman-${peran}.jpg`} className="mx-auto max-h-[70vh] w-full rounded-2xl bg-black" src={src}>
            Peramban Anda tidak mendukung pemutaran video.
          </video>
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-tinta/60">Langsung ke bagian</p>
            <div className="flex flex-wrap gap-1.5">
              {d.bab.map(([t, s]) => (
                <button key={t} type="button" onClick={() => lompat(s)} className="rounded-full border border-hijau/25 bg-white px-3 py-1.5 text-[13px] font-medium text-hijau hover:bg-hijau-muda">
                  <span className="mr-1 text-tinta/50">{mmss(s)}</span>{t}
                </button>
              ))}
            </div>
          </div>
          <a href={src} download className="inline-block text-sm font-medium text-hijau underline">Unduh video</a>
        </div>
      )}
    </section>
  );
}

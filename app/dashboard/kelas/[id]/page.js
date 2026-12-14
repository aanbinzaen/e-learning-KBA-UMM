import VideoPendek from "@/components/VideoPendek";
import { urlVideoPendek } from "@/lib/videoPendek";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ambilSesi } from "@/lib/auth";
import { tanggalIndo } from "@/lib/data";
import YouTubePlayer from "@/components/YouTubePlayer";
import PemutarBab from "@/components/PemutarBab";
import { bacaBab } from "@/lib/bab";
import { dariDetik } from "@/lib/youtube";
import TombolSelesai from "../TombolSelesai";
import SelesaiOtomatis from "../SelesaiOtomatis";

export const metadata = { title: "Pertemuan" };

export default async function DetailKelas({ params }) {
  const { supabase, user, profil } = await ambilSesi();
  const kelola = profil.role !== "peserta";
  const { data: p } = await supabase.from("pertemuan").select("id,grup_id,judul,waktu,keterangan").eq("id", params.id).maybeSingle();
  if (!p) notFound();
  const [{ data: materi }, { data: rekaman }, { data: selesai }, { data: tautan }, { data: kuis }, { data: perc }, { data: abs }] = await Promise.all([
    supabase.from("materi").select("id,jenis,judul,catatan,file_path").eq("pertemuan_id", p.id).order("dibuat_pada"),
    supabase.from("rekaman").select("*").eq("pertemuan_id", p.id).order("dibuat_pada"),
    supabase.from("progres").select("item_id").eq("profile_id", user.id),
    supabase.from("grup_tautan").select("link").eq("grup_id", p.grup_id).maybeSingle(),
    supabase.from("kuis").select("id,judul").eq("pertemuan_id", p.id).eq("diterbitkan", true).order("dibuat_pada"),
    supabase.from("percobaan").select("kuis_id,nilai").eq("profile_id", user.id),
    supabase.from("absensi").select("status").eq("pertemuan_id", p.id).eq("profile_id", user.id).maybeSingle(),
  ]);
  // hadir langsung = otomatis selesai; sakit/izin/alpa tetap memakai tombol sebagai tanda sudah menyimak
  const hadirLangsung = abs?.status === "hadir";
  const terbaik = {}, menunggu = {};
  (perc || []).forEach((x) => {
    if (x.nilai === null) menunggu[x.kuis_id] = true;
    else terbaik[x.kuis_id] = Math.max(terbaik[x.kuis_id] ?? -1, x.nilai);
  });
  const sudah = new Set((selesai || []).map((x) => x.item_id));
  // tautan sementara (1 jam) agar gambar materi tampil langsung di halaman
  const urlVideo = await urlVideoPendek(supabase, rekaman);
  const gambarUrl = {};
  const daftarGambar = (materi || []).filter((m) => m.jenis === "gambar" && m.file_path);
  if (daftarGambar.length) {
    const { data: ttd } = await supabase.storage.from("materi").createSignedUrls(daftarGambar.map((m) => m.file_path), 3600);
    (ttd || []).forEach((t, i) => { if (t?.signedUrl) gambarUrl[daftarGambar[i].id] = t.signedUrl; });
  }

  return (
    <div className="max-w-2xl space-y-5">
      <Link href="/dashboard/kelas" className="text-sm font-medium text-hijau underline">← Semua pertemuan</Link>
      <header className="rounded-kartu bg-hijau p-6 text-white">
        <h1 className="text-2xl font-bold">{p.judul}</h1>
        <p className="mt-1 text-white/90">{tanggalIndo(p.waktu)}</p>
        {p.keterangan && <p className="mt-3 text-sm text-white/90">{p.keterangan}</p>}
        {kelola && <Link href={`/guru/pertemuan/${p.id}`} className="btn-garis mt-4 w-full">Kelola pertemuan ini</Link>}
        {tautan?.link && <a href={tautan.link} target="_blank" rel="noopener noreferrer" className="btn-kuning mt-4 w-full">Gabung Kelas</a>}
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-hijau-tua">Materi</h2>
        {(materi || []).map((m) => (
          <article key={m.id} className="kartu space-y-3">
            <h3 className="font-semibold">{m.judul}</h3>
            {m.jenis === "catatan" && <p className="whitespace-pre-line leading-relaxed" dir="auto">{m.catatan}</p>}
            {m.jenis === "gambar" && gambarUrl[m.id] && (
              <a href={`/dashboard/materi/${m.id}`} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-hijau/15 bg-krem" aria-label={`Buka gambar ${m.judul} ukuran penuh`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={gambarUrl[m.id]} alt={m.judul} loading="lazy" className="mx-auto max-h-[70vh] w-auto max-w-full" />
              </a>
            )}
            {m.jenis === "gambar" && <a href={`/dashboard/materi/${m.id}`} target="_blank" rel="noopener noreferrer" className="btn-hijau w-full">Buka gambar ukuran penuh</a>}
            {m.jenis === "gambar" && <a href={`/dashboard/materi/${m.id}?unduh=1`} className="btn w-full border-2 border-hijau/30 text-hijau hover:bg-hijau-muda">Unduh gambar</a>}
            {m.jenis === "pdf" && <a href={`/dashboard/materi/${m.id}`} target="_blank" rel="noopener noreferrer" className="btn-hijau w-full">Buka PDF</a>}
            {m.jenis === "pdf" && <a href={`/dashboard/materi/${m.id}?unduh=1`} className="btn w-full border-2 border-hijau/30 text-hijau hover:bg-hijau-muda">Unduh PDF</a>}
            {hadirLangsung ? <SelesaiOtomatis /> : <TombolSelesai jenis="materi" itemId={m.id} awal={sudah.has(m.id)} />}
          </article>
        ))}
        {!materi?.length && <p className="kartu text-tinta/70">Belum ada materi untuk pertemuan ini.</p>}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-hijau-tua">Rekaman</h2>
        {(rekaman || []).map((r) => (
          <article key={r.id} className="kartu space-y-3">
            {r.video_path ? <VideoPendek url={urlVideo[r.id]} judul={r.judul} /> : (bacaBab(r.daftar_menit).length && r.selesai_detik == null) ? <PemutarBab id={r.youtube_id} judul={r.judul} bab={bacaBab(r.daftar_menit)} mulai={r.mulai_detik} /> : <YouTubePlayer id={r.youtube_id} judul={r.judul} mulai={r.mulai_detik} selesai={r.selesai_detik} />}
            <h3 className="font-semibold">{r.judul}{(r.mulai_detik != null || r.selesai_detik != null) && <span className="ml-2 rounded-full bg-kuning/30 px-2 py-0.5 text-xs font-semibold text-hijau-tua">Klip {dariDetik(r.mulai_detik || 0)}{r.selesai_detik != null ? `–${dariDetik(r.selesai_detik)}` : ""}</span>}</h3>
            {!(r.video_path || r.mulai_detik != null || r.selesai_detik != null) && (hadirLangsung ? <SelesaiOtomatis /> : <TombolSelesai jenis="rekaman" itemId={r.id} awal={sudah.has(r.id)} />)}
          </article>
        ))}
        {!rekaman?.length && <p className="kartu text-tinta/70">Belum ada rekaman.</p>}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-hijau-tua">Kuis</h2>
        {(kuis || []).map((q) => (
          <article key={q.id} className="kartu space-y-2">
            <h3 className="font-semibold">{q.judul}</h3>
            <p className="text-sm text-tinta/70">{terbaik[q.id] !== undefined ? `Nilai terbaik: ${terbaik[q.id]}` : menunggu[q.id] ? "Menunggu penilaian pengajar" : "Belum dikerjakan"}</p>
            <Link href={kelola ? `/guru/kuis/${q.id}` : `/dashboard/kuis/${q.id}`} className="btn-hijau w-full">{kelola ? "Kelola kuis" : terbaik[q.id] !== undefined || menunggu[q.id] ? "Lihat hasil" : "Kerjakan kuis"}</Link>
          </article>
        ))}
        {!kuis?.length && <p className="kartu text-tinta/70">Belum ada kuis untuk pertemuan ini.</p>}
      </section>
    </div>
  );
}

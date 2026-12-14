import VideoPendek from "@/components/VideoPendek";
import { urlVideoPendek } from "@/lib/videoPendek";
import Link from "next/link";
import { notFound } from "next/navigation";
import { wajibGuru } from "@/lib/guru";
import { keInputWIB } from "@/lib/waktu";
import SalinFormatBab from "@/components/SalinFormatBab";
import FormAksi from "@/components/FormAksi";
import TombolHapus from "@/components/TombolHapus";
import YouTubePlayer from "@/components/YouTubePlayer";
import PemutarBab from "@/components/PemutarBab";
import { bacaBab } from "@/lib/bab";
import { dariDetik } from "@/lib/youtube";
import FormPdf from "./FormPdf";
import FormGambar from "./FormGambar";
import { kirimPengingat, buatKuis, ubahAbsensiBuka, ubahPertemuan, hapusPertemuan, tambahCatatan, tambahRekaman, simpanBabRekaman, hapusMateri, hapusRekaman } from "@/app/guru/actions";

export const maxDuration = 60;
export default async function DetailPertemuan({ params }) {
  const { supabase } = await wajibGuru();
  const { data: p } = await supabase.from("pertemuan").select("id,grup_id,judul,waktu,keterangan,absensi_buka,grup(nama)").eq("id", params.id).maybeSingle();
  if (!p) notFound();
  const [{ data: materi }, { data: rekaman }, { data: kuis }] = await Promise.all([
    supabase.from("materi").select("id,jenis,judul").eq("pertemuan_id", p.id).order("dibuat_pada"),
    supabase.from("rekaman").select("*").eq("pertemuan_id", p.id).order("dibuat_pada"),
    supabase.from("kuis").select("id,judul,diterbitkan").eq("pertemuan_id", p.id).order("dibuat_pada"),
  ]);
  const urlVideo = await urlVideoPendek(supabase, rekaman);
  const Kotak = ({ judul, children }) => <section className="kartu space-y-3"><h2 className="text-lg font-semibold text-hijau">{judul}</h2>{children}</section>;

  return (
    <div className="space-y-5">
      <Link href={`/guru?grup=${p.grup_id}`} className="text-sm font-medium text-hijau underline">← Kembali ke daftar pertemuan</Link>
      <h1 className="text-2xl font-bold text-hijau-tua">{p.judul} <span className="block text-base font-normal text-tinta/60">{p.grup?.nama}</span></h1>

      <Kotak judul="Data pertemuan">
        <FormAksi aksi={ubahPertemuan.bind(null, p.id)} kirim="Simpan pertemuan">
          <div><label className="label" htmlFor="judul">Judul</label><input id="judul" name="judul" defaultValue={p.judul} className="input" required /></div>
          <div><label className="label" htmlFor="waktu">Tanggal dan jam (WIB)</label><input id="waktu" name="waktu" type="datetime-local" defaultValue={keInputWIB(p.waktu)} className="input" required /></div>
          <div><label className="label" htmlFor="ket">Keterangan</label><textarea id="ket" name="keterangan" rows="2" defaultValue={p.keterangan || ""} className="input !py-3" /></div>
        </FormAksi>
      </Kotak>

      <Kotak judul="Absensi">
        <p>Status: <b className={p.absensi_buka ? "text-hijau" : "text-tinta/70"}>{p.absensi_buka ? "Dibuka — peserta bisa memilih Hadir, Izin, atau Sakit" : "Ditutup"}</b></p>
        <div className="flex flex-wrap gap-3">
          <form action={ubahAbsensiBuka.bind(null, p.id, !p.absensi_buka)}>
            <button className={p.absensi_buka ? "btn-garis !border-hijau !text-hijau" : "btn-hijau"}>{p.absensi_buka ? "Tutup absensi" : "Buka absensi"}</button>
          </form>
          <Link href={`/guru/pertemuan/${p.id}/absensi`} className="btn-kuning">Isi kehadiran manual</Link>
        </div>
        <FormAksi aksi={kirimPengingat.bind(null, p.id)} kirim="Kirim pengingat ke peserta" kelasTombol="btn-garis !min-h-[44px] !border-hijau !px-4 text-sm !text-hijau" className="space-y-2" />
      </Kotak>

      <Kotak judul={`Materi (${materi?.length || 0})`}>
        {(materi || []).map((m) => (
          <div key={m.id} className="flex items-center justify-between gap-2 rounded-2xl bg-hijau-muda px-4 py-2">
            <span className="min-w-0 truncate"><span className="mr-2 rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-hijau">{m.jenis === "pdf" ? "PDF" : m.jenis === "gambar" ? "Gambar" : "Catatan"}</span>{m.judul}</span>
            <TombolHapus aksi={hapusMateri.bind(null, m.id, p.id)} pesan="Hapus materi ini?" />
          </div>
        ))}
        <details className="rounded-2xl border-2 border-hijau/15 p-4"><summary className="cursor-pointer font-medium text-hijau">+ Unggah PDF</summary>
          <div className="mt-3"><FormPdf pertemuanId={p.id} grupId={p.grup_id} /></div></details>
        <details className="rounded-2xl border-2 border-hijau/15 p-4"><summary className="cursor-pointer font-medium text-hijau">+ Unggah gambar (PNG/JPG)</summary>
          <div className="mt-3"><FormGambar pertemuanId={p.id} grupId={p.grup_id} /></div></details>
        <details className="rounded-2xl border-2 border-hijau/15 p-4"><summary className="cursor-pointer font-medium text-hijau">+ Tulis catatan</summary>
          <FormAksi aksi={tambahCatatan.bind(null, p.id, p.grup_id)} kirim="Simpan catatan" reset className="mt-3 space-y-4">
            <div><label className="label" htmlFor="jc">Judul</label><input id="jc" name="judul" className="input" required /></div>
            <div><label className="label" htmlFor="isi">Isi catatan</label><textarea id="isi" name="catatan" rows="6" className="input !py-3" required /></div>
          </FormAksi></details>
      </Kotak>

      <Kotak judul={`Rekaman YouTube (${rekaman?.length || 0})`}>
        {(rekaman || []).map((r) => (
          <div key={r.id} className="space-y-2">
            {r.video_path ? <VideoPendek url={urlVideo[r.id]} judul={r.judul} /> : (bacaBab(r.daftar_menit).length && r.selesai_detik == null) ? <PemutarBab id={r.youtube_id} judul={r.judul} bab={bacaBab(r.daftar_menit)} mulai={r.mulai_detik} /> : <YouTubePlayer id={r.youtube_id} judul={r.judul} mulai={r.mulai_detik} selesai={r.selesai_detik} />}
            <div className="flex items-center justify-between gap-2"><p className="font-medium">{r.judul}{(r.mulai_detik != null || r.selesai_detik != null) && <span className="ml-2 rounded-full bg-kuning/30 px-2 py-0.5 text-xs font-semibold text-hijau-tua">Klip {dariDetik(r.mulai_detik || 0)}{r.selesai_detik != null ? `–${dariDetik(r.selesai_detik)}` : ""}</span>}</p><TombolHapus aksi={hapusRekaman.bind(null, r.id, p.id)} pesan="Hapus rekaman ini?" /></div>
            <details className="rounded-2xl border-2 border-hijau/15 p-3"><summary className="cursor-pointer text-sm font-medium text-hijau">{bacaBab(r.daftar_menit).length ? `Ubah daftar menit (${bacaBab(r.daftar_menit).length} pembahasan)` : "+ Tambah daftar menit dan pembahasan"}</summary>
              <FormAksi aksi={simpanBabRekaman.bind(null, r.id, p.id)} kirim="Simpan daftar menit" className="mt-3 space-y-3">
                <SalinFormatBab idVideo={r.youtube_id} />
                <textarea name="bab" rows="8" defaultValue={r.daftar_menit || ""} className="input !py-3 font-mono text-sm" aria-label="Daftar menit dan pembahasan" placeholder={"01:40 — Pembukaan kelas dan doa\n04:48 — Faedah dan nasihat belajar"} />
              </FormAksi></details>
          </div>
        ))}
        <FormAksi aksi={tambahRekaman.bind(null, p.id, p.grup_id)} kirim="Tambah rekaman" reset className="space-y-4 rounded-2xl border-2 border-hijau/15 p-4">
          <div><label className="label" htmlFor="jr">Judul rekaman</label><input id="jr" name="judul" className="input" required /></div>
          <div><label className="label" htmlFor="lk">Tautan YouTube</label><input id="lk" name="link" className="input" placeholder="https://youtu.be/…" required /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="km">Klip mulai (opsional)</label><input id="km" name="mulai" className="input" placeholder="10.22" inputMode="numeric" /></div>
            <div><label className="label" htmlFor="ks">Klip selesai (opsional)</label><input id="ks" name="selesai" className="input" placeholder="15.45" inputMode="numeric" /></div>
          </div>
          <SalinFormatBab />
          <div><label className="label" htmlFor="bb">Daftar menit dan pembahasan (opsional)</label><textarea id="bb" name="bab" rows="6" className="input !py-3 font-mono text-sm" placeholder={"01:40 — Pembukaan kelas dan doa\n04:48 — Faedah dan nasihat belajar\n09:38 — Praktik mencari isim"} /></div>
          <p className="text-sm text-tinta/70">Tempel apa adanya, satu baris satu pembahasan: <b>menit — pembahasan</b>. Peserta nanti tinggal mengetuk menitnya.</p>
          <p className="text-sm text-tinta/70">Tulis menit.detik, contoh 10.22 (menit 10 detik ke-22). Kosongkan keduanya untuk rekaman utuh. Isi untuk memotong kajian pendek dari rekaman panjang.</p>
        </FormAksi>
      </Kotak>

      <Kotak judul={`Kuis (${kuis?.length || 0})`}>
        {(kuis || []).map((k) => (
          <Link key={k.id} href={`/guru/kuis/${k.id}`} className="flex items-center justify-between gap-2 rounded-2xl bg-hijau-muda px-4 py-3 hover:bg-hijau-muda/70">
            <span className="min-w-0 truncate font-medium">{k.judul}</span>
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${k.diterbitkan ? "bg-hijau text-white" : "bg-white text-tinta/70"}`}>{k.diterbitkan ? "Diterbitkan" : "Draf"}</span>
          </Link>
        ))}
        <FormAksi aksi={buatKuis.bind(null, p.id, p.grup_id)} kirim="Buat kuis" reset className="space-y-4 rounded-2xl border-2 border-hijau/15 p-4">
          <div><label className="label" htmlFor="jk">Judul kuis baru</label><input id="jk" name="judul" className="input" placeholder="Kuis Pertemuan 1" required /></div>
        </FormAksi>
      </Kotak>

      <TombolHapus aksi={hapusPertemuan.bind(null, p.id)} label="Hapus pertemuan ini" pesan="Hapus pertemuan beserta seluruh materi dan rekamannya?" />
    </div>
  );
}

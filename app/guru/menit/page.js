import Link from "next/link";
import { wajibGuru } from "@/lib/guru";
import FormAksi from "@/components/FormAksi";
import SalinFormatBab from "@/components/SalinFormatBab";
import { bacaBab } from "@/lib/bab";
import { tanggalIndo } from "@/lib/data";
import { simpanBabRekaman } from "../actions";

export const metadata = { title: "Menit Rekaman" };
export const dynamic = "force-dynamic";

export default async function MenitRekaman({ searchParams }) {
  const { supabase, grup } = await wajibGuru();
  const ids = grup.map((g) => g.id);
  const pilih = ids.includes(searchParams.g) ? searchParams.g : "";
  const hanyaBelum = searchParams.tampil === "belum";
  let daftar = [], galat = false;
  if (ids.length) {
    let q = supabase.from("rekaman").select("id,judul,youtube_id,daftar_menit,pertemuan_id,grup_id,pertemuan(judul,waktu)").in("grup_id", pilih ? [pilih] : ids).not("youtube_id", "is", null).order("dibuat_pada", { ascending: false }).limit(200);
    const { data, error } = await q;
    if (error) galat = true; else daftar = data || [];
  }
  const jumlah = (r) => bacaBab(r.daftar_menit).length;
  const belum = daftar.filter((r) => !jumlah(r)).length;
  const tampil = hanyaBelum ? daftar.filter((r) => !jumlah(r)) : daftar;
  const namaGrup = (id) => grup.find((g) => g.id === id)?.nama || "";
  const tautan = (g, t) => `/guru/menit?${new URLSearchParams([...(g ? [["g", g]] : []), ...(t ? [["tampil", t]] : [])])}`;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-hijau-tua">Menit Rekaman</h1>
        <p className="mt-1 text-sm leading-relaxed text-tinta/70">Satu tempat untuk memberi daftar menit pada semua rekaman. Pilih rekaman, tekan <b>Salin link dan format</b> atau <b>Buka Gemini</b>, tempel hasilnya, lalu simpan. Peserta nanti tinggal mengetuk menitnya.</p>
      </div>
      {grup.length > 1 && (
        <div className="flex flex-wrap gap-2 text-sm">
          <Link href={tautan("", hanyaBelum ? "belum" : "")} className={`rounded-full border px-3 py-1.5 ${!pilih ? "bg-hijau text-white" : "border-hijau/30 text-hijau"}`}>Semua grup</Link>
          {grup.map((g) => <Link key={g.id} href={tautan(g.id, hanyaBelum ? "belum" : "")} className={`rounded-full border px-3 py-1.5 ${pilih === g.id ? "bg-hijau text-white" : "border-hijau/30 text-hijau"}`}>{g.nama}</Link>)}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-hijau">{daftar.length} rekaman · {belum} belum ada menit</span>
        <Link href={tautan(pilih, "")} className={`rounded-full border px-3 py-1 ${!hanyaBelum ? "bg-hijau text-white" : "border-hijau/30 text-hijau"}`}>Semua</Link>
        <Link href={tautan(pilih, "belum")} className={`rounded-full border px-3 py-1 ${hanyaBelum ? "bg-hijau text-white" : "border-hijau/30 text-hijau"}`}>Belum ada menit</Link>
      </div>
      {galat && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">Data belum bisa dimuat. Pastikan SQL 20 (daftar menit) sudah dijalankan di Supabase.</p>}
      {!galat && !tampil.length && <p className="kartu text-sm text-tinta/70">{hanyaBelum ? "Semua rekaman sudah punya daftar menit. Alhamdulillah." : "Belum ada rekaman YouTube."}</p>}
      {tampil.map((r) => {
        const n = jumlah(r);
        return (
          <details key={r.id} className="kartu !p-4">
            <summary className="cursor-pointer list-none">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-hijau-tua">{r.judul}</p>
                  <p className="mt-0.5 text-xs text-tinta/65">{namaGrup(r.grup_id)}{r.pertemuan?.judul ? ` · ${r.pertemuan.judul}` : ""}{r.pertemuan?.waktu ? ` · ${tanggalIndo(r.pertemuan.waktu)}` : ""}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${n ? "bg-hijau text-white" : "bg-kuning/40 text-hijau-tua"}`}>{n ? `${n} menit` : "Belum ada"}</span>
              </div>
            </summary>
            <FormAksi aksi={simpanBabRekaman.bind(null, r.id, r.pertemuan_id)} kirim="Simpan daftar menit" className="mt-4 space-y-3">
              <SalinFormatBab idVideo={r.youtube_id} />
              <textarea name="bab" rows="8" defaultValue={r.daftar_menit || ""} className="input !py-3 font-mono text-sm" aria-label={`Daftar menit: ${r.judul}`} placeholder={"01:40 — Pembukaan kelas dan doa\n04:48 — Faedah dan nasihat belajar"} />
            </FormAksi>
            <Link href={`/guru/pertemuan/${r.pertemuan_id}`} className="mt-3 inline-block text-xs text-hijau underline">Buka halaman pertemuan</Link>
          </details>
        );
      })}
    </div>
  );
}

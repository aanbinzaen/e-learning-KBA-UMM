import { wajibAdmin } from "@/lib/auth";
import { dataPengingat } from "@/lib/pengingat";
import KartuPengingat from "./KartuPengingat";
import { PANGGILAN } from "@/lib/pesanPengingat";

export const metadata = { title: "Pengingat peserta" };
export const dynamic = "force-dynamic";

export default async function Pengingat({ searchParams }) {
  const { supabase } = await wajibAdmin();
  const angka = (v, d, a, b) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
  const grupId = searchParams.grup || "";
  const panggil = PANGGILAN.includes(searchParams.panggil) ? searchParams.panggil : "";
  const hari = angka(searchParams.hari, 7, 1, 90);
  const minHadir = angka(searchParams.hadir, 60, 10, 100);
  const minKuis = angka(searchParams.kuis, 50, 10, 100);
  const { data: semuaGrup } = await supabase.from("grup").select("id,nama,kelas(jenis_kelamin)").order("nama");
  const { peserta } = await dataPengingat(supabase, { grupId, hariLogin: hari, minHadir, minKuis });

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-hijau-tua">Pengingat peserta</h1>
        <p className="mt-1 text-sm leading-relaxed text-tinta/70">Daftar peserta yang kurang aktif beserta datanya. Kirim pesan pribadi yang santun: menanyakan kabar, mendoakan, dan mengajak kembali belajar. Pesan bisa diubah dulu sebelum dikirim.</p>
      </div>
      <form method="get" className="kartu grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="grup">Kelas / grup</label>
          <select id="grup" name="grup" defaultValue={grupId} className="input"><option value="">Semua grup</option>{(semuaGrup || []).map((g) => <option key={g.id} value={g.id}>{g.kelas?.jenis_kelamin} – {g.nama}</option>)}</select></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="panggil">Panggilan pada pesan</label>
          <select id="panggil" name="panggil" defaultValue={panggil} className="input"><option value="">Otomatis (Akhi untuk ikhwan, Ukhti untuk akhwat)</option>{PANGGILAN.map((x) => <option key={x}>{x}</option>)}</select></div>
        <div><label className="label" htmlFor="hari">Dianggap jarang masuk jika tidak masuk (hari)</label><input id="hari" name="hari" type="number" min="1" max="90" defaultValue={hari} className="input" /></div>
        <div><label className="label" htmlFor="hadir">Kehadiran di bawah (%)</label><input id="hadir" name="hadir" type="number" min="10" max="100" defaultValue={minHadir} className="input" /></div>
        <div><label className="label" htmlFor="kuis">Kuis dikerjakan di bawah (%)</label><input id="kuis" name="kuis" type="number" min="10" max="100" defaultValue={minKuis} className="input" /></div>
        <button className="btn-hijau self-end">Terapkan</button>
      </form>
      <p className="text-sm font-semibold text-hijau">{peserta.length} peserta perlu diingatkan</p>
      {peserta.map((p) => <KartuPengingat key={`${p.id}${panggil}`} p={p} panggilanBawaan={panggil} />)}
      {!peserta.length && <p className="kartu text-tinta/70">Alhamdulillah, tidak ada peserta yang kurang aktif menurut kriteria ini.</p>}
    </div>
  );
}

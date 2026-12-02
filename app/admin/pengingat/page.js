import { wajibAdmin } from "@/lib/auth";
import { dataPengingat } from "@/lib/pengingat";
import KartuPengingat from "./KartuPengingat";
import FormAksi from "@/components/FormAksi";
import { simpanNomorMassal } from "./actions";
import { PANGGILAN } from "@/lib/pesanPengingat";

export const metadata = { title: "Pengingat peserta" };
export const dynamic = "force-dynamic";

export default async function Pengingat({ searchParams }) {
  const { supabase } = await wajibAdmin();
  const angka = (v, d, a, b) => { const n = parseInt(v, 10); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
  const grupId = searchParams.grup || "";
  const panggil = PANGGILAN.includes(searchParams.panggil) ? searchParams.panggil : "";
  const minHadir = angka(searchParams.hadir, 60, 10, 100);
  const minKuis = angka(searchParams.kuis, 50, 10, 100);
  const { data: semuaGrup } = await supabase.from("grup").select("id,nama,kelas(jenis_kelamin)").order("nama");
  const { peserta, sudahWA } = await dataPengingat(supabase, { grupId, minHadir, minKuis });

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
        <div><label className="label" htmlFor="hadir">Kehadiran di bawah (%)</label><input id="hadir" name="hadir" type="number" min="10" max="100" defaultValue={minHadir} className="input" /></div>
        <div><label className="label" htmlFor="kuis">Kuis dikerjakan di bawah (%)</label><input id="kuis" name="kuis" type="number" min="10" max="100" defaultValue={minKuis} className="input" /></div>
        <button className="btn-hijau self-end">Terapkan</button>
      </form>
      <div className="kartu space-y-3 !p-4">
        <p className="text-sm text-tinta/80"><b>{sudahWA}</b> dari <b>{peserta.length}</b> peserta di daftar ini sudah punya nomor WhatsApp tersimpan.</p>
        <div className="flex flex-wrap gap-2">
          <a href={`/admin/pengingat/kontak${grupId ? `?grup=${grupId}` : ""}`} className="btn-kuning">Unduh kontak peserta (.vcf)</a>
        </div>
        <p className="text-xs leading-relaxed text-tinta/65">Buka berkas .vcf di HP, lalu ketuk Simpan/Impor: seluruh peserta masuk ke kontak sekaligus dengan nama “KB-UMM Nama”, sehingga WhatsApp mengenali mereka.</p>
      </div>
      <p className="text-sm font-semibold text-hijau">{peserta.length} peserta perlu diingatkan</p>
      {peserta.map((p) => <KartuPengingat key={`${p.id}${panggil}`} p={p} panggilanBawaan={panggil} />)}
      <section className="kartu" id="nomor">
        <h2 className="mb-1 text-lg font-semibold text-hijau">Isi nomor WhatsApp sekaligus</h2>
        <p className="mb-3 text-sm leading-relaxed text-tinta/70">Tempel daftar dari Excel atau catatan Anda, satu baris per peserta: <b>kode atau nama</b>, lalu <b>nomor</b>. Contoh:<br /><span className="font-mono text-xs">BISMILLAH-053, 0812 3456 7890<br />Agung Budi Prasetyo; 081234567890</span></p>
        <FormAksi aksi={simpanNomorMassal} kirim="Simpan nomor" reset>
          <textarea name="daftar" rows="6" className="input !py-3 font-mono text-sm" placeholder="BISMILLAH-053, 081234567890" aria-label="Daftar nomor" />
        </FormAksi>
        <p className="mt-2 text-xs text-tinta/60">Peserta juga bisa mengisi sendiri di menu Profil Saya, atau Anda mengisinya satu per satu lewat Edit peserta.</p>
      </section>
      {!peserta.length && <p className="kartu text-tinta/70">Alhamdulillah, tidak ada peserta yang kurang aktif menurut kriteria ini.</p>}
    </div>
  );
}

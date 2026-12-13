import FormAksi from "@/components/FormAksi";
import { kirimSaran } from "./actions";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata = { title: "Kotak Saran", robots: { index: false } };

export default async function Saran() {
  let grup = [];
  try {
    const { data } = await supabaseAdmin().from("grup").select("id,nama,kelas(jenis_kelamin)").order("nama");
    grup = data || [];
  } catch {}
  return (
    <div className="bagian max-w-xl">
      <div className="mb-5 text-center">
        <p className="text-sm font-semibold text-hijau" dir="rtl">بسم الله الرحمن الرحيم</p>
        <h1 className="mt-1 text-2xl font-bold text-hijau-tua">Kotak Saran</h1>
        <p className="mt-2 text-sm leading-relaxed text-tinta/75">Agama adalah nasihat. Sampaikan saran, kendala, atau usulan seputar pembelajaran dengan tenang. <b>Tidak perlu login dan tidak perlu menulis nama</b>, jadi tidak perlu malu atau sungkan. Semuanya dibaca langsung oleh pengurus.</p>
      </div>
      <section className="kartu">
        <FormAksi aksi={kirimSaran} kirim="Kirim saran" reset>
          <div>
            <label className="label" htmlFor="jenis">Jenis</label>
            <select id="jenis" name="jenis" className="input" defaultValue="saran">
              <option value="saran">Saran untuk pembelajaran</option>
              <option value="kendala">Kendala yang saya alami</option>
              <option value="usulan materi">Usulan materi</option>
              <option value="apresiasi">Kesan dan apresiasi</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="grup">Ditujukan untuk</label>
            <select id="grup" name="grup" className="input" defaultValue="">
              <option value="">Umum / untuk seluruh pengurus</option>
              {grup.map((g) => <option key={g.id} value={g.id}>{g.kelas?.jenis_kelamin ? `${g.kelas.jenis_kelamin} – ` : ""}{g.nama}</option>)}
            </select>
            <p className="mt-1 text-xs text-tinta/60">Pilih grup Anda bila saran ini terkait pengajarnya atau pembelajaran di grup tersebut.</p>
          </div>
          <div>
            <label className="label" htmlFor="isi">Isi saran</label>
            <textarea id="isi" name="isi" rows="6" required minLength={5} maxLength={2000} className="input !py-3" placeholder="Tulis dengan bahasa yang nyaman. Misalnya: materi terlalu cepat, jadwal kurang pas, atau ingin dibahas tema tertentu." />
          </div>
          <div>
            <label className="label" htmlFor="nama">Nama <span className="font-normal text-tinta/55">(boleh dikosongkan, tulis hanya bila berkenan)</span></label>
            <input id="nama" name="nama" maxLength={80} className="input" autoComplete="off" />
          </div>
          <div className="hidden" aria-hidden="true"><label>Situs<input name="situs" tabIndex={-1} autoComplete="off" /></label></div>
        </FormAksi>
        <p className="mt-3 text-xs leading-relaxed text-tinta/60">Kami tidak menyimpan identitas, akun, maupun alamat perangkat Anda. Hanya isi yang Anda tulis.</p>
      </section>
    </div>
  );
}

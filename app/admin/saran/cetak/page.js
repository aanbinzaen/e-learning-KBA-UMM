import { wajibAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import CetakTombol from "@/app/admin/kredensial/CetakTombol";

export const metadata = { title: "Cetak Kotak Saran" };
export const dynamic = "force-dynamic";
const wkt = (t) => new Date(t).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" });

export default async function CetakSaran({ searchParams }) {
  await wajibAdmin();
  const grupId = searchParams.grup || "";
  let q = supabaseAdmin().from("saran").select("*,grup(nama,kelas(jenis_kelamin),pengajar(nama))").order("dibuat", { ascending: true }).limit(500);
  if (searchParams.tampil === "baru") q = q.eq("sudah_dibaca", false);
  if (/^[0-9a-f-]{36}$/i.test(grupId)) q = q.eq("grup_id", grupId); else if (grupId === "umum") q = q.is("grup_id", null);
  const { data } = await q;
  const kel = new Map();
  (data || []).forEach((s) => {
    const k = s.grup_id || "umum";
    if (!kel.has(k)) kel.set(k, { grup: s.grup, daftar: [] });
    kel.get(k).daftar.push(s);
  });
  const bagian = [...kel.values()];
  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <CetakTombol />
        <a href="/admin/saran" className="text-sm text-hijau underline">Kembali</a>
        <p className="text-xs text-tinta/65">Di jendela cetak, pilih “Simpan sebagai PDF”, lalu kirim berkasnya ke pengajar.</p>
      </div>
      {!bagian.length && <p className="kartu text-sm">Belum ada saran untuk dicetak.</p>}
      {bagian.map((b, i) => (
        <section key={i} className="mb-8 break-inside-auto" style={i ? { breakBefore: "page" } : undefined}>
          <header className="mb-4 border-b-4 border-kuning pb-3">
            <p className="text-xs font-semibold tracking-wide text-hijau">KB-UMM · KOTAK SARAN PESERTA</p>
            <h1 className="text-xl font-bold text-hijau-tua">{b.grup ? `${b.grup.kelas?.jenis_kelamin ? b.grup.kelas.jenis_kelamin + " – " : ""}${b.grup.nama}` : "Saran Umum"}</h1>
            <p className="text-sm text-tinta/75">{b.grup?.pengajar?.nama ? `Untuk Ustadz/Ustadzah: ${b.grup.pengajar.nama}` : "Untuk seluruh pengurus"} · {b.daftar.length} saran</p>
            <p className="mt-1 text-xs text-tinta/60">Disampaikan dengan niat saling menasihati dalam kebaikan. Saran ditulis peserta tanpa menyebut identitas kecuali mereka berkenan.</p>
          </header>
          <ol className="space-y-3">
            {b.daftar.map((s, n) => (
              <li key={s.id} className="break-inside-avoid rounded-2xl border border-hijau/25 p-3">
                <p className="text-xs text-tinta/65"><b className="text-hijau">{n + 1}.</b> <span className="capitalize">{s.jenis}</span> · {wkt(s.dibuat)}{s.nama ? ` · ${s.nama}` : ""}</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-[14px] leading-relaxed">{s.isi}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

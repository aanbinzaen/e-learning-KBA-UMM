import { wajibAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import SalinTautan from "./SalinTautan";
import { tandaiSaran, hapusSaran } from "./actions";

export const metadata = { title: "Kotak Saran" };
export const dynamic = "force-dynamic";

const wkt = (t) => new Date(t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default async function AdminSaran({ searchParams }) {
  await wajibAdmin();
  const hanyaBaru = searchParams.tampil === "baru";
  let q = supabaseAdmin().from("saran").select("*").order("dibuat", { ascending: false }).limit(300);
  if (hanyaBaru) q = q.eq("sudah_dibaca", false);
  const { data, error } = await q;
  const daftar = data || [];
  const baru = daftar.filter((s) => !s.sudah_dibaca).length;
  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-hijau-tua">Kotak Saran</h1>
        <p className="mt-1 text-sm leading-relaxed text-tinta/70">Bagikan tautan ini kepada peserta. Mereka bisa menulis saran tanpa login dan tanpa nama, lalu isinya muncul di halaman ini.</p>
      </div>
      <div className="kartu space-y-3 !p-4"><SalinTautan /><p className="text-xs text-tinta/60">Tautan: <span className="font-mono">/saran</span> pada alamat situs Anda.</p></div>
      {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">Data belum bisa dibaca. Pastikan SQL 19 (kotak saran) sudah dijalankan di Supabase.</p>}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold text-hijau">{daftar.length} saran{!hanyaBaru && ` · ${baru} belum dibaca`}</span>
        <a href="/admin/saran" className={`rounded-full border px-3 py-1 ${!hanyaBaru ? "bg-hijau text-white" : "border-hijau/30 text-hijau"}`}>Semua</a>
        <a href="/admin/saran?tampil=baru" className={`rounded-full border px-3 py-1 ${hanyaBaru ? "bg-hijau text-white" : "border-hijau/30 text-hijau"}`}>Belum dibaca</a>
      </div>
      {!error && !daftar.length && <p className="kartu text-sm text-tinta/70">Belum ada saran masuk.</p>}
      {daftar.map((s) => (
        <article key={s.id} className={`kartu !p-4 ${s.sudah_dibaca ? "" : "border-r-4 border-kuning"}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-tinta/65">
            <span className="rounded-full bg-hijau-muda px-2.5 py-0.5 font-semibold capitalize text-hijau-tua">{s.jenis}</span>
            <span>{wkt(s.dibuat)}</span>
            {s.kelas && <span>Kelas: {s.kelas}</span>}
            <span>{s.nama ? `Dari: ${s.nama}` : "Tanpa nama"}</span>
            {!s.sudah_dibaca && <span className="font-semibold text-jingga">Baru</span>}
          </div>
          <p className="mt-2 whitespace-pre-wrap break-words text-[15px] leading-relaxed">{s.isi}</p>
          <div className="mt-3 flex gap-2">
            <form action={tandaiSaran}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="baca" value={s.sudah_dibaca ? "0" : "1"} /><button className="min-h-[40px] rounded-full border border-hijau/30 px-4 text-sm text-hijau hover:bg-hijau-muda">{s.sudah_dibaca ? "Tandai belum dibaca" : "Tandai sudah dibaca"}</button></form>
            <form action={hapusSaran}><input type="hidden" name="id" value={s.id} /><button className="min-h-[40px] rounded-full border border-red-200 px-4 text-sm text-red-700 hover:bg-red-50">Hapus</button></form>
          </div>
        </article>
      ))}
    </div>
  );
}

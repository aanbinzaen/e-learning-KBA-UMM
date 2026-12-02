import { wajibGuru } from "@/lib/guru";
import { tanggalIndo } from "@/lib/data";
import PilihGrup from "@/components/PilihGrup";
import TombolBagikan from "./TombolBagikan";

export const metadata = { title: "Bagikan Tautan" };

const Kartu = ({ judul, ket, children }) => (
  <div className="kartu space-y-2.5 !p-4">
    <div><p className="font-semibold leading-snug">{judul}</p>{ket && <p className="text-xs text-tinta/65">{ket}</p>}</div>
    <div className="space-y-2 border-t border-hijau/10 pt-2.5">{children}</div>
  </div>
);

export default async function Bagikan({ searchParams }) {
  const { supabase, grup } = await wajibGuru();
  const aktif = grup.find((g) => g.id === searchParams.grup) || grup[0];
  if (!aktif) return <p className="kartu">Belum ada grup yang Anda ampu.</p>;
  const [{ data: pertemuan }, { data: kuis }] = await Promise.all([
    supabase.from("pertemuan").select("id,judul,waktu,absensi_buka").eq("grup_id", aktif.id).order("waktu", { ascending: false }).limit(8),
    supabase.from("kuis").select("id,judul").eq("grup_id", aktif.id).eq("diterbitkan", true).order("dibuat_pada", { ascending: false }).limit(8),
  ]);
  const sapa = `Bismillahirrahmanirrahim.\nAssalamu'alaikum warahmatullahi wabarakatuh,\n`;
  const kaki = `\nMasuk dengan kode peserta (BISMILLAH-…). Jika diminta masuk, Anda akan langsung dibawa ke tujuan.\n\nSemoga Allah memudahkan urusan kita dan memberkahi ilmu yang kita pelajari. Jazakumullahu khairan. 🤲`;
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-hijau-tua">Bagikan Tautan</h1>
        <p className="text-sm text-tinta/75">Kirim tautan ke grup WhatsApp. Peserta yang membukanya langsung diarahkan ke absen, kuis, atau rekaman, dan diminta masuk dulu bila belum login.</p>
      </div>
      <PilihGrup grup={grup} aktifId={aktif.id} dasar="/guru/bagikan" />
      <p className="text-sm text-tinta/70">Grup: <b>{aktif.nama}</b></p>

      <Kartu judul="Masuk kelas hari ini" ket="Peserta menekan Gabung Kelas, kehadiran tercatat otomatis">
        <TombolBagikan label="Tautan Gabung Kelas" path="/dashboard" pesan={`${sapa}\n🟢 *Kelas ${aktif.nama} dimulai.*\nDengan memohon pertolongan Allah, mari kita hadir dan menuntut ilmu. Silakan masuk lewat website agar kehadiran tercatat otomatis:\n{link}\n${kaki}`} />
      </Kartu>

      <h2 className="text-base font-semibold text-hijau">Per pertemuan</h2>
      {(pertemuan || []).map((p) => (
        <Kartu key={p.id} judul={p.judul} ket={`${tanggalIndo(p.waktu)}${p.absensi_buka ? " · absen mandiri DIBUKA" : ""}`}>
          <TombolBagikan label="Absen (yang tertinggal)" path={`/dashboard/absensi?p=${p.id}`} pesan={`${sapa}\n📋 *Absen: ${p.judul}*\n${tanggalIndo(p.waktu)}\n\nJika belum sempat mengisi kehadiran, mohon diisi di sini. Semoga Allah mudahkan dan menerima ikhtiar kita:\n{link}\n${kaki}`} />
          <TombolBagikan label="Rekaman & materi" path={`/dashboard/kelas/${p.id}`} pesan={`${sapa}\n🎥 *Rekaman & materi: ${p.judul}*\n${tanggalIndo(p.waktu)}\n\nAlhamdulillah, rekaman dan materi sudah tersedia. Silakan disimak dan diulang, semoga Allah beri pemahaman dan keberkahan:\n{link}\n${kaki}`} />
        </Kartu>
      ))}
      {!pertemuan?.length && <p className="kartu text-tinta/70">Belum ada pertemuan.</p>}

      {kuis?.length > 0 && (
        <>
          <h2 className="text-base font-semibold text-hijau">Kuis</h2>
          <Kartu judul="Kuis yang sudah terbit">
            {kuis.map((k) => (
              <TombolBagikan key={k.id} label={k.judul} path={`/dashboard/kuis/${k.id}`} pesan={`${sapa}\n📝 *Kuis: ${k.judul}*\nSilakan kerjakan kuisnya dengan jujur dan tenang, sambil memohon pertolongan Allah agar dimudahkan:\n{link}\n${kaki}`} />
            ))}
          </Kartu>
        </>
      )}
    </div>
  );
}

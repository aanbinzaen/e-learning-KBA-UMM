// Mengumpulkan data keaktifan peserta untuk halaman admin "Pengingat peserta".
// Kriteria kurang aktif: lama tidak masuk, kehadiran rendah, atau jarang mengerjakan kuis.
import { supabaseAdmin } from "@/lib/supabase/server";
import { rekapGrup, semua } from "@/lib/rekap";

const HARI = 86400000;

async function loginTerakhir(db) {
  const peta = new Map();
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) break;
    (data?.users || []).forEach((u) => peta.set(u.id, u.last_sign_in_at || null));
    if ((data?.users || []).length < 1000) break;
  }
  return peta;
}

export async function dataPengingat(supabase, { grupId = "", hariLogin = 7, minHadir = 60, minKuis = 50 } = {}) {
  const db = supabaseAdmin();
  let g = supabase.from("grup").select("id,nama,kelas!inner(jenis_kelamin,tingkat)").order("nama");
  if (grupId) g = g.eq("id", grupId);
  const { data: daftarGrup } = await g;
  const grup = daftarGrup || [];
  const ids = grup.map((x) => x.id);

  const [login, rekap, kuisRes] = await Promise.all([
    loginTerakhir(db),
    Promise.all(grup.map((x) => rekapGrup(supabase, x))),
    ids.length ? db.from("kuis").select("id,grup_id").in("grup_id", ids).eq("diterbitkan", true) : { data: [] },
  ]);
  const kuis = kuisRes.data || [];
  const kuisPerGrup = new Map();
  kuis.forEach((k) => kuisPerGrup.set(k.grup_id, [...(kuisPerGrup.get(k.grup_id) || []), k.id]));

  const kuisIds = kuis.map((k) => k.id);
  const perc = kuisIds.length ? await semua(() => db.from("percobaan").select("kuis_id,profile_id").in("kuis_id", kuisIds)) : [];
  const sudah = new Set(perc.map((x) => `${x.profile_id}|${x.kuis_id}`));

  const profilIds = [...new Set(rekap.flatMap((h) => h.baris.map((b) => b.id)))];
  const wa = new Map();
  if (profilIds.length) {
    const { data } = await db.from("profiles").select("id,whatsapp").in("id", profilIds);
    (data || []).forEach((p) => wa.set(p.id, p.whatsapp || ""));
  }

  const sekarang = Date.now();
  const hasil = [];
  rekap.forEach((h) => {
    const daftarKuis = kuisPerGrup.get(h.grup.id) || [];
    h.baris.forEach((b) => {
      const l = login.get(b.id);
      const hari = l ? Math.floor((sekarang - new Date(l).getTime()) / HARI) : null;
      const kuisSelesai = daftarKuis.filter((k) => sudah.has(`${b.id}|${k}`)).length;
      const alasan = [];
      if (hari == null || hari >= hariLogin) alasan.push("login");
      if (b.total >= 2 && b.persen < minHadir) alasan.push("hadir");
      if (daftarKuis.length >= 1 && (kuisSelesai / daftarKuis.length) * 100 < minKuis) alasan.push("kuis");
      if (!alasan.length) return;
      hasil.push({
        id: b.id, nama: b.nama, kode: b.kode, jk: b.jk, grup: h.grup.nama, kelas: h.grup.kelas.tingkat,
        hariLogin: hari, persen: b.persen, hadir: b.hadir, total: b.total,
        kuisSelesai, kuisTerbit: daftarKuis.length, alasan, whatsapp: wa.get(b.id) || "",
      });
    });
  });
  hasil.sort((a, b) => b.alasan.length - a.alasan.length || (b.hariLogin ?? 9999) - (a.hariLogin ?? 9999));
  return { grup, peserta: hasil };
}

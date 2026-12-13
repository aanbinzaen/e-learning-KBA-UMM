"use server";
import { supabaseAdmin } from "@/lib/supabase/server";

const JENIS = ["saran", "kendala", "apresiasi", "usulan materi"];
const rapi = (t, maks) => String(t ?? "").replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim().slice(0, maks);

export async function kirimSaran(_prev, fd) {
  if (fd.get("situs")) return { ok: "Jazakumullahu khairan. Saran Anda sudah kami terima." }; // pot madu untuk bot
  const isi = rapi(fd.get("isi"), 2000);
  if (isi.length < 5) return { galat: "Tulis sarannya sedikit lebih lengkap ya (minimal 5 huruf)." };
  const jenis = JENIS.includes(fd.get("jenis")) ? fd.get("jenis") : "saran";
  const kelas = rapi(fd.get("kelas"), 80).replace(/\n/g, " ") || null;
  const nama = rapi(fd.get("nama"), 80).replace(/\n/g, " ") || null;
  try {
    const db = supabaseAdmin();
    const sejak = new Date(Date.now() - 60_000).toISOString();
    const { count } = await db.from("saran").select("id", { count: "exact", head: true }).gte("dibuat", sejak);
    if ((count || 0) >= 20) return { galat: "Sedang banyak kiriman. Silakan coba lagi beberapa menit lagi." };
    const { error } = await db.from("saran").insert({ jenis, isi, kelas, nama });
    if (error) return { galat: "Saran belum tersimpan. Silakan coba lagi sebentar lagi." };
  } catch {
    return { galat: "Saran belum tersimpan. Silakan coba lagi sebentar lagi." };
  }
  return { ok: "Jazakumullahu khairan. Saran Anda sudah sampai ke pengurus dan akan kami baca dengan lapang dada." };
}

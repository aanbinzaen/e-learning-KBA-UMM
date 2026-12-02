"use server";
import { revalidatePath } from "next/cache";
import { wajibAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { normalisasiWA } from "@/lib/identitas";
import { kandidatKode } from "@/lib/identitas";

const norm = (t) => String(t || "").toLowerCase().replace(/\s+/g, " ").trim();

// Tempel banyak nomor sekaligus. Satu baris per peserta: "kode atau nama, nomor" (pemisah koma, titik koma, atau tab).
// Contoh: BISMILLAH-053, 0812 3456 7890   atau   Agung Budi Prasetyo; 081234567890
export async function simpanNomorMassal(_prev, fd) {
  await wajibAdmin();
  const baris = String(fd.get("daftar") || "").split(/\r?\n/).map((b) => b.trim()).filter(Boolean);
  if (!baris.length) return { galat: "Tempel daftar nomor dulu." };
  if (baris.length > 500) return { galat: "Maksimal 500 baris sekali simpan." };
  const db = supabaseAdmin();
  const { data: semua } = await db.from("profiles").select("id,kode,nama_lengkap").eq("role", "peserta");
  const perKode = new Map((semua || []).map((p) => [String(p.kode).toUpperCase(), p]));
  const perNama = new Map();
  (semua || []).forEach((p) => { const n = norm(p.nama_lengkap); perNama.set(n, perNama.has(n) ? null : p); });

  let sukses = 0; const gagal = [];
  for (const b of baris) {
    const m = b.match(/^(.+?)\s*[,;\t]\s*([+0-9][0-9\s\-+().]{7,})$/);
    if (!m) { gagal.push(`${b} (format salah)`); continue; }
    const kunci = m[1].trim(); const wa = normalisasiWA(m[2]);
    if (!/^62\d{8,13}$/.test(wa)) { gagal.push(`${kunci} (nomor tidak valid)`); continue; }
    let p = null;
    if (/^[A-Za-z]+-\d+$/.test(kunci)) p = kandidatKode(kunci).map((k) => perKode.get(k)).find(Boolean) || null;
    else { const x = perNama.get(norm(kunci)); p = x || null; if (x === null) { gagal.push(`${kunci} (nama kembar, pakai kode)`); continue; } }
    if (!p) { gagal.push(`${kunci} (peserta tidak ditemukan)`); continue; }
    const { error } = await db.from("profiles").update({ whatsapp: wa }).eq("id", p.id);
    if (error) gagal.push(`${kunci} (${error.code === "23505" ? "nomor dipakai akun lain" : "gagal menyimpan"})`);
    else sukses++;
  }
  revalidatePath("/admin/pengingat");
  const ringkas = `${sukses} nomor tersimpan.`;
  if (gagal.length) return { galat: `${ringkas} ${gagal.length} baris gagal: ${gagal.slice(0, 8).join("; ")}${gagal.length > 8 ? "; …" : ""}` };
  return { ok: ringkas };
}

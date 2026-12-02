import { ambilSesi } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

// Berkas kontak (.vcf): buka di HP, semua peserta tersimpan sekaligus ke kontak dengan nama "KB-UMM Nama".
export async function GET(request) {
  const s = await ambilSesi();
  if (!s?.profil?.aktif || s.profil.role !== "admin") return new Response("Tidak diizinkan", { status: 403 });
  const grupId = new URL(request.url).searchParams.get("grup") || "";
  const db = supabaseAdmin();
  let ids = null;
  if (grupId) {
    const { data } = await db.from("peserta_grup").select("profile_id").eq("grup_id", grupId);
    ids = (data || []).map((x) => x.profile_id);
  }
  let q = db.from("profiles").select("nama_lengkap,kode,whatsapp").eq("role", "peserta").eq("aktif", true).not("whatsapp", "is", null).order("nama_lengkap");
  if (ids) q = ids.length ? q.in("id", ids) : q.in("id", ["00000000-0000-0000-0000-000000000000"]);
  const { data } = await q;
  const esc = (t) => String(t).replace(/[\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, " ");
  const kartu = (data || []).filter((p) => /^62\d{8,13}$/.test(p.whatsapp || "")).map((p) =>
    ["BEGIN:VCARD", "VERSION:3.0", `FN:${esc(`KB-UMM ${p.nama_lengkap}`)}`, `N:${esc(p.nama_lengkap)};KB-UMM;;;`, `TEL;TYPE=CELL:+${p.whatsapp}`, `NOTE:${esc(p.kode)}`, "ORG:KB-UMM", "END:VCARD"].join("\r\n"));
  return new Response(kartu.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/vcard; charset=utf-8", "Content-Disposition": 'attachment; filename="kontak-peserta-kbumm.vcf"', "Cache-Control": "no-store" },
  });
}

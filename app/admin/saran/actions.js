"use server";
import { revalidatePath } from "next/cache";
import { wajibAdmin } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";

const UUID = /^[0-9a-f-]{36}$/i;
export async function tandaiSaran(fd) {
  await wajibAdmin();
  const id = String(fd.get("id") || "");
  if (!UUID.test(id)) return;
  await supabaseAdmin().from("saran").update({ sudah_dibaca: fd.get("baca") === "1" }).eq("id", id);
  revalidatePath("/admin/saran");
}
export async function hapusSaran(fd) {
  await wajibAdmin();
  const id = String(fd.get("id") || "");
  if (!UUID.test(id)) return;
  await supabaseAdmin().from("saran").delete().eq("id", id);
  revalidatePath("/admin/saran");
}

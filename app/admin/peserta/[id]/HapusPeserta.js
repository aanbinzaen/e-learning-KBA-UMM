"use client";
import { useFormState, useFormStatus } from "react-dom";
import { hapusPeserta } from "./actions";

function Tombol() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">{pending ? "Menghapus…" : "Hapus akun ini permanen"}</button>;
}

export default function HapusPeserta({ id, kode, nama }) {
  const [state, aksi] = useFormState(hapusPeserta.bind(null, id), null);
  return (
    <details className="kartu !border-red-200">
      <summary className="cursor-pointer text-sm font-semibold text-red-700">Hapus akun peserta</summary>
      <form action={aksi} className="mt-3 space-y-3">
        <p className="text-sm leading-relaxed text-tinta/80">
          Akun <b>{nama}</b> ({kode}) akan dihapus <b>permanen</b>: login, data absensi, nilai kuis, penanda selesai, dan catatan rapornya ikut hilang dan tidak bisa dikembalikan.
          Jika hanya ingin menghentikan akses sementara, cukup matikan <b>Akun aktif</b> di formulir di atas.
        </p>
        <div>
          <label className="label" htmlFor="konfirmasi">Ketik kode <span className="font-mono">{kode}</span> untuk mengonfirmasi</label>
          <input id="konfirmasi" name="konfirmasi" className="input" autoComplete="off" autoCapitalize="characters" required />
        </div>
        {state?.galat && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{state.galat}</p>}
        <Tombol />
      </form>
    </details>
  );
}

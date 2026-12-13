-- Kotak Saran: peserta mengirim saran tanpa login dan tanpa identitas. Jalankan sekali di SQL Editor Supabase.
create table if not exists public.saran (
  id uuid primary key default gen_random_uuid(),
  dibuat timestamptz not null default now(),
  jenis text not null default 'saran',
  isi text not null check (char_length(isi) between 5 and 2000),
  kelas text,
  nama text,
  grup_id uuid references public.grup(id) on delete set null,
  sudah_dibaca boolean not null default false
);
-- bila tabel sudah dibuat sebelumnya, tambahkan kolom tujuan grup
alter table public.saran add column if not exists grup_id uuid references public.grup(id) on delete set null;
alter table public.saran enable row level security;
-- Tanpa kebijakan: hanya server (service role) yang dapat membaca dan menulis. Peserta tidak dapat melihat saran orang lain.
create index if not exists saran_dibuat_idx on public.saran (dibuat desc);

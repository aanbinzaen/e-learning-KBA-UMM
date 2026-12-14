-- Daftar menit (bab) pada rekaman: pengajar menempel "menit — pembahasan", peserta bisa langsung loncat ke menitnya.
alter table public.rekaman add column if not exists daftar_menit text;

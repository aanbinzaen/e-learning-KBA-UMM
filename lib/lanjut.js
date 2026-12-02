// Tujuan setelah masuk (dari tautan yang dibagikan pengajar/admin). Hanya jalur internal di bawah /dashboard.
export function jalurAman(nilai) {
  const s = String(nilai || "");
  if (!s.startsWith("/dashboard") || s.startsWith("//") || s.includes("\\") || s.length > 300 || /[\r\n]/.test(s)) return null;
  return s;
}

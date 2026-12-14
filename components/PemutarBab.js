"use client";
import { useEffect, useRef, useState } from "react";
import { dariDetik } from "@/lib/youtube";

let muatApi = null;
function apiYouTube() {
  if (typeof window === "undefined") return Promise.reject();
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!muatApi) muatApi = new Promise((ok) => {
    const lama = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { lama && lama(); ok(window.YT); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
  });
  return muatApi;
}
const fmt = (d) => { const j = Math.floor(d / 3600), m = Math.floor((d % 3600) / 60), s = d % 60, p = (x) => String(x).padStart(2, "0"); return j ? `${j}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`; };

// Pemutar YouTube dengan daftar bab: ketuk menit, video langsung loncat ke pembahasan itu.
export default function PemutarBab({ id, judul, bab, mulai }) {
  const kotak = useRef(null), pemutar = useRef(null), siap = useRef(false), tunda = useRef(null);
  const [aktif, setAktif] = useState(-1);
  const [mulaiMain, setMulaiMain] = useState(false);
  const babRef = useRef(bab); babRef.current = bab;

  useEffect(() => {
    if (!mulaiMain) return;
    let batal = false, ulang;
    apiYouTube().then((YT) => {
      if (batal || !kotak.current) return;
      pemutar.current = new YT.Player(kotak.current, {
        videoId: id, host: "https://www.youtube-nocookie.com",
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, ...(mulai != null ? { start: mulai } : {}) },
        events: { onReady: () => {
          siap.current = true;
          if (tunda.current != null) { pemutar.current.seekTo(tunda.current, true); pemutar.current.playVideo(); tunda.current = null; }
        } },
      });
      ulang = setInterval(() => {
        const p = pemutar.current; if (!siap.current || !p?.getCurrentTime) return;
        const t = p.getCurrentTime(); let a = -1;
        babRef.current.forEach((b, i) => { if (t + 0.5 >= b.detik) a = i; });
        setAktif(a);
      }, 600);
    }).catch(() => {});
    return () => { batal = true; clearInterval(ulang); try { pemutar.current?.destroy(); } catch {} siap.current = false; };
  }, [mulaiMain, id, mulai]);

  const loncat = (detik, i) => {
    setAktif(i);
    if (!mulaiMain) { tunda.current = detik; setMulaiMain(true); }
    else if (siap.current) { pemutar.current.seekTo(detik, true); pemutar.current.playVideo(); }
    else tunda.current = detik;
    kotak.current?.closest("[data-pemutar]")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="space-y-3" data-pemutar>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        {mulaiMain ? (
          <div ref={kotak} className="absolute inset-0 h-full w-full [&>iframe]:h-full [&>iframe]:w-full" />
        ) : (
          <button type="button" onClick={() => setMulaiMain(true)} className="absolute inset-0 w-full" aria-label={`Putar video: ${judul}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/25"><span className="flex h-16 w-16 items-center justify-center rounded-full bg-kuning"><svg width="26" height="26" viewBox="0 0 24 24" fill="#14582A" aria-hidden><path d="M8 5v14l11-7z" /></svg></span></span>
          </button>
        )}
      </div>
      <div className="rounded-2xl border-2 border-hijau/15 bg-white">
        <p className="border-b border-hijau/10 px-4 py-2.5 text-sm font-semibold text-hijau-tua">Daftar pembahasan · ketuk untuk langsung ke menitnya</p>
        <ol className="max-h-[55vh] overflow-y-auto p-2">
          {bab.map((b, i) => (
            <li key={i}>
              <button type="button" onClick={() => loncat(b.detik, i)} className={`flex min-h-[48px] w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] leading-snug ${aktif === i ? "bg-hijau-muda ring-2 ring-hijau/40" : "hover:bg-hijau-muda/60"}`}>
                <span className={`mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${aktif === i ? "bg-hijau text-white" : "bg-kuning/40 text-hijau-tua"}`}>{fmt(b.detik)}</span>
                <span className="min-w-0 flex-1">{b.judul}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

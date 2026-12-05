"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS, FILM_DURATION, FILM_VERSION } from "@/lib/chapters";

/** Statik export alt dizinde (/portfolio/) yayınlanınca yol öneki */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Props = { duration: number };

/** chapter'ın scroll ilerlemesi içindeki payı */
const windows = CHAPTERS.map((c) => ({ from: c.start / FILM_DURATION, to: c.end / FILM_DURATION }));

function clamp(v: number, min = 0, max = 1) {
  return v < min ? min : v > max ? max : v;
}

/** kenarlarda kısa giriş/çıkış, ortada tam görünür.
 *  İlk bölüm sayfa açılışında görünür olmalı → giriş solması yok.
 *  Süreler kısa tutuldu: metin, bölümün büyük kısmında ekranda kalır. */
function envelope(t: number, first = false) {
  const fadeIn = 0.07;
  const fadeOut = 0.09;
  const a = first ? 1 : clamp(t / fadeIn);
  const b = clamp((1 - t) / fadeOut);
  return Math.min(a, b) ** 0.85;
}

export default function FilmJourney({ duration }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const roomRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const [loadPct, setLoadPct] = useState(0);
  const [failed, setFailed] = useState(false);
  const [src, setSrc] = useState<string | null>(null);

  const total = duration || FILM_DURATION;

  // Tek kare kaynağı seç: genişliğe göre
  // `?v=` film yeniden kurgulandığında tarayıcı önbelleğini atlatır
  useEffect(() => {
    const w = window.innerWidth;
    const file = w < 768 ? "mobile" : w < 1200 ? "tablet" : "desktop";
    setSrc(`${BASE}/video/${file}.mp4?v=${FILM_VERSION}`);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onMq);
    return () => mq.removeEventListener("change", onMq);
  }, []);

  // Yükleme göstergesi: tamponlanan oranı izle (10 MB'lık dosyada boş ekran gösterme)
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !src) return;
    const update = () => {
      const d = v.duration;
      if (!d || !isFinite(d)) return;
      let end = 0;
      const b = v.buffered;
      for (let i = 0; i < b.length; i++) end = Math.max(end, b.end(i));
      setLoadPct(clamp(end / d));
    };
    const onReady = () => {
      setReady(true);
      update();
    };
    v.addEventListener("progress", update);
    v.addEventListener("loadeddata", update);
    v.addEventListener("canplay", onReady);
    v.addEventListener("loadedmetadata", onReady);
    v.addEventListener("error", () => setFailed(true));
    return () => {
      v.removeEventListener("progress", update);
      v.removeEventListener("loadeddata", update);
      v.removeEventListener("canplay", onReady);
      v.removeEventListener("loadedmetadata", onReady);
    };
  }, [src]);

  // iOS: ilk dokunuşta videoyu "aç" (scrub için gerekli)
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const unlock = () => {
      const p = v.play();
      if (p && typeof p.then === "function") {
        p.then(() => v.pause()).catch(() => {});
      } else {
        v.pause();
      }
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("pointerdown", unlock);
    };
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("pointerdown", unlock);
    return () => {
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("pointerdown", unlock);
    };
  }, [src]);

  // Ana döngü: scroll → currentTime + metin opaklıkları
  useEffect(() => {
    if (reduced || failed) return;
    const track = trackRef.current;
    const v = videoRef.current;
    if (!track || !v) return;

    let target = 0;
    let current = 0;
    let raf = 0;
    let lastWrite = -1;

    /** istenen zaman tamponda mı? (tampon dışına seek etmek donmaya yol açar) */
    const isBuffered = (t: number) => {
      const b = v.buffered;
      for (let i = 0; i < b.length; i++) if (t >= b.start(i) && t <= b.end(i) - 0.15) return true;
      return false;
    };

    const measure = () => {
      const rect = track.getBoundingClientRect();
      const scrollable = track.offsetHeight - window.innerHeight;
      const p = scrollable > 0 ? clamp(-rect.top / scrollable) : 0;
      target = p * total;
    };

    const paint = (p: number) => {
      for (let i = 0; i < windows.length; i++) {
        const el = layerRefs.current[i];
        if (!el) continue;
        const { from, to } = windows[i];
        const t = (p - from) / (to - from);
        const inside = p >= from && p <= to;
        const o = inside ? envelope(t, i === 0) : 0;
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0, ${(1 - o) * 14}px, 0)`;
        el.style.pointerEvents = o > 0.6 ? "auto" : "none";
      }
      if (barRef.current) barRef.current.style.transform = `scaleY(${clamp(p)})`;
      // bölüm sayacı
      let active = 0;
      for (let i = 0; i < windows.length; i++) if (p >= windows[i].from) active = i;
      if (counterRef.current) counterRef.current.textContent = CHAPTERS[active].index;
      if (roomRef.current) roomRef.current.textContent = CHAPTERS[active].room;
      if (hintRef.current) hintRef.current.style.opacity = p > 0.02 ? "0" : "1";
    };

    const loop = () => {
      measure();
      current += (target - current) * 0.12;
      // hedef tampon dışındaysa ilerlemeyi bekle: donma yerine yumuşak gecikme
      if (current > 0 && !isBuffered(current)) current = Math.max(0, lastWrite < 0 ? 0 : lastWrite);
      if (Math.abs(target - current) < 0.004) current = target;
      const time = clamp(current, 0, total - 0.05);
      if (v.readyState >= 2 && Math.abs(time - lastWrite) > 1 / 48) {
        if (isBuffered(time) || time === 0) {
          try {
            v.currentTime = time;
            lastWrite = time;
          } catch {
            /* seek henüz mümkün değil */
          }
        }
      }
      paint(current / total);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced, failed, total, src]);

  // Paylaşılabilir bölüm bağlantısı: /#03 → mutfak
  useEffect(() => {
    if (reduced) return;
    const track = trackRef.current;
    if (!track) return;

    const jumpToHash = () => {
      const m = window.location.hash.match(/^#(\d{2})$/);
      if (!m) return;
      const idx = CHAPTERS.findIndex((c) => c.index === m[1]);
      if (idx < 1) return;
      const scrollable = track.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const mid = (windows[idx].from + windows[idx].to) / 2;
      window.scrollTo({ top: track.offsetTop + scrollable * mid, behavior: "auto" });
    };

    jumpToHash();
    // aynı sayfada hash değişirse (Next yeniden mount etmez) da çalışsın
    window.addEventListener("hashchange", jumpToHash);
    return () => window.removeEventListener("hashchange", jumpToHash);
  }, [reduced]);

  if (reduced) {
    const heroChapter = CHAPTERS[0];
    return (
      <div className="relative">
        <div className="relative h-[70vh] w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${BASE}/video/poster.jpg?v=${FILM_VERSION}`}
            alt="Sereno villası ve havuzu"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/80" />
          <div className="absolute inset-x-0 bottom-0 p-8 md:p-16">
            <p className="text-xs uppercase tracking-[0.35em] text-white/70">Sereno · Urla</p>
            <h1 className="mt-3 font-serif text-4xl font-light text-white md:text-6xl">{heroChapter.title}</h1>
            <p className="mt-4 max-w-md text-sm text-white/70">{heroChapter.body}</p>
          </div>
        </div>
        <div className="mx-auto max-w-5xl divide-y divide-stone-200 px-6">
          {CHAPTERS.slice(1).map((c) => (
            <article key={c.index} className="grid gap-4 py-14 md:grid-cols-[auto_1fr] md:gap-12">
              <div className="font-serif text-sm text-stone-500">
                {c.index} — {c.room}
              </div>
              <div>
                <h2 className="font-serif text-2xl font-light text-stone-900 md:text-3xl">{c.title}</h2>
                <p className="mt-3 max-w-xl text-stone-600">{c.body}</p>
                <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-500">{c.meta}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={trackRef} className="relative" style={{ height: `${(CHAPTERS.length + 0.6) * 100}vh` }}>
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-stone-950">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          poster={`${BASE}/video/poster.jpg?v=${FILM_VERSION}`}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          src={src ?? undefined}
        />

        {/* okunabilirlik için katmanlar — metinlerin olduğu alt bölgede daha güçlü */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-stone-950/45 via-transparent to-stone-950/55" />
        {/* üst şerit: açık sahnelerde (havuz, mutfak) marka ve menü okunur kalsın */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-stone-950/70 via-stone-950/30 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_55%,rgba(12,10,9,0.22)_100%)]" />
        {/* metin bloğunun arkasında hafif karartma */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[50%] bg-gradient-to-t from-stone-950/62 via-stone-950/18 to-transparent" />

        {/* marka */}
        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-6 md:px-12 md:py-9">
          <a href="#ust" className="font-serif text-lg tracking-[0.28em] text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] md:text-xl">
            SERENO
          </a>
          <nav className="hidden items-center gap-8 text-[11px] uppercase tracking-[0.28em] text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.65)] md:flex">
            <span>Urla</span>
            <span>2026</span>
            <a href="#iletisim" className="text-white/85 underline-offset-8 hover:underline">
              Randevu
            </a>
          </nav>
        </header>

        {/* bölümler */}
        <div className="absolute inset-0 z-10">
          {CHAPTERS.map((c, i) => (
            <div
              key={c.index}
              ref={(el) => {
                layerRefs.current[i] = el;
              }}
              className={
                c.hero
                  ? "absolute inset-x-0 top-1/2 -translate-y-1/2 px-6 text-center md:px-12"
                  : "absolute inset-x-0 bottom-0 px-6 pb-24 md:px-14 md:pb-20 lg:px-24"
              }
              data-layer=""
              style={{ opacity: i === 0 ? 1 : 0 }}
            >
              {c.hero ? (
                <div className="relative">
                  {/* metnin arkasında yumuşak karartma: yoğun drone görüntüsünde okunurluk */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 h-[190%] w-[150%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(10,8,7,0.72)_0%,rgba(10,8,7,0.42)_42%,rgba(10,8,7,0.08)_68%,transparent_80%)]"
                  />
                  <div className="relative">
                    <p className="text-[11px] uppercase tracking-[0.42em] text-white/75">Urla · İzmir</p>
                    <h1 className="mx-auto mt-6 max-w-3xl font-serif text-[clamp(2.4rem,6vw,5rem)] font-light leading-[1.05] text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.55)]">
                      {c.title}
                    </h1>
                    <p className="mx-auto mt-6 max-w-md text-[15px] leading-relaxed text-white/85 md:max-w-xl md:text-base">
                      {c.body}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="max-w-xl">
                  <p className="text-[11px] uppercase tracking-[0.34em] text-white/55">
                    {c.index} — {c.room}
                  </p>
                  <h2 className="mt-4 font-serif text-[clamp(1.6rem,3.2vw,2.9rem)] font-light leading-[1.15] text-white">{c.title}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-white/70 md:text-[15px]">{c.body}</p>
                  <p className="mt-5 text-[10px] uppercase tracking-[0.26em] text-white/40">{c.meta}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* alt şerit: ilerleme + sayaç */}
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-6 pb-6 md:px-12 md:pb-8">
          <div className="flex items-baseline gap-3 text-white/70">
            <span ref={counterRef} className="font-serif text-sm tabular-nums">
              00
            </span>
            <span className="h-px w-8 bg-white/30" />
            <span ref={roomRef} className="text-[10px] uppercase tracking-[0.3em] text-white/50">
              Villa
            </span>
          </div>

          <div className="relative hidden h-24 w-px bg-white/15 md:block">
            <div ref={barRef} className="absolute inset-x-0 top-0 h-full origin-top bg-white/70" style={{ transform: "scaleY(0)" }} />
          </div>

          <div ref={hintRef} className="absolute inset-x-0 bottom-6 flex justify-center transition-opacity duration-500 md:bottom-8">
            <span className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/50">
              Kaydır
              <svg width="10" height="26" viewBox="0 0 10 26" fill="none" aria-hidden="true">
                <path d="M5 1v22M1 19l4 4 4-4" stroke="currentColor" strokeWidth="1" />
              </svg>
            </span>
          </div>
        </div>

        {!ready && !failed && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-8 bg-stone-950 px-10">
            <span className="font-serif text-sm tracking-[0.4em] text-white/45">SERENO</span>
            <div className="h-px w-40 overflow-hidden bg-white/15 md:w-56">
              <div
                className="h-full bg-white/70 transition-[width] duration-300 ease-out"
                style={{ width: `${Math.round(loadPct * 100)}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

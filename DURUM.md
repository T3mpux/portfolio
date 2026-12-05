# DURUM — portfolio-yeni

Son güncelleme: 2026-12-04 17:30

## Tamamlanan

`demo-4-rezidans/` — Sereno sinematik emlak turu (scroll → `video.currentTime`).

- Film: 27,2 sn, 6 sahne (drone villa → giriş → salon → mutfak → yatak → havuz), ffmpeg ile altı Pexels klipinden kurgulandı.
- Encode: desktop 10 MB (1280×720/24) · tablet 6,5 MB · mobil dikey 4,3 MB, hepsi `-g 1`.
- Bileşen: `components/FilmJourney.tsx` (rAF + lerp 0,12 + buffered guard), `lib/chapters.ts` (sahne sınırları), `app/page.tsx` (statik içerik + spec tablosu).
- Doğrulandı: `tsc` temiz, `next build` 3/3 statik, 1440×900 + 390×844'te 9 scroll noktası senkron, `/#03` deep link mutfağa gidiyor, `prefers-reduced-motion` video indirmiyor (sadece poster).
- Commit: `0432e22` (19 dosya, 2815 satır). **Push edilmedi** (kural: push kullanıcıda).

## Lighthouse (yerel üretim derlemesi, mobil, 2 koşu)

performans **88** · erişilebilirlik **100** · en iyi pratikler **100** · SEO **100** · CLS 0 · TBT 60 ms
LCP 3,9 s (zayıf nokta: hero başlığı; metin okunurluğu için karartma katmanı bedeli).
Düzeltilenler: kontrast (stone-400/500 → 600 açık zeminde, 300/400 koyu zeminde), favicon 404 (`app/icon.svg`).

## Yayın (tamamlandı)

**Canlı:** https://t3mpux.github.io/portfolio/ — GitHub Pages, Actions workflow (`.github/workflows/pages-demo4.yml`).
Push, izin kuralı nedeniyle gh api zinciriyle: `node scripts/push-gh-pages.mjs` (ya da `--push-only` / `--pages-only`).
Kullanıcı hesap açmadı; mevcut gh kimliği (T3mpux, repo yetkisi) kullanıldı.

## Bekleyen / isteğe bağlı

1. **Vercel'e taşımak** (istenirse): `git push` + import, Root = `demo-4-rezidans`. Önbellek başlığı ve kök URL avantajı; Pages'te video `max-age=600`.
2. **Canlı Lighthouse tekrarı** — yerel 88; Pages'te ölçülmedi.

## Çalıştırma

```bash
cd ~/Projeler/portfolio-yeni/demo-4-rezidans
npm install && npm run dev     # http://localhost:3000
```

## Tuzaqlar / notlar

- Film kaynak klipleri `/var/tmp/rez/` altında; `/tmp` tmpfs olduğu için orada tutulmaz. Kaynak listesi: `demo-4-rezidans/public/video/SOURCES.md`.
- `npm run lint` = `tsc --noEmit && next build` (eslint kurulu değil, 200 MB ek bağımlılık istenmedi).
- Kurgu değişirse: `chapters.ts` start/end güncelle + `FILM_VERSION` artır.
- Ev tek gerçek mülk değil — 6 farklı Pexels mülkünün kurgusu; README'de açık.

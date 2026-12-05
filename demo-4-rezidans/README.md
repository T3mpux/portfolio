# Demo 4 — Sereno (sinematik emlak tanıtımı)

Kaydırdıkça videonun içinde gezindiğiniz tek sayfalık bir rezidans tanıtımı. Video oynatılmıyor: **kaydırma konumu doğrudan `video.currentTime`'a bağlı**, böylece sayfa bir film şeridi gibi ilerliyor.

> Kurgusal marka ve kurgusal ev ("Sereno", Urla). Gerçek bir satış ilanı değildir; portfolyo amaçlı gösterim.

## Nasıl çalışıyor

| Parça | Yol | Not |
|---|---|---|
| Film | `public/video/desktop.mp4` (1280×720, 28 sn, 24 fps, 6.4 MB) | tek dosya, sahne geçişleri film içinde |
| Tablet | `public/video/tablet.mp4` (960×540, 20 fps, 4.1 MB) | |
| Mobil | `public/video/mobile.mp4` (540×960 dikey, 16 fps, 3.2 MB) | merkez kırpma, dikeyde daha iyi çerçeve |
| Bölümler | `lib/chapters.ts` | sahne başı/sonu (saniye) + metin |
| Motor | `components/FilmJourney.tsx` | rAF döngüsü, lerp yumuşatma, opaklık zarfı |

Kritik noktalar:

- Video `-g 1` (her kare anahtar kare) encode edildi; aksi hâlde geriye sarmada tarayıcı en yakın keyframe'e atlıyor ve kaydırma "takılmalı" hissettiriyor. Dosya bundan dolayı büyük — bu takas bilinçli.
- `position: sticky` tam ekran video + `(bölüm sayısı + 0.6) × 100vh` yükseklikte bir track.
- `requestAnimationFrame` içinde hedef zaman lerp ile yakalanıyor (`0.12` katsayı): tekerlek olayları düzensiz gelse de hareket akıcı kalıyor.
- Metin katmanları zaman penceresine göre opaklık alıyor (`envelope()`), ilk bölüm açılışta görünür.
- `#03` gibi bir hash ile odaya doğrudan bağlantı (`/#03` → mutfak).

## Erişilebilirlik / zarif düşüş

- `prefers-reduced-motion: reduce` → video hiç yüklenmez, poster + dikey okunabilir metin akışı gösterilir.
- Video `aria-hidden`, metinler DOM'da gerçek `<h1>/<h2>` olarak duruyor; ayrıca `sr-only` bölümde tam metin var.
- iOS'ta ilk dokunuşta video sessizce "açılır" (scrub izni), sonra duraklatılır.

## Görüntü kaynağı ve lisans

Klipler [Coverr](https://coverr.co) üzerinden CC0 (ticari kullanıma açık, atıf gerekmeyen) lisansla alındı; ffmpeg ile tek bir 28 saniyelik kesintisiz akışa kurgulandı:

bahçe / dış cephe → salon (yeşillik) → mutfak → ana süit → boş oda → havuz (havadan)

Filmi değiştirmek için `public/video/*.mp4` dosyalarını ve `lib/chapters.ts` içindeki sahne sınırlarını güncellemek yeterli; kod değişmiyor.

## Çalıştırma

```bash
cd demo-4-rezidans
npm install
npm run dev        # http://localhost:3000
npm run build
```

Vercel: depoyu içe aktar, **Root Directory** olarak `demo-4-rezidans` seç.

## Notlar

- Build Next.js 16.5 + Turbopack, statik ön üretim; runtime bağımlılığı yok.
- Video yanıtları `Cache-Control: immutable, max-age=1y` ile servis edilir (`next.config.ts`).
- `prefers-reduced-motion` yolu videoyu hiç indirmez → mobil veri dostu.

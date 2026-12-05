# Pexels klip kaynakları (manifest)

Bu dosya, `public/video/*.mp4` film montajının **kaynak listesidir**.
Kaynaklar Pexels'te yayınlanan ücretsiz lisanslı kliplerdir (ticari kullanım serbest, atıf zorunlu değil).
`film` kurgusu ffmpeg ile yerel olarak üretildi; klipler doğrudan kullanılmadı, kesilip renk düzeltmesinden geçti.

> Çalışma dizini `/tmp` **değil** olmalı: `/tmp` tmpfs'tir, yeniden başlatmada silinir.
> Yeniden üretim için klipleri `/var/tmp/rez/src` altına indirin.

## Kesimler (film sırası)

| # | Sahne | Pexels ID | Dosya | Kesim (sn) |
|---|---|---|---|---|
| 00 | Villa / havuz (havadan) | 17692985 | `17692985-hd_1920_1080_30fps.mp4` | 9.0 – 14.0 |
| 01 | Giriş holü, merdiven | 7578546 | `7578546-hd_1920_1080_30fps.mp4` | 3.5 – 8.5 |
| 02 | Salon, havuz manzarası | 18531410 | `18531410-hd_1920_1080_60fps.mp4` | 0.2 – 4.4 |
| 03 | Mutfak, ada tezgâh | 7578540 | `7578540-hd_1920_1080_30fps.mp4` | 2.0 – 7.0 |
| 04 | Yatak odası, havuz cephesi | 39024331 | `39024331-...-1920_1080_30fps.mp4` | 1.0 – 6.0 |
| 05 | Havuz, zeytin bahçesi | 18531289 | `18531289-hd_1920_1080_60fps.mp4` | 1.0 – 7.0 |

URL kalıbı: `https://videos.pexels.com/video-files/<ID>/<dosya>`

## Montaj

```bash
# her sahne: 1920x1080'e kırp, 30 fps, crf 12
ffmpeg -ss <baş> -to <son> -i <klip>.mp4 \
  -vf "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,setsar=1" \
  -an -c:v libx264 -crf 12 -preset medium cut/0X.mp4

# 0,6 sn çapraz geçişlerle birleştir (offset'ler lib/chapters.ts ile birebir)
ffmpeg -i cut/00.mp4 -i cut/01.mp4 ... -filter_complex "
[0][1]xfade=transition=fade:duration=0.6:offset=4.4[x1];
[x1][2]xfade=transition=fade:duration=0.6:offset=8.8[x2];
..." -map "[x]" -an -c:v libx264 -crf 12 -preset medium master.mp4

# scrub için tam kare (keyframe) kodlama — video.currentTime ile atlama akıcı olsun
ffmpeg -i master.mp4 -vf "scale=1280:720,fps=24" -an -c:v libx264 -crf 32 \
  -g 1 -keyint_min 1 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart desktop.mp4
```

`-g 1` her kareyi keyframe yapar: dosya büyür (~10 MB) ama kaydırırken `currentTime` ataması
anında çözülür. Bu, scroll-scrub tekniğinin çalışması için şarttır.

**Film süresi 27,2 sn**, sahne sınırları `lib/chapters.ts` içindeki `start`/`end` değerleriyle
birebir aynıdır. Kurgu değişirse: `chapters.ts` güncelle + `FILM_VERSION` artır (tarayıcı önbelleği atlanır).

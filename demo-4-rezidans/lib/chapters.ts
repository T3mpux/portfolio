export type Chapter = {
  /** Video zaman çizelgesindeki başlangıç (saniye) */
  start: number;
  /** Bitiş (saniye) */
  end: number;
  index: string;
  room: string;
  title: string;
  body: string;
  meta: string;
  hero?: boolean;
};

/**
 * Sahne sınırları film kesim noktalarıyla birebir eşleşir (27,2 sn).
 * Geçişler 0,6 sn çapraz geçiş; kesim noktaları xfade offset'leriyle aynı.
 *   0,0 –  4,4  havadan villa + havuz
 *   4,4 –  8,8  giriş holü / merdiven
 *   8,8 – 12,4  salon (havuz manzaralı)
 *  12,4 – 16,8  mutfak
 *  16,8 – 21,2  yatak odası (havuz manzaralı)
 *  21,2 – 27,2  havuz / zeytin bahçesi
 */
export const CHAPTERS: Chapter[] = [
  {
    start: 0,
    end: 4.4,
    index: "00",
    room: "Villa",
    title: "Sereno, Urla.",
    body: "Zeytin bahçesinin ortasında, havuzlu bir ev. Bahçe evin her cephesini sarıyor; havuz güneşi gün boyu tutuyor.",
    meta: "Urla · İzmir · 640 m² arsa · havuzlu",
    hero: true,
  },
  {
    start: 4.4,
    end: 8.8,
    index: "01",
    room: "Giriş",
    title: "İçeri girer girmez ev açılıyor.",
    body: "Ahşap zemin, solda merdiven, karşıda bahçe. Koridor yok: giriş doğrudan yaşam alanına bağlanıyor.",
    meta: "Giriş holü · meşe parke · 3,1 m tavan",
  },
  {
    start: 8.8,
    end: 12.4,
    index: "02",
    room: "Salon",
    title: "Cam duvar, bahçeyi içeri alıyor.",
    body: "Salonun tamamı havuza bakıyor. Oturma grubu ortada; yemek masası arkada, aynı ışıkta.",
    meta: "Açık plan · cam duvar · havuz manzarası",
  },
  {
    start: 12.4,
    end: 16.8,
    index: "03",
    room: "Mutfak",
    title: "Mutfak, evin en aydınlık yeri.",
    body: "Ada tezgâh, doğal taş ve bahçeye açılan geniş pencere. Sabah ışığı buraya erken geliyor.",
    meta: "Ada tezgâh · doğal taş · ankastre",
  },
  {
    start: 16.8,
    end: 21.2,
    index: "04",
    room: "Yatak odası",
    title: "Uyanır uyanmaz havuz.",
    body: "Ana süitin büyük camı doğrudan havuza açılıyor. Yataktan kalkmadan suyu görüyorsunuz; ışık tavandan dolaylı.",
    meta: "Ana süit · havuz manzarası · giyinme odası",
  },
  {
    start: 21.2,
    end: 27.2,
    index: "05",
    room: "Havuz",
    title: "Gün burada bitiyor.",
    body: "Bahçeye gömülü havuz, zeytin ağacının altında. Akşamüstü su, gökyüzünün rengini alıyor.",
    meta: "Gömülü havuz · zeytin bahçesi · güney cephe",
  },
];

export const FILM_DURATION = 27.2;

/** Film yeniden kurgulandığında artır: video önbelleğini atlatır. */
export const FILM_VERSION = "10";

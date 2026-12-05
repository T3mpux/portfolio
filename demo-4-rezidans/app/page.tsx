import FilmJourney from "@/components/FilmJourney";
import { CHAPTERS, FILM_DURATION } from "@/lib/chapters";

const SPECS = [
  ["Alan", "312 m² kapalı · 640 m² arsa"],
  ["Odalar", "3 yatak · 3 banyo"],
  ["Yön", "Güney · zeytin bahçesi"],
  ["Yapı", "2026 · sıva + meşe"],
  ["Havuz", "Açık havuz · güneşli cephe"],
  ["Konum", "Urla, İzmir"],
];

export default function Page() {
  return (
    <main id="ust">
      {/* Sinematik giriş: kaydırdıkça videonun içinde ilerlersiniz */}
      <FilmJourney duration={FILM_DURATION} />

      {/* Ekran okuyucular ve JS'siz ziyaretçiler için metin karşılığı */}
      <section className="sr-only" aria-label="Ev turu metni">
        {CHAPTERS.map((c) => (
          <article key={c.index}>
            <h2>
              {c.index} — {c.room}: {c.title}
            </h2>
            <p>{c.body}</p>
            <p>{c.meta}</p>
          </article>
        ))}
      </section>

      {/* Künye / teknik sayfa */}
      <section className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-32">
        <div className="grid gap-14 md:grid-cols-[1fr_1.1fr] md:gap-24">
          <div>
            <p className="text-[11px] uppercase tracking-[0.34em] text-stone-600">Künye</p>
            <h2 className="mt-6 font-serif text-4xl font-light leading-[1.1] text-stone-900 md:text-5xl">
              Zeytinlerin arasında, <br />
              tek bir ev.
            </h2>
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-stone-600">
              Sereno, Urla&apos;nın kuzeyinde, zeytin bahçesinin içine oturmuş havuzlu bir ev. Plan, koridoru
              ortadan kaldırıyor: girişten havuza kadar tek bir çizgi, aralarda kapı yok.
            </p>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-stone-600">
              Malzeme paleti bilinçli olarak dar — meşe, doğal taş, mat metal. Ev konuşmuyor; ışığın konuşmasına izin veriyor.
            </p>
          </div>

          <dl className="divide-y divide-stone-200 border-t border-stone-200">
            {SPECS.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-8 py-5">
                <dt className="text-[10px] uppercase tracking-[0.26em] text-stone-600">{k}</dt>
                <dd className="text-right font-serif text-lg text-stone-800">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* İletişim */}
      <section id="iletisim" className="border-t border-stone-200 bg-stone-900 px-6 py-24 text-stone-100 md:px-10 md:py-32">
        <div className="mx-auto max-w-6xl">
          <p className="text-[11px] uppercase tracking-[0.34em] text-stone-400">Randevu</p>
          <div className="mt-8 flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-xl font-serif text-4xl font-light leading-[1.1] md:text-6xl">
              Ev, görmekle anlaşılıyor.
            </h2>
            <div className="space-y-4 text-sm text-stone-300">
              <a href="mailto:randevu@sereno.example" className="block font-serif text-2xl text-white underline-offset-8 hover:underline">
                randevu@sereno.example
              </a>
              <p>+90 252 000 00 00</p>
              <p className="max-w-xs text-xs leading-relaxed text-stone-400">
                Yerinde görüşme hafta içi 10:00–18:00. Urla, İzmir.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-stone-900 px-6 pb-12 text-[11px] text-stone-300 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-stone-800 pt-8 md:flex-row md:items-center md:justify-between">
          <span className="tracking-[0.28em] text-stone-100">SERENO</span>
          <span>
            Kurgusal tanıtım · görüntüler Pexels (ücretsiz lisans) · <a href="https://www.pexels.com" className="underline-offset-4 hover:underline">pexels.com</a>
          </span>
        </div>
      </footer>
    </main>
  );
}

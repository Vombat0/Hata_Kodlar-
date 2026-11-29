import eslestirmeJson from '../data/hizmet-eslestirme.json';
import { trNormalize } from './normalize';
import { sistemAdi, type Kod, type Seri } from './veri';

interface Kural {
  hedef: string;
  agirlik: number;
  anahtarlar: string[];
}

interface EslestirmeVerisi {
  anaSite: string;
  varsayilanHedef: string;
  hedefler: Record<string, string>;
  sistemAgirligi: number;
  sistemEslesmesi: Record<string, string>;
  kurallar: Kural[];
}

const veri = eslestirmeJson as EslestirmeVerisi;
const hedefSirasi = Object.keys(veri.hedefler);

export interface HizmetHedefi {
  /** Ana sitedeki hizmet sayfasının yolu. */
  yol: string;
  /** Mutlak URL (hedef site başka olduğu için tam adres üretiyoruz). */
  adres: string;
  baslik: string;
  puan: number;
}

const normalize = (deger: string): string => trNormalize(deger).replace(/\s+/g, ' ').trim();

/**
 * Kodun kendi verisinden (kod/alias, başlık, açıklama, sistem) ve seri
 * meta verisinden (model adı, kaynak belge) sinyal çıkarır. Kurallar tek
 * kaynak dosyada tanımlıdır; puan eşitliğinde hedeflerin JSON sırası kullanılır.
 */
export function hizmetHedefi(kod: Kod, seri: Seri): HizmetHedefi {
  const alanlar = [
    [kod.kod, kod.kodNormal ?? '', ...(kod.aliaslar ?? [])].join(' '),
    kod.baslik,
    kod.aciklama,
    `${kod.sistem} ${sistemAdi(kod.sistem)}`,
    [seri.modelAdi, seri.kaynakBelge ?? ''].join(' '),
  ];
  const metin = normalize(alanlar.join(' '));
  const puanlar = new Map<string, number>();

  const puaniArtir = (hedef: string, puan: number) => {
    if (!veri.hedefler[hedef] || puan <= 0) return;
    puanlar.set(hedef, (puanlar.get(hedef) ?? 0) + puan);
  };

  for (const kural of veri.kurallar) {
    for (const anahtar of kural.anahtarlar) {
      const anahtarNormal = normalize(anahtar);
      if (!anahtarNormal || !metin.includes(anahtarNormal)) continue;
      // Çok kelimeli ifadeler tek kelimelere göre daha güçlü sinyal taşır.
      const kelimeSayisi = anahtarNormal.split(' ').length;
      puaniArtir(kural.hedef, kural.agirlik * kelimeSayisi);
    }
  }

  const sistemHedefi = veri.sistemEslesmesi[kod.sistem];
  if (sistemHedefi) puaniArtir(sistemHedefi, veri.sistemAgirligi);

  const enIyi = hedefSirasi
    .map((yol) => ({ yol, puan: puanlar.get(yol) ?? 0 }))
    .sort((a, b) => b.puan - a.puan)[0];
  const yol = enIyi.puan > 0 ? enIyi.yol : veri.varsayilanHedef;

  return {
    yol,
    adres: `${veri.anaSite}${yol}`,
    baslik: veri.hedefler[yol],
    puan: enIyi.puan,
  };
}

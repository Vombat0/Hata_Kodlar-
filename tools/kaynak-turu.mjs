#!/usr/bin/env node
/** Her seriye telif riskine göre kaynak sınıfı ekler: oem | ucuncu-taraf. */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const SERI_KLASORU = join(KOK, 'src', 'data', 'seriler');

/** README'de kullanıcının kendi arşivinden gelen OEM PDF'ler olarak listelenenler. */
const OEM_SERILER = new Set([
  'toyota/8fbet-8fbmt',
  'toyota/8fg-8fd',
  'jungheinrich/sistem-mesaji-0113',
  'jungheinrich/durum-bildirimi-0514',
  'zapi/mdi',
  'still/rx50',
]);

const UCUNCU_TARAF_ALANLAR = [
  'forklifterrorcodes.com',
  'partao.com',
  'procarmanuals.com',
  'forkliftpdfmanuals.com',
  'machinemaxxusa.com',
  'chinaliftsupply.com',
  'flatearthequipment.com',
  'truck-manuals.net',
];

export function kaynakTuru(seri) {
  const url = String(seri.kaynakUrl ?? '');
  const belge = String(seri.kaynakBelge ?? '');
  if (UCUNCU_TARAF_ALANLAR.some((alan) => url.includes(alan) || belge.includes(alan))) {
    return 'ucuncu-taraf';
  }
  // URL'siz derlemeler yalnızca README'de listelenen arşiv PDF'leriyse OEM'dir.
  return OEM_SERILER.has(`${seri.marka}/${seri.seri}`) ? 'oem' : 'ucuncu-taraf';
}

export async function kaynakTurleriniYaz() {
  const dosyalar = (await readdir(SERI_KLASORU)).filter((ad) => ad.endsWith('.json')).sort();
  const sayilar = { oem: 0, 'ucuncu-taraf': 0 };

  for (const dosyaAdi of dosyalar) {
    const yol = join(SERI_KLASORU, dosyaAdi);
    const seri = JSON.parse(await readFile(yol, 'utf8'));
    const tur = kaynakTuru(seri);
    sayilar[tur] += 1;
    const { kodlar, ...kunye } = seri;
    const cikti = {};
    for (const [anahtar, deger] of Object.entries(kunye)) {
      cikti[anahtar] = deger;
      if (anahtar === 'kaynakUrl') cikti.kaynakTuru = tur;
    }
    cikti.kodlar = kodlar;
    await writeFile(yol, JSON.stringify(cikti, null, 2) + '\n', 'utf8');
  }
  return { dosya: dosyalar.length, ...sayilar };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sonuc = await kaynakTurleriniYaz();
  console.log(`${sonuc.dosya} seri: ${sonuc.oem} oem, ${sonuc['ucuncu-taraf']} ucuncu-taraf`);
}

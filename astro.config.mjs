import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const seriKlasoru = new URL('./src/data/seriler/', import.meta.url);
// noindex dönen serilerin seri/kod sayfaları sitemap'e alınmaz.
const noindexYollari = readdirSync(seriKlasoru)
  .filter((ad) => ad.endsWith('.json'))
  .map((ad) => JSON.parse(readFileSync(new URL(ad, seriKlasoru), 'utf8')))
  .filter((seri) => seri.kaynakTuru === 'ucuncu-taraf')
  .map((seri) => `/${seri.marka}/${seri.seri}/`);

export default defineConfig({
  site: 'https://hata.asnforkliftservis.com.tr',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (adres) => {
        const yol = new URL(adres).pathname;
        return !noindexYollari.some((noindex) => yol.startsWith(noindex));
      },
    }),
  ],
  build: {
    format: 'directory',
  },
});

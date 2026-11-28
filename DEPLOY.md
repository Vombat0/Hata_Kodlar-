# Siteyi yayınlama (Deploy) talimatı

Bu site **`https://hata.asnforkliftservis.com.tr`** adresinde yayınlanacak.
Ana site (`oktay-forklift`) ile **aynı yöntemi** kullanıyoruz: Cloudflare **Workers Builds** GitHub'a bağlanır, her `git push` otomatik build alır ve otomatik yayınlar. Yani kurulum bir kez yapılır, sonrasında terminal gerekmez.

- **Yol A — ÖNERİLEN:** Sadece tarayıcı paneli, terminal yok.
- **Yol B — YEDEK:** A tutmazsa terminal ile tek komut.

İki yoldan **birini** uygulamanız yeterlidir.

---

## Yol A — ÖNERİLEN: panel + Workers Builds (terminal yok)

### 1) Giriş

Tarayıcıda **`https://dash.cloudflare.com`** adresine gidin ve Cloudflare hesabınıza giriş yapın.

### 2) Yeni Worker oluştur

**Workers & Pages** → **Create** → **Workers** sekmesi → **Get Started** (başlangıç) bağlantısına tıklayın.

> **Panelde birebir karşılığı farklı olabilir:** Bu adım panel sürümüne göre *Create Worker* veya *Start from a template* adıyla da görünebilir. **Pages** sekmesine **gitmeyin** — amacımız bir *Worker* projesi oluşturmak.

### 3) GitHub deposunu bağla

Açılan ekranda sol menüden **Pages and Workers Builds** (bazı panellerde sadece **Workers Builds**) → **Connect your Git provider** → **GitHub** seçin.

> **Panelde birebir karşılığı farklı olabilir:** Bu bölüm *Git integration* veya *Builds* adıyla da görünebilir; bağlantı butonu *Connect to Git* / *Connect your Git provider* şeklindedir.

GitHub yetki ekranında hesabınıza izin verin, listeden **`Vombat0/Hata_Kodlar-`** deposunu seçin.

### 4) Build ayarları

Bağlantı sonrası açılan *Build settings* ekranında şunları girin:

| Alan | Değer |
|---|---|
| **Production branch** | `master` |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |

> ⚠️ **Branch kontrolü:** GitHub deposunda şu an **`main`** adlı branch görünüyor; yerel `master` branch'i `origin/main`'i izliyor. Panelde `master` seçeneği yoksa **`main`** seçin. Önemli olan, yayınlanacak commitleri (`afe18ff`, `7d47d4a` ve yayın ayarlarımızı içeren yeni commit) içeren branch'i seçmektir. Bu farkı ekibimiz push sırasında netleştirecek.

> **Panelde birebir karşılığı farklı olabilir:** *Build output directory* alanı bazı panellerde *Output directory* adıyla görünür. `wrangler.jsonc` dosyasında varlıklar zaten `./dist` olarak tanımlı; panelde de `dist` yazın.

### 5) Ortam değişkeni (environment variable)

**Environment variables** bölümünde **Add variable** ile şunu ekleyin:

```
NODE_VERSION = 22
```

(Astro 5 için Node 22 gerekir; build'in bu sürümle çalışmasını garanti eder.)

> **Panelde birebir karşılığı farklı olabilir:** Bölüm *Variables* veya *Environment variables (secrets)* adıyla görünebilir.

### 6) İlk yayın

**Save and Deploy** butonuna basın.

> **Panelde birebir karşılığı farklı olabilir:** Buton *Deploy* veya *Create project* adıyla da görünebilir.

İlk build yaklaşık **4.874 sayfa** üretir; **2–5 dakika** sürebilir. Bu sırada panelde *Building* / *Queued* durumu görürsünüz.

> **Build kotası:** Ücretsiz planda Workers Builds ile aylık build sayısı sınırlıdır. `git push` sonrası yeni bir build tetiklenirse **bitmesini bekleyin**; hemen tekrar deploy butonuna basmayın. Kota doluysa panelde *Build quota exceeded* benzeri bir uyarı çıkabilir — bu durumda bize haber verin, sayıyı tahmin etmeye gerek yok.

### 7) Alan adını bağla

Proje açıldıktan sonra **Settings** → **Domains & Routes** → **Add** → **Custom domain** → `hata.asnforkliftservis.com.tr` yazın → **Add domain**.

Zone (`asnforkliftservis.com.tr`) zaten bu Cloudflare hesabında olduğu için **DNS kaydı otomatik oluşturulur**; elle DNS ayarı yapmanız gerekmez.

> **Panelde birebir karşılığı farklı olabilir:** *Domains & Routes* bazı projelerde **Triggers** sekmesi altında *Custom Domains* adıyla görünür; orada yoksa *Settings* → *Domains* bölümüne bakın.

### 8) Push notu (biz yapacağız)

`master` branch'inde henüz GitHub'a gönderilmemiş **2 commit** var: `afe18ff` ve `7d47d4a`. Bunlar yayın ayarları commit'iyle birlikte, **panel bağlantısı kurulduktan sonra ekibimiz tarafından push edilecek** — sizin terminalde bir şey yapmanıza gerek yok. Push tetiklenince Workers Builds otomatik olarak yeni bir build başlatır; bitmesini bekleyin.

---

## Yol B — Yedek: terminal, tek komut (yalnızca A tutmazsa)

1. Proje klasöründe terminal açın, bir kez `npm install` çalıştırın (`wrangler` aracını kurar).
2. Cloudflare girişi:
   ```
   npx wrangler login
   ```
   Tarayıcıda açılan sayfada hesabınıza giriş yapın ve **Allow** (*İzin Ver*) butonuna **bir kez** basın. Terminalde **"Successfully logged in"** yazısını gördüğünüzde giriş tamamdır. (Bir kez yapılır.)
3. Yayın:
   ```
   npm run deploy
   ```
   Build çalışır, ardından dosyalar yüklenir; sonunda **`Deploy success`** ve `https://hata.asnforkliftservis.com.tr` satırını görürsünüz. (`workers.dev` adresinin de görünmesi normaldir.)

> "`wrangler: command not found`" yazarsa `npm install` adımını tekrarlayın. Hızlı geçici çözüm: `npx wrangler deploy`.

> Bu yol depodaki `wrangler.jsonc` dosyasını kullanır; dosya hazır durumdadır. Hata mesajı görürseniz ekranı kapatmadan kopyalayıp bize iletin.

---

## Yayından sonra kontrol listesi

Yayın bittikten ~15 dakika sonra bunları kontrol edin:

- [ ] **`https://hata.asnforkliftservis.com.tr/`** açılıyor ve ana sayfa geliyor.
- [ ] **`https://hata.asnforkliftservis.com.tr/sitemap-index.xml`** açılıyor ve içinde yeni domain geçiyor.
- [ ] **Canonical yeni domain mi?** Sayfada `Ctrl+U` (sağ tık → *Sayfa kaynağını görüntüle*), `canonical` kelimesini arayın; adres `https://hata.asnforkliftservis.com.tr/...` ile başlamalı.
- [ ] **Rozet var mı?** Şu örnek OEM sayfasını açın: `https://hata.asnforkliftservis.com.tr/toyota/8fbet-8fbmt/cd-3/` → **"Doğrulanmış kaynak"** rozetini görmelisiniz.

### Süre hakkında

Alan adının DNS kaydının oturması **1–15 dakika**, HTTPS sertifikasının (TLS) oluşması birkaç dakika (nadiren ~1 saat) sürebilir. Bu süre içinde "siteye ulaşılamıyor" veya sertifika uyarısı görmek **normaldir**; sayfayı birazdan yenileyin. Build başarıyla bittiyse yayın tamamlanmıştır, sadece adresin yayılması bekleniyor.

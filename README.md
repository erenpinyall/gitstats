# GitStats — Yıldızname

![Yıldızname önizleme](docs/preview.webp)

Bir GitHub profilini gece göğü estetiğinde, tek sayfada okuyan Türkçe profil analizi.

**Canlı:** [yzname.vercel.app](https://yzname.vercel.app)  
**Eski kısa yol:** [gitstats-three.vercel.app](https://gitstats-three.vercel.app)

## Ne yapar?

Kullanıcı adını girersin; uygulama herkese açık GitHub verisinden profili, repoları,
dilleri, olayları ve türetilmiş okumayı çıkarır. Giriş, hesap veya veritabanı yoktur.

## Nasıl kullanılır?

1. **Kullanıcı adını ara:** landing ekranındaki arama kutusuna bir GitHub kullanıcı adı yaz
   veya örnek kullanıcılardan birini seç.
2. **Genel bakışı oku:** parlaklık skoru, seri, dil kompozisyonu ve son hareketleri incele.
3. **Sekmelerle derinleş:** Repolar, Aktivite ve Okuma sekmeleriyle repo kataloğuna,
   ısı haritasına ve kural tabanlı analiz pasajlarına geç.
4. **Paylaş:** adres çubuğundaki `?u=<kullanıcı>&tab=<overview|repos|activity|analysis>`
   bağlantısını kopyalayarak aynı görünümü paylaş.

### Ekranlar

- **Landing:** arama, örnek kullanıcılar, örnek yıldız çarkı ve dört bölümlük indeks.
- **Genel bakış:** parlaklık skoru, seri, dil kompozisyonu ve son hareketler.
- **Repolar:** en parlak üç repo, 100 repoya kadar aranabilir katalog ve “daha göster”.
- **Aktivite:** haftalık/aylık/yıllık eğri, 52 haftalık ısı haritası, saat/gün ritmi ve
  olay türleri.
- **Okuma:** mevcut kural tabanlı analiz pasajları, teknoloji dağılımı ve kısa künye.

### Korunanlar

- Gerçek GitHub REST API verisi; uydurma horoscope, burç veya günlük yorum yok.
- Mevcut parlaklık skoru, seri ve analiz formülleri.
- Türkçe arayüz ve tek sayfalık akış.
- `?u=<kullanıcı>&tab=<overview|repos|activity|analysis>` ile paylaşılabilir bölüm
  bağlantıları. `overview` varsayılan olduğu için URL’de gösterilmez.

## Teknoloji

- React 19 + Create React App
- Axios
- Vercel serverless proxy: `api/github.js`
- GitHub REST API: profil, en fazla 100 repo, en fazla 100 herkese açık olay

## Yerel geliştirme

```bash
npm install
npm start
```

Uygulama `http://localhost:3000` üzerinde açılır. GitHub token’ı olmadan API saatte 60
istek sınırına tabidir. Yerel geliştirmede API proxy’sini kullanmak için proje kökünde
`.env.local` içine şunu ekleyebilirsin:

```bash
GITHUB_TOKEN=github_pat_...
```

## Build ve yayın

```bash
npm run build
npx vercel --prod
```

Windows PowerShell’de `vercel` çağrısı execution policy tarafından engellenirse:

```powershell
cmd /c "vercel --prod --yes"
```

Production proje adı `yildizname`; kısa domain `yzname.vercel.app`. Eski
`gitstats-three.vercel.app` adresi de aynı projeye bağlıdır.

## Proje yapısı

```text
api/
  github.js                 GitHub API proxy'si
public/
  index.html                Meta, fontlar, tema
  favicon.svg               Gece/altın yıldız işareti
  manifest.json
src/
  index.js                  Uygulama girişi; Yıldızname doğrudan yüklenir
  preview/
    FirstScreen.js          Kabuk, landing, profil sonucu, sekmeler, veri yükleme
    Wheel.js                Veri çarkı, dil kategorileri, renkler
    panels.js               Repolar, aktivite ve okuma panelleri
    insights.js             Isı haritası, ritim, olay türleri, zaman serileri
    format.js               Sayı, tarih, olay açıklaması ve göreli zaman
    preview.css             Yıldızname tasarım sistemi
  components/
    Analysis.js             Skor, seri ve analiz metinleri (panellerle yeniden kullanılır)
  constants.js              Olay etiketleri
```

Tasarım kararları ve token'lar için [DESIGN.md](DESIGN.md), ürün kapsamı için
[PRODUCT.md](PRODUCT.md).

## Erişilebilirlik

- Klavye ile arama, sekmeler, katalog ve “daha göster”.
- `tablist` / `tab` / `tabpanel` rolleri; ok tuşları, Home ve End.
- En az 24×24px etkileşim hedefleri.
- `prefers-reduced-motion` desteği.
- Grafiklerde metinsel alternatif ve renk dışı durum etiketleri.

## Veri sınırları

GitHub REST API repo ve olay listelerini 100 kayıtla sınırlar. Olay akışı yaklaşık son
90 günü kapsar; 52 haftalık ısı haritası bu yüzden seyrek görünebilir. Uygulama eksik
veriyi gizlemez, açık bir boş durum gösterir.

# GitStats

Herhangi bir GitHub kullanıcısının profilini derinlemesine analiz eden, görsel ve interaktif bir web uygulamasıdır. Kullanıcı adı girilerek profil bilgileri, repolar, aktivite verileri ve teknoloji dağılımı tek bir sayfada görüntülenir.

## Ekran Görüntüleri

> Yakında eklenecek.

## Özellikler

### Profil Analizi
- Kullanıcının avatarı, adı, bio'su, konumu, şirketi, blog adresi ve Twitter hesabı
- Takipçi / takip edilen sayısı
- Hesap oluşturma tarihi
- İş arıyor rozeti (hireable durumuna göre)
- GitHub profiline direkt bağlantı

### İstatistik Paneli
- Toplam repo sayısı
- Toplam yıldız sayısı
- Toplam fork sayısı
- Takipçi ve takip edilen sayıları
- Animasyonlu, gradient renkli rakam gösterimi

### Profil Skoru (0-100)
Aşağıdaki metriklere göre ağırlıklı bir hesaplama ile 0-100 arası bir skor üretilir:
- Repo sayısı (maks. 30 puan)
- Toplam yıldız (maks. 25 puan)
- Toplam fork (maks. 10 puan)
- Takipçi sayısı (maks. 15 puan)
- Hesap yaşı bonusu
- Seri (streak) bonusları
- Aktif gün bonusları

Skor, SVG halka grafiği ile görselleştirilir. Skor seviyeleri:
- 90+ → Efsanevi
- 75+ → Mükemmel
- 60+ → İyi
- 40+ → Gelişiyor
- 20+ → Başlangıç
- 0-20 → Yeni Başlayan

### Seri Takibi (Streak)
- Güncel seri (bugünden geriye doğru aktif gün sayısı)
- En uzun seri
- Toplam aktif gün sayısı (son 365 gün)

### Teknoloji Dağılımı
- Chart.js ile interaktif doughnut (halka) grafik
- 22+ programlama dili için ikon ve renk desteği
- Her dil için yüzde hesabı ve renkli rozet
- Grafik üzerinde dil ikonları çizimi (Canvas 2D plugin)

### Aktivite Analizi
- **Haftalık**: Haftanın günlerine göre aktivite (Line/Area chart)
- **Aylık**: Aylara göre aktivite
- **Yıllık**: Yıllara göre aktivite
- Yıl seçimi desteği (haftalık ve aylık modlarda)
- Recharts kütüphanesi ile çizim

### Aktivite Isı Haritası
- GitHub tarzı 365 günlük katkı haritası
- 5 seviye yoğunluk renklendirmesi
- Ay etiketleri ve renk efsanesi
- Toplam aktif gün sayısı gösterimi

### Saatlik ve Günlük Aktivite
- 24 saatlik bar grafiği (hangi saatlerde daha aktif)
- 7 günlük bar grafiği (hangi günlerde daha aktif)
- En aktif saat ve gün bilgisi

### Katkı Türleri Dağılımı
- Push, Issue, PR, Fork, Star, Release vb. olay türleri
- Yatay bar grafiği ile yüzde ve adet gösterimi

### Son Aktiviteler
- Son 15 GitHub olayı zaman akışıyla gösterilir
- Her olay için ikon, açıklama, tarih ve göreli zaman
- Tıklanabilir olay satırları (ilgili repo'ya yönlendirir)

### Reposu Gösterimi
- **Podyum**: En çok yıldız alan 3 repo olimpiyat podyumu tarzında görselleştirme (altın, gümüş, bronz)
- **Tam Liste**: Tüm repolar yıldıza göre sıralı
  - Arşivlenmiş / Fork rozetleri
  - Açık issue sayısı
  - Topic etiketleri (en fazla 5 tanesi)
  - Son güncellenme tarihi

### AI Destekli Analiz
Gerçek yapay zeka kullanmaz, ancak kurallara dayalı akıllı bir analiz sistemi ile aşağıdaki değerlendirmeleri üretir:
- **Seviye değerlendirmesi**: Repo sayısına göre (Yolculuk Başladı → GitHub Ustası)
- **Teknoloji profili**: Ana dil ve çeşitlilik analizi
- **Topluluk etkisi**: Yıldız sayısına göre
- **Süre ve tutarlılık**: Hesap yaşı analizi
- **Seri analizi**: Aktiflik serisi değerlendirmesi
- **Gelişim önerileri**: Kişiselleştirilmiş ipuçları

### Kullanıcı Deneyimi
- Tamamen Türkçe arayüz
- Koyu tema (GitHub ilhamlı, #00ff88 yeşil vurgu rengi)
- Tab navigasyonu (Genel Bakış / Repolar / Aktivite / Analiz)
- 6 farklı CSS animasyonu (fade-up, spin, gradient shift, podium rise, pulse)
- Hover efektleri: kartlar yukarı kalkar, kartlar büzülür, avatar döner, satırlar sağa kayar
- Grid arka plan deseni
- Glow çizgi efektleri
- Responsive tasarım (tüm ekran boyutları)
- Klavye desteği (Enter tuşu ile arama)
- Loading spinner
- Kullanıcı dostu hata mesajları (404 ve diğer hatalar)

## Teknoloji Yığını

| Teknoloji | Versiyon | Kullanım Amacı |
|---|---|---|
| React | ^19.2.4 | UI çerçevesi |
| React DOM | ^19.2.4 | DOM işleme |
| Axios | ^1.14.0 | GitHub API istekleri |
| Recharts | ^3.8.1 | Çizgi / Alan grafikleri |
| Chart.js | 4.4.1 (CDN) | Doughnut / halka grafik |
| Framer Motion | ^12.38.0 | Mevcut (kullanılmıyor) |
| Create React App | 5.0.1 | Build araçları |
| Google Fonts | - | Space Grotesk + JetBrains Mono |

## Proje Yapısı

```
gitstats/
├── public/
│   ├── index.html                 # HTML kabuğu (Türkçe, Chart.js CDN, Google Fonts)
│   ├── favicon.ico
│   ├── logo192.png
│   ├── logo512.png
│   ├── manifest.json
│   └── robots.txt
├── src/
│   ├── index.js                   # React giriş noktası
│   ├── index.css                  # Global stiller (koyu tema, scrollbar)
│   ├── App.js                     # Ana bileşen, durum yönetimi, layout
│   ├── constants.js               # Renkler, dil metrikleri, olay ikonları
│   └── components/
│       ├── ProfileCard.js         # Profil kartı + istatistik gridi
│       ├── Charts.js              # Pie, heatmap, saatlik aktivite, katkı türleri
│       ├── Repos.js               # Podyum + repo listesi
│       ├── Analysis.js            # Profil skoru + AI analiz
│       └── RecentActivity.js      # Son aktivite zaman akışı
├── package.json
└── package-lock.json
```

## Kurulum

### Gereksinimler
- Node.js 16 veya üzeri
- npm veya yarn

### Adımlar

```bash
# Depoyu klonlayın
git clone https://github.com/kullanici-adi/gitstats.git

# Proje dizinine geçin
cd gitstats

# Bağımlılıkları yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm start
```

Uygulama varsayılan olarak `http://localhost:3000` adresinde çalışır.

### Production Build

```bash
npm run build
```

Oluşturulan dosyalar `build/` klasörüne kaydedilir. Herhangi bir static hosting servisine (Vercel, Netlify, GitHub Pages vb.).deploy edilebilir.

## Kullanım

1. Uygulamayı açın
2. Arama kutusuna bir GitHub kullanıcı adı yazın (örn: `torvalds`, `gaearon`)
3. "Analiz Et" butonuna tıklayın veya Enter tuşuna basın
4. 4 sekme arasında geçiş yaparak profili keşfedin:
   - **Genel Bakış**: Profil özeti, skor, teknoloji dağılımı ve son aktiviteler
   - **Repolar**: Podyum ve tüm repoların detaylı listesi
   - **Aktivite**: Grafikler, ısı haritası, saatlik/günlük analiz
   - **Analiz**: AI destekli değerlendirme ve teknoloji dağılımı

## API Kullanımı

Uygulama, GitHub REST API v3'ü kullanır:

| Endpoint | Açıklama |
|---|---|
| `GET /users/{username}` | Kullanıcı profil bilgileri |
| `GET /users/{username}/repos?per_page=100` | Kullanıcının repoları (en fazla 100) |
| `GET /users/{username}/events?per_page=100` | Kullanıcının son olayları |

> **Not**: GitHub API'si otomatik kimlik doğrulaması olmadan saatte 60 istek limiti uygular. Daha yüksek limit için bir Personal Access Token ile istek yapılması gerekir.

## Renk Paleti

| Renk | Kod | Kullanım |
|---|---|---|
| Arka plan | `#07090f` | Ana sayfa arka planı |
| Kart | `#0d1117` | Kart arka planları |
| Vurgu | `#00ff88` | Ana vurgu rengi |
| Hata | `#ff6b6b` | Hata mesajları, ikincil vurgu |
| Mor | `#7c3aed` | Üçüncü vurgu rengi |
| Mavi | `#00bfff` | Dördüncü vurgu rengi |
| Altın | `#ffd700` | Yıldız sayısı, birincilik |
| Metin | `#e6edf3` | Ana metin rengi |
| Soluk | `#7d8590` | İkincil metin, etiketler |




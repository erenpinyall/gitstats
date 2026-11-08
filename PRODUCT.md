# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Geliştiriciler, kendi GitHub profillerini merak ettikleri anda siteyi açıyor: "ne kadar aktifim, hangi dillerde çalışıyorum, profilim ne durumda?" sorusuna tek ekranda cevap arıyorlar. Çoğunlukla masaüstünde, bazen telefonda, işe alım sürecine hazırlanırken veya kendi ilerlemelerini takip ederken. Arayüz Türkçe.

## Product Purpose

Bir GitHub kullanıcı adı girildiğinde, herkese açık GitHub verisinden türetilmiş derin bir profil analizi tek sayfada sunmak: profil özeti, repo karnesi, dil dağılımı, aktivite yoğunluğu, seri/skor ve yorumlanmış içgörüler. Başarı, kullanıcının kendi profilini 30 saniye içinde "anladım" diyerek kapatması.

## Positioning

Dağınık tek-metrik rozetlerin (sadece yıldız sayısı, sadece katkı grafiği) aksine, profil verisini tek bir okunabilir karnede birleştirir: skor, seri, dil, saatlik ritim ve repo performansı aynı sayfada, birbirini açıklayacak şekilde.

## Operating Context

- Kullanıcı adı yapıştırılır, giriş yoktur, hesap oluşturulmaz.
- Veri GitHub REST API'den gelir; `api/github.js` sunucusuz proxy üzerinden çağrılır (Vercel).
- Token yoksa saatte 60 istek sınırı vardır; site bu sınırla çalışmak zorundadır.
- Sonuçlar oturum içinde hesaplanır; kalıcı veritabanı yoktur.
- Paylaşılabilir bir bağlantı veya dışa aktarma henüz yok.

## Capabilities and Constraints

- Profil: avatar, ad, bio, konum, şirket, blog, X hesabı, takipçi/takip, hesap yaşı, hireable.
- Repolar: en fazla 100 repo; yıldız/fork/issue, dil, topic, arşiv/fork durumu, son güncelleme.
- Olaylar: en fazla 100 son olay; tür dağılımı, saatlik/günlük ritim, 365 günlük ısı haritası.
- Türetilmiş: 0-100 profil skoru, güncel/en uzun seri, aktif gün sayısı, kural tabanlı "AI analiz" (gerçek model değil).
- Teknoloji: React 19 + Create React App, Recharts, Chart.js (CDN), axios. Inline stil ağırlıklı mevcut kod.
- Tasarım dili serbestçe değiştirilebilir; kullanıcı mevcut görünümü beğenmiyor ve tam yeniden tasarıma izin verdi.
- Koruması gereken şey ürün gerçeği ve işlevselliktir: aynı veri, aynı hesaplar, aynı tek-sayfa akışı, Türkçe arayüz.

## Brand Commitments

- Ürün adı: GitStats. Logosu veya kurumsal kimliği yok.
- Ton: teknik ama davetkâr; abartılı pazarlama dili yok, veriye saygılı.
- Kullanıcı tarafından bağlayıcı sayılan görsel kısıt yok.

## Evidence on Hand

- Gerçek veri kaynağı: GitHub REST API (canlı).
- Doğrulanmış müşteri, referans, benchmark, basın veya ödül verisi yok; bunlar uydurulmamalı.
- Ekran görüntüsü, logo, fotoğraf gibi marka görselleri yok.

## Product Principles

1. Derinlik tek ekranda: her bölüm bir başka soruyu cevaplar, süs değil.
2. Önce sayı, sonra yorum: kullanıcı ham değeri ve yorumu yan yana görür.
3. Sıfır sürtünme: giriş yok, tek alan, tek tuş; hata ve boş durumlar açık.
4. Verinin sınırını saklama: eksik veri "yok" olarak dürüstçe gösterilir.
5. Türkçe ve erişilebilir: klavye, kontrast ve hareket azaltma desteği varsayılan.

## Accessibility & Inclusion

Klavye ile tam kullanım (arama, sekmeler, bağlantılar), WCAG AA kontrast, `prefers-reduced-motion` desteği, renk körlüğünde ayırt edilebilir grafik kodlaması.

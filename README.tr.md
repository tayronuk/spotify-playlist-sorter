# Spotify Çalma Listesi Sıralayıcı (SpotiSort)

[English](README.md)

Spotify çalma listelerini sıralayan ve yeni sırayı Spotify'a kaydeden web uygulaması. Ada, sanatçıya, albüme, çıkış tarihine, eklenme tarihine ya da süreye göre sıralar. Next.js ve TypeScript ile yazıldı, arayüzü Türkçe ve İngilizce.

![Listeyi çıkış tarihine göre sıralama](docs/dashboard.png)

(Görüntüdeki şarkılar örnektir.)

## Kaydetme nasıl çalışıyor

Spotify'da sırayı değiştirmenin kolay yolu bütün listeyi yenisiyle değiştirmektir ama bu, yerel dosyaları siler ve "eklenme tarihi" sütununu sıfırlar. SpotiSort bunun yerine şarkıları tek tek taşır, hiçbir şey silinmez. Karşılığı hızdır: yüzlerce şarkılık bir listeyi kaydetmek bir dakika ya da daha uzun sürebilir. Yerel dosyalar ve podcast bölümleri en alta gider.

## Çalıştırma

Node.js 20.9 ya da üstü ve bir Spotify uygulaması gerekir.

1. [Spotify panelinde](https://developer.spotify.com/dashboard) bir uygulama oluştur ve şu yönlendirme adresini ekle:
   `http://127.0.0.1:3000/api/auth/callback/spotify`
2. Projeyi kur:
   ```bash
   git clone https://github.com/tayronuk/spotify-playlist-sorter.git
   cd spotify-playlist-sorter
   npm install
   ```
3. `.env.example` dosyasını `.env.local` adıyla kopyala; client ID, client secret ve rastgele bir `AUTH_SECRET` yaz.
4. `npm run dev` çalıştır ve http://127.0.0.1:3000 adresini aç. `localhost` kullanma, Spotify yönlendirme adresi olarak kabul etmez.

`npm test` sıralama kodunun testlerini çalıştırır.

## Bilinmesi gerekenler

- Enerji, tempo ve diğer ses özelliklerine göre sıralama yalnızca Spotify uygulamanın bunlara erişimi varsa çalışır. Spotify bunu Kasım 2024'te yeni uygulamalara kapattı. Erişimin yoksa düğmeler gri görünür.
- Spotify'ın Şubat 2026 API güncellemesindeki çalma listesi adreslerini kullanır. Bu bölümü sahte bir Spotify sunucusuyla denedim, önce listenin bir kopyasında dene.
- Adres `lib/auth.ts` içinde `127.0.0.1:3000` olarak sabittir. Başka yerde yayınlamak istersen oradan değiştir.

## Lisans

MIT

# Fluxydev — ücretsiz yayınlama

Bu proje Cloudflare Pages + Functions + D1 için hazırlanmıştır. Statik dosyalar `public/`, API uçları `functions/api/` içindedir.

## 1) Cloudflare kurulumu
1. GitHub'da yeni ve **private** bir depo açıp bu klasörün içeriğini yükle.
2. Cloudflare hesabı aç: https://dash.cloudflare.com/
3. Workers & Pages → Create → Pages → Connect to Git ile depoyu bağla.
4. Build command boş, Build output directory `public` olsun. Deploy et.
5. Cloudflare Pages projesi `*.pages.dev` adresi verir.

## 2) Veritabanı
1. Cloudflare Dashboard → Storage & databases → D1 → Create database → `fluxydev-db`.
2. D1 Console'da `schema.sql` içeriğini çalıştır.
3. Pages projesi → Settings → Functions → D1 database bindings → Add binding:
   - Variable name: `DB`
   - D1 database: `fluxydev-db`
4. Yeniden deploy et. `wrangler.toml` içindeki database_id yalnızca Wrangler CLI kullanacaksan doldurulur; Dashboard bağlantısı için zorunlu değildir.

## 3) Yönetici hesabı
1. Siteyi açıp normal kayıt ekranından kendi hesabını oluştur.
2. D1 Console'da aşağıdaki sorguyu kendi e-posta adresinle çalıştır:
   `UPDATE users SET is_admin=1 WHERE email='SENIN_EPOSTAN';`
3. Çıkış yapıp tekrar giriş yap. `/admin.html` yönetim paneli açılır.

## 4) Discord
Şu an Discord butonu genel Discord sayfasına gider. Kendi sunucu davet bağlantını `public/index.html` içindeki `id="discordLink"` öğesinin `href` değerine ekle. Bot veya Discord OAuth ile giriş istenirse ayrıca Discord Developer Portal uygulaması ve güvenli sunucu tarafı OAuth yapılandırması gerekir.

## 5) İndirmeler
Yönetim panelinden başlık, sürüm, açıklama ve HTTPS/HTTP dosya bağlantısı eklenir. Dosyaların kendisi bu örnekte barındırılmaz; ücretsiz bir dosya depolama alanına yükleyip bağlantısını eklersin.

## Güvenlik notları
- İlk sürüm temel bir başlangıç iskeletidir. Yayına almadan önce e-posta doğrulama, kayıt/giriş rate-limit, CSRF koruması, parola sıfırlama, mesaj spam koruması ve log/izleme eklenmelidir.
- Admin yetkisini yalnızca D1 Console üzerinden kendine ver; kullanıcı arayüzünde admin kaydı yoktur.
- Gerçek parolaları, API anahtarlarını veya Discord bot tokenlarını HTML/JS dosyalarına koyma.
- Ücretsiz plan limitleri ve koşulları değişebilir; yoğun kullanımda ücret çıkabilir.

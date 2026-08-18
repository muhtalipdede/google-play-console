# Google Play geliştirici profili

Bu klasör, [Play Console](https://play.google.com/console) üzerindeki **Muhtalip Dede** kişisel geliştirici hesabının **uzun ömürlü profil kimliğini** tutar.

**Herkese açık sayfa:** [play.google.com/store/apps/dev?id=6862159926694466208](https://play.google.com/store/apps/dev?id=6862159926694466208)

## Yaklaşım

Geliştirici sayfası tek bir uygulamaya veya kategoriye bağlı değil. Zamanla farklı alanlarda birçok uygulama yayınlanacak; profil bunun **şemsiyesi** olarak kalır.

| Katman | Ne anlatır | Ne zaman değişir |
|--------|------------|------------------|
| **Geliştirici profili** (bu klasör) | Muhtalip Dede — kişisel, kategori-bağımsız | Nadiren; yeni uygulama eklemek profili değiştirmez |
| **Uygulama listing’i** (her app’in kendi klasörü) | O uygulamanın adı, ikonu, ekran görüntüleri, açıklaması | Her yeni uygulama / büyük güncelleme |

Profil görsellerinde uygulama ikonu, ekran görüntüsü veya kategori ipucu (fitness, din, sosyal vb.) **olmamalı**. Her uygulama kendi kimliğini taşır; geliştirici sayfası sadece **Muhtalip Dede** der.

## Kimlik

| Alan | Değer |
|------|--------|
| Görünen ad | Muhtalip Dede |
| Hesap türü | Kişisel geliştirici |
| Destek e-posta | muhtalipdede@gmail.com |
| Website | [https://muhtalipdede.github.io](https://muhtalipdede.github.io) |
| Play apps hub | [https://muhtalipdede.github.io/apps](https://muhtalipdede.github.io/apps) |
| Adres | Cevizli Mahallesi Tugayyolu Caddesi No:69B Daire:55, Maltepe, İstanbul 34846, Türkiye |
| Geliştirici sayfası ID | `6862159926694466208` |
| Kayıt işlem kimliği | `PDS.8428-7466-4303-51636` |

**Kayıt işlem kimliği** (`PDS.…`): hesap açılırken ödenen Developer registration fee. Uygulama silme ve hesaplar arası uygulama transferinde istenir. Üç uygulama için de aynıdır. Forma `PDS.` dahil tam hali yazılır.

**SF Tech** kullanılmıyor. Kurumsal marka yok; hesap kişisel devam ediyor.

## Promosyon metni

Play Console → **Developer account** → **Developer page** → **Promotional text** (en fazla **140** karakter).

Varsayılan dil: **İngilizce (Amerika Birleşik Devletleri) – en-US**. Diğer dillerde boş veya eski metin varsa “Bazı dillerde hata var” çıkar; o çevirileri sil veya aşağıdakini yapıştır.

### en-US (varsayılan) — 88 karakter

```
Independent software engineer. I build and ship mobile apps across different categories.
```

### tr-TR (isteğe bağlı) — 103 karakter

```
Yazılım mühendisiyim. Farklı kategorilerde mobil uygulamalar geliştirir, zamanla yenilerini yayınlarım.
```

Uygulama adı, kategori veya SF Tech geçmez. Yeni app eklemek bu metni değiştirmez.

## Website ve gizlilik URL’leri

Play Console **Developer page → Website:** `https://muhtalipdede.github.io`

Uygulama listing / Data Safety için politika sayfaları (statik HTML, JS gerekmez):

| Uygulama | Privacy Policy |
|----------|----------------|
| Hub | [https://muhtalipdede.github.io/apps](https://muhtalipdede.github.io/apps) |
| Walk | [https://muhtalipdede.github.io/apps/walk/privacy.html](https://muhtalipdede.github.io/apps/walk/privacy.html) |
| Quran Companion | [https://muhtalipdede.github.io/apps/quran-companion/privacy.html](https://muhtalipdede.github.io/apps/quran-companion/privacy.html) |

Kaynak: `muhtalipdede.github.io` reposu. Yeni uygulama: `public/apps/<slug>/privacy.html` + `/apps` listesine satır.

## Ortak otomasyon

Playwright App content doldurucu ve Publisher API JWT: `scripts/play/` (bu klasör). Kullanım: `google-play-console/AGENTS.md`. Her uygulamanın listing metni ve `console-answers.ts` kendi reposunda kalır.

## Profil görselleri

Play Console → **Developer account** → **Developer page**

| Varlık | Spec | Dosya |
|--------|------|-------|
| Geliştirici ikonu | 512×512, JPEG veya 24-bit PNG (şeffaf değil), ≤ 1 MB | [`assets/developer-icon-512.png`](assets/developer-icon-512.png) |
| Üst banner | 4096×2304, JPEG veya 24-bit PNG (şeffaf değil), ≤ 1 MB | [`assets/developer-header-4096x2304.jpg`](assets/developer-header-4096x2304.jpg) |

**İkon:** **MD** monogram — tüm uygulamalar için ortak kişisel imza. Play daire kırpar; içerik merkezde kalmalı.

**Header:** **Muhtalip Dede** + *Software Engineer*. Uygulama adı veya kategori yok. Geometrik grid / ürün soyutlaması: sürekli uygulama üreten bir mühendis.

### Görsel dili (tüm uygulamalar için sabit)

- Zemin: near-black / cool slate (`#0B0D10`, `#111827`)
- Vurgu: electric cyan / blue (`#3B82F6`)
- Metin: off-white, modern sans-serif
- Stil: dijital, düz, Linear/Vercel hissi — kategori-nötr
- Kaçınılacaklar: orman yeşili, gold, serif, kağıt dokusu, doğa / ufuk, dinî motif, uygulama mockup’ı, neon mor

Bu görselleri **her yeni uygulamada yeniden üretme** — profil bir kez oturur, uygulama listing’leri ayrı yönetilir.

## Klasör yapısı

```
google-play-console/
├── PROFILE.md          ← geliştirici sayfası (bu dosya)
├── APPS.md             ← uygulama envanteri
└── assets/             ← profil ikonu + header (paylaşılan)
```

Her uygulamanın mağaza varlıkları kendi repo klasöründe:

| Uygulama | Paket | Store dokümanları |
|----------|--------|-------------------|
| Walk | `com.muhtalipdede.walk` | `walk-app/docs/store/` |
| Quran Companion | `com.muhtalipdede.qurancompanion` | `quran-app/docs/store/PLAY_CONSOLE.md`, `quran-app/store/` |

Yeni uygulama eklerken: repo’da yeni klasör + kendi `docs/store/` veya `store/` + `APPS.md` satırı ekle. Geliştirici profiline dokunma.

> Play `applicationId` artık `com.muhtalipdede.*` (Walk: `com.muhtalipdede.walk`, Quran Companion: `com.muhtalipdede.qurancompanion`). Kotlin `namespace` (`app.walk` vb.) Play paket adı değildir.

## Emekli uygulamalar (yayından kaldırılacak / silinecek)

| Uygulama | Paket | Not |
|----------|--------|-----|
| Aero Clock | `com.sftech.aeroclock` | yayındaydı |
| List Gen | `com.sftech.listgen` | yayındaydı |
| Get Together | `com.sftech.gettogether` | yayındaydı |
| Petimle | `com.muhtalipdede.pawesome` | draft — yayında değildi |

**Unpublish:** Play Console → uygulama → **App availability** → **Unpublished**.

**Sil:** aynı sayfada Delete app → paket adı + `PDS.8428-7466-4303-51636`. Petimle yayınlanmadığı için silinmesi diğerlerinden daha kolay olur. Silinen paket adı tekrar kullanılamaz.

## Yeni uygulama kontrol listesi

Profil ayrı; her uygulama için şunlar gerekir:

1. Play Console’da yeni uygulama oluştur
2. Uygulama ikonu (512), feature graphic, ekran görüntüleri
3. Kısa / uzun açıklama (EN + isteğe TR)
4. Kategori, içerik derecelendirmesi (IARC)
5. Gizlilik politikası URL’si (her uygulama kendi sayfası)
6. Data Safety formu (uygulamaya özel)
7. `APPS.md` envanterine ekle

Geliştirici sayfasına geri dönüp ikon/header’ı **değiştirmene gerek yok**.

## İlk kurulum kontrol listesi

1. Developer page → ikon + header yükle
2. Görünen ad: **Muhtalip Dede** (SF Tech referansı kalmasın)
3. Emekli üç uygulamayı unpublish / sil; Petimle (`com.muhtalipdede.pawesome`) draft’ı sil
4. İlk yeni uygulamayı yayınla; profil aynı kalır

## Geliştirici hesabı — kalan işler

Uygulama listing’i değil; **hesap** işleri. Play Console ana sayfasındaki kırmızı/sarı banner’lar bu listenin üstündedir.

### Şimdi (profil temizliği)

- [ ] Developer page kaydet: ikon, header, en-US promo
- [ ] Hatalı dilleri sil (boş / eski çeviri)
- [ ] Görünen ad **Muhtalip Dede** (SF Tech yok)
- [ ] Website: `https://muhtalipdede.github.io` (Developer page)
- [ ] Apps hub yayında: `https://muhtalipdede.github.io/apps`
- [ ] Aero Clock, List Gen, Get Together → unpublish veya sil
- [ ] Petimle (`com.muhtalipdede.pawesome`) draft’ı sil
- [ ] Get Together’da abonelik / IAP varsa Payments’ta durdur

### Hesap güvenliği ve doğrulama

- [ ] Google hesabında 2FA açık
- [ ] Play Console → **Account details**: yasal ad, adres, e-posta, telefon güncel
- [ ] **Identity verification** banner varsa kimlik + adres belgesi tamamla ([rehber](https://support.google.com/googleplay/android-developer/answer/10841920))
- [ ] **Payments profile** bağlı; ad/adres Account details ile aynı ([gerekli bilgiler](https://support.google.com/googleplay/android-developer/answer/13628312))
- [ ] En son Developer Distribution Agreement kabul edilmiş

Walk / ücretli özellik / IAP yoksa vergi ve “How you get paid” bekleyebilir. Get Together IAP kullandıysa merchant profil zaten vardır — vergi formunu (Türkiye: W-8BEN benzeri) güncel tut.

### Yeni uygulamalar gelmeden (bir kez karar)

- [ ] Yeni paket namespace: `com.muhtalipdede.<app>` (`pawesome` silinirse geri gelmez)
- [ ] Gizlilik host’u: `https://muhtalipdede.github.io/apps/<app>/privacy.html` (Walk ve Quran Companion hazır)
- [ ] Destek e-postası: `muhtalipdede@gmail.com` izleniyor mu?
- [ ] Play App Signing: her yeni app’te Play imzası (key kaybına karşı)

### Şimdilik gerekmez

- Organizasyon hesabı / D-U-N-S (kişisel devam)
- Collaborator / Users and permissions
- Play Console API — `quran-app` listing/AAB: `docs/store/AUTOMATION.md`
- Developer phone (kişisel hesapta herkese açık telefon zorunlu değil)

Sağlık, finans, VPN gibi kategorilerde Google **organization** isteyebilir. Walk Health & Fitness; yayın öncesi kategori kurallarını o uygulamanın listing’inde kontrol et.

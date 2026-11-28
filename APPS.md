# Uygulama envanteri

Geliştirici profili (`PROFILE.md`) tüm uygulamalar için ortaktır. Bu dosya hesaptaki uygulamaları takip eder.

**Geliştirici:** Muhtalip Dede  
**Profil:** [Play Store](https://play.google.com/store/apps/dev?id=6862159926694466208)

Son kontrol: **28 Kasım 2026**. Play sürümleri Play Developer API'nin production kanalından; "yayında" mağaza sayfasının herkese açık olduğu anlamına gelir. App Store sürümleri Apple'ın genel arama servisinden (ABD mağazası).

## Durum özeti

| Durum | Adet | Uygulamalar |
|-------|------|-------------|
| Play'de yayında | 9 | Walk, Quran Companion, Don't Blink, Merge Colors, Cargo Jam, Harbor Stack, Kelime Yolu, Merge Guardians, Metro Control |
| Play'de incelemede | 1 | Legends of the Steppe |
| Play iç test | 1 | Pop Cascade |
| App Store'da yayında | 4 | Don't Blink, Merge Colors, Cargo Jam, Merge Guardians |
| App Store'da incelemede | 3 | Harbor Stack, Metro Control, Legends of the Steppe |
| Play'de yayında değil | 7 | My Body, Lane Lift, Brain Dump, Pulse, Spinout, Stick, Still |
| Başka geliştirici hesabı | 1 | Reisi Seviyorum |
| Emekli (SF Tech dönemi) | 4 | Aero Clock, List Gen, Get Together, Petimle (draft) |

---

## Yayında ve incelemede

| Uygulama | Paket | Klasör | Google Play (production) | App Store | Gelir (Android) | Not |
|----------|-------|--------|--------------------------|-----------|-------|-----|
| Walk | `com.muhtalipdede.walk` | `walk-app/` (iOS: `walk-ios/`) | **Yayında** · 0.5.1 (6) | Yok | Reklamsız | Bilinçli olarak reklamsız ve Analytics'siz kalıyor |
| Quran Companion | `com.muhtalipdede.qurancompanion` | `quran-app/` | **Yayında** · 0.1.0 (7) | Yok | Yok | |
| Don't Blink | `com.muhtalipdede.dontblink` | `dont-blink-game-app/` (iOS: `dont-blink-game-ios/`) | **Yayında** · 0.2.5 (8) | **Yayında** · 0.1.0 | AdMob + reklam kaldırma | Firebase Analytics |
| Merge Colors | `com.muhtalipdede.mergecolors` | `merge-colors-app/` (iOS: `merge-colors-ios/`) | **Yayında** · 0.2.0 (2) | **Yayında** · 0.1.0 ("Swipe Merge Colors") | AdMob (ödüllü ikinci şans + geçiş) | Console id `4973440454306079306` · UMP, Firebase Analytics |
| Cargo Jam | `com.muhtalipdede.cargojam` | `cargo-jam/` | **Yayında** · 1.4.1 (9) | **Yayında** · 1.1.1 (1.3.0 incelemede) | AdMob + mediation (Unity Ads, Liftoff) | Android 80 seviye, 16 dil · Firebase Analytics |
| Harbor Stack | `com.muhtalipdede.harborstack` | `harbor-stack/` | **Yayında** · 1.1.1 (6) | İncelemede · 1.0.0 | AdMob (iOS reklamsız) | Firebase Analytics |
| Kelime Yolu | `com.muhtalipdede.kelimeyolu` | `kelime-yolu/` | **Yayında** · 1.1.4 (6) | Yok | AdMob | Firebase Analytics |
| Merge Guardians | `com.muhtalipdede.mergeguardians` | `merge-guardians/` (uygulama `apps/game`) | **Yayında** · 0.5.4 (9) | **Yayında** · 1.1.0 | AdMob + IAP + mediation (Unity Ads, Liftoff) | Firebase Analytics |
| Metro Control | `com.muhtalipdede.metrocontrol` | `metro-control/` | **Yayında** · 0.3.2 (8) | İncelemede · 1.0.0 | AdMob (iOS reklamsız) | Firebase Analytics |
| Legends of the Steppe | `com.muhtalipdede.legendsofthesteppe` | `legends-of-the-steppe/` | İncelemede · 0.2.1 (3) | İncelemede · 1.0.0 | AdMob + reklam kaldırma | Play'deki ilk sürüm; Analytics'li 0.2.3 hazır, ilk sürüm onaylanınca gönderilecek |
| Pop Cascade | `com.muhtalipdede.popcascade` | `pop-cascade/` | İç test · 1.0.3 | Oluşturulmadı | | Console app `4976205610158479965` · production incelemesi bekliyor |

---

## Play'de yayında değil

| Uygulama | Paket | Klasör | Durum |
|----------|-------|--------|-------|
| My Body | `com.muhtalipdede.mybody` | `my-body/` | Geliştirmede: Expo MVP 0.1.0 (son commit 11 Ekim 2026), Play uygulaması oluşturulmadı, iOS yok |
| Lane Lift | `com.muhtalipdede.lanelift` | `lane-lift/` | Mağaza sayfası yok |
| Brain Dump | `com.muhtalipdede.braindump` | bu repoda yok | Mağaza sayfası yok |
| Pulse | `com.muhtalipdede.pulse` | bu repoda yok | Mağaza sayfası yok |
| Spinout | `com.muhtalipdede.spinout` | bu repoda yok | Park edildi |
| Stick | `com.muhtalipdede.stick` | bu repoda yok | Park edildi |
| Still | `com.muhtalipdede.still` | bu repoda yok | Park edildi |

---

## Başka geliştirici hesabı

Bu hesapta yayınlanmayacak; burada yalnızca klasör karışmasın diye listeleniyor.

| Uygulama | Paket | Klasör | Durum |
|----------|-------|--------|-------|
| Reisi Seviyorum | `com.reisiseviyorum.app` | `reisi-seviyorum-app/` (mobil + admin + landing + Supabase) | Ayrı Play/Apple hesabı için planlandı (`docs/STORE-DEVELOPER-ACCOUNTS.md`); 28 Kasım 2026'da iki mağazada da yok. Son commit 20 Eylül 2026 |

---

## Emekli — SF Tech dönemi

28 Kasım 2026 itibarıyla hiçbirinin Play sayfası herkese açık değil (unpublish edilmiş ya da silinmiş).

| Uygulama | Paket | Not |
|----------|--------|-----|
| Aero Clock | `com.sftech.aeroclock` | Saat aracı |
| List Gen | `com.sftech.listgen` | Todo listesi |
| Get Together | `com.sftech.gettogether` | Dating / etkinlik — Mature 17+ |
| Petimle | `com.muhtalipdede.pawesome` | Pet uygulaması, hiç yayınlanmadı (draft) |

**Silme formu** (her uygulama için): paket adı + kayıt işlem kimliği `PDS.8428-7466-4303-51636` (`PROFILE.md`).

---

## Planlanan / gelecek

Yeni uygulamalar eklendikçe buraya satır ekle. Şablon:

```markdown
| Uygulama adı | `com....` | Kategori | `app-klasörü/` | `.../docs/store/` | taslak / geliştirmede / yayında |
```

Farklı kategoriler (araç, eğitim, oyun, yaşam tarzı vb.) aynı geliştirici profili altında yayınlanabilir; profil görselleri değişmez.

---

## Yeni uygulama ekleme

1. Repoda yeni klasör oluştur
2. `docs/store/` veya `store/` altında listing + varlık spec’lerini tanımla
3. Bu tabloya satır ekle
4. `scripts/play/console-answers.ts` yaz; `play:console` scriptini `google-play-console` doldurucusuna bağla
5. Play Console’da uygulamayı oluştur; geliştirici sayfasına dokunma
6. Yayınlandığında durumu **yayında** olarak güncelle

## Paket adı notu

Eski uygulamalar `com.sftech.*`. Yeni namespace `com.muhtalipdede.*` (ör. Petimle: `com.muhtalipdede.pawesome`). Paket adı mağaza görünen adından bağımsızdır; silinen paket adı tekrar kullanılamaz.

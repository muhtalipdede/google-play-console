# Uygulama envanteri

Geliştirici profili (`PROFILE.md`) tüm uygulamalar için ortaktır. Bu dosya hesaptaki uygulamaları takip eder.

**Geliştirici:** Muhtalip Dede  
**Profil:** [Play Store](https://play.google.com/store/apps/dev?id=6862159926694466208)

## Durum özeti

| Durum | Adet | Not |
|-------|------|-----|
| Emekli (yayındaydı → unpublish / sil) | 3 | Eski SF Tech dönemi |
| Draft (yayında değildi → sil) | 1 | Petimle |
| Geliştirmede | 1 | Walk |
| Play hazırlığı | 2 | Quran Companion, Merge Colors |
| Yayında | 0 | |

---

## Emekli — yayından kaldırılacak / silinecek

| Uygulama | Paket | Durum | Not |
|----------|--------|--------|-----|
| Aero Clock | `com.sftech.aeroclock` | yayındaydı | Saat aracı |
| List Gen | `com.sftech.listgen` | yayındaydı | Todo listesi |
| Get Together | `com.sftech.gettogether` | yayındaydı | Dating / etkinlik — Mature 17+ |
| Petimle | `com.muhtalipdede.pawesome` | **yayında değildi (draft)** | Pet uygulaması — silinecek |

**Silme formu** (her uygulama için): paket adı + kayıt işlem kimliği `PDS.8428-7466-4303-51636` (`PROFILE.md`).

---

## Geliştirmede — bu repo

| Uygulama | Paket | Kategori | Klasör | Store docs |
|----------|--------|----------|--------|------------|
| Walk | `com.muhtalipdede.walk` | Health & Fitness | `walk-app/` | `walk-app/docs/store/` |
| Quran Companion | `com.muhtalipdede.qurancompanion` | Books & Reference | `quran-app/` | `quran-app/docs/store/PLAY_CONSOLE.md` |
| Don't Blink | `com.muhtalipdede.dontblink` | Games / Casual | `dont-blink-game-app/` | `dont-blink-game-app/docs/store/` |
| Merge Colors | `com.muhtalipdede.mergecolors` | Games / Puzzle | `merge-colors-app/` | `merge-colors-app/docs/store/` | Console id `4973440454306079306` · listing+AAB · internal completed · production draft · App content partial (finish Dashboard checklist → Send for review) |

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

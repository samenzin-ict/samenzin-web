<!-- Approved by the maintainer on 25 December 2026. Written in Turkish because it was agreed in that language. -->
# LMS planı: Moodle + site entegrasyonu

> **Değişiklik, 26 Aralık 2026 (bakımcının kararı).** Öncelik siteyi bozmamak: Moodle ayrı bir
> uygulama, ayrı repo, ayrı subdomain ve ayrı deploy. Moodle hiç kurulmasa veya çökse de site
> aynı şekilde çalışır. Bu bölüm, aşağıda çeliştiği her yerin önüne geçer:
>
> - Kurulum dosyaları bu repoda değil, ayrı Moodle reposunda durur (`infra/moodle/` yok).
> - `moodleCourseId` alanı ve migration yok. Mevcut `Aanmeldlink` (`registrationUrl`) Moodle
>   kursunu gösterir. `src/lib/moodle.ts` bu adresin bizim Moodle'a ait olduğunu denetler.
> - **Kayıtlar iki yönde bağlı (26 Aralık, bakımcının geri bildirimi).** Aanmeldlink'i Moodle
>   kursuna giden bir kursta siteden kayıt iki tarafa da yazılır; Moodle'dan yapılan kayıt ve
>   ilerleme sitede canlı okunur, kopyalanmaz. Yalnızca serbest kayda açık kurslar siteden
>   kaydedilir; ücretli veya şifreli kurs üyeyi Moodle'a gönderir.
> - Üye girişi, `Members`, `CourseEnrolments` ve `EnrolPanel` değişmez. Aşama 5'teki "kaydı
>   kapat" adımı yapılmaz; Aanmeldlink'i olmayan kurs eskisi gibi sitede kayıt alır.
> - `Members.beforeDelete` Moodle'a bağlanmaz: Moodle kapalıyken üye silinemez olurdu.
>   **Yayından önce karar gerekir:** silinen üyenin Moodle hesabını kim, nasıl silecek?
> - Giriş butonunda `checkRateLimit` yok: yalnızca oturumu açık üye kullanabilir ve saatlik
>   sınır normal kullanımı engellerdi.

## Context

Vakıf, içerik yüklenebilen, öğrencilerin kaydolup ders takip edebildiği bir öğrenme platformu istiyor. Sitede bugün yalnızca dış kabuk var: katalog (`/cursussen`), üye kaydı, elle girilen ilerleme ve sertifika. Ders içeriği, öğretmen rolü, test ve ödeme yok.

**Senin kararların**

| Konu | Karar |
|---|---|
| Platform | Moodle (H5P çekirdeğinde var), kendi VPS'imizde, alt alan adında |
| Öğrenciler | Üyeler ve dışarıdan yetişkinler; ilk yıl 50'ye kadar |
| Ders biçimi | Kendi hızında online ve öğretmenli grup |
| Giriş | Üyelere ilk günden SSO; dışarıdan gelenler Moodle hesabı açar |
| İlk sürümde şart | Testler, ücretli kurslar |
| Sitedeki kurs bölümü | Yeni kayıt, ilerleme ve sertifikayı Moodle devralır; eski kayıtlar silinmez |

**Değerlendirilen yaklaşımlar:** Payload'ı genişletmek (test, grup, ödeme ve dış hesabı kendimiz yazardık), Frappe Learning (aynı ikinci sistem yükü, Mollie yolu doğrulanmadı), yönetilen Moodle hosting (önerimdi; VPS seçildi).

## Kapsam

**İlk sürüm**
- Kurs, bölüm, metin, dosya, video, H5P; tamamlanma takibi
- Quiz: otomatik puan, geçme notu, not defteri
- Gruplar, ders takvimi, canlı ders için toplantı linki
- Profiller ve roller: yönetici, kurs yöneticisi, öğretmen, öğrenci
- Mollie ile ücretli kayıt, ücretsiz kurslarda kendi kendine kayıt
- Tamamlama sertifikası ve yoklama (eklentiler Aşama 0'dan geçerse)
- Hollandaca arayüz, vakfın renkleri ve logosu

**Sonraya:** ödev akışı, forum/soru-cevap, mobil uygulama, Moodle ilerlemesini `/mijn` içinde göstermek, 18 yaş altı, gömülü canlı ders. (Ödev ve forum Moodle'da hazır; ilk sürümde açmıyoruz.)

## Mimari

```
samenzin sitesi (Vercel)                 leren.<alan adı> (AB'de VPS)
/cursussen   vitrin, fiyat  --link-->    Moodle 5.3 LTS + PostgreSQL 17
/mijn        "Naar mijn cursus"          H5P, Quiz, not, sertifika
   | sunucudan web servis çağrısı  -->   auth_userkey: tek kullanımlık link
   | <-- kısa ömürlü giriş linki         paygw_mollie + enrol_gwpayments
```

### SSO: `auth_userkey` (Catalyst)
Site OpenID sağlayıcısı olmaz. Oturumu doğrulanan üye için sunucu Moodle'dan tek kullanımlık giriş linki ister ve üyeyi oraya yönlendirir.

- Eşleme alanı `idnumber` = `member-<id>`. **E-posta ile otomatik eşleme yok**; aksi halde aynı e-postayla önceden açılmış bir hesap üyeye bağlanabilirdi.
- E-posta Moodle'da zaten varsa giriş durur, üyeye iletişim mesajı çıkar, yönetici hesabı elle bağlar.
- Moodle yöneticilerine asla `idnumber` verilmez: sızan bir token yönetici girişi üretemesin.
- Link ömrü 60 saniye. Token yalnızca sunucuda durur, yalnızca gereken web servis fonksiyonlarına yetkilidir.
- Üyeliği biten kişi SSO ile giremez. Ücretli kursu sürüyorsa yönetici hesabını normal Moodle girişine çevirir.

### Sürüm riski
| Eklenti | Beyan edilen Moodle desteği |
|---|---|
| `paygw_mollie` | 4.4–5.3 |
| `enrol_gwpayments` | 4.5–5.3 |
| `auth_userkey` | 4.5–5.0; bakımcı 5.2 sorusuna "kendiniz test edin" demiş |
| Sertifika, yoklama (`mod_customcert`, `mod_attendance`) | Henüz bakılmadı |

Bu yüzden Aşama 0 bir geçiş kapısıdır. `auth_userkey` 5.3'te çalışmazsa sırayla: Moodle 4.5 LTS (güvenlik desteği Ekim 2027'de biter) ya da sitede OIDC sağlayıcısı. İkisi de sana sorulmadan seçilmez.

## Aşamalar

### 0. Yerel deneme (atılacak ortam)
Docker'da Moodle 5.3 ve beş eklenti. Sahte verilerle: SSO, Mollie **test** ödemesi, H5P puanının not defterine düşmesi, Hollandaca sertifika. Sonuç yazılır, sürüm kesinleşir.

### 1. Sunucu
- AB'de VPS, başlangıç önerisi 2 vCPU / 4 GB / 80 GB; Debian 13, nginx, PHP 8.4, PostgreSQL 17. Web kökü Moodle'ın `public/` dizini, `moodledata` web kökü dışında.
- TLS, güvenlik duvarı, yalnız anahtarla SSH, otomatik işletim sistemi yamaları, dakikalık Moodle cron, disk ve erişilebilirlik uyarısı.
- Her gece şifreli veritabanı + `moodledata` yedeği, sunucu dışında ayrı bir özel bucket'a (`samenzin-media` değil; o herkese açık). **Geri yükleme denenmeden yayına çıkılmaz.**
- Yapılandırma ve kurulum betikleri `infra/moodle/`, işletme kılavuzu `docs/moodle.md`. Sırlar repoya girmez.
- En az **iki** kişide sunucu ve yönetici erişimi; yöneticilerde Moodle'ın iki adımlı doğrulaması.

### 2. Moodle yapılandırması
- E-posta doğrulamalı kayıt; misafir girişi kapalı. reCAPTCHA ve izleyici gömme (ör. YouTube) yok: çerez bildirimi gerektirmeme kararı korunur. Videolar kendi sunucumuzda.
- Roller, Hollandaca, tema renkleri `docs/design/README.md`'den, bir örnek kurs şablonu.
- WCAG kontrolü: örnek kurs klavye ve ekran okuyucuyla gezilir; erişilemeyen H5P türleri kullanılmaz.

### 3. Site entegrasyonu
- `src/collections/Courses.ts`: opsiyonel `moodleCourseId` (Hollandaca etiket) + migration. Yalnız ekleme, veri kaybı yok.
- `src/lib/moodle.ts` (yeni): giriş linki isteme ve kullanıcı silme. `src/lib/mollie.ts` gibi, ayar yoksa özellik kapalı kalır. Değişkenler `MOODLE_URL`, `MOODLE_TOKEN` → `.env.example`, `docs/environments.md`.
- Yeni server action: `getMember()` ile oturum, `checkRateLimit` ile sınır, sonra yönlendirme. Tarayıcıdan URL değil yalnızca kurs kimliği alınır; hedef sunucuda kurulur (açık yönlendirme olmaz). `Link` değil form kullanılır, prefetch anahtar üretmesin.
- `src/app/(frontend)/cursussen/[slug]/page.tsx`: `moodleCourseId` varsa üyeye SSO butonu, diğerlerine Moodle kurs linki. `registrationUrl` davranışı aynı kalır.
- `src/app/(portal)/mijn/(beveiligd)/cursussen/page.tsx`: Moodle'a giriş butonu; eski kayıtlar ve sertifikalar altta kalır.
- `src/collections/Members.ts` `beforeDelete`: Moodle hesabı da silinir. Moodle'a ulaşılamazsa silme durur ve hata loglanır; gecelik `prune` yeniden dener.
- Metinler `src/i18n/locales` içine.

### 4. Ödeme, gizlilik, pilot
- **Ödeme kodundan önce sayman/yönetimle:** kurs gelirinin KDV ve ANBI durumu, iade ve cayma koşulları, fatura, kayıt saklama süresi. Mollie'de kurslar için ayrı profil/anahtar, bağış raporlarına karışmasın.
- `docs/verwerkingsregister.md`: yeni Moodle kaydı (dış öğrenciler, notlar, ödemeler, VPS sağlayıcısı, saklama süresi). Gizlilik bildirimi güncellenir; hareketsiz dış hesaplar için süre yönetimce belirlenir.
- 1 ücretsiz + 1 ücretli kurs ve 5–10 kişiyle pilot.

### 5. Geçiş
- Sitede yeni kurs kaydı kapatılır (`enrolInCourse` ve `EnrolPanel` kayıt düğmesi). `CourseEnrolments` ve `/mijn/certificaten` salt geçmiş olarak kalır; başlamış kurslar eskisi gibi tamamlanır.
- `ROADMAP.md`, `ARCHITECTURE.md`, `CLAUDE.md` stack tablosu, `PROGRESS.md` ve ADR güncellenir.

## Yayından önce senden/yönetimden gerekenler
1. VPS sağlayıcısı ve aylık bütçe onayı, alt alan adı (önerim `leren.`)
2. İkinci sunucu sorumlusunun adı
3. Aşama 4'teki mali ve gizlilik kararları

Aşama 0 bunların hiçbirini beklemez.

## Doğrulama
- `pnpm lint`, `pnpm typecheck`, `pnpm build`; migration önce yerelde, sonra `dev`'de.
- **SSO:** üye ilk girişte hesap alır, ikincide aynı hesaba girer; kullanılmış ve süresi geçmiş link reddedilir; biten üyelik giremez; e-posta çakışması hesap bağlamaz; Moodle kapalıyken site anlaşılır hata verir.
- **Öğrenci yolu:** dış kullanıcı kaydolur, e-postasını doğrular, Mollie test ödemesi yapar, kursa girer, quiz'i geçer, sertifika alır. İptal edilen ödeme erişim vermez.
- **Yetki:** öğrenci başka öğrencinin notunu, öğretmen başka kursu göremez.
- **Silme:** üye silinince Moodle hesabı da silinir.
- **Yedek:** boş bir sunucuya geri yüklenir ve kurs açılır.
- Site sayfaları 360, 768 ve 1280 px'te, klavyeyle, konsol hatasız.

## Çalışma biçimi
Büyük bir değişiklik olduğu için tüm iş `dev`'den açılan ayrı bir `feat/lms-moodle` branch'inde yapılır. `dev`'e ancak sen onaylayınca birleştirilir; `dev`'e birleştirme Preview'a deploy eder ve Neon `dev` migration'ını çalıştırır. Uygulama auto mode'da ilerler.


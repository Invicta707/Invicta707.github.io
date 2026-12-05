// KaPPS sitesi üreticisi: `node build.mjs` tüm HTML sayfalarını yeniden yazar (bağımlılık yok).
// Metinleri burada düzenleyin, sonra çalıştırıp commit edin. Sayfalar: / · /kitty-bazaar/ · /privacy/ · /terms/
// (İngilizce kökte, Türkçe her birinin altında /tr/).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const SITE = 'https://invicta707.github.io';
const EMAIL = 'cefersoykamil@gmail.com';
const EFFECTIVE = { en: '5 December 2026', tr: '5 Aralık 2026' };
/** Play kaydı yayına çıkınca bu satırı açın: */
const PLAY_URL = null; // `https://play.google.com/store/apps/details?id=com.kapps.kittybazaar`
const YEAR = 2026;

const T = {
  en: {
    other: 'tr', otherName: 'Türkçe', home: 'Home', game: 'Kitty Bazaar', privacy: 'Privacy', terms: 'Terms',
    contact: 'Contact', play: 'Get it on Google Play', soon: 'Coming soon to Google Play', more: 'More about the game',
  },
  tr: {
    other: 'en', otherName: 'English', home: 'Ana sayfa', game: 'Kitty Bazaar', privacy: 'Gizlilik', terms: 'Koşullar',
    contact: 'İletişim', play: "Google Play'den edinin", soon: "Yakında Google Play'de", more: 'Oyun hakkında',
  },
};

const path = (page, lang) => `/${page ? page + '/' : ''}${lang === 'tr' ? 'tr/' : ''}`;
const mail = `<a href="mailto:${EMAIL}">${EMAIL}</a>`;

function layout({ lang, page, title, description, body }) {
  const t = T[lang];
  const nav = [
    ['', t.home],
    ['kitty-bazaar', t.game],
    ['privacy', t.privacy],
    ['terms', t.terms],
  ]
    .map(([p, n]) => `<a href="${path(p, lang)}"${p === page ? ' aria-current="page"' : ''}>${n}</a>`)
    .join('');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${SITE}${path(page, lang)}">
<link rel="alternate" hreflang="en" href="${SITE}${path(page, 'en')}">
<link rel="alternate" hreflang="tr" href="${SITE}${path(page, 'tr')}">
<link rel="alternate" hreflang="x-default" href="${SITE}${path(page, 'en')}">
<link rel="icon" href="/assets/img/kitty-bazaar-icon.webp" type="image/webp">
<meta name="theme-color" content="#c9787a">
<link rel="preload" href="/assets/fonts/baloo-2-latin-800-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body>
<header class="top">
<a class="brand" href="${path('', lang)}" aria-label="KaPPS">Ka<span>PP</span>S</a>
<nav>${nav}<a href="${path(page, t.other)}" hreflang="${t.other}" lang="${t.other}">${t.otherName}</a></nav>
</header>
<main>
${body.trim()}
</main>
<footer>
© ${YEAR} KaPPS · ${t.contact}: <a href="mailto:${EMAIL}">${EMAIL}</a> ·
<a href="${path('privacy', lang)}">${t.privacy}</a> · <a href="${path('terms', lang)}">${t.terms}</a>
</footer>
</body>
</html>
`;
}

function playButton(lang) {
  const t = T[lang];
  return PLAY_URL
    ? `<a class="btn" href="${PLAY_URL}">${t.play}</a>`
    : `<span class="btn soon" aria-disabled="true">${t.soon}</span>`;
}

// ---------------------------------------------------------------- Ana sayfa
const home = {
  en: () => `
<section class="card hero">
<h1>KaPPS</h1>
<p class="lead">Small, cozy mobile games made with care by an independent developer.</p>
<div class="app">
<img src="/assets/img/kitty-bazaar-icon.webp" alt="Kitty Bazaar icon" width="112" height="112">
<div>
<h2>Kitty Bazaar</h2>
<p>Pop cubes, restore an old Istanbul bazaar, and help Tarçın the street cat!</p>
<div class="links">${playButton('en')}<a href="${path('kitty-bazaar', 'en')}">${T.en.more}</a></div>
</div>
</div>
</section>
<section class="card">
<h2 style="margin-top:0">Contact</h2>
<p>Questions, support or privacy requests: ${mail}</p>
<p class="muted">Kitty Bazaar: <a href="${path('privacy', 'en')}">Privacy policy</a> · <a href="${path('terms', 'en')}">Terms of use</a></p>
</section>`,
  tr: () => `
<section class="card hero">
<h1>KaPPS</h1>
<p class="lead">Bağımsız bir geliştiricinin özenle yaptığı küçük, sıcak mobil oyunlar.</p>
<div class="app">
<img src="/assets/img/kitty-bazaar-icon.webp" alt="Kitty Bazaar simgesi" width="112" height="112">
<div>
<h2>Kitty Bazaar</h2>
<p>Küpleri patlat, eski İstanbul çarşısını onar, sokak kedisi Tarçın'a yardım et!</p>
<div class="links">${playButton('tr')}<a href="${path('kitty-bazaar', 'tr')}">${T.tr.more}</a></div>
</div>
</div>
</section>
<section class="card">
<h2 style="margin-top:0">İletişim</h2>
<p>Soru, destek ya da gizlilik talepleri: ${mail}</p>
<p class="muted">Kitty Bazaar: <a href="${path('privacy', 'tr')}">Gizlilik politikası</a> · <a href="${path('terms', 'tr')}">Kullanım koşulları</a></p>
</section>`,
};

// ---------------------------------------------------------------- Oyun sayfası
const shots = (lang) => {
  const alt =
    lang === 'tr'
      ? ['Level 1 oyun tahtası', 'Onarılan çarşı', 'Level kazanma ekranı']
      : ['Level 1 game board', 'The bazaar being restored', 'Level won screen'];
  return `<div class="shots">${['level1', 'carsi', 'kazanma']
    .map((n, i) => `<img src="/assets/img/device-${n}.webp" alt="${alt[i]}" width="360" height="800" loading="lazy">`)
    .join('')}</div>`;
};
const game = {
  en: () => `
<section class="card">
<div class="app" style="margin-top:0">
<img src="/assets/img/kitty-bazaar-icon.webp" alt="Kitty Bazaar icon" width="112" height="112">
<div><h1 style="margin:0">Kitty Bazaar</h1><p>A cozy cube-popping puzzle game by KaPPS · Android</p>${playButton('en')}</div>
</div>
${shots('en')}
<p class="lead">Meet Tarçın, a cheerful orange street cat. The old bazaar by the sea has seen better days — help bring it back to life.</p>
<ul>
<li><b>Tap, pop, restore:</b> tap two or more touching cubes of the same color. Win levels, earn stars, rebuild the bazaar.</li>
<li><b>Big pops:</b> Rockets, Bombs and Yarn Balls, plus combos when you put them side by side.</li>
<li><b>Six places to rebuild:</b> Fishermen's Pier, Tea Garden, Spice Market, Caravanserai, Galata Rooftops and Ferry Pier.</li>
<li><b>150 levels</b>, short and relaxing; plays offline; 10 languages.</li>
</ul>
<p>Free to play with optional in-app purchases and ads. Players who make any purchase don't see interstitial ads.</p>
<h2>Support</h2>
<p>Found a bug or lost a purchase? Write to ${mail} with your phone model and, for purchases, the Google Play order number (starts with <code>GPA.</code>).</p>
<p><a href="${path('privacy', 'en')}">Privacy policy</a> · <a href="${path('terms', 'en')}">Terms of use</a></p>
</section>`,
  tr: () => `
<section class="card">
<div class="app" style="margin-top:0">
<img src="/assets/img/kitty-bazaar-icon.webp" alt="Kitty Bazaar simgesi" width="112" height="112">
<div><h1 style="margin:0">Kitty Bazaar</h1><p>KaPPS'ten sıcacık bir küp patlatma bulmacası · Android</p>${playButton('tr')}</div>
</div>
${shots('tr')}
<p class="lead">Tarçın'la tanış: neşeli, turuncu bir sokak kedisi. Deniz kenarındaki eski çarşı günlerini görmüş geçirmiş; onu yeniden canlandırmasına yardım et.</p>
<ul>
<li><b>Dokun, patlat, onar:</b> aynı renkte bitişik iki ya da daha fazla küpe dokun. Level kazan, yıldız topla, çarşıyı onar.</li>
<li><b>Büyük patlamalar:</b> Roket, Bomba ve Yumak; yan yana gelince güçlü kombolar.</li>
<li><b>Onarılacak altı yer:</b> Balıkçı İskelesi, Çay Bahçesi, Baharat Çarşısı, Kervansaray, Galata Çatıları ve Vapur İskelesi.</li>
<li><b>150 level</b>, kısa ve dinlendirici; internetsiz oynanır; 10 dil.</li>
</ul>
<p>Ücretsiz oynanır; isteğe bağlı uygulama içi satın alma ve reklam içerir. Herhangi bir satın alma yapan oyuncu geçiş reklamı görmez.</p>
<h2>Destek</h2>
<p>Bir hata mı buldunuz ya da satın aldığınız bir şey mi görünmüyor? Telefon modelinizi ve satın almalarda Google Play sipariş numarasını (<code>GPA.</code> ile başlar) ekleyerek ${mail} adresine yazın.</p>
<p><a href="${path('privacy', 'tr')}">Gizlilik politikası</a> · <a href="${path('terms', 'tr')}">Kullanım koşulları</a></p>
</section>`,
};

// ---------------------------------------------------------------- Gizlilik politikası
const L = {
  google: 'https://policies.google.com/privacy',
  firebase: 'https://firebase.google.com/support/privacy',
  ads: 'https://policies.google.com/technologies/ads',
  partners: 'https://policies.google.com/technologies/partner-sites',
  revenuecat: 'https://www.revenuecat.com/privacy',
  play: 'https://payments.google.com/payments/apis-secure/u/0/get_legal_document?ldo=0&ldt=privacynotice',
};
const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;

const privacy = {
  en: () => `
<article class="card doc">
<h1>Kitty Bazaar — Privacy Policy</h1>
<p class="muted">Effective date: ${EFFECTIVE.en}</p>
<p>This policy explains what information the Kitty Bazaar mobile game (Android, package <code>com.kapps.kittybazaar</code>, "the Game") collects, why, and what choices you have. The Game is made by <b>KaPPS</b>, an independent developer based in Türkiye ("we", "us"), who is the data controller. Contact: ${mail}.</p>
<p class="note">Short version: the Game has <b>no accounts</b> and never asks for your name, email, contacts, photos or precise location. Your progress is stored on your phone. We use Google Firebase to understand how the game is played and to fix crashes, Google AdMob to show ads, and RevenueCat with Google Play to handle purchases.</p>

<h2>1. Information stored on your device</h2>
<p>Your progress (levels, stars, coins, boosters, lives, settings and language) is saved <b>only on your phone</b>. We do not receive it. It is deleted when you uninstall the Game or clear its data. Reminder notifications (for example "your lives are full") are scheduled locally on the phone; no notification server is involved.</p>

<h2>2. Information collected by services we use</h2>
<div class="table-wrap"><table>
<tr><th>Service (provider)</th><th>What it collects</th><th>Why</th></tr>
<tr><td>Firebase Analytics (Google)</td><td>A random app-instance ID; game events (e.g. level started/won/lost, store opened, purchase or ad completed); device model, OS version, language, app version; approximate country/region derived from the IP address.</td><td>To understand how the Game is played, balance level difficulty and improve the Game.</td></tr>
<tr><td>Firebase Crashlytics (Google)</td><td>Crash reports: stack trace, device model, OS version, free memory/disk, app version and a random installation ID.</td><td>To find and fix crashes.</td></tr>
<tr><td>Firebase Remote Config (Google)</td><td>A random installation ID, app version, language and country.</td><td>To adjust game settings (for example rewards and prices) without an app update.</td></tr>
<tr><td>Google AdMob (Google)</td><td>Advertising ID, IP address, device and app information, ad interactions; your consent choice.</td><td>To show rewarded and interstitial ads, measure them and prevent ad fraud. Personalized ads are shown only where allowed and, in the EEA, UK and Switzerland, only with your consent.</td></tr>
<tr><td>RevenueCat (RevenueCat, Inc.)</td><td>A random app user ID, purchase details (product, price, currency, time, Google Play purchase token and order ID), country, app version.</td><td>To process and verify in-app purchases and restore them (e.g. "No ads").</td></tr>
<tr><td>Google Play (Google)</td><td>Payment and account information for purchases.</td><td>Google Play processes all payments. <b>We never see your card or payment details.</b></td></tr>
</table></div>
<p>If you email us, we use your email address and message only to reply and keep it as long as needed for that.</p>

<h2>3. Legal bases (GDPR / KVKK)</h2>
<ul>
<li><b>Contract</b>: providing the Game and the items you buy (purchases, restoring purchases).</li>
<li><b>Legitimate interests</b>: crash reports, basic analytics, ad fraud prevention, keeping the Game working and secure.</li>
<li><b>Consent</b>: personalized advertising, where consent is required. You can change your choice at any time (see section 6).</li>
<li><b>Legal obligation</b>: keeping purchase records as required by tax and consumer law.</li>
</ul>

<h2>4. Third parties and international transfers</h2>
<p>We do not sell your personal information. Data is shared only with the service providers above, who process it on their servers, mainly in the United States and the EU, under their own safeguards (such as the EU Standard Contractual Clauses). Their policies:</p>
<ul>
<li>Google: ${a(L.google, 'Privacy Policy')} · ${a(L.firebase, 'Privacy and security in Firebase')} · ${a(L.ads, 'How Google uses information in ads')} · ${a(L.partners, 'How Google uses information from sites or apps that use its services')}</li>
<li>RevenueCat: ${a(L.revenuecat, 'Privacy Policy')}</li>
<li>Google Payments: ${a(L.play, 'Privacy Notice')}</li>
</ul>

<h2>5. How long data is kept</h2>
<ul>
<li>Firebase Analytics event data: up to 14 months, then deleted automatically.</li>
<li>Crashlytics crash reports: up to 90 days.</li>
<li>Purchase records (RevenueCat, Google Play): as long as needed to provide your purchases and as required by law.</li>
<li>Advertising data: according to Google's policies linked above.</li>
</ul>

<h2>6. Your choices and rights</h2>
<ul>
<li><b>Ad consent:</b> in the EEA, UK and Switzerland the Game asks for your consent before showing personalized ads. You can change it later from the Game's <b>Settings</b> or by reinstalling the Game.</li>
<li><b>Advertising ID:</b> on Android go to <i>Settings → Privacy (or Google) → Ads</i> to delete or reset your advertising ID.</li>
<li><b>Delete everything on the phone:</b> uninstall the Game or clear its data.</li>
<li>Under the GDPR and Türkiye's Personal Data Protection Law No. 6698 (KVKK, Article 11) you have the right to know whether your data is processed, to access it, to have it corrected or deleted, to restrict or object to processing, to data portability, to withdraw consent, and to learn the third parties it is transferred to. You can also complain to your data protection authority (in Türkiye: the Personal Data Protection Authority, KVKK).</li>
</ul>
<p><b>Deletion and other requests:</b> write to ${mail}. Because the Game has no accounts, please include what helps us find your data: your phone model and, for purchases, the Google Play order number (starts with <code>GPA.</code>). We answer within 30 days.</p>

<h2>7. Children</h2>
<p>The Game is <b>not directed at children under 13</b> (or the minimum age in your country) and we do not knowingly collect personal information from them. If you believe a child has given us personal information, contact us and we will delete it.</p>

<h2>8. Security</h2>
<p>Data is sent to the services above over encrypted connections (HTTPS). No method is 100% secure, but we use well-established providers and collect as little as we can.</p>

<h2>9. Changes</h2>
<p>We may update this policy. The new version is published on this page with a new effective date; important changes will also be announced in the Game.</p>

<h2>10. Contact</h2>
<p>KaPPS · ${mail} · ${a(SITE + '/', SITE.replace('https://', ''))}</p>
<p class="muted">Türkçe sürüm: <a href="${path('privacy', 'tr')}">Gizlilik politikası</a>. This English version applies to all other languages.</p>
</article>`,
  tr: () => `
<article class="card doc">
<h1>Kitty Bazaar — Gizlilik Politikası</h1>
<p class="muted">Yürürlük tarihi: ${EFFECTIVE.tr}</p>
<p>Bu politika, Kitty Bazaar mobil oyununun (Android, paket adı <code>com.kapps.kittybazaar</code>; "Oyun") hangi bilgileri neden topladığını ve sizin hangi seçeneklere sahip olduğunuzu açıklar. Oyun, Türkiye'de yaşayan bağımsız geliştirici <b>KaPPS</b> ("biz") tarafından yapılmıştır; veri sorumlusu KaPPS'tir. İletişim: ${mail}.</p>
<p class="note">Kısaca: Oyunda <b>hesap yoktur</b>; adınızı, e-postanızı, rehberinizi, fotoğraflarınızı ya da hassas konumunuzu istemez. İlerlemeniz telefonunuzda saklanır. Oyunun nasıl oynandığını anlamak ve çökmeleri düzeltmek için Google Firebase'i, reklam göstermek için Google AdMob'u, satın almalar için Google Play ile birlikte RevenueCat'i kullanırız.</p>

<h2>1. Cihazınızda saklanan bilgiler</h2>
<p>İlerlemeniz (leveller, yıldızlar, coinler, güçlendiriciler, canlar, ayarlar ve dil) <b>yalnızca telefonunuzda</b> saklanır; bize gönderilmez. Oyunu kaldırdığınızda ya da verilerini sildiğinizde silinir. Hatırlatma bildirimleri (ör. "canların doldu") telefonda yerel olarak planlanır; bildirim sunucusu kullanılmaz.</p>

<h2>2. Kullandığımız hizmetlerin topladığı bilgiler</h2>
<div class="table-wrap"><table>
<tr><th>Hizmet (sağlayıcı)</th><th>Ne toplar</th><th>Neden</th></tr>
<tr><td>Firebase Analytics (Google)</td><td>Rastgele bir uygulama örneği kimliği; oyun olayları (ör. level başladı/kazanıldı/kaybedildi, mağaza açıldı, satın alma ya da reklam tamamlandı); cihaz modeli, işletim sistemi sürümü, dil, uygulama sürümü; IP adresinden çıkarılan yaklaşık ülke/bölge.</td><td>Oyunun nasıl oynandığını anlamak, level zorluğunu dengelemek ve Oyunu geliştirmek.</td></tr>
<tr><td>Firebase Crashlytics (Google)</td><td>Çökme raporları: hata izi, cihaz modeli, işletim sistemi sürümü, boş bellek/depolama, uygulama sürümü ve rastgele bir kurulum kimliği.</td><td>Çökmeleri bulmak ve düzeltmek.</td></tr>
<tr><td>Firebase Remote Config (Google)</td><td>Rastgele bir kurulum kimliği, uygulama sürümü, dil ve ülke.</td><td>Oyun ayarlarını (ör. ödüller ve fiyatlar) uygulama güncellemesi olmadan düzenlemek.</td></tr>
<tr><td>Google AdMob (Google)</td><td>Reklam kimliği, IP adresi, cihaz ve uygulama bilgileri, reklam etkileşimleri; izin tercihiniz.</td><td>Ödüllü ve geçiş reklamları göstermek, ölçmek ve reklam sahtekârlığını önlemek. Kişiselleştirilmiş reklam yalnızca izin verilen yerlerde, AEA, Birleşik Krallık ve İsviçre'de ise yalnızca onayınızla gösterilir.</td></tr>
<tr><td>RevenueCat (RevenueCat, Inc.)</td><td>Rastgele bir uygulama kullanıcı kimliği, satın alma bilgileri (ürün, fiyat, para birimi, zaman, Google Play satın alma jetonu ve sipariş numarası), ülke, uygulama sürümü.</td><td>Uygulama içi satın almaları işlemek, doğrulamak ve geri yüklemek (ör. "Reklamsız").</td></tr>
<tr><td>Google Play (Google)</td><td>Satın almalar için ödeme ve hesap bilgileri.</td><td>Tüm ödemeleri Google Play işler. <b>Kart ya da ödeme bilgilerinizi hiçbir zaman görmeyiz.</b></td></tr>
</table></div>
<p>Bize e-posta yazarsanız e-posta adresinizi ve mesajınızı yalnızca yanıt vermek için kullanır, bunun için gereken süre kadar saklarız.</p>

<h2>3. Hukuki sebepler (KVKK / GDPR)</h2>
<ul>
<li><b>Sözleşmenin ifası:</b> Oyunu ve satın aldığınız ürünleri sunmak (satın almalar, geri yükleme).</li>
<li><b>Meşru menfaat:</b> çökme raporları, temel analitik, reklam sahtekârlığının önlenmesi, Oyunun çalışır ve güvenli kalması.</li>
<li><b>Açık rıza:</b> rızanın gerektiği yerlerde kişiselleştirilmiş reklam. Tercihinizi istediğiniz zaman değiştirebilirsiniz (bkz. 6. bölüm).</li>
<li><b>Hukuki yükümlülük:</b> vergi ve tüketici mevzuatının gerektirdiği satın alma kayıtlarının saklanması.</li>
</ul>

<h2>4. Üçüncü taraflar ve yurt dışına aktarım</h2>
<p>Kişisel verilerinizi satmayız. Veriler yalnızca yukarıdaki hizmet sağlayıcılarla paylaşılır; bu sağlayıcılar verileri başta ABD ve AB olmak üzere kendi sunucularında, kendi güvenceleri (ör. AB Standart Sözleşme Maddeleri) altında işler. Yurt dışına aktarım KVKK'nın 9. maddesine uygun olarak yapılır. Sağlayıcıların politikaları:</p>
<ul>
<li>Google: ${a(L.google, 'Gizlilik Politikası')} · ${a(L.firebase, "Firebase'de gizlilik ve güvenlik")} · ${a(L.ads, 'Google reklamlarda bilgileri nasıl kullanır')} · ${a(L.partners, 'Google, hizmetlerini kullanan site ve uygulamalardaki bilgileri nasıl kullanır')}</li>
<li>RevenueCat: ${a(L.revenuecat, 'Privacy Policy')}</li>
<li>Google Payments: ${a(L.play, 'Gizlilik Bildirimi')}</li>
</ul>

<h2>5. Saklama süreleri</h2>
<ul>
<li>Firebase Analytics olay verileri: en fazla 14 ay, sonra otomatik silinir.</li>
<li>Crashlytics çökme raporları: en fazla 90 gün.</li>
<li>Satın alma kayıtları (RevenueCat, Google Play): satın aldıklarınızı sunmak için gereken ve mevzuatın öngördüğü süre boyunca.</li>
<li>Reklam verileri: yukarıda bağlantısı verilen Google politikalarına göre.</li>
</ul>

<h2>6. Seçenekleriniz ve haklarınız</h2>
<ul>
<li><b>Reklam izni:</b> AEA, Birleşik Krallık ve İsviçre'de Oyun, kişiselleştirilmiş reklam göstermeden önce onayınızı ister. Tercihinizi daha sonra Oyunun <b>Ayarlar</b> ekranından ya da Oyunu yeniden yükleyerek değiştirebilirsiniz.</li>
<li><b>Reklam kimliği:</b> Android'de <i>Ayarlar → Gizlilik (ya da Google) → Reklamlar</i> yolundan reklam kimliğinizi silebilir ya da sıfırlayabilirsiniz.</li>
<li><b>Telefondaki her şeyi silmek:</b> Oyunu kaldırın ya da verilerini temizleyin.</li>
<li>6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (KVKK) 11. maddesi ve GDPR kapsamında; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, işleme amacını öğrenme, aktarıldığı üçüncü kişileri bilme, düzeltilmesini ya da silinmesini isteme, işlemeye itiraz etme, işlemeyi kısıtlatma, veri taşınabilirliği, rızanızı geri alma ve zararın giderilmesini talep etme haklarına sahipsiniz. Kişisel Verileri Koruma Kurumu'na (ya da ülkenizdeki veri koruma otoritesine) şikâyette bulunabilirsiniz.</li>
</ul>
<p><b>Silme ve diğer talepler:</b> ${mail} adresine yazın. Oyunda hesap olmadığından, verilerinizi bulmamıza yardım edecek bilgileri ekleyin: telefon modeliniz ve satın almalar için Google Play sipariş numarası (<code>GPA.</code> ile başlar). En geç 30 gün içinde yanıt veririz.</p>

<h2>7. Çocuklar</h2>
<p>Oyun <b>13 yaşından küçük çocuklara yönelik değildir</b> (ya da ülkenizdeki asgari yaş) ve onlardan bilerek kişisel bilgi toplamayız. Bir çocuğun bize kişisel bilgi verdiğini düşünüyorsanız bize yazın; bu bilgileri sileriz.</p>

<h2>8. Güvenlik</h2>
<p>Veriler yukarıdaki hizmetlere şifreli bağlantıyla (HTTPS) gönderilir. Hiçbir yöntem %100 güvenli değildir; ancak köklü sağlayıcılar kullanır ve olabildiğince az veri toplarız.</p>

<h2>9. Değişiklikler</h2>
<p>Bu politikayı güncelleyebiliriz. Yeni sürüm bu sayfada yeni yürürlük tarihiyle yayımlanır; önemli değişiklikler Oyunda da duyurulur.</p>

<h2>10. İletişim</h2>
<p>KaPPS · ${mail} · ${a(SITE + '/tr/', SITE.replace('https://', ''))}</p>
<p class="muted">English version: <a href="${path('privacy', 'en')}">Privacy policy</a>. Diğer tüm dillerde İngilizce sürüm geçerlidir.</p>
</article>`,
};

// ---------------------------------------------------------------- Kullanım koşulları
const terms = {
  en: () => `
<article class="card doc">
<h1>Kitty Bazaar — Terms of Use</h1>
<p class="muted">Effective date: ${EFFECTIVE.en}</p>
<p>These terms apply to the Kitty Bazaar mobile game ("the Game") made by KaPPS ("we"). By downloading or playing the Game you agree to them. If you do not agree, please do not use the Game. Our <a href="${path('privacy', 'en')}">Privacy Policy</a> explains how data is handled.</p>

<h2>1. License</h2>
<p>We give you a personal, non-exclusive, non-transferable, revocable license to install and play the Game on devices you own or control, for non-commercial entertainment. The Game, its characters (including Tarçın), art, music, sounds, code and names belong to KaPPS or its licensors.</p>

<h2>2. Virtual items and purchases</h2>
<ul>
<li>The Game is free to play. You can buy virtual items (coins, boosters, bundles, "No ads") with real money through Google Play. Payments are processed by Google Play under its terms.</li>
<li>Virtual items have no real-world monetary value, cannot be exchanged for money and cannot be transferred or sold. You get a license to use them in the Game; you do not own them.</li>
<li>Purchases are final except where the law or Google Play's refund policy says otherwise. For refunds use Google Play or contact us.</li>
<li>Progress and coins are stored on your device. If you uninstall the Game or clear its data, they are lost and we cannot restore them. Permanent purchases such as "No ads" can be restored from the store.</li>
<li>We may change the prices or contents of virtual items in future offers; this does not affect items you already bought.</li>
</ul>

<h2>3. Ads</h2>
<p>The Game shows ads, including optional rewarded ads. Players who make any purchase do not see interstitial ads. Ads are provided by third parties; we are not responsible for their content or for products advertised.</p>

<h2>4. Fair play</h2>
<p>Do not cheat, modify, decompile, reverse engineer or tamper with the Game, its files or its network traffic; do not use bots or exploits; do not use the Game for anything illegal. We may disable features or the license if these terms are broken.</p>

<h2>5. Changes and availability</h2>
<p>We may update, change or stop the Game or parts of it at any time. We try to keep it working, but we do not guarantee that it will always be available or free of errors.</p>

<h2>6. Disclaimer and limitation of liability</h2>
<p>The Game is provided "as is". To the extent permitted by law, KaPPS is not liable for indirect or consequential damages, loss of data or loss of virtual items. Nothing in these terms limits rights you have as a consumer under mandatory law.</p>

<h2>7. Governing law</h2>
<p>These terms are governed by the laws of the Republic of Türkiye. If you are a consumer, you also keep the protections of the mandatory laws of the country where you live and may apply to the courts or consumer authorities there.</p>

<h2>8. Changes to these terms</h2>
<p>We may update these terms. The new version is published on this page with a new effective date. If you keep playing after a change, the new terms apply.</p>

<h2>9. Contact</h2>
<p>KaPPS · ${mail}</p>
<p class="muted">Türkçe sürüm: <a href="${path('terms', 'tr')}">Kullanım koşulları</a>. This English version applies to all other languages.</p>
</article>`,
  tr: () => `
<article class="card doc">
<h1>Kitty Bazaar — Kullanım Koşulları</h1>
<p class="muted">Yürürlük tarihi: ${EFFECTIVE.tr}</p>
<p>Bu koşullar KaPPS ("biz") tarafından yapılan Kitty Bazaar mobil oyunu ("Oyun") için geçerlidir. Oyunu indirerek ya da oynayarak bu koşulları kabul etmiş olursunuz. Kabul etmiyorsanız lütfen Oyunu kullanmayın. Verilerin nasıl işlendiği <a href="${path('privacy', 'tr')}">Gizlilik Politikası</a>'nda açıklanır.</p>

<h2>1. Lisans</h2>
<p>Size, sahip olduğunuz ya da kullandığınız cihazlara Oyunu kurmanız ve ticari olmayan eğlence amacıyla oynamanız için kişisel, münhasır olmayan, devredilemez ve geri alınabilir bir lisans veririz. Oyun, karakterleri (Tarçın dahil), görselleri, müziği, sesleri, kodu ve adları KaPPS'e ya da lisans verenlerine aittir.</p>

<h2>2. Sanal ürünler ve satın almalar</h2>
<ul>
<li>Oyun ücretsiz oynanır. Sanal ürünleri (coin, güçlendirici, paket, "Reklamsız") Google Play üzerinden gerçek parayla satın alabilirsiniz. Ödemeleri Google Play kendi koşullarıyla işler.</li>
<li>Sanal ürünlerin gerçek dünyada parasal değeri yoktur; paraya çevrilemez, devredilemez ve satılamaz. Bunları Oyunda kullanma lisansı alırsınız; mülkiyetleri size geçmez.</li>
<li>Satın almalar, mevzuatın ya da Google Play iade politikasının aksini öngördüğü durumlar dışında kesindir. İade için Google Play'i kullanın ya da bize yazın. Mesafeli satışlarda dijital içeriğin anında ifasına ilişkin cayma hakkı istisnası, mevzuatın izin verdiği ölçüde uygulanır.</li>
<li>İlerleme ve coinler cihazınızda saklanır. Oyunu kaldırır ya da verilerini silerseniz kaybolur ve biz geri getiremeyiz. "Reklamsız" gibi kalıcı satın almalar mağazadan geri yüklenebilir.</li>
<li>Gelecekteki tekliflerde sanal ürünlerin fiyatını ya da içeriğini değiştirebiliriz; bu, daha önce satın aldıklarınızı etkilemez.</li>
</ul>

<h2>3. Reklamlar</h2>
<p>Oyunda isteğe bağlı ödüllü reklamlar dahil reklamlar gösterilir. Herhangi bir satın alma yapan oyuncu geçiş reklamı görmez. Reklamları üçüncü taraflar sağlar; reklamların içeriğinden ya da reklamı yapılan ürünlerden sorumlu değiliz.</p>

<h2>4. Adil oyun</h2>
<p>Oyunda hile yapmayın; Oyunu, dosyalarını ya da ağ trafiğini değiştirmeyin, kaynak koda dönüştürmeyin, tersine mühendislik yapmayın; bot ya da açık kullanmayın; Oyunu hukuka aykırı amaçlarla kullanmayın. Bu koşullar ihlal edilirse özellikleri ya da lisansı kapatabiliriz.</p>

<h2>5. Değişiklikler ve erişilebilirlik</h2>
<p>Oyunu ya da bir bölümünü her zaman güncelleyebilir, değiştirebilir ya da sonlandırabiliriz. Oyunun çalışması için çaba gösteririz; ancak her zaman erişilebilir ya da hatasız olacağını garanti etmeyiz.</p>

<h2>6. Sorumluluğun sınırlandırılması</h2>
<p>Oyun "olduğu gibi" sunulur. Mevzuatın izin verdiği ölçüde KaPPS dolaylı zararlardan, veri kaybından ya da sanal ürün kaybından sorumlu değildir. Bu koşullardaki hiçbir hüküm, 6502 sayılı Tüketicinin Korunması Hakkında Kanun başta olmak üzere emredici mevzuattan doğan tüketici haklarınızı sınırlamaz.</p>

<h2>7. Uygulanacak hukuk</h2>
<p>Bu koşullara Türkiye Cumhuriyeti hukuku uygulanır. Tüketiciyseniz, yaşadığınız ülkenin emredici hükümlerinin sağladığı korumalar saklıdır; tüketici hakem heyetlerine ve tüketici mahkemelerine başvurabilirsiniz.</p>

<h2>8. Koşullardaki değişiklikler</h2>
<p>Bu koşulları güncelleyebiliriz. Yeni sürüm bu sayfada yeni yürürlük tarihiyle yayımlanır. Değişiklikten sonra oynamaya devam ederseniz yeni koşullar geçerli olur.</p>

<h2>9. İletişim</h2>
<p>KaPPS · ${mail}</p>
<p class="muted">English version: <a href="${path('terms', 'en')}">Terms of use</a>. Diğer tüm dillerde İngilizce sürüm geçerlidir.</p>
</article>`,
};

// ---------------------------------------------------------------- Yazdır
const pages = [
  ['', home, { en: 'KaPPS — cozy mobile games', tr: 'KaPPS — sıcacık mobil oyunlar' }],
  ['kitty-bazaar', game, { en: 'Kitty Bazaar — KaPPS', tr: 'Kitty Bazaar — KaPPS' }],
  ['privacy', privacy, { en: 'Privacy Policy — Kitty Bazaar', tr: 'Gizlilik Politikası — Kitty Bazaar' }],
  ['terms', terms, { en: 'Terms of Use — Kitty Bazaar', tr: 'Kullanım Koşulları — Kitty Bazaar' }],
];
const DESC = {
  en: 'KaPPS makes Kitty Bazaar: pop cubes, restore an old Istanbul bazaar and help Tarçın the street cat.',
  tr: "KaPPS, Kitty Bazaar'ı yapar: küpleri patlat, eski İstanbul çarşısını onar, sokak kedisi Tarçın'a yardım et.",
};

let n = 0;
for (const [page, content, titles] of pages) {
  for (const lang of ['en', 'tr']) {
    const file = `.${path(page, lang)}index.html`;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, layout({ lang, page, title: titles[lang], description: DESC[lang], body: content[lang]() }));
    n++;
  }
}
writeFileSync(
  './404.html',
  layout({
    lang: 'en',
    page: '',
    title: 'Not found — KaPPS',
    description: DESC.en,
    body: `<section class="card"><h1>Page not found</h1><p>Sayfa bulunamadı. <a href="/">KaPPS home / ana sayfa</a></p></section>`,
  }),
);
console.log(`${n + 1} sayfa yazıldı.`);

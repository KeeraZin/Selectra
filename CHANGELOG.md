# Selectra changelog

Newest first. Every version has its notes in English and in Turkish (Türkçe); the same text is shown inside the extension (popup, "What's new").

## 1.2.0 - 2026-11-25

**English**

*Tab Always Visible, Drag Covers & Many Fixes*

A picture that a page paints as a background inside a link, such as a carousel cover, can now be dragged out as an image file instead of the link. Tab Always Visible is a switch of its own, there is no screenshot of a messaging site, Selectra stays out of more sign-in and payment pages, and a long list of smaller fixes makes the popup, the shortcuts and the menu more reliable.

### Changed

- **Image Rules:** A Cloudinary picture with an overlay or underlay (a layer such as a watermark) is no longer rewritten into the picture without it; only sizes, crops, formats and quality are dropped.
- **Issue Report:** The report names the site only (for example https://example.com), no longer the path of the page: a path can carry a share link or a reset token, and the report is pasted into a public support tab.
- **Sign-in, Payment and Captcha Pages:** Selectra now also stays out of the Turkish government sign-in (giris.turkiye.gov.tr), iyzico, Okta, Auth0, Klarna, Square, Checkout.com, Razorpay, GeeTest, FriendlyCaptcha, the captcha pages of DataDome, and a second Apple ID and Google reCAPTCHA address.
- **Descriptions and Privacy Policy:** The texts now say that a larger picture can come from the same image host by its naming scheme (not only from what the page offers), that the clipboard switch stops added links and text (not "credits"), and that a full-page screenshot is an image (a PNG, a JPEG, or several files). The privacy policy also describes the drag, the in-page wrappers and the debugger guard.
- **Page Screenshot:** There is no screenshot of a messaging site (WhatsApp Web, Telegram, Messenger, Discord, Slack, Teams, Google Chat, and the message pages of Instagram, Facebook, X and LinkedIn): the buttons are off, the right-click entry says why, and the extension never photographs a conversation. The other features keep working there.
- **Languages:** The language chosen at installation follows the browser's whole list of preferred languages ("ja, tr" is Turkish), Portuguese from Portugal counts 0 as plural, and the Turkish names agree with each other (Alt+Tık, Kaydırma Geri Getirme, Global).
- **Tab Always Visible:** The cover that makes a page believe that its tab is visible and focused is now a switch of its own: off until you turn it on, and not part of "Unlock all". It is no longer a part of Reading Clarity & Anti-Blur, which only clears blur and masks. A setting saved with Reading Clarity on keeps clearing blur; the tab cover starts off.
- **Keyboard Shortcuts:** The card now says what it also does: it stops pages from freezing the developer tools with debugger statements.
- **Code Hygiene:** One rule names the image type of an address for the service worker and for the content script, the card typography of the popup is defined once, and no source file holds a raw invisible or bidirectional control character (they are written as escapes).
- **Speed:** Applying a setting no longer runs a scan of the page in every frame of the tab, the same state is sent to the page once instead of twice, and the search for shadow roots skips elements that can never hold one.
- **Requirements:** Selectra now needs Chrome 120 or newer (it was 111): Reading Clarity writes the unprefixed mask property.

### Fixed

- **Direct Image Drag:** A picture that a page paints as a CSS background inside a link (a carousel cover, a card thumbnail) can now be dragged to the desktop or into a folder as an image file. Before, the browser dragged the link. Only a drag the browser itself starts on such a link is changed; small icons, a page's own drag and drop, buttons and widgets that the page moves with the mouse are left alone.
- **Clipboard Protection:** In code editors and other editing boxes it no longer cuts down what the editor copies (the editor's own text was replaced by the part the browser calls selected).
- **Page Compatibility:** An inline handler of a page (oncontextmenu, onselectstart, ondragstart and the like) is taken off only while the setting that frees it is on, and the mousedown or key handler of a button or a field is left alone. Reading Clarity or Scroll Restoration on their own no longer touch a page's handlers.
- **Page Compatibility:** `navigator.clipboard.writeText` no longer shows the extension's code to a page, and with Scroll Restoration on, a key that a page cancels inside a field in a shadow tree is no longer overruled.
- **Popup:** On sign-in, payment and verification pages the popup says that Selectra does not run there, instead of asking for a reload that would reset a form. The Turkish name of Print Unlock now reads "Yazdırma Kilidini Aç". The second screenshot button stays off while "Saved!" shows, and a note typed in the report window is in the preview when the diagnostics are opened. The blue ring that flashed around the theme button while the theme changed is gone.
- **Download Image Menu:** "Selectra: Download image" is no longer offered over an inline SVG icon that holds no picture.
- **Saved File Names:** Invisible direction controls and Windows device names (such as NUL) in a picture's name are removed or made safe, and a frame of another site no longer gets the Page Editor keys before it has been identified.
- **Page Compatibility:** A listener that a page added with once and an AbortSignal, and then added again without once, no longer stops after one event, and event names are matched exactly (a page's own event called "Copy" is not the browser's copy).
- **Accessibility:** The popup's icons are hidden from screen readers, the report window's close button has a name from the start, Tab closes the language list, the capture card announces only its title and shows a real progress bar, and the changelog page sets its language.
- **Page Screenshot:** Esc now also stops a capture while the pictures are being saved, a page that fits one picture no longer shows the capture card for a moment, and a header fixed inside a closed shadow tree is no longer repeated in every picture.
- **Page Compatibility:** The extension's accessor for onmousedown no longer shows its code to a page, the document no longer has own "hidden" and "visibilityState" properties, and the hooks work from copies of Function call and apply, Object.defineProperty, the Map and Proxy constructors and the search methods of Array and String that they take at the start, so a page that replaces those cannot make a hook throw into its own calls.
- **Memory:** Reading Clarity, Direct Image Drag and the message-layer remover no longer keep alive the elements that a page has removed (a long feed that adds and drops thousands of nodes), and one Alt+Click on a canvas encodes the canvas once instead of twice.
- **Popup:** A site with an international name is shown as it is written (münchen.de), the report window on a system page no longer says "Live page", the header buttons ease their press, the language list does not scroll the popup behind it, and the section names are headings for a screen reader.
- **Site Settings:** Government and institution domains of more countries (such as gouv.fr, gv.at, gob.cl and gob.pe) are told apart: a.gouv.fr and b.gouv.fr are two sites, not one.
- **Page Compatibility:** Copy, cut, selection, the shortcuts Ctrl+C, V, X, A and S, and the press of a button are judged by the element they really came from also inside an open shadow tree (the host of the tree is not an editor): the own handlers of a web-component editor keep their events.
- **Page Screenshot and Popup:** While the pictures are saved the card keeps its Stop button (Esc works too), the full-page button no longer says 1/1 before the number of pictures is known, and the title of the changelog page follows its language.
- **Diagnosis:** A clean page with a cookie dialog, a template modal or a chat bubble is no longer reported as holding an alert trap, and the text of those boxes is no longer kept in memory: only a copy-protection warning counts. The diagnosis card also follows the switches while the popup is open, and keeps its words when the language is changed.
- **Keyboard Shortcuts:** The shortcuts are recognised on layouts that type other letters (Russian, Greek) and on a Mac (Cmd+Option+I, J, C and U), and code that a page makes from text and that merely mentions the word debugger is no longer replaced: only a debugger statement is.
- **Tab Always Visible:** The page is also told that its window has focus (document.hasFocus()), and window.onblur and document.onvisibilitychange handlers no longer hear the tab go to the background.
- **Toolbar and Menu:** There is no badge on pages where Selectra does not run (sign-in, payment, PDF), and "Toggle all" saves nothing for them. Over a picture that is an <img> the second "Download image" entry no longer stands next to the browser's own, and the entries that act on a page are not offered on the browser's own pages.
- **Popup:** The round Reload button also clears the "not running here" notice and looks at the page again, and the button that leaves Global mode on a page where Selectra cannot run puts the keyboard focus on the first control of the header.
- **Clipboard Protection:** An address or a word that is already in the selection is no longer taken for something the page added; only what the page adds counts.

**Türkçe**

*Sekme Hep Görünür, Kapak Sürükleme ve Birçok Düzeltme*

Bir sayfanın bağlantı içinde arka plan olarak çizdiği resim, örneğin bir carousel kapağı, artık bağlantı yerine resim dosyası olarak dışarı sürüklenebiliyor. Sekme Hep Görünür kendi anahtarına sahip, mesajlaşma sitelerinde ekran görüntüsü alınmıyor, Selectra daha çok oturum açma ve ödeme sayfasında devre dışı kalıyor ve uzun bir küçük düzeltme listesi popup'ı, kısayolları ve menüyü daha güvenilir yapıyor.

### Değişti

- **Görsel Kuralları:** Üzerinde bindirme ya da alt katman (filigran gibi bir katman) olan bir Cloudinary resmi artık o katmansız hâline çevrilmiyor; yalnızca boyut, kırpma, biçim ve kalite parçaları atılıyor.
- **Sorun Bildirme:** Rapor artık yalnızca siteyi (ör. https://example.com) yazıyor, sayfanın yolunu yazmıyor; bir yol paylaşım bağlantısı ya da sıfırlama anahtarı taşıyabilir ve rapor herkese açık bir destek sekmesine yapıştırılıyor.
- **Oturum Açma, Ödeme ve Captcha Sayfaları:** Selectra artık e-Devlet girişinde (giris.turkiye.gov.tr), iyzico, Okta, Auth0, Klarna, Square, Checkout.com, Razorpay, GeeTest, FriendlyCaptcha, DataDome captcha sayfalarında ve Apple ID ile Google reCAPTCHA'nın ikinci bir adresinde de çalışmıyor.
- **Açıklamalar ve Gizlilik Politikası:** Metinler artık daha büyük resmin yalnızca sayfanın sunduğundan değil, aynı görsel sunucusundan adlandırma düzeniyle de gelebildiğini, pano anahtarının eklenen link ve metni ("lisans/credits" değil) durdurduğunu ve tam sayfa ekran görüntüsünün bir resim olduğunu (PNG, JPEG ya da birkaç dosya) söylüyor. Gizlilik politikası ayrıca sürüklemeyi, sayfa içi sarmalayıcıları ve debugger korumasını da anlatıyor.
- **Sayfa Ekran Görüntüsü:** Mesajlaşma sitelerinde (WhatsApp Web, Telegram, Messenger, Discord, Slack, Teams, Google Chat ve Instagram, Facebook, X ile LinkedIn'in mesaj sayfaları) ekran görüntüsü yok: düğmeler kapalı, sağ tık girdisi nedenini söylüyor ve eklenti hiçbir konuşmayı görüntülemiyor. Diğer özellikler orada çalışmaya devam ediyor.
- **Diller:** Kurulumda seçilen dil tarayıcının tercih ettiği dillerin tüm listesini izliyor ("ja, tr" Türkçe sayılır), Portekiz Portekizcesi 0'ı çoğul sayıyor ve Türkçe adlar birbiriyle uyumlu (Alt+Tık, Kaydırma Geri Getirme, Global).
- **Sekme Hep Görünür:** Bir sayfaya sekmesinin görünür ve odakta olduğunu sandıran örtü artık kendi anahtarı: siz açana kadar kapalı ve "Tüm kilitleri aç"a dahil değil. Yalnızca bulanıklığı ve maskeleri temizleyen Okuma Netliği ve Bulanıklık Önleyici'nin parçası değil artık. Okuma Netliği açık kaydedilmiş bir ayar bulanıklığı temizlemeye devam eder; sekme örtüsü kapalı başlar.
- **Klavye Kısayolları:** Kart artık yaptığı diğer işi de söylüyor: sayfaların debugger ifadeleriyle geliştirici araçlarını dondurmasını engeller.
- **Kod Düzeni:** Bir adresin resim türünü servis çalışanı ve içerik betiği için tek bir kural adlandırıyor, popup'taki kart yazı düzeni bir kez tanımlı ve hiçbir kaynak dosyada ham görünmez ya da yön denetim karakteri yok (kaçış olarak yazılı).
- **Hız:** Bir ayarı uygulamak artık sekmenin her çerçevesinde sayfa taraması çalıştırmıyor, aynı durum sayfaya iki kez değil bir kez gönderiliyor ve gölge kökü arayışı hiç kök barındıramayan öğeleri atlıyor.
- **Gereksinim:** Selectra artık Chrome 120 ya da daha yenisini istiyor (111'di): Okuma Netliği öneksiz mask özelliğini yazıyor.

### Düzeltildi

- **Doğrudan Resim Sürükleme:** Bir sayfanın bağlantı içinde CSS arka planı olarak çizdiği resim (carousel kapağı, kart küçük resmi) artık masaüstüne ya da bir klasöre resim dosyası olarak sürüklenebiliyor. Önceden tarayıcı bağlantıyı sürüklüyordu. Yalnızca tarayıcının böyle bir bağlantıda kendisinin başlattığı sürükleme değişir; küçük simgeler, sayfanın kendi sürükle-bırakı, düğmeler ve sayfanın fareyle hareket ettirdiği bileşenlere dokunulmaz.
- **Pano Koruması:** Kod editörlerinde ve diğer düzenleme kutularında artık editörün kopyaladığı metni kısaltmıyor (editörün kendi metni, tarayıcının "seçili" saydığı kısımla değiştiriliyordu).
- **Sayfa Uyumu:** Sayfanın satır içi bir işleyicisi (oncontextmenu, onselectstart, ondragstart gibi) yalnızca onu serbest bırakan ayar açıkken kaldırılıyor; bir düğmenin ya da alanın fare ve tuş işleyicilerine dokunulmuyor. Okuma Netliği veya Kaydırma Geri Getirme tek başına sayfanın işleyicilerine dokunmuyor.
- **Sayfa Uyumu:** `navigator.clipboard.writeText` artık sayfaya eklentinin kodunu göstermiyor; Kaydırma Geri Getirme açıkken sayfanın shadow ağacındaki bir alanda iptal ettiği tuş artık geçersiz kılınmıyor.
- **Popup:** Oturum açma, ödeme ve doğrulama sayfalarında popup, bir formu sıfırlayacak yenileme istemek yerine Selectra'nın orada çalışmadığını söylüyor. Print Unlock'ın Türkçe adı artık "Yazdırma Kilidini Aç". "Kaydedildi!" görünürken ikinci ekran görüntüsü düğmesi de kapalı kalıyor ve sorun bildirme penceresine yazılan not, teşhis bölümü açılınca önizlemede görünüyor. Tema değişirken tema düğmesinin etrafında kısa süre beliren mavi halka kaldırıldı.
- **Görseli İndir Menüsü:** "Selectra: Görseli indir" artık içinde resim olmayan satır içi SVG simgelerinin üzerinde sunulmuyor.
- **Kaydedilen Dosya Adları:** Resim adındaki görünmez yön denetim karakterleri ve Windows aygıt adları (NUL gibi) temizleniyor ya da güvenli hâle getiriliyor; başka bir sitenin çerçevesi tanınmadan önce Sayfa Düzenleyici tuşlarını artık almıyor.
- **Sayfa Uyumu:** Bir sayfanın once ve AbortSignal ile eklediği, sonra once olmadan yeniden eklediği dinleyici artık tek olaydan sonra durmuyor; olay adları birebir eşleştiriliyor (sayfanın kendi "Copy" olayı tarayıcının copy olayı sayılmıyor).
- **Erişilebilirlik:** Popup'taki simgeler ekran okuyuculardan gizlendi, sorun bildirme penceresinin kapat düğmesi baştan bir ada sahip, Tab dil listesini kapatıyor, çekim kartı yalnızca başlığını duyuruyor ve gerçek bir ilerleme çubuğu gösteriyor, değişiklik günlüğü sayfası dilini ayarlıyor.
- **Sayfa Ekran Görüntüsü:** Esc artık resimler kaydedilirken de yakalamayı durduruyor, tek resme sığan bir sayfada yakalama kartı artık kısa süre bile görünmüyor ve kapalı bir shadow ağacının içindeki sabit üst çubuk artık her resimde tekrarlanmıyor.
- **Sayfa Uyumu:** Eklentinin onmousedown erişimcisi artık kodunu sayfaya göstermiyor, document üzerinde artık kendi "hidden" ve "visibilityState" özellikleri yok ve kancalar Function call ile apply, Object.defineProperty, Map ve Proxy kurucuları ile Array ve String arama yöntemlerinin başta aldıkları kopyalarıyla çalışıyor; bunları değiştiren bir sayfa bir kancanın kendi çağrılarına hata atmasına yol açamıyor.
- **Bellek:** Okuma Netliği, Doğrudan Resim Sürükleme ve mesaj katmanı kaldırıcı artık sayfanın kaldırdığı öğeleri canlı tutmuyor (binlerce düğüm ekleyip silen uzun bir akış) ve bir canvas üzerinde tek Alt+Tık canvas'ı iki kez değil bir kez kodluyor.
- **Popup:** Uluslararası adı olan bir site yazıldığı gibi gösteriliyor (münchen.de), sistem sayfasında sorun bildirme penceresi artık "Live page" demiyor, üst çubuk düğmeleri basılmayı yumuşatıyor, dil listesi arkasındaki popup'ı kaydırmıyor ve bölüm adları ekran okuyucu için başlık.
- **Site Ayarları:** Daha fazla ülkenin devlet ve kurum alan adları (gouv.fr, gv.at, gob.cl ve gob.pe gibi) birbirinden ayrılıyor: a.gouv.fr ve b.gouv.fr tek değil, iki site.
- **Sayfa Uyumu:** Kopyalama, kesme, seçim, Ctrl+C, V, X, A ve S kısayolları ile bir düğmeye basma, açık bir shadow ağacının içinde de gerçekte geldikleri öğeye göre değerlendiriliyor (ağacın sahibi bir editör değildir): bir web bileşeni editörünün kendi işleyicileri olaylarını koruyor.
- **Sayfa Ekran Görüntüsü ve Popup:** Resimler kaydedilirken kart Durdur düğmesini koruyor (Esc de çalışıyor), tam sayfa düğmesi resim sayısı bilinmeden artık 1/1 demiyor ve değişiklik günlüğü sayfasının başlığı dilini izliyor.
- **Tanı:** Çerez kutusu, şablon modal ya da sohbet balonu olan temiz bir sayfa artık "uyarı tuzağı" sayılmıyor ve bu kutuların metni bellekte tutulmuyor: yalnızca kopyalama koruması uyarısı kanıt sayılıyor. Tanı kartı popup açıkken anahtarları da izliyor ve dil değişince sözlerini koruyor.
- **Klavye Kısayolları:** Kısayollar başka harfler yazan düzenlerde (Rusça, Yunanca) ve Mac'te (Cmd+Option+I, J, C ve U) tanınıyor; bir sayfanın metinden ürettiği ve yalnızca "debugger" sözcüğünü anan kod artık değiştirilmiyor: yalnızca debugger ifadesi değiştiriliyor.
- **Sekme Hep Görünür:** Sayfaya pencerenin odakta olduğu da söyleniyor (document.hasFocus()) ve window.onblur ile document.onvisibilitychange işleyicileri sekmenin arka plana gittiğini artık duymuyor.
- **Araç Çubuğu ve Menü:** Selectra'nın çalışmadığı sayfalarda (oturum açma, ödeme, PDF) rozet çıkmıyor ve "Kilitleri aç/kapat" onlar için bir şey kaydetmiyor. Bir <img> üstünde ikinci "Görseli indir" satırı artık tarayıcının kendi satırının yanında durmuyor ve sayfa içeriğine işleyen kayıtlar tarayıcının kendi sayfalarında sunulmuyor.
- **Popup:** Yuvarlak Yenile düğmesi "burada çalışmıyor" uyarısını da kaldırıp sayfaya yeniden bakıyor ve Selectra'nın çalışamadığı bir sayfada Global modu kapatan düğme klavye odağını başlıktaki ilk denetime taşıyor.
- **Pano Koruması:** Seçimin kendisinde zaten bulunan bir adres ya da sözcük artık sayfanın eklediği bir şey sayılmıyor; yalnızca sayfanın eklediği sayılıyor.

## 1.1.0 - 2026-11-08

**English**

*New Look, Page Screenshot & Print Unlock Animation*

A calmer new look for the popup and its windows, in both themes. Save the visible area or the whole page as a picture from the popup or the right-click menu. The Print Unlock icon now moves on hover like the others.

### Added

- **Page Screenshot (Visible & Full Page):** A new card under Media and Downloads, and a "Selectra: Full-page screenshot" entry in the right-click menu. "Visible" saves what is on the screen; "Full page" scrolls the page and joins the pictures into one, also for apps whose pane scrolls by itself. Headers and side menus appear once, a message box or cookie bar closes the page once, floating buttons stay out of the way, sticky headings stay where the page has them, the scrollbar and the page's own scroll position are put back afterwards, and nothing is taken on sign-in, payment or captcha pages. It runs only when you press it, joins the pictures inside the extension's background worker and saves the file straight to your device; a page too large for a PNG is saved as a JPEG. A very tall page is saved as several pictures, one under the other; a page that never stops growing is saved as far as it had loaded; and while it works, the other button becomes a Stop button (Esc works too) that ends the capture and puts the page back. While a full page is photographed, a small card on the page shows the progress with a Stop button, the page cannot be scrolled by accident, and a picture that was taken at the wrong place is taken again.

### Changed

- **New Look:** The popup, the report window, the language list and the policy pages have a new, calmer design: near-black or soft-grey surfaces with fine lines, DM Sans type, slim green switches, the logo's blue for the main actions, and a light theme in the same language. Everything is where it was; the first screen now shows three cards in full.
- **Print Unlock Icon:** Like the other cards, its icon now moves when the pointer is over it.

### Fixed

- **Mode Switch:** A click made right after switching between "This site" and "Global" (a switch, Unlock All or Reset) could be written into the other scope's settings. It now goes into the settings that were on screen.
- **Scroll Restoration:** On pages that freeze the scroll with a fixed page body while a modal is open, the page no longer jumps to the top, and closing the modal puts it back where it was.
- **Print Unlock:** Switched off, it now gives the page its own print function back.
- **Page Compatibility:** A page with a form control named "closest" no longer breaks its own scripts when Text Selection or Scroll Restoration is on, and editors written as <div contenteditable> keep their arrow keys with Scroll Restoration on.

**Türkçe**

*Yeni Görünüm, Sayfa Ekran Görüntüsü ve Print Unlock Animasyonu*

Popup'ın ve pencerelerinin iki temada da daha sakin yeni görünümü. Görünür alanı ya da sayfanın tamamını popup'tan veya sağ tık menüsünden resim olarak kaydedin. Print Unlock simgesi artık diğerleri gibi üzerine gelince hareket ediyor.

### Eklendi

- **Sayfa Ekran Görüntüsü (Ekran ve Tam Sayfa):** Medya & Görseller bölümünde yeni bir kart ve sağ tık menüsünde "Selectra: Tam sayfa ekran görüntüsü" seçeneği. "Ekran" görünen alanı kaydeder; "Tam Sayfa" sayfayı kaydırıp parçaları tek resimde birleştirir, kendi panelinde kayan uygulamalarda da. Üst çubuklar ve yan menüler bir kez görünür, mesaj kutusu ya da çerez çubuğu sayfanın sonunda bir kez yer alır, yüzen düğmeler yoldan çekilir, yapışkan başlıklar sayfadaki yerinde kalır, işlem bitince sayfanın kaydırma konumu eski haline döner ve oturum açma, ödeme ve captcha sayfalarında hiçbir şey alınmaz. Yalnızca siz basınca çalışır, parçalar eklentinin arka plan işçisinde birleştirilir ve dosya doğrudan cihazınıza kaydedilir; PNG için çok büyük sayfalar JPEG olarak kaydedilir. Çok uzun bir sayfa alt alta birkaç resim olarak kaydedilir; hiç bitmeyen bir sayfa yüklenmiş olduğu yere kadar kaydedilir; çalışırken diğer düğme, yakalamayı bitirip sayfayı eski haline getiren bir Durdur düğmesine döner (Esc tuşu da aynısını yapar). Tam sayfa çekilirken sayfada ilerlemeyi gösteren ve Durdur düğmesi olan küçük bir kart görünür, sayfa yanlışlıkla kaydırılamaz ve yanlış yerde alınan resim yeniden alınır.

### Değişti

- **Yeni Görünüm:** Popup, sorun bildirme penceresi, dil listesi ve politika sayfaları yeni, daha sakin bir tasarıma geçti: ince çizgili, neredeyse siyah ya da yumuşak gri yüzeyler, DM Sans yazı tipi, ince yeşil anahtarlar, ana işlemlerde logonun mavisi ve aynı dilde açık tema. Her şey yerinde duruyor; ilk ekranda artık üç kart tam görünüyor.
- **Print Unlock Simgesi:** Diğer kartlar gibi, üzerine gelince simgesi artık hareket ediyor.

### Düzeltildi

- **Mod Geçişi:** "Bu site" ile "Global" arasında geçtikten hemen sonra yapılan bir tıklama (bir anahtar, Unlock All ya da Sıfırla) öbür kapsamın ayarlarına yazılabiliyordu. Artık ekranda görünen ayarlara yazılıyor.
- **Kaydırma Geri Getirme:** Bir modal açıkken kaydırmayı sabitlenmiş sayfa gövdesiyle donduran sayfalarda sayfa artık en üste atlamıyor; modal kapanınca sayfa olduğu yere dönüyor.
- **Print Unlock:** Kapatıldığında sayfanın kendi yazdırma işlevini artık geri veriyor.
- **Sayfa Uyumu:** "closest" adlı bir form denetimi olan bir sayfa, Metin Seçimi ya da Kaydırma Geri Getirme açıkken artık kendi betiklerini bozmuyor; <div contenteditable> olarak yazılmış düzenleyiciler Kaydırma Geri Getirme açıkken ok tuşlarını koruyor.

## 1.0.12 - 2026-10-29

**English**

*Web-App Scrolling & Download-Name Fixes*

Two compatibility fixes: web apps that scroll inside their own panes are left alone, and other extensions' downloads keep the file names they asked for.

### Fixed

- **Web Apps Keep Their Layout:** Scroll Restoration no longer mistakes a web app that scrolls inside its own panes (a mail client, for example) for a locked page: its top bar and side menus stay where they are, and the popup stops reporting "Scroll locked" for it.
- **Other Extensions' Downloads Keep Their Names:** Selectra now takes part in naming a download only while it is saving a picture itself. Before, it could replace the file names other extensions asked for, and made download managers show a "failed to name the download" warning.

**Türkçe**

*Web Uygulaması Kaydırma ve İndirme Adı Düzeltmeleri*

İki uyumluluk düzeltmesi: kendi panelleri içinde kayan web uygulamalarına dokunulmuyor ve diğer eklentilerin indirmeleri istedikleri dosya adlarını koruyor.

### Düzeltildi

- **Web Uygulamalarının Düzeni Bozulmuyor:** Scroll Restoration, kendi panelleri içinde kayan bir web uygulamasını (örneğin bir e-posta istemcisini) kilitli sayfa sanmıyor: üst çubuk ve yan menüler yerinde kalıyor, popup da bunun için artık "Kaydırma kilitli" demiyor.
- **Diğer Eklentilerin İndirmeleri Adlarını Koruyor:** Selectra artık bir indirmenin adına yalnızca kendi resim kaydı sırasında karışıyor. Daha önce başka eklentilerin istediği dosya adlarını geçersiz kılabiliyor ve indirme yöneticilerinde "failed to name the download" uyarısına yol açabiliyordu.

## 1.0.11 - 2026-10-29

**English**

*Hardened Downloads, Exact-Site Mode & Print Unlock*

Security and reliability release: hardened image downloads, isolated script bridge, exact per-site settings, and improved web-app compatibility.

> **Good to know:** Settings saved by older versions under a parent domain (such as `example.com`) no longer carry over to subdomains (`www.example.com`). Subdomains start clean once; existing records are preserved.

### Added

- **Print Unlock:** Added as a dedicated toggle in the popup. Restores blocked printing while preserving the page layout as shown on screen, without stripping headers or menus.
- **What's New:** Added an interactive bilingual release timeline directly in the popup footer.

### Changed

- **Exact "This Site" Mode:** Per-site settings now apply strictly to the active hostname without falling back to global defaults or a parent domain. Resetting affects only that hostname.
- **Zero Overhead When Idle:** Page observers stay completely inactive when all toggles are off, and private windows keep site settings strictly in memory.
- **Privacy Policy & Licenses:** Updated documentation to reflect every local permission and packaged asset accurately.
- **Store Listing in 11 Languages:** The short description is rewritten in plain words for every store language, and the store screenshots are rebuilt per language: the real popup in that language next to text that reads naturally, with headlines that wrap cleanly.

### Removed

- **Site-Specific Selectors:** Removed domain-targeted rules in favor of universal, standards-based unlocker heuristics across all websites.

### Fixed

- **Rich Editors & Sensitive Frames:** Code editors and web apps retain full control over their own selection, clipboard, and keyboard shortcuts. Payment, sign-in, and CAPTCHA frames remain untouched.
- **Accessibility & Typography:** Added accessible switch labels, modal focus trapping, WCAG AA contrast across both themes, language-aware plurals, and bundled Cyrillic font support for Russian.

### Security

- **Verified Image Downloads:** Restricted downloads strictly to image MIME types, re-validated final redirect destinations, and prompted for a save location on ambiguous SVG files.
- **Isolated Script Bridge:** Rebuilt the communication channel between isolated and main-world scripts so untrusted page scripts cannot forge messages to disable protections.

**Türkçe**

*İndirme Güvenliği, Tam Alan Adı Modu ve Yazdırma Kilidi*

Güvenlik ve güvenilirlik sürümü: görsel indirme doğrulaması, betik izolasyonu, tam alan adı ayarları ve web uygulaması uyumluluğu güçlendirildi.

> **Bilmeniz gerekenler:** Eski sürümlerin üst alan adı (örneğin `example.com`) altına kaydettiği ayarlar artık alt alan adlarına (`www.example.com`) otomatik uygulanmaz. Alt alan adları bir defaya mahsus varsayılan durumla başlar; mevcut kayıtlar silinmez.

### Eklendi

- **Print Unlock (Yazdırma Kilidi):** Popup'a bağımsız bir anahtar olarak eklendi. Menü veya başlıkları gizlemeden, sayfayı ekranda göründüğü haliyle yazdırmayı etkinleştirir.
- **Yenilikler:** Popup altbilgisine tüm sürümlerin geçmişini İngilizce ve Türkçe sunan etkileşimli sürüm notları eklendi.

### Değişti

- **Tam "Bu Site" Modu:** Siteye özel ayarlar artık genel varsayılanlara veya üst alan adına düşmeden yalnızca ilgili tam alan adına uygulanır; sıfırlama yalnızca o siteyi etkiler.
- **Kapalıyken Sıfır Yük:** Tüm anahtarlar kapalıyken sayfada hiçbir izleyici çalıştırılmaz; gizli pencereler site ayarlarını diske yazmadan yalnızca bellekte tutar.
- **Gizlilik Politikası ve Lisanslar:** Tüm yerel izinleri ve paket içi bileşenleri birebir yansıtacak şekilde güncellendi.
- **11 Dilde Mağaza Sayfası:** Kısa açıklama her mağaza dilinde sade bir dille yeniden yazıldı; ekran görüntüleri dil dil yenilendi: o dildeki gerçek popup, doğal okunan metin ve düzgün kırılan başlıklarla.

### Kaldırıldı

- **Siteye Özgü Seçiciler:** Belirli sitelere yönelik kurallar kaldırıldı; tüm kilit açıcılar artık her sitede aynı evrensel kurallarla çalışır.

### Düzeltildi

- **Zengin Editörler ve Hassas Çerçeveler:** Kod editörleri ve web uygulamaları kendi seçim, pano ve kısayol davranışlarını korur. Ödeme, oturum açma ve CAPTCHA çerçevelerine müdahale edilmez.
- **Erişilebilirlik ve Tipografi:** Anahtar etiketleri, pencere odak kilidi, her iki temada WCAG AA kontrast uyumu, dile duyarlı çoğul ekleri ve Rusça için yerleşik Kiril yazı tipi eklendi.

### Güvenlik

- **Doğrulanmış Görsel İndirmeleri:** İndirmeler yalnızca görsel dosya türleriyle sınırlandırıldı; yönlendirme sonrası nihai adres denetimi ve uzantısı belirsiz SVG dosyaları için kayıt yeri onayı eklendi.
- **İzole Betik Köprüsü:** İzole dünya ile sayfa dünyası arasındaki iletişim kanalı yenilendi; web sayfalarının sahte mesaj göndererek korumaları devre dışı bırakması engellendi.

## 1.0.10 - 2026-10-28

**English**

*Precision Anti-Blur, Protected Image Downloads & Theme Polish*

Smarter blur detection for modern web apps, reliable context-menu image saving, and flicker-free theme transitions.

### Changed

- **Version Display & Store Visuals:** Full semantic version number shown in the popup footer alongside localized store previews.

### Fixed

- **Anti-Blur Precision:** Preserves decorative backdrop blur and gradients on modern AI and glassmorphic web apps, unblurring only obscured readable content and restoring exact original styles when toggled off.
- **Context-Menu Image Download:** Reliably extracts images behind transparent overlays, CSS backgrounds, `<canvas>` elements, and `blob:` URLs with clear status feedback. Also fixed "Clean Copy" and "Toggle All" synchronization.
- **Flicker-Free Theme Toggle:** Rapid theme switches register without dropped clicks or dark-frame flashes during view transitions.
- **Scroll Lock Detection:** Prevented temporary loading states from leaving pages permanently marked as scroll-unlocked.

**Türkçe**

*Hassas Anti-Blur, Korumalı Görsel İndirme ve Tema İyileştirmeleri*

Modern web uygulamaları için akıllı bulanıklık tespiti, güvenilir sağ tık görsel kaydetme ve pürüzsüz tema geçişleri.

### Değişti

- **Sürüm Gösterimi ve Mağaza Görselleri:** Popup altbilgisinde tam sürüm numarası gösterimi ve çok dilli mağaza önizlemeleri güncellendi.

### Düzeltildi

- **Hassas Anti-Blur:** Modern yapay zeka ve cam efektli arayüzlerdeki dekoratif bulanıklıkları ve gradyanları bozmaz; yalnızca okunması engellenen içeriği netleştirir ve kapatıldığında sayfayı eski haline döndürür.
- **Sağ Tık Görsel İndirme:** Saydam katman arkasındaki görsellerde, CSS arka planlarında, `<canvas>` öğelerinde ve `blob:` adreslerinde kararlı çalışır ve işlem durumunu bildirir. "Temiz Kopya" ve "Tümünü Aç/Kapat" eşitlemesi de düzeltildi.
- **Pürüzsüz Tema Geçişi:** Hızlı tema değişimleri eksiksiz algılanır; geçiş sırasındaki anlık ekran kararması giderildi.
- **Kaydırma Kilidi Tespiti:** Sayfa yüklenirken oluşan geçici durumların kaydırma kilidini kalıcı olarak açık bırakması önlendi.

## 1.0.9 - 2026-10-22

**English**

*Subdomain Settings Isolation & Mode Switching*

### Fixed

- **Subdomain Isolation:** Different subdomains under the same root domain no longer overwrite one another's toggle states.
- **Clean Mode Switching:** Switching between "This Site" and "Global" updates only the active scope without duplicating stored settings.
- **Banner Spacing:** Corrected vertical spacing between the domain bar and the inactive-page status card.

**Türkçe**

*Alt Alan Adı İzolasyonu ve Mod Geçişi*

### Düzeltildi

- **Alt Alan Adı Ayrımı:** Aynı kök alan adına bağlı farklı alt sitelerin birbirinin ayarlarını ezmesi engellendi.
- **Temiz Mod Geçişi:** "Bu Site" ve "Global" modları arasında geçiş yapmak artık ayar kopyası oluşturmadan yalnızca aktif kapsamı değiştirir.
- **Kart Boşluğu:** Alan adı çubuğu ile pasif sayfa uyarı kartı arasındaki dikey boşluk düzeltildi.

## 1.0.8 - 2026-10-22

**English**

*Restricted Browser Pages & Diagnostic Feedback*

### Fixed

- **Restricted Page Detection:** Recognizes extension stores and internal browser URLs (`chrome://`, `brave://`, `opera://`, `devtools://`), displaying a clear explanation instead of an ineffective reload prompt.
- **Problem Reporter Feedback:** Confirms clipboard copy with a visible "Copied!" state before opening the support page.

**Türkçe**

*Kısıtlı Tarayıcı Sayfaları ve Sorun Bildirimi*

### Düzeltildi

- **Kısıtlı Sayfa Tespiti:** Eklenti mağazaları ve tarayıcı iç sayfaları (`chrome://`, `brave://`, `opera://`, `devtools://`) tanınarak işlevsiz "sayfayı yenile" uyarısı yerine net bir bilgilendirme gösterilir.
- **Sorun Bildirimi Onayı:** Destek sayfası açılmadan önce raporun panoya kopyalandığını doğrulayan "Kopyalandı!" bildirimi gösterilir.

## 1.0.7 - 2026-10-22

**English**

*Real-Input Protection Testing & Computed Anti-Blur*

### Changed

- **End-to-End Verification:** Verified all unlockers against real-world content restrictions using hardware-level mouse and keyboard events.

### Fixed

- **Computed Blur Analysis:** Reading Clarity & Anti-Blur evaluates actual rendered styles rather than fragile CSS class names, cleanly reverting changes when disabled.
- **Resilient Text Selection:** Neutralizes late-bound selection blockers and transparent `::selection` color overrides.

**Türkçe**

*Gerçek Girdi Testleri ve Hesaplanmış Anti-Blur*

### Değişti

- **Uçtan Uca Doğrulama:** Tüm kilit açıcılar gerçek fare ve klavye olaylarıyla koruma tekniklerine karşı doğrulandı.

### Düzeltildi

- **Hesaplanmış Bulanıklık Analizi:** Okuma Netliği ve Anti-Blur, kırılgan sınıf adları yerine sayfanın gerçek boyama stillerini analiz eder ve kapatıldığında değişiklikleri temizce geri alır.
- **Dayanıklı Metin Seçimi:** Sonradan devreye giren seçim engelleyici betikler ve görünmez `::selection` renkleri etkisiz hale getirildi.

## 1.0.6 - 2026-10-22

**English**

*Dynamic Frame Coverage & Narrower Host Permissions*

### Added

- **Dynamic Frames:** Extended unlocker coverage into dynamically generated `about:blank`, `srcdoc`, `data:`, and `blob:` iframes.

### Changed

- **Narrower Network Permission:** Migrated from `declarativeNetRequest` to `declarativeNetRequestWithHostAccess`, eliminating the broad content-blocking install warning.

### Fixed

- **Top-Frame Diagnostics:** Popup status checks now query the top-level frame reliably instead of child iframes.

**Türkçe**

*Dinamik Çerçeve Desteği ve Daraltılmış İzinler*

### Eklendi

- **Dinamik Çerçeveler:** Sayfaların çalışma anında oluşturduğu `about:blank`, `srcdoc`, `data:` ve `blob:` çerçeveleri için destek eklendi.

### Değişti

- **Daraltılmış Ağ İzni:** `declarativeNetRequest` yerine daha dar kapsamlı `declarativeNetRequestWithHostAccess` iznine geçilerek kurulumdaki geniş kapsamlı uyarı kaldırıldı.

### Düzeltildi

- **Üst Çerçeve Teşhisi:** Popup durum sorgularının alt çerçeveler yerine doğrudan ana çerçeveden yanıt alması sağlandı.

## 1.0.5 - 2026-10-22

**English**

*Multilingual Store Presence (11 Languages)*

### Added

- **11-Language Store Listing:** Localized extension name, short summary, and Web Store listing across 11 browser languages.

**Türkçe**

*Çok Dilli Mağaza Desteği (11 Dil)*

### Eklendi

- **11 Dilde Mağaza Sayfası:** Eklenti adı, kısa açıklama ve mağaza sayfası tarayıcı diline uyum sağlayacak şekilde 11 dile çevrildi.

## 1.0.4 - 2026-10-22

**English**

*Embedded Frame Inheritance & Live Toggle Sync*

### Changed

- **Post-Update Reload Prompt:** Detects tabs opened prior to an extension update and offers a one-click page reload, with clearer Global mode descriptions.

### Fixed

- **Embedded Frame Settings:** Child iframes now inherit the active configuration of the host site they are embedded in.
- **Toggle All Accuracy:** "Toggle All" now reads the live runtime state of the active page before switching.

**Türkçe**

*Gömülü Çerçeve Uyumu ve Canlı Anahtar Eşitlemesi*

### Değişti

- **Güncelleme Sonrası Yenileme Uyarısı:** Güncellemeden önce açılmış sekmeleri algılayıp tek tıkla sayfa yenileme sunar; Global mod açıklaması netleştirildi.

### Düzeltildi

- **Gömülü Çerçeve Ayarları:** Sayfa içi çerçevelerin, gömülü oldukları ana sitenin aktif ayarlarını izlemesi sağlandı.
- **Tümünü Aç/Kapat Doğruluğu:** "Tümünü Aç/Kapat" düğmesi artık geçiş yapmadan önce sayfanın gerçek çalışma durumunu baz alır.

## 1.0.3 - 2026-10-22

**English**

*Cryptographic Bridge Token & CSP Hardening*

### Security

- **Authenticated Script Channel:** Protected cross-world script messages with a per-document cryptographic token.
- **Strict Extension CSP:** Applied a locked-down Content Security Policy across packaged extension pages.
- **Background Download Validation:** Added background-worker MIME checks and filename sanitization for image download requests.

**Türkçe**

*Kriptografik Köprü Anahtarı ve CSP Sertleştirmesi*

### Güvenlik

- **Doğrulanmış Betik İletişimi:** Betikler arası mesajlaşma sayfa başına üretilen tahmin edilemez anahtarla koruma altına alındı.
- **Sıkı Eklenti Güvenlik Politikası:** Tüm eklenti sayfalarına katı İçerik Güvenlik Politikası (CSP) uygulandı.
- **Arka Plan İndirme Denetimi:** İndirme istekleri için arka plan servisinde görsel doğrulaması ve güvenli dosya adı temizliği eklendi.

## 1.0.2 - 2026-10-22

**English**

*Local Network & Private IP Download Protection*

### Security

- **SSRF & LAN Guard:** Blocked Referer-assisted image download requests targeting `localhost` or private LAN addresses before dispatch.

**Türkçe**

*Yerel Ağ ve Özel IP İndirme Koruması*

### Güvenlik

- **Yerel Ağ Koruması:** Sayfa Referer bilgisi kullanan görsel indirmelerinin `localhost` veya yerel ağ (LAN) adreslerine yönlendirilmesi istek başlamadan engellendi.

## 1.0.1 - 2026-10-22

**English**

*Guided Support & Diagnostic Report Flow*

### Fixed

- **One-Click Problem Report:** Copies diagnostic details to the clipboard before opening the Web Store support tab, with step-by-step guidance in 10 languages.

**Türkçe**

*Yönlendirmeli Destek ve Sorun Bildirimi Akışı*

### Düzeltildi

- **Tek Tıkla Sorun Bildirimi:** Tanılama raporu önce panoya kopyalanır, ardından mağaza destek sekmesi açılarak 10 dilde adım adım yönlendirme sunulur.

## 1.0.0 - 2026-10-22

**English**

*First public release*

### Added

- **Initial Launch:** First public release of Selectra on the Chrome Web Store with core text, clipboard, context-menu, scroll, and visual unlockers.

**Türkçe**

*İlk genel sürüm*

### Eklendi

- **İlk Yayın:** Selectra; metin seçimi, pano, sağ tık menüsü, kaydırma ve görsel kilit açıcı çekirdeğiyle Chrome Web Store'da yayınlandı.

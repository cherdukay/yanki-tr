// 20 iddialık örnek veri seti. Haberler, saatler ve kurumlar kurgudur.
// gold: araştırmacının elle verdiği köken etiketi (null = bağımsız kök).
// Çözümleyici bu etiketi görmez; etiket yalnızca T1 karşılaştırmasında kullanılır.
const D = (d, h) => `2026-11-${d}T${h}:00`;
const n = (id, src, time, text, gold = null) => ({ id, src, time, text, gold });

export const CLAIMS = [
/* ---------- Tek kökenli (10) ---------- */
{ id: 'scooter', kind: 'tek', text: "Elektrikli scooter kullanım yaşı 18'e çıkarıldı.", news: [
  n('ajans', 'Ajans bülteni', D('03', '09:12'), "Elektrikli scooter kullanımına ilişkin mevzuat taslağı tamamlandı. Mevzuat taslağına göre scooter kullanımında alt yaş sınırının 18'e çıkarılması planlanıyor. Düzenlemenin yıl sonuna kadar gündeme gelmesi bekleniyor."),
  n('a', 'Haber sitesi A', D('03', '09:40'), "Elektrikli scooter kullanımına ilişkin mevzuat taslağı tamamlandı. Mevzuat taslağına göre scooter kullanımında alt yaş sınırının 18'e çıkarılması planlanıyor. Düzenlemenin yıl sonuna kadar gündeme gelmesi bekleniyor. Kiralama şirketleri konuyla ilgili açıklama yapmadı.", 'ajans'),
  n('b', 'Haber sitesi B', D('03', '10:05'), "Ajansın haberine göre scooter için alt yaş sınırı 18 oluyor. Gençlerin sık kullandığı araçlarda ehliyet şartı aranıp aranmayacağı ise belli değil.", 'ajans'),
  n('c', 'Haber sitesi C', D('03', '10:31'), "Elektrikli scooter kullanım yaşı 18'e çıkarıldı. Elektrikli scooter kullanımına ilişkin mevzuat tamamlandı. Kiralama şirketleri konuyla ilgili açıklama yapmadı.", 'a'),
  n('d', 'Blog', D('03', '11:20'), "18 yaş altı artık scooter kullanamıyor! Scooter için alt yaş sınırı 18 oluyor. Gençlerin sık kullandığı araçlarda ehliyet şartı aranıp aranmayacağı ise belli değil.", 'b') ] },

{ id: 'tramvay', kind: 'tek', text: 'Tramvay hattı gece boyunca çalışacak.', news: [
  n('forum', 'Sosyal medya hesabı', D('04', '20:15'), "Duyduğuma göre tramvay hattı hafta sonundan itibaren gece boyunca çalışacak. Son sefer kalkıyormuş, sabaha kadar yarım saatte bir tramvay olacakmış."),
  n('a', 'Haber sitesi A', D('04', '21:02'), "Tramvay hattı hafta sonundan itibaren gece boyunca çalışacak. Son sefer uygulaması kalkıyor, sabaha kadar yarım saatte bir tramvay olacak.", 'forum'),
  n('b', 'Haber sitesi B', D('04', '21:48'), "Gece çalışanlara müjde! Tramvay hattı hafta sonundan itibaren gece boyunca çalışacak. Son sefer uygulaması kalkıyor, sabaha kadar yarım saatte bir tramvay olacak.", 'a'),
  n('c', 'Haber portalı', D('05', '08:10'), "Haber sitesi A'nın haberine göre tramvay hattı gece boyunca çalışacak. Uygulamanın ne zaman biteceği bilinmiyor.", 'a') ] },

{ id: 'su', kind: 'tek', test: 'A', text: 'İlçede musluk suyuna bir hafta boyunca klor verilmeyecek.', news: [
  n('muhtar', 'Mahalle sayfası', D('06', '08:30'), "Komşular dikkat, ilçede musluk suyuna bir hafta boyunca klor verilmeyecek. Depo temizliği yapılıyormuş, suyu kaynatmadan içmeyin."),
  n('a', 'Haber sitesi A', D('06', '09:25'), "İlçede musluk suyuna bir hafta boyunca klor verilmeyecek. Depo temizliği yapılıyor, vatandaşlara suyu kaynatmadan içmeyin uyarısı yapıldı.", 'muhtar'),
  n('b', 'Haber sitesi B', D('06', '10:10'), "Su uyarısı: İlçede musluk suyuna bir hafta boyunca klor verilmeyecek. Depo temizliği yapılıyor, vatandaşlara suyu kaynatmadan içmeyin uyarısı yapıldı.", 'a'),
  n('c', 'Haber portalı', D('06', '11:45'), "Mahalle sayfasının paylaşımına göre ilçede musluk suyuna klor verilmeyecek. Marketlerde damacana satışının arttığı görüldü.", 'muhtar'),
  n('d', 'Haber sitesi C', D('06', '13:05'), "İlçede musluk suyuna bir hafta boyunca klor verilmeyecek. Marketlerde damacana satışının arttığı görüldü.", 'c') ] },

{ id: 'burs', kind: 'tek', text: 'Üniversite yemek bursunu bütün öğrencilere verecek.', news: [
  n('ogr', 'Öğrenci topluluğu', D('07', '12:00'), "Topluluğumuzun rektörlükle görüşmesinde yemek bursu konuşuldu. Üniversitenin yemek bursunu bütün öğrencilere vermesi değerlendiriliyor. Karar için bütçe görüşmesi bekleniyor."),
  n('a', 'Kampüs gazetesi', D('07', '13:30'), "Öğrenci topluluğunun açıklamasına göre üniversite yemek bursunu bütün öğrencilere verecek. Başvuru şartı aranmayacak.", 'ogr'),
  n('b', 'Haber sitesi A', D('07', '15:12'), "Üniversite yemek bursunu bütün öğrencilere verecek. Başvuru şartı aranmayacak. Uygulamanın bahar döneminde başlayacağı belirtildi.", 'a'),
  n('c', 'Haber sitesi B', D('07', '16:40'), "Üniversite yemek bursunu bütün öğrencilere verecek. Başvuru şartı aranmayacak. Uygulamanın bahar döneminde başlayacağı belirtildi.", 'b') ] },

{ id: 'sahil', kind: 'tek', test: 'B', text: 'Sahil yolu üç ay boyunca trafiğe kapatılacak.', news: [
  n('ajans', 'Ajans bülteni', D('08', '10:00'), "Sahil yolunda altyapı yenileme çalışması için hazırlıklar sürüyor. Hazırlanan taslak plana göre sahil yolunun üç ay boyunca trafiğe kapatılması öngörülüyor. Güzergâh değişikliği için ulaşım biriminin görüşü alınacak."),
  n('a', 'Haber sitesi A', D('08', '10:35'), "Sahil yolunda altyapı yenileme çalışması için hazırlıklar sürüyor. Hazırlanan taslak plana göre sahil yolunun üç ay boyunca trafiğe kapatılması öngörülüyor. Güzergâh değişikliği için ulaşım biriminin görüşü alınacak.", 'ajans'),
  n('b', 'Haber sitesi B', D('08', '11:20'), "Sürücüler dikkat: Sahil yolu üç ay boyunca trafiğe kapatılacak. Altyapı yenileme çalışması için hazırlıklar sürüyor. Güzergâh değişikliği için ulaşım biriminin görüşü alınacak.", 'a'),
  n('c', 'Haber portalı', D('08', '12:50'), "Ajansın bültenine dayandırılan habere göre sahil yolu üç ay boyunca trafiğe kapatılacak. Esnaf çalışmanın kış aylarına alınmasını istiyor.", 'ajans'),
  n('d', 'Blog', D('08', '14:15'), "Sahil yolu üç ay boyunca trafiğe kapatılacak. Esnaf çalışmanın kış aylarına alınmasını istiyor.", 'c') ] },

{ id: 'kahve', kind: 'tek', text: 'Günde iki fincan kahve hafızayı güçlendiriyor.', news: [
  n('bulten', 'Üniversite bülteni', D('09', '09:00'), "Üniversitemiz araştırmacıları 60 gönüllüyle bir ön çalışma yürüttü. Çalışmada günde iki fincan kahve içmenin hafızayı güçlendirebileceği görüldü. Sonuçların daha geniş gruplarda sınanması gerekiyor."),
  n('a', 'Haber sitesi A', D('09', '11:00'), "Üniversite bültenine dayanan habere göre günde iki fincan kahve hafızayı güçlendiriyor. Araştırmaya 60 gönüllü katıldı.", 'bulten'),
  n('b', 'Haber sitesi B', D('09', '12:10'), "Kahve severlere iyi haber! Günde iki fincan kahve hafızayı güçlendiriyor. Araştırmaya 60 gönüllü katıldı.", 'a'),
  n('c', 'Sosyal medya hesabı', D('09', '18:45'), "Günde iki fincan kahve hafızayı güçlendiriyor. Bilim söylüyor, araştırmaya 60 gönüllü katıldı.", 'b') ] },

{ id: 'park', kind: 'tek', text: 'Şehir parkına giriş ücretli oldu.', news: [
  n('meclis', 'Yerel gazete', D('10', '08:20'), "Meclisin dünkü oturumunda şehir parkının bakım giderleri ele alındı. Bir üye şehir parkına girişin ücretli olması için teklif verdi. Teklif komisyona gönderildi."),
  n('a', 'Haber sitesi A', D('10', '09:45'), "Yerel gazetenin haberine göre şehir parkına giriş ücretli oldu. Ücretin ne kadar olacağı açıklanmadı.", 'meclis'),
  n('b', 'Haber sitesi B', D('10', '10:30'), "Şehir parkına giriş ücretli oldu. Ücretin ne kadar olacağı açıklanmadı. Karar sosyal medyada tepki çekti.", 'a'),
  n('c', 'Haber sitesi C', D('10', '11:15'), "Tepki çeken karar: Şehir parkına giriş ücretli oldu. Ücretin ne kadar olacağı açıklanmadı.", 'b'),
  n('d', 'Blog', D('10', '15:00'), "Artık şehir parkına giriş ücretli oldu. Karar sosyal medyada tepki çekti.", 'b') ] },

{ id: 'telefon', kind: 'tek', text: 'Okullarda cep telefonu tamamen yasaklandı.', news: [
  n('ajans', 'Ajans bülteni', D('11', '13:00'), "Okullarda cep telefonu kullanımına ilişkin yeni bir genelge üzerinde çalışılıyor. Genelgeyle okullarda cep telefonunun ders saatlerinde yasaklanması planlanıyor. Teneffüslerdeki kullanım okul yönetimlerine bırakılacak."),
  n('a', 'Haber sitesi A', D('11', '13:25'), "Okullarda cep telefonu kullanımına ilişkin yeni bir genelge üzerinde çalışılıyor. Genelgeyle okullarda cep telefonunun ders saatlerinde yasaklanması planlanıyor.", 'ajans'),
  n('b', 'Haber sitesi B', D('11', '14:40'), "Okullarda cep telefonu tamamen yasaklandı. Okullarda cep telefonu kullanımına ilişkin yeni bir genelge üzerinde çalışılıyor. Veliler karardan memnun.", 'a'),
  n('c', 'Haber portalı', D('11', '16:05'), "Veliler karardan memnun: Okullarda cep telefonu tamamen yasaklandı. Uygulamanın ne zaman başlayacağı merak ediliyor.", 'b') ] },

{ id: 'kopru', kind: 'tek', text: 'Tarihi köprü yıkılma tehlikesi taşıyor.', news: [
  n('vatandas', 'Yerel gazete', D('12', '09:10'), "Tarihi köprünün ayağındaki çatlak mahalleliyi endişelendirdi. Köprünün yanında oturan bir esnaf, tarihi köprünün yıkılma tehlikesi taşıdığını söyledi. Esnaf çatlağın son yağmurlardan sonra büyüdüğünü anlattı."),
  n('a', 'Haber sitesi A', D('12', '10:00'), "Tarihi köprünün ayağındaki çatlak mahalleliyi endişelendirdi. Tarihi köprü yıkılma tehlikesi taşıyor. Çatlağın son yağmurlardan sonra büyüdüğü anlatıldı.", 'vatandas'),
  // Zor örnek: kaynak belirtmeden, baştan yazılmış kopya.
  n('b', 'Haber sitesi B', D('12', '14:30'), "Asırlık geçitte korkutan görüntü. Uzun süredir bakım görmeyen tarihi köprü yıkılma tehlikesi taşıyor. Çevredeki dükkân sahipleri yarığın yağışlarla birlikte açıldığını belirtiyor.", 'vatandas') ] },

{ id: 'market', kind: 'tek', text: 'Marketlerde pazar günü satış yapılmayacak.', news: [
  n('dernek', 'Esnaf derneği', D('13', '10:30'), "Derneğimiz küçük esnafın korunması için bir öneri hazırladı. Önerimiz, marketlerde pazar günü satış yapılmamasını içeriyor. Öneriyi önümüzdeki ay ilgili kurumlara sunacağız."),
  n('a', 'Haber sitesi A', D('13', '11:15'), "Esnaf derneğinin duyurusuna göre marketlerde pazar günü satış yapılmayacak. Zincir marketlerden henüz yanıt gelmedi.", 'dernek'),
  n('b', 'Haber sitesi B', D('13', '12:20'), "Pazar alışverişi tarih oluyor. Marketlerde pazar günü satış yapılmayacak. Zincir marketlerden henüz yanıt gelmedi.", 'a'),
  n('c', 'Sosyal medya hesabı', D('13', '19:00'), "Marketlerde pazar günü satış yapılmayacak. Zincir marketlerden henüz yanıt gelmedi, alışverişinizi cumartesiden yapın.", 'b') ] },

/* ---------- Çok kökenli (8) ---------- */
{ id: 'vapur', kind: 'cok', text: 'Fırtına nedeniyle körfez vapur seferleri iptal edildi.', news: [
  n('isletme', 'Vapur işletmesi', D('14', '07:40'), "Değerli yolcularımız, fırtına nedeniyle bugünkü tüm körfez vapur seferleri iptal edildi. Biletler ücretsiz olarak değiştirilecektir."),
  n('liman', 'Liman başkanlığı', D('14', '08:05'), "Rüzgâr hızının sınırı aşması üzerine yolcu gemilerine çıkış izni verilmedi. Kayıtlarımıza göre fırtına nedeniyle körfezdeki vapur seferlerinin tamamı iptal edildi."),
  n('gazete', 'Yerel gazete', D('14', '08:15'), "Muhabirimiz sabah iskeledeydi. Fırtına yüzünden vapur seferleri iptal edildi, bekleyen yolcular körfez çevresinden otobüsle dolaşmak zorunda kaldı."),
  n('d', 'Haber sitesi A', D('14', '08:50'), "Fırtına nedeniyle bugünkü tüm körfez vapur seferleri iptal edildi. Biletler ücretsiz olarak değiştirilecek.", 'isletme') ] },

{ id: 'deprem', kind: 'cok', test: 'A', text: 'Sabah saatlerinde ilçede deprem oldu.', news: [
  n('rasat', 'Gözlemevi', D('15', '06:20'), "Bu sabah saat 06.04'te merkez üssü ilçe olan 4,1 büyüklüğünde bir deprem oldu. Sarsıntı yerin 9 kilometre derinliğinde kaydedildi."),
  n('gazete', 'Yerel gazete', D('15', '06:55'), "İlçede sabah saatlerinde deprem oldu, birçok kişi sokağa çıktı. Meydanda görüştüğümüz esnaf rafların devrildiğini, can kaybı duymadıklarını söyledi."),
  n('belediye', 'İlçe belediyesi', D('15', '07:30'), "Sabah saatlerinde ilçemizde hissedilen deprem oldu. Ekiplerimiz 14 mahalleyi taradı, yıkılan bina bulunmuyor."),
  n('a', 'Haber sitesi A', D('15', '07:45'), "Gözlemevinin verdiği bilgiye göre ilçede deprem oldu. Büyüklük 4,1 olarak ölçüldü.", 'rasat'),
  n('b', 'Haber sitesi B', D('15', '08:20'), "Sabah saatlerinde ilçede deprem oldu. Ekipler 14 mahalleyi taradı, yıkılan bina bulunmuyor.", 'belediye') ] },

{ id: 'elektrik', kind: 'cok', test: 'B', text: 'İlçe merkezinde elektrikler altı saat kesildi.', news: [
  n('dagitim', 'Dağıtım şirketi', D('16', '16:10'), "Trafo arızası sebebiyle ilçe merkezinde elektrikler altı saat kesildi. Arıza saat 15.40'ta giderildi, şebekeye enerji verildi."),
  n('gazete', 'Yerel gazete', D('16', '16:30'), "Çarşıda jeneratör sesleri öğleden sonraya kadar susmadı. Fırıncı ve kasaplarla konuştuk; ilçe merkezinde elektrikler altı saat boyunca kesildi, buzdolaplarındaki ürünler bozuldu."),
  n('hastane', 'Devlet hastanesi', D('16', '17:00'), "İlçe merkezinde elektriklerin altı saat kesildiği süre içinde hastanemiz yedek güçle çalıştı. Ameliyatlar aksamadı."),
  n('a', 'Haber sitesi A', D('16', '17:20'), "Dağıtım şirketinin açıklamasına göre ilçe merkezinde elektrikler altı saat kesildi. Arızanın trafodan kaynaklandığı bildirildi.", 'dagitim'),
  n('b', 'Haber sitesi B', D('16', '18:05'), "İlçe merkezinde elektrikler altı saat kesildi. Arızanın trafodan kaynaklandığı bildirildi.", 'a') ] },

{ id: 'yangin', kind: 'cok', text: 'Sanayi sitesindeki yangın kontrol altına alındı.', news: [
  n('itfaiye', 'İtfaiye', D('17', '03:40'), "Sanayi sitesinde gece çıkan yangın 12 araç ve 38 personelle kontrol altına alındı. Soğutma çalışması sürüyor."),
  n('muhabir', 'Yerel gazete', D('17', '04:10'), "Olay yerindeki muhabirimiz alevlerin söndüğünü bildirdi. Sanayi sitesindeki yangın sabaha karşı kontrol altına alındı, işyeri sahipleri hasarı görmek için bekliyor."),
  n('a', 'Haber sitesi A', D('17', '07:00'), "Sanayi sitesinde gece çıkan yangın 12 araç ve 38 personelle kontrol altına alındı. Soğutma çalışması sürüyor.", 'itfaiye'),
  n('b', 'Haber sitesi B', D('17', '07:35'), "İtfaiyenin açıklamasına göre sanayi sitesindeki yangın kontrol altına alındı. Yangının nedeni araştırılıyor.", 'itfaiye') ] },

{ id: 'kar', kind: 'cok', text: 'Köy yolları kar nedeniyle ulaşıma kapandı.', news: [
  n('idare', 'Yol bakım birimi', D('18', '08:00'), "Dün geceden beri süren kar nedeniyle 23 köy yolu ulaşıma kapandı. Kar küreme araçları önce sağlık ocağı bulunan köylere yönlendirildi."),
  n('muhtar', 'Köy muhtarı', D('18', '08:40'), "Köyümüzden ilçeye inemiyoruz. Kar bir metreyi buldu, köy yolları ulaşıma kapandı, servisler gelmedi."),
  n('a', 'Haber sitesi A', D('18', '09:30'), "Kar nedeniyle 23 köy yolu ulaşıma kapandı. Kar küreme araçları önce sağlık ocağı bulunan köylere yönlendirildi.", 'idare') ] },

{ id: 'muze', kind: 'cok', text: 'Kent müzesi yeniden ziyarete açıldı.', news: [
  n('muze', 'Kent müzesi', D('19', '10:00'), "İki yıl süren onarımın ardından kent müzesi yeniden ziyarete açıldı. Müzemiz pazartesi dışında her gün 09.00 ile 17.00 arasında gezilebilir."),
  n('gazete', 'Yerel gazete', D('19', '12:30'), "Kapıda uzun kuyruk vardı. Yeniden ziyarete açılan kent müzesini ilk gün gezen öğrenciler en çok sikke salonunu beğendi."),
  n('blog', 'Blog', D('19', '20:00'), "Bugün kent müzesini gezdim, sonunda yeniden ziyarete açıldı. Giriş katı baştan düzenlenmiş, fotoğraf çekmek serbest."),
  n('a', 'Haber sitesi A', D('20', '09:15'), "Kent müzesinin duyurusuna göre müze yeniden ziyarete açıldı. Müze pazartesi dışında her gün gezilebilir.", 'muze') ] },

{ id: 'sinav', kind: 'cok', text: 'Üniversitede final sınavları bir hafta ertelendi.', news: [
  n('uni', 'Üniversite', D('20', '14:00'), "Kar yağışı sebebiyle üniversitemizde final sınavları bir hafta ertelendi. Yeni sınav programı bölüm sayfalarında yayımlanacaktır."),
  // Zor örnek: aynı resmî bilgiyi kendi gözlemiyle veren iki ayrı kaynak.
  n('kampus', 'Kampüs gazetesi', D('20', '14:45'), "Yurtta kalan öğrencilerle görüştük, çoğu biletini değiştiriyor. Bölüm sekreterleri de final sınavlarının bir hafta ertelendiğini doğruladı."),
  n('a', 'Haber sitesi A', D('20', '15:30'), "Kar yağışı sebebiyle üniversitede final sınavları bir hafta ertelendi. Yeni sınav programı bölüm sayfalarında yayımlanacak.", 'uni'),
  n('b', 'Haber sitesi B', D('20', '16:10'), "Öğrencilere sınav haberi: Üniversitede final sınavları bir hafta ertelendi. Yeni sınav programı bölüm sayfalarında yayımlanacak.", 'a') ] },

{ id: 'mac', kind: 'cok', text: 'Hafta sonu oynanacak derbi seyircisiz oynanacak.', news: [
  n('fed', 'Lig yönetimi', D('21', '17:00'), "Disiplin kurulu kararıyla hafta sonu oynanacak derbi seyircisiz oynanacak. Satılan biletlerin ücreti iade edilecek."),
  n('kulup', 'Ev sahibi kulüp', D('21', '17:40'), "Taraftarlarımıza üzülerek bildiriyoruz: Bu hafta sonu derbiyi seyircisiz oynayacağız. İtiraz hakkımızı kullanacağız."),
  n('a', 'Spor sitesi', D('21', '18:00'), "Disiplin kurulu kararıyla hafta sonu oynanacak derbi seyircisiz oynanacak. Satılan biletlerin ücreti iade edilecek.", 'fed'),
  n('b', 'Haber sitesi A', D('21', '18:30'), "Hafta sonu oynanacak derbi seyircisiz oynanacak. Satılan biletlerin ücreti iade edilecek. Kulübün itiraz etmesi bekleniyor.", 'a') ] },

/* ---------- Çelişkili (2) ---------- */
{ id: 'kutuphane', kind: 'celiski', text: 'Merkez kütüphane ay sonunda kapatılıyor.', news: [
  n('e', 'Haber sitesi A', D('22', '13:20'), "Merkez kütüphane ay sonunda kapatılıyor. Kitapların depoya taşınacağı öğrenildi."),
  n('mudurluk', 'Kütüphane müdürlüğü', D('22', '14:05'), "Merkez kütüphane hakkında kapatma kararı yoktur, yalnızca okuma salonu yenilenecektir. Ödünç kitap hizmeti sürecektir."),
  n('b', 'Haber sitesi B', D('22', '14:30'), "Merkez kütüphane ay sonunda kapatılıyor. Kitapların depoya taşınacağı öğrenildi. Okurlar karara üzüldü.", 'e') ] },

{ id: 'zam', kind: 'celiski', text: 'Şehir içi otobüs bileti yüzde 40 zamlandı.', news: [
  n('a', 'Haber sitesi A', D('23', '09:00'), "Şehir içi otobüs bileti yüzde 40 zamlandı. Yeni tarifenin pazartesi günü başlayacağı ileri sürüldü."),
  n('b', 'Haber sitesi B', D('23', '09:35'), "Dar gelirliye kötü haber. Şehir içi otobüs bileti yüzde 40 zamlandı. Yeni tarifenin pazartesi günü başlayacağı ileri sürüldü.", 'a'),
  n('ulasim', 'Ulaşım idaresi', D('23', '11:00'), "Otobüs bileti fiyatlarına ilişkin haberler doğru değildir. Şehir içi bilet tarifesinde değişiklik yapılmamıştır."),
  n('c', 'Haber portalı', D('23', '11:40'), "Ulaşım idaresinin açıklamasına göre otobüs biletine zam yok. Tarifede değişiklik yapılmadığı bildirildi.", 'ulasim') ] },
];

export const GOLD = { tek: 'ek', cok: 'teyit', celiski: 'celiski' };
export const KIND = { tek: 'Tek kökenli', cok: 'Çok kökenli', celiski: 'Çelişkili' };
export const CLAIM = Object.fromEntries(CLAIMS.map((c) => [c.id, c]));
export const goldRoots = (c) => c.news.filter((x) => !x.gold).length;

// Dengeli test sırası (rapor, Çizelge 6.1)
export const PAIRS = { A: ['su', 'deprem'], B: ['sahil', 'elektrik'] };
export const GROUPS = {
  G1: [['A', 'liste'], ['B', 'harita']], G2: [['A', 'harita'], ['B', 'liste']],
  G3: [['B', 'liste'], ['A', 'harita']], G4: [['B', 'harita'], ['A', 'liste']],
};
export const CODER_SET = ['tramvay', 'park', 'yangin', 'muze']; // ikinci kodlayıcının etiketleyeceği 4 iddia

export const HGO = ['Dengeli', 'Olayın bütününü aktarıyor', 'Nesnel', 'Doğru', 'Dürüst', 'İnandırıcı', 'Güncel', 'Bugünkü durumu yansıtıyor', 'Zamanında verilmiş'];
export const SUS = ['Bu sistemi sık kullanmak isterim.', 'Sistemi gereksiz yere karmaşık buldum.', 'Sistemin kullanımının kolay olduğunu düşündüm.', 'Bu sistemi kullanabilmek için teknik bir kişinin desteğine ihtiyaç duyarım.', 'Sistemdeki işlevlerin birbiriyle iyi bütünleştiğini gördüm.', 'Sistemde çok fazla tutarsızlık olduğunu düşündüm.', 'Çoğu kişinin bu sistemi hızla öğreneceğini sanıyorum.', 'Sistemi kullanmayı zahmetli buldum.', 'Sistemi kullanırken kendime güvendim.', 'Sistemi kullanmaya başlamadan önce çok şey öğrenmem gerekti.'];

# YANKI-TR

Türkçe bir iddianın kaç haberde geçtiğini değil, kaç bağımsız kaynağa dayandığını gösteren site.

## Kullanım
`YANKI-TR.html` dosyasını tarayıcıda açın. İnternet ve kurulum gerekmez. Kayıtlar yalnızca o tarayıcıda tutulur.

## Kaynak koddan derleme
    npm install
    npm run dev     # geliştirme
    npm test        # çözümleyiciyi 20 iddiada dener
    npm run build   # dist/index.html

## Dosyalar
- `src/engine.js`: köken bulma, karar kuralı, atıf kontrolü, istatistik
- `src/data.js`: 20 kurgu iddia, elle verilen köken etiketleri, test sırası, geçici ölçek maddeleri
- `src/ui.jsx`: kaynak haritası, haber kartı, ölçek, iddia sayfası
- `src/session.jsx`: katılımcı oturumu (T2, T3, SUS)
- `src/research.jsx`, `src/results.js`: T1 denetimi, ikinci kodlayıcı, sonuçlar, CSV

## Sınırlar
Çözümleyici kural tabanlıdır, dil modeli kullanmaz ve haberleri internetten toplamaz. Eşikler (`LIMITS`) bu 20 örnek üzerinde ayarlanmıştır; T1 oranı gerçek haberlerdeki başarıyı göstermez.

## Geliştirme notu
BOZ405 dersi kapsamında Tolga Kaya tarafından yürütülen projedir. Danışman: Prof. Dr. Mehmet Tekerek. Kod, yapay zekâ (Claude) ile yazılmıştır. Örnek iddialar, haberler ve kurumlar kurgudur.

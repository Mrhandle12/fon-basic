# Katkı rehberi

## Yerel geliştirme

1. Node.js 22 ve npm kurun.
2. `npm ci` çalıştırın.
3. Web geliştirme sunucusu için `npm start` kullanın.
4. Değişiklikleri göndermeden önce `npm run build` çalıştırın.

## Native değişiklikler

- Android değişikliklerinden sonra `npx cap sync android` çalıştırın.
- iOS değişikliklerinden sonra macOS üzerinde `npx cap sync ios` çalıştırın.
- Native eklenti sürümleri `@capacitor/core`, `@capacitor/android` ve `@capacitor/ios` ana sürümüyle uyumlu tutulmalıdır.
- Kamera ve bildirim izin metinlerini kaldırmayın.

## Güvenlik

Depoya JWT, API anahtarı, sertifika, provisioning profile veya imzalama parolası eklemeyin. Üretim sırları GitHub Actions Secrets veya platformun güvenli anahtar yönetimiyle sağlanmalıdır.

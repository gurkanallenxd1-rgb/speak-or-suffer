# Speak or Suffer (v0.1 Demo)

Gerçek zamanlı sesli konuşma üzerinden İngilizce öğreten; siyah, kırmızı ve koyu gri ağırlıklı arayüze sahip, 6 animasyonlu retro piksel-art robot öğretmen PWA uygulaması.

## v0.1 Özellikleri

- **6 Robot Animasyon Durumu**: `normal`, `listening`, `thinking`, `speaking`, `angry`, `furious` (göz, ağız, alev ve ekran titreme animasyonları).
- **Eğitim Kontrolleri**: A1–C2 CEFR seviye seçimi, 0–5 küfür/sertlik seviyesi, isteğe bağlı 18+ yetişkin modu onay penceresi.
- **İnteraktif Demo**: Mikrofon (Web Speech API), TTS seslendirme, İngilizce konuşma + Türkçe açıklama alanları ve mikrofonsuz test için hazır diyalog senaryoları.
- **iPhone Safari & Masaüstü PWA**: `manifest.webmanifest`, `sw.js`, `viewport-fit=cover`, `100dvh` ve `safe-area-inset` desteği.
- **Modüler Mimari**: `src/lib/providers/` altında ileride gerçek zamanlı ses/LLM ve abonelik sistemi eklemeye hazır `SpeechProvider`, `TeacherEngine` ve `BillingProvider` arayüzleri (v0.1 aşamasında ücretli API veya ödeme aktif değildir).

---

## Yerel Kurulum ve Çalıştırma

Gereksinimler: **Node.js 18.20+** ve **npm**.

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın.

### Test ve Üretim Derlemesi

```bash
npm run typecheck
npm test
npm run lint
npm run build
npm run start
```

---

## Vercel Üzerinden Ücretsiz HTTPS Yayınlama

iPhone Safari mikrofon (`SpeechRecognition`) ve PWA özelliklerini canlı olarak test etmek için uygulamayı ücretsiz bir HTTPS alan adına yayınlayabilirsiniz.

### Yöntem 1: Vercel CLI ile Tek Komutta Yayınlama (Önerilen)

1. Proje klasöründe terminali açın:
   ```bash
   npm install
   npx vercel
   ```
2. Giriş yapın ve sorulan proje ayarlarını varsayılan (Next.js) olarak onaylayın.
3. Canlı üretim bağlantısı için:
   ```bash
   npx vercel --prod
   ```
4. Vercel size `https://speak-or-suffer-....vercel.app` şeklinde bir HTTPS adresi verecektir.

### Yöntem 2: Özel (Private) GitHub Deposu Üzerinden Yayınlama

1. GitHub üzerinde **Private** yeni bir depo oluşturun (ör. `speak-or-suffer`).
2. Proje klasöründe git başlatıp yükleyin:
   ```bash
   git init
   git add .
   git commit -m "Speak or Suffer v0.1"
   git branch -M main
   git remote add origin https://github.com/<kullanici-adin>/speak-or-suffer.git
   git push -u origin main
   ```
3. [Vercel Dashboard](https://vercel.com/new) üzerinden **Add New Project** → oluşturduğunuz private depoyu seçin.
4. Framework Preset otomatik **Next.js** olarak algılanır. Ortam değişkeni gerekmez; doğrudan **Deploy** butonuna tıklayın.

### iPhone Safari Test İpuçları

- Oluşan `https://...vercel.app` adresini iPhone Safari ile açın.
- Ses çıkışının iOS tarafından açılması için ilk etkileşimde mikrofon butonuna veya demo yanıt butonlarından birine dokunun.
- PWA olarak ana ekrana eklemek için Safari'de **Paylaş (Share) → Ana Ekrana Ekle (Add to Home Screen)** seçeneğini kullanın.

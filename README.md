# XENONSTATE LEARNING

Çok dilli kelime öğrenme platformu — React + Vite + Firebase

## 🚀 Hızlı Başlangıç

### 1. Depoyu Klonla
```bash
git clone https://github.com/KULLANICI_ADI/xenonstate-learning
cd xenonstate-learning
```

### 2. Bağımlılıkları Yükle
```bash
pnpm install
# veya: npm install
```

### 3. Firebase Projesi Kur
1. [Firebase Console](https://console.firebase.google.com)'a git
2. Yeni proje oluştur
3. **Authentication** → Google oturum açmayı etkinleştir
4. **Firestore Database** → Production mode'da oluştur
5. **Proje Ayarları** → Web uygulaması ekle → SDK ayarlarını kopyala

### 4. Firebase Ayarlarını Gir
`src/firebase.js` dosyasını aç ve `firebaseConfig` değerlerini kendi projenle güncelle:
```js
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  ...
}
```

### 5. Admin UID'yi Ayarla
1. Firebase Authentication'da Google ile giriş yap
2. Kullanıcı UID'ni kopyala
3. `src/contexts/AuthContext.jsx` → `ADMIN_UID` sabitini güncelle
4. `firestore.rules` → `REPLACE_WITH_YOUR_ADMIN_UID` alanlarını güncelle

### 6. Firestore Kurallarını Yükle
```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules,firestore:indexes
```

### 7. Geliştirme Sunucusunu Başlat
```bash
pnpm dev
```

---

## 📦 Kelime Verisi Yükleme

### Yöntem A: Admin Paneli (Önerilen)
1. `/admin` rotasına git (yalnızca admin Google hesabıyla)
2. JSON formatında kelime listesi yapıştır
3. "Firestore'a Yükle" butonuna tıkla

### Yöntem B: Seed Script (İlk Toplu Yükleme)
```bash
# Service account key'i Firebase Console'dan indir
# scripts/seed.mjs içindeki words dizisini doldur
node scripts/seed.mjs
```

### JSON Kelime Formatı
```json
[
  { "dilId": "ingilizce", "seviye": "A1-A2", "kelime": "apple", "anlam": "elma" },
  { "dilId": "ingilizce", "seviye": "B1", "kelime": "achieve", "anlam": "başarmak, elde etmek" }
]
```

---

## 🌐 Vercel ile Yayına Alma
```bash
pnpm build
# Vercel Dashboard'a git → "Import Project" → GitHub reposunu seç → Deploy
```

---

## 🗂️ Proje Yapısı
```
src/
├── App.jsx               # Router ve auth guard
├── firebase.js           # Firebase yapılandırması
├── index.css             # Global stiller (Dark Slate & Cyan teması)
├── main.jsx              # React entry point
├── contexts/
│   └── AuthContext.jsx   # Auth state yönetimi
├── services/
│   └── firestore.js      # Firestore CRUD işlemleri
├── components/
│   ├── Layout.jsx        # Navbar + guest banner
│   ├── FlashCard.jsx     # Aşama 1: Kelime kartı
│   ├── TypingPractice.jsx # Aşama 2: Yazma pratiği
│   └── SpeakButton.jsx   # Web Speech API
└── pages/
    ├── LoginPage.jsx     # Giriş ekranı
    ├── HomePage.jsx      # Dil seçimi
    ├── LevelMapPage.jsx  # Seviye haritası
    ├── StudyPage.jsx     # Çalışma motoru
    ├── ErrorReviewPage.jsx # Hata tekrarı
    ├── LevelTestPage.jsx # Seviye atlama sınavı
    ├── AdminPage.jsx     # Admin paneli
    └── NotFoundPage.jsx  # 404
```

---

## 🔑 Özellikler
- 🌍 Çok dilli (İngilizce, Rusça, Almanca + kolayca genişletilebilir)
- 🃏 Aşama 1: Flip kartlar + sesli telaffuz (Web Speech API)
- ⌨️ Aşama 2: Yazma pratiği (büyük/küçük harf duyarsız, alternatif anlamlar)
- 🔒 A1-A2 açık, B1-C2 kilitli — %80 başarıyla seviye atlama sınavı
- ❌ Hata havuzu + hata tekrarı oturumu
- 👤 Google ile kayıtlı giriş veya misafir modu
- 🛡️ Gizli admin paneli (`/admin`)
- 📱 Mobil uyumlu (responsive, 100dvh, thumb-friendly butonlar)


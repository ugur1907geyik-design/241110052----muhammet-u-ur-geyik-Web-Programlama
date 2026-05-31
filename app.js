const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const app = express();

// Hocam formlardan ve JSON'dan gelen verileri düzgün okuyabilmek için middleware'leri ekledim.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Statik dosyaları (HTML, CSS, Resimler) sunmak için public klasörünü belirttim.
app.use(express.static(path.join(__dirname)));

// Hocam MongoDB veritabanına bağlanmak için mongoose kullandım, yerel bağlantı URL'sini buraya yazdım.
mongoose.connect('mongodb://127.0.0.1:27017/kurs_platformu', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('MongoDB Bağlantısı Başarılı!'))
  .catch(err => console.log('MongoDB Bağlantı Hatası:', err));

// Hocam özgünlük kuralına uyarak koleksiyon adını kendi öğrenci numaramla (241110052) başlattım.
const kursSema = new mongoose.Schema({
    kursAdi: String,
    aciklama: String,
    fiyat: Number
}, { collection: '241110052_kurslar' });

const Kurs = mongoose.model('Kurs', kursSema);



// 1. GET (Listeleme) Endpoint'i
// Hocam tüm kursları veritabanından çekip frontend'deki tabloya göndermek için GET isteği oluşturdum.
app.get('/api/241110052/kurslar', async (req, res) => {
    try {
        const kurslar = await Kurs.find();
        res.json(kurslar);
    } catch (error) {
        res.status(500).json({ mesaj: "Kurslar listelenirken bir hata oluştu" });
    }
});

// 2. POST (Ekleme) Endpoint'i
// Hocam admin panelinden sisteme yeni kurs eklendiğinde bunu veritabanına kaydetmek için POST kullandım.
app.post('/api/241110052/kurslar', async (req, res) => {
    try {
        const yeniKurs = new Kurs(req.body);
        await yeniKurs.save();
        res.status(201).json({ mesaj: "Kurs başarıyla eklendi", kurs: yeniKurs });
    } catch (error) {
        res.status(500).json({ mesaj: "Kurs eklerken hata oluştu" });
    }
});

// 3. PUT (Güncelleme) Endpoint'i
// Hocam id'ye göre spesifik bir kursun fiyatını veya açıklamasını güncellemek için PUT metodu yazdım.
app.put('/api/241110052/kurslar/:id', async (req, res) => {
    try {
        const guncelKurs = await Kurs.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ mesaj: "Kurs bilgileri güncellendi", kurs: guncelKurs });
    } catch (error) {
        res.status(500).json({ mesaj: "Güncelleme sırasında hata oluştu" });
    }
});

// 4. DELETE (Silme) Endpoint'i
// Hocam adminin yanlış eklediği veya süresi biten kursu sistemden tamamen silebilmesi için DELETE metodu ekledim.
app.delete('/api/241110052/kurslar/:id', async (req, res) => {
    try {
        await Kurs.findByIdAndDelete(req.params.id);
        res.json({ mesaj: "Kurs başarıyla veritabanından silindi" });
    } catch (error) {
        res.status(500).json({ mesaj: "Silme işlemi başarısız oldu" });
    }
});

/* =========================================
   SAYFA YÖNLENDİRMELERİ
   ========================================= */

app.get('/kurslar', (req, res) => {
    res.sendFile(path.join(__dirname, 'kurslar.html'));
});

app.get('/kayit', (req, res) => {
    res.sendFile(path.join(__dirname, 'kayit.html'));
});

// Hocam sunucuyu ayağa kaldırmak için 3000 portunu dinlemeye aldım.
app.listen(3000, () => {
    console.log("Sunucu http://localhost:3000 adresinde çalışıyor. Port aktif.");
});
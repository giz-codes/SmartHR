# SmartHR

Kurumların çalışan verilerini yönetmesini ve çalışanların işten ayrılma riskini **kural tabanlı, açıklanabilir bir skorla** izlemesini sağlayan İK yönetim paneli.

Risk skoru (0–100); performans, izin kullanımı, maaş konumu ve kıdem verilerinden deterministik olarak hesaplanır. Makine öğrenmesi modeli kullanılmaz. Ekranda gösterilen risk faktörlerinin puanları toplamı skora eşittir.

## Özellikler

- **Kontrol Paneli:** Özet kartlar, departman dağılımı, ayrılma risk analizi, departman özet tablosu
- **Çalışanlar:** Listeleme, ekleme, düzenleme, silme; çalışan bazında risk özeti
- **Ayrılma Risk Analitiği:** Risk seviyeleri, departmana göre risk, faktör dökümü
- **İzin Talepleri:** Oluşturma, onaylama, reddetme
- **Performans:** Çalışan bazında değerlendirme kayıtları
- **Ayarlar:** Profil güncelleme, şifre değiştirme
- JWT ile kimlik doğrulama; API'ye ulaşılamazsa yedek veriyle çevrimdışı mod

## Teknoloji

| Katman | Teknoloji |
| --- | --- |
| Frontend | Angular 19 (standalone, signals), Tailwind CSS 3, Chart.js / ng2-charts |
| Backend | .NET 8 Web API, Clean Architecture, MediatR, FluentValidation |
| Veri | Entity Framework Core 8, SQL Server LocalDB |
| Güvenlik | JWT Bearer, BCrypt |

## Proje Yapısı

```
SmartHR.API.slnx          # .NET çözüm dosyası
SmartHR.Domain/           # Entity, enum, sabitler
SmartHR.Application/      # CQRS komut/sorgu, DTO, arayüzler
SmartHR.Infrastructure/   # JWT, şifre hash
SmartHR.Persistence/      # DbContext, migration, repository, seed
SmartHR.WebApi/           # Controller'lar, Program.cs
SmartHR.UI/               # Angular uygulaması
```

## Kurulum

### Gereksinimler

- .NET 8 SDK
- SQL Server LocalDB (Visual Studio ile gelir)
- Node.js 18.19+ / 20+ ve npm

### Backend

```bash
dotnet run --project SmartHR.WebApi --urls http://localhost:5092
```

Veritabanı (`SmartHRDb`) ilk çalıştırmada migration'larla otomatik oluşturulur ve demo verisiyle doldurulur. API adresi: `http://localhost:5092/api`

### Frontend

```bash
cd SmartHR.UI
npm install
npm start
```

Uygulama `http://localhost:4200` adresinde açılır.

### Demo Giriş

| E-posta | Şifre |
| --- | --- |
| `admin@smarthr.local` | `Admin123!` |

## Yapılandırma

`SmartHR.WebApi/appsettings.json` içindeki `JwtSettings:SecretKey` yalnızca yerel geliştirme içindir. Gerçek bir ortamda bu değeri ortam değişkeniyle (`JwtSettings__SecretKey`) veya `dotnet user-secrets` ile verin.

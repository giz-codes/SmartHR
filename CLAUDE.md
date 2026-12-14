# SmartHR — Proje Mimarisi ve Geliştirme Rehberi

## 1. Proje Özeti
**SmartHR**, kurumların çalışan verilerini yönetmesini ve çalışanların işten ayrılma riskini (Churn/Attrition) **kural tabanlı, açıklanabilir bir skorlama** ile izlemesini sağlayan İK SaaS platformudur. Risk skoru; performans, izin kullanımı, maaş konumu ve kıdem verilerinden deterministik olarak hesaplanır (makine öğrenmesi modeli yoktur).

## 2. Teknoloji Yığını
- **Frontend:** Angular 19 (Standalone Components, Signals, TypeScript), Tailwind CSS 3, `ng2-charts` / Chart.js, RxJS.
- **Backend:** .NET 8 Web API (`net8.0`), Clean Architecture, MediatR + FluentValidation, Entity Framework Core 8 (SQL Server LocalDB), JWT Bearer Authentication, BCrypt şifre hash'i.
- **Tasarım Sistemi:** Responsive SaaS UI, **tek tema: koyu lacivert/mor** (`ThemeService` yalnızca `dark` sınıfını sabitler; tema değiştirici yoktur), arayüz dili Türkçe (`LanguageService` altyapısı korunur, yalnızca TR sözlüğü yayınlanır).

## 3. Klasör ve Servis Yapısı
Çözüm dosyası: `SmartHR.API.slnx`

- **Frontend: `SmartHR.UI/`**
  - `src/app/core/services/`: `ApiService`, `ApiConnectionService`, `AuthService`, `EmployeeService`, `DepartmentService`, `LeaveRequestService`, `PerformanceService`, `SettingsService`, `HrDataService` (API + yedek veri), `ChurnService` (risk skoru), `ThemeService` (tek koyu tema), `LanguageService`, `SearchContextService`.
  - `src/app/core/guards/auth.guard.ts`: `authGuard` (oturumsuzu `/login`'e yönlendirir), `guestGuard`.
  - `src/app/core/interceptors/auth.interceptor.ts`: JWT ekler, 401'de oturumu kapatır.
  - `src/app/core/{models,utils,data,i18n}/`: modeller, eşleyiciler, yedek veri, çeviriler.
  - `src/app/features/`: `auth` (login), `dashboard`, `employees`, `ai-churn` (Ayrılma Risk Analitiği), `leave-requests`, `performance`, `settings`.
  - `src/app/layout/`: `sidebar`, `header`, `profile-modal`, `main-layout`.
  - `src/app/shared/icon/`: SVG ikon bileşeni.
  - `public/images/`: `login-network.svg` (giriş ekranı tam arka plan ağ dokusu, `.login-network`; giriş kartı ortada, tanıtım sütunu yok), `sidebar-waves.svg` (tüm sayfalarda sidebar deseni), `dashboard-network.svg` (ince çizgi/düğüm ağ deseni; yalnızca Kontrol Paneli, `.page-network` ile içerik sütununun arka plan katmanında, radyal maskeyle arka plana erir — kutu/çerçeve içine alınmaz).
- **Backend (katmanlı projeler, kök dizinde):**
  - `SmartHR.Domain/` (entity, enum, sabitler), `SmartHR.Application/` (CQRS komut/sorgu, DTO, arayüzler), `SmartHR.Infrastructure/` (JWT, şifre hash), `SmartHR.Persistence/` (DbContext, migration, repository, seed), `SmartHR.WebApi/` (controller, `Program.cs`).
  - API adresi: `http://localhost:5092/api`
  - Kontrol paneli özeti: `GET /api/dashboard/department-summary` (`DashboardController` → `GetDepartmentSummaryQuery` → `DepartmentSummaryDto`). Frontend: `DepartmentService.getSummary()` / `HrDataService.departmentSummary()` (çevrimdışıda `FALLBACK_DEPARTMENT_SUMMARY`). Departman risk sütunları aynı `ChurnService` hesabından gelir.
  - CORS: `http://localhost:4200` ve `http://127.0.0.1:4200`
  - Demo giriş: `admin@smarthr.local` / `Admin123!`

## 4. Geliştirme Kuralları ve Standartlar
- **State & Butonlar:** Form gönderimlerinde (`isSubmitting`) buton metni DOM'a append edilmez; state'e bağlı tekil metin render edilir.
- **Fallback & Hata Yönetimi:** Yalnızca bağlantı yokluğu/5xx "çevrimdışı" sayılır; uygulama çökmez, uyarı bandı ve yedek veri gösterilir. 401'de oturum kapanır.
- **Dil Bütünlüğü:** Tüm arayüz metinleri `core/i18n/translations.ts` üzerinden Türkçe verilir; karma dil kullanılmaz. "YZ/Yapay Zeka" gibi yanıltıcı ifadeler kullanılmaz.
- **Risk Skoru:** Skor ile gösterilen risk faktörleri aynı hesaptan gelir (faktör puanları toplamı = skor). Maaş veya performans verisi eksik/pasif çalışanlarda "Yeterli veri yok" gösterilir.
- **Tema (tek, koyu):** Arka plan `#0B0E1A` + indigo/mor radyal gradyanlar, kart `#141832` (gradyanlı `card-surface`), sidebar `#0F1229` + dalga deseni (`sidebar-surface`), yüzey `#1B2042`, kenarlık `#262B52`, soluk metin `#94A3B8`. Vurgu: İndigo `#6366F1` → Mor `#8B5CF6` gradyanı (`btn-primary`, `nav-active`), ikincil Zümrüt `#10B981`.
- **Üst bar:** Tema değiştirici, bildirim çanı, dil seçici, arama çubuğu ve sağ üst avatar **eklenmez** (profil sol altta). Başlık alanı sayfa başlığını gösterir ("SmartHR" marka yazısından küçük); ağ deseni yalnızca Kontrol Paneli (başlık şeffaf, desen sayfa arka planında)'nde, diğer sayfalarda sade bağlam ikonu.

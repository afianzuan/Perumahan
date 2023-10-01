![Logo Sistem Manajemen Perumahan](public/assets/logo.png)

# Sistem Manajemen Perumahan

Sistem Manajemen Perumahan adalah aplikasi web modern yang dirancang untuk memudahkan pengelolaan administrasi dan komunikasi di lingkungan perumahan. Dibangun dengan tumpukan teknologi terkini, aplikasi ini menyediakan solusi lengkap mulai dari manajemen data warga, keuangan, hingga komunikasi digital yang efisien.

## ✨ Fitur Utama

- **Manajemen Warga & Keluarga**: Kelola data warga dan kartu keluarga secara terpusat dan mudah diakses.
- **Keuangan & Iuran**: Sistem pembayaran iuran yang transparan dengan riwayat pembayaran dan status yang jelas.
- **Penagihan Otomatis**: Generate tagihan iuran bulanan secara otomatis dan kirim pengingat pembayaran.
- **Pengumuman & Kegiatan**: Publikasikan pengumuman dan jadwal kegiatan kepada seluruh warga.
- **Portal Warga**: Halaman khusus bagi warga untuk mengakses informasi pribadi, keuangan, dan pengumuman.
- **Sistem Pengaduan**: Warga dapat mengajukan pengaduan yang akan diproses dengan alur kerja digital, termasuk tanda tangan digital.
- **Notifikasi Telegram**: Integrasi dengan bot Telegram untuk mengirim notifikasi real-time kepada warga.
- **Manajemen Surat**: Buat dan kelola surat resmi dengan template yang dapat disesuaikan.
- **Backup & Restore**: Sistem pencadangan data yang aman untuk database dan file.
- **SEO Optimized**: Dioptimalkan untuk mesin pencari agar mudah ditemukan.

## 🚀 Teknologi yang Digunakan

- **Backend**: Laravel 12 (PHP 8.2)
- **Frontend**: React 19, TypeScript, Inertia.js, Tailwind CSS
- **Database**: MySQL / PostgreSQL (melalui Laravel)
- **Build Tool**: Vite

## 🛠️ Panduan Instalasi

### Prasyarat

Pastikan Anda telah menginstal:

- **PHP 8.2+** dengan ekstensi yang diperlukan (mbstring, openssl, pdo, tokenizer, xml)
- **Composer** (untuk manajemen dependensi PHP)
- **Node.js 18+** & NPM (untuk dependensi frontend)
- **Database** (MySQL 8.0+ / PostgreSQL 13+)
- **Git** (untuk kontrol versi)

### Langkah-langkah Instalasi

1.  **Arahkan ke direktori proyek yang baru dikloning**
    ```bash
    cd Perumahan
    ```

2.  **Install dependensi PHP:**

    ```bash
    composer install
    ```

3.  **Install dependensi JavaScript:**

    ```bash
    npm install
    ```

4.  **Buat file `.env`:**
    Salin file `.env.example` menjadi `.env`.

    ```bash
    cp .env.example .env
    ```

5.  **Generate kunci aplikasi:**

    ```bash
    php artisan key:generate
    ```

6.  **Konfigurasi database:**
    Atur koneksi database Anda di file `.env`:

    ```env
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=nama_database
    DB_USERNAME=user_database
    DB_PASSWORD=password_database
    ```

7.  **Jalankan migrasi dan seeder database:**
    Migrasi akan membuat tabel-tabel yang diperlukan, dan seeder akan mengisi data awal (contohnya, akun admin).

    ```bash
    php artisan migrate --seed
    ```

8.  **Konfigurasi Telegram (Opsional):**
    Jika Anda ingin menggunakan notifikasi Telegram, konfigurasikan bot Anda di `.env`:

    ```env
    TELEGRAM_BOT_TOKEN=your_bot_token_here
    TELEGRAM_WEBHOOK_URL=https://yourdomain.com/telegram/webhook
    TELEGRAM_WEBHOOK_SECRET=your_random_secret_here
    ```
    bot token, token bot telegram
    untuk webhoook url, jalankan ngrok : ngrok http localhost:8000
    untuk mendapatkan secret : 
    ```bash
    php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
    ```

    Kemudian, set webhook-nya:

    ```bash
    php artisan telegram:set-webhook
    ```


## 🏃 Menjalankan Proyek

### Mode Pengembangan

Untuk menjalankan proyek dalam mode pengembangan dengan hot-reloading:

```bash
# Terminal 1: Jalankan Laravel development server
php artisan serve

# Terminal 2: Jalankan Vite dev server untuk frontend
npm run dev

# Terminal 3 (opsional): Jalankan queue worker
php artisan queue:work
```

Atau gunakan shortcut single command:

```bash
npm run dev
```

untuk menampilkan gambar
```bash
php artisan storage:link
```

**Catatan:** Perintah `npm run dev` akan menjalankan semua layanan yang diperlukan dalam mode pengembangan.

Akses aplikasi di `http://localhost:8000`.



## 📁 Struktur Backend

```
app/
├── Console/
│   └── Commands/           # Perintah Artisan
├── Enums/                  # Enumerasi yang type-safe
│   ├── Agama.php
│   ├── JenisKelamin.php
│   ├── StatusDalamKeluarga.php
│   └── ...
├── Exceptions/             # Exception khusus
├── Exports/                # Kelas export Excel
├── Http/
│   ├── Controllers/        # HTTP controllers
│   │   ├── Admin/          # Controller admin
│   │   ├── Warga/          # Controller warga
│   │   ├── Auth/           # Autentikasi
│   │   └── Api/            # Controller API
│   ├── Middleware/         # Middleware khusus
│   ├── Requests/           # Validasi form request
│   └── Resources/          # Transformasi resource API
├── Imports/                # Kelas import Excel
├── Models/                 # Model Eloquent
├── Notifications/          # Notifikasi Laravel
├── Observers/              # Observer model
├── Providers/              # Service provider
├── Services/               # Logika bisnis layanan
└── Utils/                  # Utilitas helper
```

## 🛠️ Tech Stack Frontend

### Teknologi Inti

- **React 19.0** - Library UI dengan fitur concurrent
- **TypeScript** - Type safety dan pengalaman developer
- **Inertia.js** - Pengalaman SPA tanpa API
- **Vite 6.0** - Build tool dan dev server
- **Tailwind CSS 4.0** - Framework CSS utility-first

### Komponen UI & Library

- **Shadcn/ui** - Library komponen berkualitas tinggi
- **Radix UI** - Komponen yang dapat diakses tanpa style
- **Lucide React** - Library ikon yang indah
- **React Hook Form** - Penanganan form dengan performa optimal
- **Zod** - Validasi skema
- **Sonner** - Notifikasi toast

### Alat Pengembangan

- **ESLint** - Linting kode dan pemeriksaan kualitas
- **Prettier** - Formatting kode yang konsisten
- **TypeScript ESLint** - Aturan linting khusus TypeScript
- **Prettier Plugin Tailwind** - Pengurutan kelas Tailwind otomatis

## 🤖 Setup Bot Telegram

## 1. Konfigurasi Environment Variables

Tambahkan ke file `.env`:

```env
# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_WEBHOOK_URL=https://yourdomain.com/telegram/webhook
TELEGRAM_WEBHOOK_SECRET=your_random_secret_here
```

## 2. Mendapatkan Bot Token

1. Buka [@BotFather](https://t.me/BotFather) di Telegram
2. Kirim perintah `/newbot`
3. Ikuti instruksi untuk membuat bot baru
4. Dapatkan token bot dan masukkan ke `TELEGRAM_BOT_TOKEN`

## 3. Konfigurasi Bot

### Set Commands Bot

Kirim perintah berikut ke @BotFather:

```
/setcommands

start - Mulai bot dan hubungkan akun
help - Bantuan penggunaan bot
profile - Lihat informasi profil
status - Cek status koneksi
```

### Set Description Bot

```
/setdescription

Bot sistem perumahan untuk notifikasi dan informasi warga. Hubungkan akun Anda untuk mendapatkan notifikasi penting.
```

### Set About Bot

```
/setabouttext

Bot resmi sistem perumahan. Dapatkan notifikasi pengumuman, reminder iuran, dan update status pengaduan.
```

## 4. Setup Webhook

### Generate Webhook Secret

```bash
php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
```

Masukkan hasil ke `TELEGRAM_WEBHOOK_SECRET`

### Set Webhook URL

```bash
php artisan telegram:set-webhook
```

### Verify Webhook

```bash
php artisan telegram:test
```

## 5. Testing Bot

### Test dengan Chat ID

```bash
php artisan telegram:test --chat-id=YOUR_CHAT_ID
```

### Cara Mendapatkan Chat ID

1. Kirim pesan ke bot: `/start`
2. Bot akan memberikan Chat ID Anda

## 6. Fitur Bot

### Perintah yang Tersedia:

- `/start` - Mulai bot dan koneksi akun
- `/start TOKEN` - Koneksi 1-klik dengan token
- `/help` - Bantuan penggunaan
- `/profile` - Informasi profil user
- `/status` - Status koneksi

### Notifikasi yang Dikirim:

- Pengumuman warga
- Reminder pembayaran iuran
- Update status pengaduan
- Notifikasi penting lainnya

## 7. 🔧 Pemecahan Masalah

### Error Webhook

```bash
# Cek info webhook
php artisan telegram:test

# Reset webhook
php artisan telegram:set-webhook --remove
php artisan telegram:set-webhook
```

### Bot Tidak Merespons

1. Pastikan token bot valid
2. Cek URL webhook dapat diakses
3. Periksa log Laravel: `storage/logs/laravel.log`
4. Cek kecocokan secret webhook

### Koneksi 1-Klik Tidak Berfungsi

1. Pastikan webhook sudah diset
2. Cek URL webhook bisa diakses publik
3. Periksa token CSRF di frontend
4. Lihat log tabel telegram_logs

## 8. Perintah Konsol

```bash
# Set webhook
php artisan telegram:set-webhook

# Hapus webhook
php artisan telegram:set-webhook --remove

# Test bot
php artisan telegram:test

# Test dengan chat ID
php artisan telegram:test --chat-id=123456789
```

## 9. Database

### Tabel yang Digunakan:

- `users` - Menyimpan telegram_chat_id, telegram_username, telegram_token
- `telegram_logs` - Log aktivitas bot

### Migrasi:

```bash
php artisan migrate
```

## 10. Keamanan

- Webhook dilindungi dengan token secret
- Token koneksi kedaluwarsa setelah digunakan
- Rate limiting pada webhook
- Logging semua aktivitas bot

## 🙏 Halaman Terkait

- [Laravel](https://laravel.com) - Framework PHP yang powerful
- [React](https://reactjs.org) - Library UI yang modern
- [Inertia.js](https://inertiajs.com) - Pendekatan monolith modern
- [Tailwind CSS](https://tailwindcss.com) - Framework CSS utility-first
- [Shadcn/ui](https://ui.shadcn.com) - Library komponen yang indah dan dapat diakses

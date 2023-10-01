<?php

use App\Http\Controllers\KartuKeluargaController;
use App\Http\Controllers\LandingPageController;
use App\Http\Controllers\RegisterWargaController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\TelegramController;
use App\Http\Controllers\TelegramWebhookController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// SEO Routes - Sitemap and robots.txt
Route::get('sitemap.xml', [SitemapController::class, 'index'])->name('sitemap.index');
Route::get('sitemap-static.xml', [SitemapController::class, 'static'])->name('sitemap.static');
Route::get('sitemap-pengumuman.xml', [SitemapController::class, 'pengumuman'])->name('sitemap.pengumuman');
Route::get('sitemap-kegiatan.xml', [SitemapController::class, 'kegiatan'])->name('sitemap.kegiatan');
Route::get('robots.txt', [SitemapController::class, 'robots'])->name('robots');

// Telegram webhook (no auth required, but verified)
Route::post('/telegram/webhook', [TelegramWebhookController::class, 'handle'])
    ->middleware('telegram.webhook')
    ->name('telegram.webhook');

// Legacy route for bot connection (deprecated - use webhook instead)
Route::post('/telegram/connect-by-bot', [TelegramController::class, 'connectByBot'])->name('telegram.connect-by-bot');

// Error logging endpoint
Route::post('/api/errors', function (Illuminate\Http\Request $request) {
    // Log error to Laravel logs
    Log::error('Frontend Error', [
        'message' => $request->input('message'),
        'stack' => $request->input('stack'),
        'url' => $request->input('url'),
        'userAgent' => $request->input('userAgent'),
        'userId' => $request->input('userId'),
        'timestamp' => $request->input('timestamp'),
    ]);

    return response()->json(['success' => true]);
})->middleware('auth')->name('api.errors');

Route::get('/', [LandingPageController::class, 'index'])->name('home');

// Template download route - no auth required for public access
Route::get('/admin/warga/template', [\App\Http\Controllers\Admin\WargaController::class, 'downloadTemplate'])->name('admin.warga.template');

// Import page route
Route::get('/admin/warga/import', [\App\Http\Controllers\Admin\WargaController::class, 'importPage'])->name('admin.warga.import');

Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', function () {
        $user = Auth::user();

        // Redirect based on role
        if ($user->role === 'admin') {
            return redirect()->route('admin.dashboard');
        } elseif ($user->role === 'warga') {
            return redirect()->route('warga.dashboard');
        }

        // Default fallback
        return Inertia::render('dashboard');
    })->name('dashboard')->middleware('kk.completed');

    Route::prefix('telegram')->name('telegram.')->middleware('kk.completed')->group(function () {
        Route::get('/connect', [TelegramController::class, 'connect'])->name('connect');
        Route::post('/generate-code', [TelegramController::class, 'generateCode'])->name('generate-code');
        Route::post('/verify', [TelegramController::class, 'verify'])->name('verify');
        Route::post('/skip', [TelegramController::class, 'skip'])->name('skip');
        Route::post('/disconnect', [TelegramController::class, 'disconnect'])->name('disconnect');
        Route::post('/generate-token', [TelegramController::class, 'generateTelegramToken'])->name('generate-token');
    });

    // Admin routes - hanya untuk admin
    Route::prefix('admin')->name('admin.')->middleware('role:admin')->group(function () {
        // Keuangan Management routes
        Route::prefix('keuangan')->name('keuangan.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\KeuanganController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\KeuanganController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\KeuanganController::class, 'store'])->name('store');
            Route::get('/{keuangan}', [\App\Http\Controllers\Admin\KeuanganController::class, 'show'])->name('show');
            Route::get('/{keuangan}/edit', [\App\Http\Controllers\Admin\KeuanganController::class, 'edit'])->name('edit');
            Route::put('/{keuangan}', [\App\Http\Controllers\Admin\KeuanganController::class, 'update'])->name('update');
            Route::delete('/{keuangan}', [\App\Http\Controllers\Admin\KeuanganController::class, 'destroy'])->name('destroy');
            // New routes for enhanced functionality
            Route::delete('/bulk-delete', [\App\Http\Controllers\Admin\KeuanganController::class, 'bulkDelete'])->name('bulk-delete');
            Route::post('/import-pembayaran', [\App\Http\Controllers\Admin\KeuanganController::class, 'importFromPembayaran'])->name('import-pembayaran');
        });
        // Laporan Keuangan
        Route::get('laporan-keuangan', [\App\Http\Controllers\Admin\LaporanKeuanganController::class, 'index'])->name('laporan-keuangan.index');
        Route::get('laporan-keuangan/export', [\App\Http\Controllers\Admin\LaporanKeuanganController::class, 'export'])->name('laporan-keuangan.export');
        // Dashboard
        Route::get('/', [\App\Http\Controllers\Admin\DashboardController::class, 'index'])->name('dashboard');

        // Warga Management routes
        Route::prefix('warga')->name('warga.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\WargaController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\WargaController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\WargaController::class, 'store'])->name('store');
            Route::get('/{warga}', [\App\Http\Controllers\Admin\WargaController::class, 'show'])->name('show');
            Route::get('/{warga}/edit', [\App\Http\Controllers\Admin\WargaController::class, 'edit'])->name('edit');
            Route::put('/{warga}', [\App\Http\Controllers\Admin\WargaController::class, 'update'])->name('update');
            Route::delete('/{warga}', [\App\Http\Controllers\Admin\WargaController::class, 'destroy'])->name('destroy');
            Route::get('/export/data', [\App\Http\Controllers\Admin\WargaController::class, 'export'])->name('export');

            // Status management routes
            Route::patch('/{warga}/verify', [\App\Http\Controllers\Admin\WargaController::class, 'verify'])->name('verify');
            Route::patch('/{warga}/reject', [\App\Http\Controllers\Admin\WargaController::class, 'reject'])->name('reject');
            Route::patch('/{warga}/unverify', [\App\Http\Controllers\Admin\WargaController::class, 'unverify'])->name('unverify');
            Route::patch('/{warga}/update-status', [\App\Http\Controllers\Admin\WargaController::class, 'updateStatus'])->name('update-status');
            Route::patch('/{warga}/reset-password', [\App\Http\Controllers\Admin\WargaController::class, 'resetPassword'])->name('reset-password');
            Route::post('/{warga}/create-user', [\App\Http\Controllers\Admin\WargaController::class, 'createUser'])->name('create-user');

            // Bulk actions
            Route::post('/bulk-delete', [\App\Http\Controllers\Admin\WargaController::class, 'bulkDelete'])->name('bulk-delete');
            Route::post('/bulk-status', [\App\Http\Controllers\Admin\WargaController::class, 'bulkStatus'])->name('bulk-status');

            // Import routes
            Route::post('/import/preview', [\App\Http\Controllers\Admin\WargaController::class, 'previewImport'])->name('import.preview');
            Route::post('/import/process-selection', [\App\Http\Controllers\Admin\WargaController::class, 'processImportWithSelection'])->name('import.process-selection');
        });

        // Kartu Keluarga Management routes
        Route::prefix('kartu-keluarga')->name('kartu-keluarga.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'store'])->name('store');
            Route::get('/{kartuKeluarga}', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'show'])->name('show');
            Route::get('/{kartuKeluarga}/edit', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'edit'])->name('edit');
            Route::put('/{kartuKeluarga}', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'update'])->name('update');
            Route::delete('/{kartuKeluarga}', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'destroy'])->name('destroy');

            // Status management routes
            Route::patch('/{kartuKeluarga}/update-status', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'updateStatus'])->name('update-status');

            // Bulk actions
            Route::post('/bulk-delete', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'bulkDelete'])->name('bulk-delete');
            Route::post('/bulk-status', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'bulkStatus'])->name('bulk-status');

            // Family member management
            Route::post('/{kartuKeluarga}/add-member', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'addMember'])->name('add-member');
            Route::delete('/{kartuKeluarga}/remove-member/{warga}', [\App\Http\Controllers\Admin\KartuKeluargaController::class, 'removeMember'])->name('remove-member');
        });

        // Kategori Surat Management routes
        Route::prefix('kategori-surat')->name('kategori-surat.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'store'])->name('store');
            Route::post('/preview-template', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'previewTemplate'])->name('preview-template');
            Route::get('/{kategoriSurat}', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'show'])->name('show');
            Route::get('/{kategoriSurat}/edit', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'edit'])->name('edit');
            Route::put('/{kategoriSurat}', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'update'])->name('update');
            Route::delete('/{kategoriSurat}', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'destroy'])->name('destroy');
            Route::patch('/{kategoriSurat}/toggle-status', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'toggleStatus'])->name('toggle-status');
            Route::post('/{kategoriSurat}/generate-pdf', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'generatePdf'])->name('generate-pdf');
            Route::post('/{kategoriSurat}/preview-pdf', [\App\Http\Controllers\Admin\KategoriSuratController::class, 'previewPdf'])->name('preview-pdf');
        });

        // Pengaduan Management routes
        Route::prefix('pengaduan')->name('pengaduan.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\PengaduanController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\PengaduanController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\PengaduanController::class, 'store'])->name('store');
            Route::get('/{pengaduan}', [\App\Http\Controllers\Admin\PengaduanController::class, 'show'])->name('show');
            Route::get('/{pengaduan}/edit', [\App\Http\Controllers\Admin\PengaduanController::class, 'edit'])->name('edit');
            Route::put('/{pengaduan}', [\App\Http\Controllers\Admin\PengaduanController::class, 'update'])->name('update');
            Route::delete('/{pengaduan}', [\App\Http\Controllers\Admin\PengaduanController::class, 'destroy'])->name('destroy');
            Route::post('/{pengaduan}/generate-pdf', [\App\Http\Controllers\Admin\PengaduanController::class, 'generatePdf'])->name('generate-pdf');
            Route::get('/{pengaduan}/view-pdf', [\App\Http\Controllers\Admin\PengaduanController::class, 'viewPdf'])->name('view-pdf');
            Route::post('/{pengaduan}/preview-pdf', [\App\Http\Controllers\Admin\PengaduanController::class, 'previewPdf'])->name('preview-pdf');
            Route::get('/{pengaduan}/download-pdf', [\App\Http\Controllers\Admin\PengaduanController::class, 'downloadPdf'])->name('download-pdf');
            Route::post('/{pengaduan}/change-status', [\App\Http\Controllers\Admin\PengaduanController::class, 'changeStatus'])->name('change-status');
            Route::post('/{pengaduan}/add-signature', [\App\Http\Controllers\Admin\PengaduanController::class, 'addSignature'])->name('add-signature');

            // Verification routes
            Route::post('/{pengaduan}/verify', [\App\Http\Controllers\Admin\PengaduanController::class, 'verify'])->name('verify');
            Route::post('/{pengaduan}/reject', [\App\Http\Controllers\Admin\PengaduanController::class, 'reject'])->name('reject');
            Route::post('/bulk-verify', [\App\Http\Controllers\Admin\PengaduanController::class, 'bulkVerify'])->name('bulk-verify');
        });

        // Jenis Iuran Management routes
        Route::prefix('jenis-iuran')->name('jenis-iuran.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\JenisIuranController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\JenisIuranController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\JenisIuranController::class, 'store'])->name('store');
            Route::get('/{jenisIuran}', [\App\Http\Controllers\Admin\JenisIuranController::class, 'show'])->name('show');
            Route::get('/{jenisIuran}/edit', [\App\Http\Controllers\Admin\JenisIuranController::class, 'edit'])->name('edit');
            Route::put('/{jenisIuran}', [\App\Http\Controllers\Admin\JenisIuranController::class, 'update'])->name('update');
            Route::delete('/{jenisIuran}', [\App\Http\Controllers\Admin\JenisIuranController::class, 'destroy'])->name('destroy');
        });

        // Billing Automation Management routes
        Route::prefix('billing-automation')->name('billing-automation.')->group(function () {
            Route::get('/', [\App\Http\Controllers\BillingAutomationController::class, 'index'])->name('index');
            Route::post('/generate-monthly-bills', [\App\Http\Controllers\BillingAutomationController::class, 'generateMonthlyBills'])->name('generate-monthly-bills');
            Route::post('/send-reminders', [\App\Http\Controllers\BillingAutomationController::class, 'sendReminders'])->name('send-reminders');
            Route::get('/report', [\App\Http\Controllers\BillingAutomationController::class, 'getBillingReport'])->name('report');
            Route::get('/settings', [\App\Http\Controllers\BillingAutomationController::class, 'settings'])->name('settings');
            Route::get('/history', [\App\Http\Controllers\BillingAutomationController::class, 'history'])->name('history');
        });

        // Pembayaran Iuran Management routes - Admin interface untuk validasi pembayaran
        Route::prefix('pembayaran-iuran')->name('pembayaran-iuran.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'create'])->name('create');
            Route::get('/export', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'export'])->name('export');
            Route::post('/export', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'export'])->name('export.download');
            Route::get('/reports/data', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'reports'])->name('reports');
            Route::post('/', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'store'])->name('store');
            Route::post('/bulk-validate', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'bulkValidate'])->name('bulk-validate');
            Route::get('/{pembayaranIuran}', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'show'])->name('show');
            Route::get('/{pembayaranIuran}/edit', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'edit'])->name('edit');
            Route::patch('/{pembayaranIuran}', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'update'])->name('update');
            Route::delete('/{pembayaranIuran}', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'destroy'])->name('destroy');
            Route::patch('/{pembayaranIuran}/validate', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'validate'])->name('validate');
            Route::get('/{pembayaranIuran}/view-payment-proof', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'viewPaymentProof'])->name('view-payment-proof');
            Route::get('/{pembayaranIuran}/download-payment-proof', [\App\Http\Controllers\Admin\PembayaranIuranController::class, 'downloadPaymentProof'])->name('download-payment-proof');
        });

        // Pengumuman Management routes
        Route::prefix('pengumuman')->name('pengumuman.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\PengumumanController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\PengumumanController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\PengumumanController::class, 'store'])->name('store');
            Route::get('/{pengumuman}', [\App\Http\Controllers\Admin\PengumumanController::class, 'show'])->name('show');
            Route::get('/{pengumuman}/edit', [\App\Http\Controllers\Admin\PengumumanController::class, 'edit'])->name('edit');
            Route::put('/{pengumuman}', [\App\Http\Controllers\Admin\PengumumanController::class, 'update'])->name('update');
            Route::delete('/{pengumuman}', [\App\Http\Controllers\Admin\PengumumanController::class, 'destroy'])->name('destroy');
            Route::patch('/{pengumuman}/toggle-publish', [\App\Http\Controllers\Admin\PengumumanController::class, 'togglePublish'])->name('toggle-publish');
            Route::post('/{pengumuman}/send-telegram', [\App\Http\Controllers\Admin\PengumumanController::class, 'sendTelegram'])->name('send-telegram');
        });

        // Backup Management routes
        Route::prefix('backup')->name('backup.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\BackupController::class, 'index'])->name('index');
            Route::post('/', [\App\Http\Controllers\Admin\BackupController::class, 'store'])->name('store');
            Route::get('/{backup}/download', [\App\Http\Controllers\Admin\BackupController::class, 'download'])->name('download');
            Route::post('/{backup}/restore', [\App\Http\Controllers\Admin\BackupController::class, 'restore'])->name('restore');
            Route::post('/{backup}/verify', [\App\Http\Controllers\Admin\BackupController::class, 'verify'])->name('verify');
            Route::delete('/{backup}', [\App\Http\Controllers\Admin\BackupController::class, 'destroy'])->name('destroy');
            Route::post('/cleanup', [\App\Http\Controllers\Admin\BackupController::class, 'cleanup'])->name('cleanup');
            Route::post('/bulk-destroy', [\App\Http\Controllers\Admin\BackupController::class, 'bulkDestroy'])->name('bulk-destroy');
            Route::patch('/config', [\App\Http\Controllers\Admin\BackupController::class, 'updateConfig'])->name('update-config');
        });

        // Telegram Log Management routes
        Route::prefix('telegram-log')->name('telegram-log.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\TelegramLogController::class, 'index'])->name('index');
            Route::get('/{telegramLog}', [\App\Http\Controllers\Admin\TelegramLogController::class, 'show'])->name('show');
            Route::delete('/{telegramLog}', [\App\Http\Controllers\Admin\TelegramLogController::class, 'destroy'])->name('destroy');
            Route::post('/bulk-delete', [\App\Http\Controllers\Admin\TelegramLogController::class, 'bulkDelete'])->name('bulk-delete');
            Route::post('/clear-old-logs', [\App\Http\Controllers\Admin\TelegramLogController::class, 'clearOldLogs'])->name('clear-old-logs');
        });

        // Sistem Config Management routes
        Route::prefix('sistem-config')->name('sistem-config.')->middleware('role:admin')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\SistemConfigController::class, 'index'])->name('index');
            Route::patch('/update-batch', [\App\Http\Controllers\Admin\SistemConfigController::class, 'updateBatch'])->name('update-batch');
            Route::post('/upload-file', [\App\Http\Controllers\Admin\SistemConfigController::class, 'uploadFile'])->name('upload-file');
        });

        // Page Builder routes
        Route::prefix('page-builder')->name('page-builder.')->middleware('role:admin')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\PageBuilderController::class, 'index'])->name('index');
            Route::post('/', [\App\Http\Controllers\Admin\PageBuilderController::class, 'store'])->name('store');
            Route::put('/{section}', [\App\Http\Controllers\Admin\PageBuilderController::class, 'update'])->name('update');
            Route::delete('/{section}', [\App\Http\Controllers\Admin\PageBuilderController::class, 'destroy'])->name('destroy');
            Route::post('/update-order', [\App\Http\Controllers\Admin\PageBuilderController::class, 'updateOrder'])->name('update-order');
            Route::post('/{section}/duplicate', [\App\Http\Controllers\Admin\PageBuilderController::class, 'duplicate'])->name('duplicate');
            Route::post('/{section}/toggle-visibility', [\App\Http\Controllers\Admin\PageBuilderController::class, 'toggleVisibility'])->name('toggle-visibility');
            Route::get('/preview', [\App\Http\Controllers\Admin\PageBuilderController::class, 'preview'])->name('preview');
            Route::get('/export', [\App\Http\Controllers\Admin\PageBuilderController::class, 'export'])->name('export');
            Route::post('/import', [\App\Http\Controllers\Admin\PageBuilderController::class, 'import'])->name('import');
        });

        // Kegiatan Management routes
        Route::prefix('kegiatan')->name('kegiatan.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\KegiatanController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\KegiatanController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\KegiatanController::class, 'store'])->name('store');
            Route::get('/{kegiatan}', [\App\Http\Controllers\Admin\KegiatanController::class, 'show'])->name('show');
            Route::get('/{kegiatan}/edit', [\App\Http\Controllers\Admin\KegiatanController::class, 'edit'])->name('edit');
            Route::put('/{kegiatan}', [\App\Http\Controllers\Admin\KegiatanController::class, 'update'])->name('update');
            Route::post('/{kegiatan}', [\App\Http\Controllers\Admin\KegiatanController::class, 'update'])->name('update.post');
            Route::delete('/{kegiatan}', [\App\Http\Controllers\Admin\KegiatanController::class, 'destroy'])->name('destroy');
            Route::patch('/{kegiatan}/toggle-publish', [\App\Http\Controllers\Admin\KegiatanController::class, 'togglePublish'])->name('toggle-publish');
            Route::patch('/{kegiatan}/update-status', [\App\Http\Controllers\Admin\KegiatanController::class, 'updateStatus'])->name('update-status');
        });

        // User Management routes
        Route::prefix('users')->name('users.')->middleware('role:admin')->group(function () {
            Route::get('/', [\App\Http\Controllers\Admin\UserController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Admin\UserController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Admin\UserController::class, 'store'])->name('store');
            Route::get('/{user}', [\App\Http\Controllers\Admin\UserController::class, 'show'])->name('show');
            Route::get('/{user}/edit', [\App\Http\Controllers\Admin\UserController::class, 'edit'])->name('edit');
            Route::put('/{user}', [\App\Http\Controllers\Admin\UserController::class, 'update'])->name('update');
            Route::delete('/{user}', [\App\Http\Controllers\Admin\UserController::class, 'destroy'])->name('destroy');
            Route::patch('/{user}/toggle-status', [\App\Http\Controllers\Admin\UserController::class, 'toggleStatus'])->name('toggle-status');
            Route::get('/{user}/reset-password', [\App\Http\Controllers\Admin\UserController::class, 'showResetPassword'])->name('reset-password');
            Route::post('/{user}/reset-password', [\App\Http\Controllers\Admin\UserController::class, 'resetPassword'])->name('reset-password.store');
        });
    });

    // Warga status pages - tidak menggunakan middleware status checking
    Route::middleware('role:warga')->group(function () {
        Route::get('/waiting', [\App\Http\Controllers\Warga\StatusController::class, 'waiting'])->name('warga.waiting');
        Route::get('/inactive', [\App\Http\Controllers\Warga\StatusController::class, 'inactive'])->name('warga.inactive');
    });

    // Warga routes - untuk warga yang sudah terdaftar lengkap dan aktif
    Route::prefix('warga')->name('warga.')->middleware(['kk.completed', 'warga.status'])->group(function () {
        // Dashboard
        Route::get('/dashboard', [\App\Http\Controllers\Warga\DashboardController::class, 'index'])->name('dashboard');

        // Profile (menggunakan profile bawaan Laravel)
        Route::get('/profile', [\App\Http\Controllers\Settings\ProfileController::class, 'edit'])->name('profile');

        // Pengumuman
        Route::get('/pengumuman', [\App\Http\Controllers\Warga\PengumumanController::class, 'index'])->name('pengumuman');
        Route::get('/pengumuman/{pengumuman}', [\App\Http\Controllers\Warga\PengumumanController::class, 'show'])->name('pengumuman.detail');

        // Kegiatan
        Route::get('/kegiatan/{kegiatan}', [\App\Http\Controllers\Warga\KegiatanController::class, 'show'])->name('kegiatan.detail');

        // Keluarga
        Route::get('/keluarga', [\App\Http\Controllers\Warga\WargaKeluargaController::class, 'index'])->name('keluarga');
        Route::get('/keluarga/{kartuKeluarga}/edit', [\App\Http\Controllers\Warga\WargaKeluargaController::class, 'edit'])->name('keluarga.edit');
        Route::put('/keluarga/{kartuKeluarga}', [\App\Http\Controllers\Warga\WargaKeluargaController::class, 'update'])->name('keluarga.update');
        Route::get('/keluarga/add-member', [\App\Http\Controllers\Warga\WargaKeluargaController::class, 'createMember'])->name('keluarga.add-member.create');
        Route::put('/keluarga/update-member/{warga}', [\App\Http\Controllers\Warga\WargaKeluargaController::class, 'updateMember'])->name('keluarga.update-member');
        Route::post('/keluarga/add-member', [\App\Http\Controllers\Warga\WargaKeluargaController::class, 'addMember'])->name('keluarga.add-member');
        Route::delete('/keluarga/remove-member/{warga}', [\App\Http\Controllers\Warga\WargaKeluargaController::class, 'removeMember'])->name('keluarga.remove-member');

        // Pengaduan - menggunakan controller terpisah
        Route::prefix('pengaduan')->name('pengaduan.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Warga\PengaduanController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Warga\PengaduanController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Warga\PengaduanController::class, 'store'])->name('store');
            Route::get('/{pengaduan}', [\App\Http\Controllers\Warga\PengaduanController::class, 'show'])->name('show');
            Route::get('/{pengaduan}/pdf', [\App\Http\Controllers\Warga\PengaduanController::class, 'downloadPdf'])->name('download-pdf');
            Route::patch('/{pengaduan}/cancel', [\App\Http\Controllers\Warga\PengaduanController::class, 'cancel'])->name('cancel');
        });

        // Notifikasi
        Route::get('/notifications', function () {
            return Inertia::render('warga/notifications');
        })->name('notifications');

        // Keuangan routes for warga
        Route::get('keuangan', [\App\Http\Controllers\Warga\KeuanganController::class, 'index'])->name('keuangan.index');
        Route::get('keuangan/upload-bukti/{id?}', [\App\Http\Controllers\Warga\KeuanganController::class, 'uploadForm'])->name('keuangan.upload-bukti');
        Route::post('keuangan', [\App\Http\Controllers\Warga\KeuanganController::class, 'store'])->name('keuangan.store');
        Route::get('keuangan/history', [\App\Http\Controllers\Warga\KeuanganController::class, 'history'])->name('keuangan.history');
        Route::get('keuangan/tunggakan', [\App\Http\Controllers\Warga\KeuanganController::class, 'tunggakan'])->name('keuangan.tunggakan');
        Route::get('keuangan/grafik', [\App\Http\Controllers\Warga\KeuanganController::class, 'grafik'])->name('keuangan.grafik');
    });
});

Route::middleware(['auth', 'registration.step:warga'])->group(function () {
    Route::get('register-warga', [RegisterWargaController::class, 'create'])->name('register.warga');
    Route::post('register-warga', [RegisterWargaController::class, 'store'])->name('register.warga.store');
});

Route::middleware(['auth', 'registration.step:kk'])->group(function () {
    Route::get('kk/create', [KartuKeluargaController::class, 'create'])->name('kk.create');
    Route::post('kk', [KartuKeluargaController::class, 'store'])->name('kk.store');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

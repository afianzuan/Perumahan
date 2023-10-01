<?php

namespace App\Console\Commands;

use App\Models\Keuangan;
use App\Models\PembayaranIuran;
use App\Services\PaymentValidationService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SyncPembayaranToKeuangan extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'sync:pembayaran-keuangan {--dry-run : Run without making changes}';

    /**
     * The console command description.
     */
    protected $description = 'Sync approved pembayaran iuran to keuangan table';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $dryRun = $this->option('dry-run');

        if ($dryRun) {
            $this->info('Running in DRY RUN mode - no changes will be made');
        }

        // Get approved payments that don't have keuangan entry
        $pembayaranNeedSync = PembayaranIuran::with(['jenisIuran', 'warga'])
            ->where('status_validasi', 'diterima')
            ->whereNull('keuangan_id')
            ->get();

        $this->info("Found {$pembayaranNeedSync->count()} pembayaran that need to be synced to keuangan");

        if ($pembayaranNeedSync->isEmpty()) {
            $this->info('No payments need to be synced');
            return 0;
        }

        $bar = $this->output->createProgressBar($pembayaranNeedSync->count());
        $bar->start();

        $successCount = 0;
        $errorCount = 0;

        foreach ($pembayaranNeedSync as $pembayaran) {
            try {
                if (!$dryRun) {
                    DB::beginTransaction();

                    // Create keuangan entry with proper kategori_id mapping
                    $deskripsi = "Pembayaran {$pembayaran->jenisIuran->nama_iuran} - {$pembayaran->warga->nama_lengkap}";
                    if (strlen($deskripsi) > 450) {
                        $deskripsi = substr($deskripsi, 0, 450) . '...';
                    }

                    // Map jenis_iuran to kategori_id (same logic as PaymentValidationService)
                    $kategoriId = 2; // Default to 'Iuran Keamanan'
                    if ($pembayaran->jenisIuran) {
                        switch (strtolower($pembayaran->jenisIuran->nama_iuran)) {
                            case 'iuran sampah':
                                $kategoriId = 1;
                                break;
                            case 'iuran keamanan':
                                $kategoriId = 2;
                                break;
                            case 'iuran dana sosial':
                                $kategoriId = 3;
                                break;
                            default:
                                $kategoriId = 2; // Default to keamanan
                        }
                    }

                    $keuangan = Keuangan::create([
                        'kode_transaksi' => $this->generateTransactionCode(),
                        'tipe_transaksi' => 'pemasukan',
                        'kategori_id' => $kategoriId, // Use kategori_id instead of kategori
                        'deskripsi' => $deskripsi,
                        'nominal' => $pembayaran->nominal,
                        'tanggal' => $pembayaran->tgl_pembayaran ?: now()->toDateString(),
                        'bukti_transaksi' => $pembayaran->bukti_pembayaran,
                        'sumber_dana' => 'Iuran Warga',
                        'created_by' => $pembayaran->validated_by ?? 1, // Use validator or admin
                    ]);

                    // Update pembayaran with keuangan reference
                    $pembayaran->update(['keuangan_id' => $keuangan->id]);

                    DB::commit();
                }

                $successCount++;
            } catch (\Exception $e) {
                if (!$dryRun) {
                    DB::rollBack();
                }

                $errorCount++;
                Log::error("Failed to sync pembayaran {$pembayaran->id}: " . $e->getMessage());

                if (!$dryRun) {
                    $this->error("Error syncing payment {$pembayaran->kode_pembayaran}: " . $e->getMessage());
                }
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine();

        if ($dryRun) {
            $this->info("DRY RUN - Would sync {$successCount} payments to keuangan");
            if ($errorCount > 0) {
                $this->warn("Would have {$errorCount} errors");
            }
        } else {
            $this->info("Successfully synced {$successCount} payments to keuangan");
            if ($errorCount > 0) {
                $this->error("Failed to sync {$errorCount} payments");
            }
        }

        return 0;
    }

    /**
     * Generate unique transaction code
     */
    private function generateTransactionCode(): string
    {
        do {
            $dateTime = now();
            $code = 'TRX-' . $dateTime->format('ymd') . '-' . $dateTime->format('Hi') . '-' . str_pad(rand(0, 999), 3, '0', STR_PAD_LEFT);
        } while (Keuangan::where('kode_transaksi', $code)->exists());

        return $code;
    }
}

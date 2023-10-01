<?php

namespace App\Console\Commands;

use App\Models\Warga;
use App\Enums\StatusWarga;
use App\Models\KartuKeluarga;
use Illuminate\Console\Command;
use App\Enums\StatusDalamKeluarga;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SyncKartuKeluargaData extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'sync:kartu-keluarga {--dry-run : Show what would be changed without making changes}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Sync Kartu Keluarga data with Warga data for consistency';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $isDryRun = $this->option('dry-run');

        $this->info('Starting Kartu Keluarga data synchronization...');

        if ($isDryRun) {
            $this->warn('DRY RUN MODE: No changes will be made to the database.');
        }

        $this->syncKepalaKeluarga($isDryRun);
        $this->syncWargaKartuKeluarga($isDryRun);
        $this->cleanupOrphanedRecords($isDryRun);

        $this->info('Synchronization completed!');
    }

    /**
     * Sync kepala keluarga data in kartu_keluarga table
     */
    private function syncKepalaKeluarga($isDryRun)
    {
        $this->info('Syncing kepala keluarga data...');

        $kartuKeluargaList = KartuKeluarga::all();

        foreach ($kartuKeluargaList as $kk) {
            // Find kepala keluarga in warga table
            $kepalaKeluarga = Warga::where('no_kk', $kk->no_kk)
                ->where('status_dalam_keluarga', StatusDalamKeluarga::KEPALA_KELUARGA->value)
                ->where('status_warga', StatusWarga::AKTIF->value)
                ->first();

            if ($kepalaKeluarga) {
                // Update kepala keluarga info
                $needsUpdate = false;
                $changes = [];

                if ($kk->kepala_keluarga_nik !== $kepalaKeluarga->nik) {
                    $changes['kepala_keluarga_nik'] = $kepalaKeluarga->nik;
                    $needsUpdate = true;
                }

                if ($kk->nama_kepala_keluarga !== $kepalaKeluarga->nama_lengkap) {
                    $changes['nama_kepala_keluarga'] = $kepalaKeluarga->nama_lengkap;
                    $needsUpdate = true;
                }

                if ($needsUpdate) {
                    $this->line("KK {$kk->no_kk}: Updating kepala keluarga to {$kepalaKeluarga->nama_lengkap} ({$kepalaKeluarga->nik})");

                    if (!$isDryRun) {
                        $kk->update($changes);
                    }
                }
            } else {
                // No kepala keluarga found, clear the field
                if ($kk->kepala_keluarga_nik || $kk->nama_kepala_keluarga) {
                    $this->line("KK {$kk->no_kk}: Clearing kepala keluarga (no active kepala keluarga found)");

                    if (!$isDryRun) {
                        $kk->update([
                            'kepala_keluarga_nik' => null,
                            'nama_kepala_keluarga' => null,
                        ]);
                    }
                }
            }
        }
    }

    /**
     * Sync warga records that have invalid no_kk
     */
    private function syncWargaKartuKeluarga($isDryRun)
    {
        $this->info('Syncing warga with invalid no_kk...');

        $invalidWarga = Warga::whereNotNull('no_kk')
            ->whereNotIn('no_kk', function ($query) {
                $query->select('no_kk')->from('kartu_keluarga');
            })
            ->get();

        foreach ($invalidWarga as $warga) {
            $this->line("Warga {$warga->nama_lengkap} ({$warga->nik}): Invalid no_kk {$warga->no_kk}");

            if (!$isDryRun) {
                $warga->update(['no_kk' => null]);
            }
        }

        $this->info("Found {$invalidWarga->count()} warga with invalid no_kk");
    }

    /**
     * Clean up orphaned records and ensure consistency
     */
    private function cleanupOrphanedRecords($isDryRun)
    {
        $this->info('Cleaning up orphaned records...');

        // Check for duplicate kepala keluarga in the same KK
        $duplicateKepalaKeluarga = DB::table('warga')
            ->select('no_kk', DB::raw('COUNT(*) as count'))
            ->where('status_dalam_keluarga', StatusDalamKeluarga::KEPALA_KELUARGA->value)
            ->where('status_warga', StatusWarga::AKTIF->value)
            ->whereNotNull('no_kk')
            ->groupBy('no_kk')
            ->having('count', '>', 1)
            ->get();

        foreach ($duplicateKepalaKeluarga as $duplicate) {
            $this->line("KK {$duplicate->no_kk}: Found {$duplicate->count} kepala keluarga");

            if (!$isDryRun) {
                // Keep the first one, change others to 'Anak'
                $wargaList = Warga::where('no_kk', $duplicate->no_kk)
                    ->where('status_dalam_keluarga', StatusDalamKeluarga::KEPALA_KELUARGA->value)
                    ->where('status_warga', StatusWarga::AKTIF->value)
                    ->orderBy('created_at')
                    ->get();

                foreach ($wargaList->skip(1) as $warga) {
                    $warga->update(['status_dalam_keluarga' => StatusDalamKeluarga::ANAK->value]);
                    $this->line("  - Changed {$warga->nama_lengkap} from Kepala Keluarga to Anak");
                }
            }
        }

        // Report statistics
        $this->info('Current statistics:');
        $this->line('Total Kartu Keluarga: ' . KartuKeluarga::count());
        $this->line('Total Warga: ' . Warga::count());
        $this->line('Warga with KK: ' . Warga::whereNotNull('no_kk')->count());
        $this->line('Kepala Keluarga: ' . Warga::where('status_dalam_keluarga', 'Kepala Keluarga')->count());
        $this->line('KK with valid kepala_keluarga_nik: ' . KartuKeluarga::whereNotNull('kepala_keluarga_nik')->count());
    }
}

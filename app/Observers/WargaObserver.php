<?php

namespace App\Observers;

use App\Models\User;
use App\Models\Warga;
use App\Enums\StatusWarga;
use App\Models\KartuKeluarga;
use App\Enums\StatusDalamKeluarga;
use Illuminate\Support\Facades\Log;

class WargaObserver
{
    /**
     * Handle the Warga "created" event.
     */
    public function created(Warga $warga): void
    {
        $this->syncKepalaKeluarga($warga);
    }

    /**
     * Handle the Warga "updated" event.
     */
    public function updated(Warga $warga): void
    {
        $this->syncKepalaKeluarga($warga);
    }

    /**
     * Handle the Warga "deleted" event.
     */
    public function deleted(Warga $warga): void
    {
        // If this warga was a kepala keluarga, remove the reference
        if ($warga->status_dalam_keluarga === 'Kepala Keluarga' && $warga->no_kk) {
            KartuKeluarga::where('no_kk', $warga->no_kk)
                ->where('kepala_keluarga_nik', $warga->nik)
                ->update(['kepala_keluarga_nik' => null]);
        }

        // Delete associated user account if exists
        if ($warga->user_id && $warga->user) {
            try {
                $warga->user->delete();
                Log::info("User account deleted for warga: {$warga->nama_lengkap} (NIK: {$warga->nik})");
            } catch (\Exception $e) {
                Log::error("Failed to delete user account for warga {$warga->nik}: " . $e->getMessage());
            }
        }
    }

    /**
     * Handle the Warga "restored" event.
     */
    public function restored(Warga $warga): void
    {
        $this->syncKepalaKeluarga($warga);
    }

    /**
     * Handle the Warga "force deleted" event.
     */
    public function forceDeleted(Warga $warga): void
    {
        // If this warga was a kepala keluarga, remove the reference
        if ($warga->status_dalam_keluarga === 'Kepala Keluarga' && $warga->no_kk) {
            KartuKeluarga::where('no_kk', $warga->no_kk)
                ->where('kepala_keluarga_nik', $warga->nik)
                ->update(['kepala_keluarga_nik' => null]);
        }

        // Delete associated user account if exists
        if ($warga->user_id && $warga->user) {
            try {
                $warga->user->forceDelete();
                Log::info("User account force deleted for warga: {$warga->nama_lengkap} (NIK: {$warga->nik})");
            } catch (\Exception $e) {
                Log::error("Failed to force delete user account for warga {$warga->nik}: " . $e->getMessage());
            }
        }
    }

    /**
     * Sync kepala keluarga data when warga status changes
     */
    private function syncKepalaKeluarga(Warga $warga): void
    {
        if (!$warga->no_kk) {
            return;
        }

        $kartuKeluarga = KartuKeluarga::where('no_kk', $warga->no_kk)->first();
        if (!$kartuKeluarga) {
            return;
        }

        // If this warga is marked as kepala keluarga
        if ($warga->status_dalam_keluarga === StatusDalamKeluarga::KEPALA_KELUARGA->value) {
            // Update the kepala_keluarga_nik and nama_kepala_keluarga
            $kartuKeluarga->update([
                'kepala_keluarga_nik' => $warga->nik,
                'nama_kepala_keluarga' => $warga->nama_lengkap,
            ]);

            // Remove kepala keluarga status from other warga in the same KK
            Warga::where('no_kk', $warga->no_kk)
                ->where('id', '!=', $warga->id)
                ->where('status_dalam_keluarga', StatusDalamKeluarga::KEPALA_KELUARGA->value)
                ->update(['status_dalam_keluarga' => StatusDalamKeluarga::ANAK->value]);

            Log::info('Kepala keluarga synchronized', [
                'no_kk' => $warga->no_kk,
                'kepala_keluarga_nik' => $warga->nik,
                'nama_kepala_keluarga' => $warga->nama_lengkap,
            ]);
        }
        // If this warga was previously kepala keluarga but status changed
        elseif ($kartuKeluarga->kepala_keluarga_nik === $warga->nik) {
            // Find another potential kepala keluarga
            $newKepalaKeluarga = Warga::where('no_kk', $warga->no_kk)
                ->where('status_dalam_keluarga', StatusDalamKeluarga::KEPALA_KELUARGA->value)
                ->where('status_warga', StatusWarga::AKTIF->value)
                ->first();

            if ($newKepalaKeluarga) {
                $kartuKeluarga->update([
                    'kepala_keluarga_nik' => $newKepalaKeluarga->nik,
                    'nama_kepala_keluarga' => $newKepalaKeluarga->nama_lengkap,
                ]);
            } else {
                // No kepala keluarga found, clear the field
                $kartuKeluarga->update([
                    'kepala_keluarga_nik' => null,
                    'nama_kepala_keluarga' => null,
                ]);
            }
        }
    }
}

<?php

namespace App\Services;

use App\Models\Keuangan;
use App\Models\PembayaranIuran;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Exception;

class PaymentValidationService
{
    /**
     * Validate payment and create accounting entry
     */
    public function validatePayment(PembayaranIuran $pembayaran, string $action, ?string $catatan = null): bool
    {
        try {
            DB::beginTransaction();

            // Update payment status
            $pembayaran->update([
                'status_validasi' => $action,
                'catatan_validasi' => $catatan,
                'validated_by' => Auth::id(),
                'validated_at' => now(),
            ]);

            // If approved, create accounting entry
            if ($action === 'diterima') {
                $this->createAccountingEntry($pembayaran);
            }

            // Clear cache
            $this->clearFinancialCache();

            DB::commit();
            return true;
        } catch (Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Create accounting entry for approved payment
     */
    private function createAccountingEntry(PembayaranIuran $pembayaran): void
    {
        // Ensure necessary relations are loaded
        $pembayaran->load(['jenisIuran', 'user.warga']);

        $namaWarga = $pembayaran->user->warga->nama_lengkap ?? $pembayaran->user->name;
        $deskripsi = "Pembayaran {$pembayaran->jenisIuran->nama_iuran} - {$namaWarga}";
        if (strlen($deskripsi) > 450) {
            // Truncate if too long to fit validation rules
            $deskripsi = substr($deskripsi, 0, 450) . '...';
        }

        $keuangan = Keuangan::create([
            'kode_transaksi' => $this->generateTransactionCode(),
            'tipe_transaksi' => 'pemasukan',
            'jenis_iuran_id' => $pembayaran->jenis_iuran_id,
            'deskripsi' => $deskripsi,
            'nominal' => $pembayaran->nominal,
            'tanggal' => $pembayaran->tgl_pembayaran ?: now()->toDateString(),
            'bukti_transaksi' => $pembayaran->bukti_pembayaran,
            'sumber_dana' => 'Iuran Warga',
            'created_by' => Auth::id(),
        ]);

        // Update pembayaran with keuangan reference
        $pembayaran->update(['keuangan_id' => $keuangan->id]);
    }

    /**
     * Bulk validate payments
     */
    public function bulkValidatePayments(array $paymentIds, string $action, ?string $catatan = null): array
    {
        $results = ['success' => 0, 'failed' => 0, 'errors' => []];

        foreach ($paymentIds as $id) {
            try {
                $pembayaran = PembayaranIuran::with(['user.warga.kartuKeluarga', 'jenisIuran'])->findOrFail($id);

                if ($this->validatePayment($pembayaran, $action, $catatan)) {
                    $results['success']++;
                } else {
                    $results['failed']++;
                }
            } catch (Exception $e) {
                $results['failed']++;
                $results['errors'][] = "ID {$id}: " . $e->getMessage();
            }
        }

        return $results;
    }

    /**
     * Get pending payments for validation
     */
    public function getPendingPayments(array $filters = [])
    {
        $query = PembayaranIuran::with(['user.warga.kartuKeluarga', 'jenisIuran'])
            ->where('status_validasi', 'pending')
            ->orderBy('tgl_pembayaran', 'desc');

        // Apply filters
        if (!empty($filters['jenis_iuran_id']) && $filters['jenis_iuran_id'] !== 'all') {
            $query->where('jenis_iuran_id', $filters['jenis_iuran_id']);
        }

        if (!empty($filters['bulan']) && $filters['bulan'] !== 'all') {
            $query->where('bulan', $filters['bulan']);
        }

        if (!empty($filters['tahun'])) {
            $query->where('tahun', $filters['tahun']);
        }

        if (!empty($filters['search'])) {
            $query->whereHas('warga', function ($q) use ($filters) {
                $q->where('nama_lengkap', 'like', '%' . $filters['search'] . '%');
            });
        }

        return $query->paginate(20);
    }

    /**
     * Generate unique transaction code
     */
    private function generateTransactionCode(): string
    {
        do {
            // Generate shorter but still unique code: TRX-YYMMDD-HHMM-XXX
            $dateTime = now();
            $code = 'TRX-' . $dateTime->format('ymd') . '-' . $dateTime->format('Hi') . '-' . str_pad(rand(0, 999), 3, '0', STR_PAD_LEFT);
        } while (Keuangan::where('kode_transaksi', $code)->exists());

        return $code;
    }

    /**
     * Clear financial cache
     */
    private function clearFinancialCache(): void
    {
        Cache::forget('keuangan_stats');
        Cache::forget('kategori_options');
        Cache::forget('sumber_dana_options');
        Cache::forget('pending_payments_count');
    }
}

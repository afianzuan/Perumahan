<?php

namespace App\Services;

use App\Models\JenisIuran;
use App\Models\PembayaranIuran;
use App\Models\User;
use App\Models\Warga;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class BillingAutomationService
{
    protected TelegramNotificationService $telegramService;

    public function __construct(TelegramNotificationService $telegramService)
    {
        $this->telegramService = $telegramService;
    }

    /**
     * Generate tagihan bulanan otomatis untuk semua jenis iuran bulanan
     *
     * @param int|null $month
     * @param int|null $year
     * @return array
     */
    public function generateMonthlyBills(?int $month = null, ?int $year = null): array
    {
        $month = $month ?? now()->month;
        $year = $year ?? now()->year;

        Log::info("Generating monthly bills for {$month}/{$year}");

        $results = [
            'month' => $month,
            'year' => $year,
            'generated_bills' => [],
            'skipped_bills' => [],
            'errors' => []
        ];

        try {
            DB::transaction(function () use ($month, $year, &$results) {
                // Ambil semua jenis iuran bulanan yang aktif
                $jenisIuranBulanan = JenisIuran::where('periode', 'bulanan')
                    ->where('is_active', true)
                    ->get();

                foreach ($jenisIuranBulanan as $jenisIuran) {
                    $billResult = $this->generateBillsForJenisIuran($jenisIuran, $month, $year);

                    if ($billResult['success']) {
                        $results['generated_bills'][] = $billResult;
                    } else {
                        $results['skipped_bills'][] = $billResult;
                    }
                }
            });

            Log::info("Monthly bills generated successfully", $results);
        } catch (\Exception $e) {
            Log::error("Error generating monthly bills: " . $e->getMessage());
            $results['errors'][] = $e->getMessage();
        }

        return $results;
    }

    /**
     * Generate tagihan untuk jenis iuran tertentu
     */
    protected function generateBillsForJenisIuran(JenisIuran $jenisIuran, int $month, int $year): array
    {
        $result = [
            'jenis_iuran_id' => $jenisIuran->id,
            'jenis_iuran_nama' => $jenisIuran->nama_iuran,
            'success' => false,
            'generated_count' => 0,
            'skipped_count' => 0,
            'message' => ''
        ];

        try {
            // Cek apakah sudah ada tagihan untuk periode ini
            $existingBills = PembayaranIuran::where('jenis_iuran_id', $jenisIuran->id)
                ->whereMonth('created_at', $month)
                ->whereYear('created_at', $year)
                ->count();

            if ($existingBills > 0) {
                $result['message'] = "Tagihan untuk {$jenisIuran->nama_iuran} bulan {$month}/{$year} sudah ada ({$existingBills} tagihan)";
                $result['skipped_count'] = $existingBills;
                return $result;
            }

            // Ambil semua warga aktif
            $wargaList = Warga::whereHas('user', function ($query) {
                $query->where('is_active', true);
            })->get();

            $generatedCount = 0;
            $billingDate = Carbon::create($year, $month, 1);
            $dueDate = $billingDate->copy()->endOfMonth();

            foreach ($wargaList as $warga) {
                // Generate tagihan untuk setiap warga
                $kodeTagihan = 'INV-' . $billingDate->format('Ym') . '-' . $jenisIuran->id . '-' . str_pad($warga->id, 4, '0', STR_PAD_LEFT);

                $pembayaran = PembayaranIuran::create([
                    'kode_pembayaran' => $kodeTagihan,
                    'no_kk' => $warga->no_kk,
                    'user_id' => $warga->user_id,
                    'jenis_iuran_id' => $jenisIuran->id,
                    'nominal' => $jenisIuran->nominal_per_kk,
                    'bulan' => $month,
                    'tahun' => $year,
                    'periode_pembayaran' => $billingDate->format('Y-m'),
                    'batas_pembayaran' => $dueDate->format('Y-m-d'), // Set proper due date
                    'tgl_pembayaran' => null, // Belum dibayar
                    'bukti_pembayaran' => null,
                    'status_validasi' => 'pending',
                    'catatan_validasi' => "Tagihan otomatis bulan " . $billingDate->format('F Y'),
                    'metode_pembayaran' => null, // Will be set when payment is made
                ]);

                $generatedCount++;
            }

            $result['success'] = true;
            $result['generated_count'] = $generatedCount;
            $result['message'] = "Berhasil generate {$generatedCount} tagihan untuk {$jenisIuran->nama_iuran}";
        } catch (\Exception $e) {
            $result['message'] = "Error: " . $e->getMessage();
            Log::error("Error generating bills for jenis iuran {$jenisIuran->id}: " . $e->getMessage());
        }

        return $result;
    }

    /**
     * Kirim reminder pembayaran otomatis
     */
    public function sendPaymentReminders(int $daysBefore = 3): array
    {
        $results = [
            'total_sent' => 0,
            'notifications' => [],
            'errors' => []
        ];

        try {
            $targetDate = now()->addDays($daysBefore)->toDateString();

            // Ambil pembayaran yang akan jatuh tempo berdasarkan batas_pembayaran
            $upcomingPayments = PembayaranIuran::with(['user', 'jenisIuran'])
                ->where('status_validasi', 'pending')
                ->where(function ($query) use ($targetDate, $daysBefore) {
                    $query->where('batas_pembayaran', $targetDate)
                        ->orWhere(function ($q) use ($daysBefore) {
                            // Fallback untuk data lama yang belum ada batas_pembayaran
                            $q->whereNull('batas_pembayaran')
                                ->where('bulan', now()->addDays($daysBefore)->month)
                                ->where('tahun', now()->addDays($daysBefore)->year);
                        });
                })
                ->get();

            foreach ($upcomingPayments as $payment) {
                try {
                    $reminderDate = now()->addDays($daysBefore);
                    $this->telegramService->sendIuranReminderNotification(
                        $payment->user,
                        $payment->jenisIuran->nama_iuran,
                        $payment->nominal,
                        $reminderDate->format('F Y')
                    );

                    $results['notifications'][] = [
                        'user_id' => $payment->user_id,
                        'jenis_iuran' => $payment->jenisIuran->nama_iuran,
                        'nominal' => $payment->nominal,
                        'status' => 'sent'
                    ];

                    $results['total_sent']++;
                } catch (\Exception $e) {
                    $results['errors'][] = [
                        'user_id' => $payment->user_id,
                        'error' => $e->getMessage()
                    ];
                }
            }
        } catch (\Exception $e) {
            Log::error("Error sending payment reminders: " . $e->getMessage());
            $results['errors'][] = $e->getMessage();
        }

        return $results;
    }

    /**
     * Kirim reminder untuk pembayaran yang sudah terlambat
     */
    public function sendOverdueReminders(): array
    {
        $results = [
            'total_sent' => 0,
            'notifications' => [],
            'errors' => []
        ];

        try {
            // Ambil pembayaran yang sudah lewat jatuh tempo berdasarkan batas_pembayaran
            $overduePayments = PembayaranIuran::with(['user', 'jenisIuran'])
                ->where('status_validasi', 'pending')
                ->where(function ($query) {
                    $query->where('batas_pembayaran', '<', now()->toDateString())
                        ->orWhere(function ($q) {
                            // Fallback untuk data lama yang belum ada batas_pembayaran
                            $q->whereNull('batas_pembayaran')
                                ->where(function ($fallback) {
                                    $fallback->where('tahun', '<', now()->year)
                                        ->orWhere(function ($monthCheck) {
                                            $monthCheck->where('tahun', now()->year)
                                                ->where('bulan', '<', now()->month);
                                        });
                                });
                        });
                })
                ->get();

            foreach ($overduePayments as $payment) {
                try {
                    $this->telegramService->sendOverduePaymentNotification(
                        $payment->user,
                        $payment
                    );

                    $overdueDays = $payment->batas_pembayaran
                        ? now()->diffInDays($payment->batas_pembayaran, false)
                        : now()->diffInDays($payment->created_at);

                    $results['notifications'][] = [
                        'user_id' => $payment->user_id,
                        'jenis_iuran' => $payment->jenisIuran->nama_iuran,
                        'nominal' => $payment->nominal,
                        'overdue_days' => abs($overdueDays),
                        'due_date' => $payment->batas_pembayaran,
                        'status' => 'sent'
                    ];

                    $results['total_sent']++;
                } catch (\Exception $e) {
                    $results['errors'][] = [
                        'user_id' => $payment->user_id,
                        'error' => $e->getMessage()
                    ];
                }
            }
        } catch (\Exception $e) {
            Log::error("Error sending overdue reminders: " . $e->getMessage());
            $results['errors'][] = $e->getMessage();
        }

        return $results;
    }

    /**
     * Generate laporan billing untuk periode tertentu
     */
    public function getBillingReport(int $month, int $year): array
    {
        $startDate = Carbon::create($year, $month, 1)->startOfMonth();
        $endDate = $startDate->copy()->endOfMonth();

        $report = [
            'period' => [
                'month' => $month,
                'year' => $year,
                'month_name' => $startDate->format('F Y')
            ],
            'summary' => [
                'total_bills' => 0,
                'total_paid' => 0,
                'total_pending' => 0,
                'total_amount' => 0,
                'paid_amount' => 0,
                'pending_amount' => 0,
                'payment_rate' => 0
            ],
            'by_jenis_iuran' => []
        ];

        // Ambil data pembayaran untuk periode ini
        $payments = PembayaranIuran::with('jenisIuran')
            ->where('bulan', $month)
            ->where('tahun', $year)
            ->get();

        $report['summary']['total_bills'] = $payments->count();
        $report['summary']['total_paid'] = $payments->where('status_validasi', 'diterima')->count();
        $report['summary']['total_pending'] = $payments->where('status_validasi', 'pending')->count();
        $report['summary']['total_amount'] = $payments->sum('nominal');
        $report['summary']['paid_amount'] = $payments->where('status_validasi', 'diterima')->sum('nominal');
        $report['summary']['pending_amount'] = $payments->where('status_validasi', 'pending')->sum('nominal');

        if ($report['summary']['total_bills'] > 0) {
            $report['summary']['payment_rate'] = round(
                ($report['summary']['total_paid'] / $report['summary']['total_bills']) * 100,
                2
            );
        }

        // Group by jenis iuran
        $groupedPayments = $payments->groupBy('jenis_iuran_id');

        foreach ($groupedPayments as $jenisIuranId => $paymentGroup) {
            $jenisIuran = $paymentGroup->first()->jenisIuran;

            $report['by_jenis_iuran'][] = [
                'jenis_iuran_id' => $jenisIuranId,
                'nama_iuran' => $jenisIuran->nama_iuran,
                'total_bills' => $paymentGroup->count(),
                'total_paid' => $paymentGroup->where('status_validasi', 'diterima')->count(),
                'total_pending' => $paymentGroup->where('status_validasi', 'pending')->count(),
                'total_amount' => $paymentGroup->sum('nominal'),
                'paid_amount' => $paymentGroup->where('status_validasi', 'diterima')->sum('nominal'),
                'pending_amount' => $paymentGroup->where('status_validasi', 'pending')->sum('nominal'),
                'payment_rate' => $paymentGroup->count() > 0
                    ? round(($paymentGroup->where('status_validasi', 'diterima')->count() / $paymentGroup->count()) * 100, 2)
                    : 0
            ];
        }

        return $report;
    }
}

<?php

namespace App\Http\Controllers\Warga;

use App\Http\Controllers\Controller;
use App\Http\Resources\PembayaranIuranCollection;
use App\Models\JenisIuran;
use App\Models\PembayaranIuran;
use App\Models\Keuangan;
use App\Enums\TipeTransaksi;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class KeuanganController extends Controller
{
    /**
     * Show payment status (validasi) for warga
     */
    public function index(Request $request)
    {
        $userId = Auth::id();
        $search = $request->get('search');

        // Get recent payments with jenis_iuran relationship
        $query = PembayaranIuran::with(['user', 'jenisIuran'])
            ->where('user_id', $userId)
            ->select([
                'id',
                'kode_pembayaran',
                'user_id',
                'jenis_iuran_id',
                'bulan',
                'tahun',
                'nominal',
                'tgl_pembayaran',
                'bukti_pembayaran',
                'status_validasi',
                'catatan_validasi',
                'batas_pembayaran',
                'created_at',
                'updated_at',
            ]);

        // Add search functionality
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('kode_pembayaran', 'like', "%{$search}%")
                    ->orWhereHas('jenisIuran', function ($subQuery) use ($search) {
                        $subQuery->where('nama_iuran', 'like', "%{$search}%");
                    });
            });
        }

        $payments = $query->orderBy('created_at', 'desc')
            ->paginate(10)
            ->withQueryString();

        // Calculate stats
        $stats = [
            'total_paid' => PembayaranIuran::where('user_id', $userId)
                ->where('status_validasi', 'diterima')
                ->count(),
            'total_pending' => PembayaranIuran::where('user_id', $userId)
                ->where('status_validasi', 'pending')
                ->count(),
            'total_amount' => PembayaranIuran::where('user_id', $userId)
                ->where('status_validasi', 'diterima')
                ->sum('nominal'),
            'outstanding_count' => PembayaranIuran::where('user_id', $userId)
                ->whereIn('status_validasi', ['outstanding', 'ditolak'])
                ->count(),
        ];

        return Inertia::render('warga/keuangan/index', [
            'payments' => new PembayaranIuranCollection($payments),
            'stats' => $stats,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Show upload form for payment proof
     */
    public function uploadForm(Request $request, $id = null)
    {
        $userId = Auth::id();
        $action = $request->get('action', 'upload'); // default to 'upload'
        $tagihanId = $request->get('tagihan_id');
        $uploadType = $request->get('upload_type');

        // Get available jenis iuran
        $jenisIuran = JenisIuran::where('is_active', true)->get();

        // Get tagihan yang belum dibayar untuk user ini (status outstanding tanpa bukti pembayaran)
        $tagihanBelumBayar = PembayaranIuran::with(['jenisIuran', 'user'])
            ->where('user_id', $userId)
            ->where('status_validasi', 'outstanding')
            ->whereNull('bukti_pembayaran')
            ->orderBy('created_at', 'desc')
            ->get();

        // Initialize existing payment data
        $existingPayment = null;
        $selectedTagihan = null;

        // If tagihan_id is provided from URL, get the specific tagihan
        if ($tagihanId && $uploadType === 'tagihan') {
            $selectedTagihan = PembayaranIuran::with(['jenisIuran', 'user'])
                ->where('id', $tagihanId)
                ->where('user_id', $userId)
                ->where('status_validasi', 'outstanding')
                ->whereNull('bukti_pembayaran')
                ->first();

            // Debug log
            Log::info('Selected Tagihan:', [
                'tagihan_id' => $tagihanId,
                'upload_type' => $uploadType,
                'found' => $selectedTagihan ? 'yes' : 'no',
                'jenis_iuran' => $selectedTagihan ? $selectedTagihan->jenisIuran->nama_iuran : 'none',
            ]);
        }

        // If payment ID is provided, fetch the existing payment
        if ($id) {
            $existingPayment = PembayaranIuran::with(['jenisIuran', 'user'])
                ->where('id', $id)
                ->where('user_id', $userId)
                ->whereIn('status_validasi', ['pending', 'ditolak']) // Only allow editing pending or rejected payments
                ->first();

            if (! $existingPayment) {
                return redirect()->route('warga.keuangan.index')
                    ->with('error', 'Payment not found or cannot be modified.');
            }
        }

        return Inertia::render('warga/keuangan/upload-bukti', [
            'jenisIuran' => $jenisIuran,
            'tagihanBelumBayar' => $tagihanBelumBayar,
            'existingPayment' => $existingPayment,
            'selectedTagihan' => $selectedTagihan,
            'action' => $action,
            'uploadType' => $uploadType,
        ]);
    }

    /**
     * Store uploaded payment proof
     */
    public function store(Request $request)
    {
        $userId = Auth::id();

        // Check if this is for existing payment replacement
        if ($request->has('existing_payment_id') && $request->existing_payment_id) {
            // Replace bukti pembayaran for existing payment (pending or rejected)
            $request->validate([
                'existing_payment_id' => 'required|exists:pembayaran_iuran,id',
                'tgl_pembayaran' => 'required|date',
                'bukti_pembayaran' => 'required|file|mimes:jpg,jpeg,png,pdf|max:5120',
                'metode_pembayaran' => 'required|string|in:transfer,cash,qris',
            ]);

            $existingPayment = PembayaranIuran::where('id', $request->existing_payment_id)
                ->where('user_id', $userId)
                ->whereIn('status_validasi', ['pending', 'ditolak'])
                ->firstOrFail();

            // Delete old bukti pembayaran file if exists
            if ($existingPayment->bukti_pembayaran) {
                Storage::disk('public')->delete($existingPayment->bukti_pembayaran);
            }

            $path = null;
            if ($request->hasFile('bukti_pembayaran')) {
                $path = $request->file('bukti_pembayaran')->store('bukti_pembayaran', 'public');
            }

            $existingPayment->update([
                'tgl_pembayaran' => $request->tgl_pembayaran,
                'bukti_pembayaran' => $path,
                'metode_pembayaran' => $request->metode_pembayaran,
                'status_validasi' => 'pending', // Reset to pending for re-validation
                'catatan_validasi' => null, // Clear previous admin notes
            ]);

            return redirect()->route('warga.keuangan.index')
                ->with('success', 'Bukti pembayaran berhasil diganti untuk '.$existingPayment->kode_pembayaran.'. Menunggu validasi ulang.');
        }
        // Check if this is for existing tagihan or new payment
        elseif ($request->has('tagihan_id') && $request->tagihan_id) {
            // Update existing tagihan with bukti pembayaran
            $request->validate([
                'tagihan_id' => 'required|exists:pembayaran_iuran,id',
                'tgl_pembayaran' => 'required|date',
                'bukti_pembayaran' => 'required|file|mimes:jpg,jpeg,png,pdf|max:5120',
                'metode_pembayaran' => 'required|string|in:transfer,cash,qris',
            ]);

            $tagihan = PembayaranIuran::where('id', $request->tagihan_id)
                ->where('user_id', $userId)
                ->where('status_validasi', 'outstanding') // Changed from 'pending' to 'outstanding'
                ->whereNull('bukti_pembayaran')
                ->firstOrFail();

            $path = null;
            if ($request->hasFile('bukti_pembayaran')) {
                $path = $request->file('bukti_pembayaran')->store('bukti_pembayaran', 'public');
            }

            $tagihan->update([
                'tgl_pembayaran' => $request->tgl_pembayaran,
                'bukti_pembayaran' => $path,
                'metode_pembayaran' => $request->metode_pembayaran,
                'status_validasi' => 'pending', // Change status to pending when bukti uploaded
            ]);

            return redirect()->route('warga.keuangan.index')
                ->with('success', 'Bukti pembayaran berhasil diupload untuk tagihan '.$tagihan->kode_pembayaran);
        } else {
            // Create new payment entry
            $request->validate([
                'jenis_iuran_id' => 'required|exists:jenis_iuran,id',
                'bulan' => 'required|integer|min:1|max:12',
                'tahun' => 'required|integer|min:2020|max:'.(date('Y') + 1),
                'nominal' => 'required|numeric|min:0',
                'tgl_pembayaran' => 'required|date',
                'bukti_pembayaran' => 'required|file|mimes:jpg,jpeg,png,pdf|max:5120',
                'metode_pembayaran' => 'required|string|in:transfer,cash,qris',
            ]);

            // Get warga data for no_kk
            $warga = \App\Models\Warga::where('user_id', $userId)->first();
            $noKk = $warga ? $warga->kartuKeluarga->no_kk ?? '0000000000000000' : '0000000000000000';

            // Generate kode pembayaran
            $kodePembayaran = 'PAY-'.date('Ymd').'-'.str_pad(
                PembayaranIuran::where('created_at', '>=', date('Y-m-d').' 00:00:00')->count() + 1,
                4,
                '0',
                STR_PAD_LEFT
            );

            $path = null;
            if ($request->hasFile('bukti_pembayaran')) {
                $path = $request->file('bukti_pembayaran')->store('bukti_pembayaran', 'public');
            }

            PembayaranIuran::create([
                'kode_pembayaran' => $kodePembayaran,
                'no_kk' => $noKk,
                'user_id' => $userId,
                'jenis_iuran_id' => $request->jenis_iuran_id,
                'bulan' => $request->bulan,
                'tahun' => $request->tahun,
                'nominal' => $request->nominal,
                'tgl_pembayaran' => $request->tgl_pembayaran,
                'bukti_pembayaran' => $path,
                'metode_pembayaran' => $request->metode_pembayaran,
                'status_validasi' => 'pending',
            ]);

            return redirect()->route('warga.keuangan.index')
                ->with('success', 'Bukti pembayaran berhasil diupload. Menunggu validasi admin.');
        }
    }

    /**
     * Show payment history
     */
    public function history()
    {
        $userId = Auth::id();

        $history = PembayaranIuran::with('jenisIuran')
            ->where('user_id', $userId)
            ->select([
                'id',
                'user_id',
                'jenis_iuran_id',
                'bulan',
                'tahun',
                'nominal',
                'bukti_pembayaran',
                'status_validasi',
                'catatan_validasi',
                'batas_pembayaran',
                'tgl_pembayaran',
                'metode_pembayaran',
                'created_at',
                'updated_at',
            ])
            ->whereIn('status_validasi', ['diterima', 'ditolak'])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        $stats = [
            'total_paid' => PembayaranIuran::where('user_id', $userId)
                ->where('status_validasi', 'diterima')
                ->count(),
            'total_pending' => PembayaranIuran::where('user_id', $userId)
                ->where('status_validasi', 'pending')
                ->count(),
            'total_amount' => PembayaranIuran::where('user_id', $userId)
                ->where('status_validasi', 'diterima')
                ->sum('nominal'),
        ];

        return Inertia::render('warga/keuangan/history', [
            'history' => new PembayaranIuranCollection($history),
            'stats' => $stats,
        ]);
    }

    /**
     * Show outstanding payments
     */
    public function tunggakan()
    {
        $userId = Auth::id();

        // Get outstanding or rejected payments that might be considered as outstanding
        $tunggakan = PembayaranIuran::with('jenisIuran')
            ->where('user_id', $userId)
            ->select([
                'id',
                'user_id',
                'jenis_iuran_id',
                'bulan',
                'tahun',
                'nominal',
                'bukti_pembayaran',
                'status_validasi',
                'catatan_validasi',
                'batas_pembayaran',
                'created_at',
                'updated_at',
            ])
            ->whereIn('status_validasi', ['outstanding', 'ditolak'])
            ->orderBy('tahun', 'desc')
            ->orderBy('bulan', 'desc')
            ->paginate(10);

        // Add overdue calculations to each record
        $tunggakan->getCollection()->transform(function ($item) {
            // Use batas_pembayaran if available, otherwise assume due date is 25th of the month
            if ($item->batas_pembayaran) {
                $dueDate = Carbon::parse($item->batas_pembayaran);
            } else {
                $dueDate = Carbon::create($item->tahun, $item->bulan, 25);
            }

            $item->due_date = $dueDate->format('Y-m-d');
            $item->is_overdue = $dueDate->isPast();

            // Calculate months overdue as whole number
            if ($dueDate->isPast()) {
                $item->months_overdue = (int) $dueDate->diffInMonths(Carbon::now());
            } else {
                $item->months_overdue = 0;
            }

            return $item;
        });

        $stats = [
            'total_outstanding' => PembayaranIuran::where('user_id', $userId)
                ->whereIn('status_validasi', ['outstanding', 'ditolak'])
                ->count(),
            'total_overdue' => PembayaranIuran::where('user_id', $userId)
                ->whereIn('status_validasi', ['outstanding', 'ditolak'])
                ->where(function ($query) {
                    $query->where('batas_pembayaran', '<', Carbon::now()->toDateString())
                        ->orWhere(function ($q) {
                            // For records without batas_pembayaran, use default 25th of month
                            $q->whereNull('batas_pembayaran')
                                ->whereRaw("DATE(CONCAT(tahun, '-', bulan, '-25')) < CURDATE()");
                        });
                })
                ->count(),
            'total_amount' => PembayaranIuran::where('user_id', $userId)
                ->whereIn('status_validasi', ['outstanding', 'ditolak'])
                ->sum('nominal'),
            'oldest_debt_months' => 0, // Calculate this based on oldest outstanding payment
        ];

        // Calculate oldest debt
        $oldestDebt = PembayaranIuran::where('user_id', $userId)
            ->whereIn('status_validasi', ['outstanding', 'ditolak'])
            ->orderBy('tahun', 'asc')
            ->orderBy('bulan', 'asc')
            ->first();

        if ($oldestDebt) {
            // Use batas_pembayaran if available, otherwise use default 25th of month
            if ($oldestDebt->batas_pembayaran) {
                $oldestDate = Carbon::parse($oldestDebt->batas_pembayaran);
            } else {
                $oldestDate = Carbon::create($oldestDebt->tahun, $oldestDebt->bulan, 25);
            }
            $stats['oldest_debt_months'] = (int) $oldestDate->diffInMonths(Carbon::now());
        }

        return Inertia::render('warga/keuangan/tunggakan', [
            'tunggakan' => new PembayaranIuranCollection($tunggakan),
            'stats' => $stats,
        ]);
    }

    /**
     * Display financial chart for the logged in warga
     */
    public function grafik()
    {
        // Get monthly pemasukan and pengeluaran for the last 6 months
        $monthlyData = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);
            $pemasukan = Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)
                ->whereMonth('tanggal', $month->month)
                ->whereYear('tanggal', $month->year)
                ->sum('nominal');
            $pengeluaran = Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)
                ->whereMonth('tanggal', $month->month)
                ->whereYear('tanggal', $month->year)
                ->sum('nominal');

            $monthlyData[] = [
                'month' => $month->format('M Y'),
                'pemasukan' => $pemasukan,
                'pengeluaran' => $pengeluaran,
            ];
        }

        $chartConfig = [
            'pemasukan' => [
                'label' => 'Pemasukan',
                'color' => 'hsl(var(--chart-1))',
            ],
            'pengeluaran' => [
                'label' => 'Pengeluaran',
                'color' => 'hsl(var(--chart-2))',
            ],
        ];

        // Statistics for the last 6 months
        $dateStart = Carbon::now()->subMonths(5)->startOfMonth();
        $dateEnd = Carbon::now()->endOfMonth();
        $stats = [
            'total_transactions' => Keuangan::whereBetween('tanggal', [$dateStart, $dateEnd])->count(),
            'total_pemasukan' => Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)
                ->whereBetween('tanggal', [$dateStart, $dateEnd])
                ->sum('nominal'),
            'total_pengeluaran' => Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)
                ->whereBetween('tanggal', [$dateStart, $dateEnd])
                ->sum('nominal'),
        ];
        $stats['saldo'] = $stats['total_pemasukan'] - $stats['total_pengeluaran'];

        return Inertia::render('warga/keuangan/grafik', [
            'monthlyData' => $monthlyData,
            'chartConfig' => $chartConfig,
            'stats' => $stats,
        ]);
    }
}

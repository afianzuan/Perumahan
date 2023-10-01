<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PembayaranIuran;
use App\Models\JenisIuran;
use App\Services\PaymentValidationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Carbon\Carbon;
use Maatwebsite\Excel\Facades\Excel;

class PembayaranIuranController extends Controller
{
    public function __construct(
        private PaymentValidationService $paymentValidationService
    ) {}

    /**
     * Display a listing of pembayaran iuran for admin validation
     */
    public function index(Request $request)
    {
        $search = $request->input('search');
        $status = $request->input('status');
        $bulan = $request->input('bulan');
        $tahun = $request->input('tahun', date('Y'));

        $query = PembayaranIuran::with(['jenisIuran', 'user.warga', 'validatedBy'])
            ->orderBy('created_at', 'desc');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('kode_pembayaran', 'like', "%{$search}%")
                    ->orWhere('no_kk', 'like', "%{$search}%")
                    ->orWhereHas('user.warga', function ($warga) use ($search) {
                        $warga->where('nama_lengkap', 'like', "%{$search}%");
                    });
            });
        }

        if ($status && $status !== 'all') {
            $query->where('status_validasi', $status);
        }

        if ($bulan && $bulan !== 'all') {
            $query->where('bulan', $bulan);
        }

        $query->where('tahun', $tahun);

        $pembayaran = $query->paginate(15);

        // Add formatted attributes to each item
        $pembayaran->getCollection()->transform(function ($item) {
            $item->append(['formatted_nominal', 'formatted_date', 'bukti_pembayaran_url']);

            // Append accessor untuk JenisIuran relation
            if ($item->jenisIuran) {
                $item->jenisIuran->append(['name', 'nominal_default']);
            }
            return $item;
        });

        // Get statistics
        $stats = [
            'total_pending' => PembayaranIuran::where('tahun', $tahun)
                ->where('status_validasi', 'pending')->count(),
            'total_approved' => PembayaranIuran::where('tahun', $tahun)
                ->where('status_validasi', 'diterima')->count(),
            'total_rejected' => PembayaranIuran::where('tahun', $tahun)
                ->where('status_validasi', 'ditolak')->count(),
            'total_amount_this_month' => PembayaranIuran::where('tahun', $tahun)
                ->where('status_validasi', 'diterima')->sum('nominal'),
            'formatted_amount_this_month' => 'Rp ' . number_format(
                PembayaranIuran::where('tahun', $tahun)
                    ->where('status_validasi', 'diterima')->sum('nominal'),
                0,
                ',',
                '.'
            ),
        ];

        return Inertia::render('admin/pembayaran-iuran/index', [
            'pembayaran' => $pembayaran,
            'stats' => $stats,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'bulan' => $bulan,
                'tahun' => $tahun,
            ],
        ]);
    }

    /**
     * Show specific pembayaran detail
     */
    public function show(PembayaranIuran $pembayaranIuran)
    {
        $pembayaranIuran->load(['jenisIuran', 'user.warga', 'validatedBy']);

        // Append accessor untuk formatted attributes
        $pembayaranIuran->append(['formatted_nominal', 'formatted_date']);

        // Append accessor untuk JenisIuran relation jika ada
        if ($pembayaranIuran->jenisIuran) {
            $pembayaranIuran->jenisIuran->append(['name', 'nominal_default']);
        }

        return Inertia::render('admin/pembayaran-iuran/show', [
            'pembayaran' => $pembayaranIuran,
        ]);
    }

    /**
     * Validate pembayaran (approve or reject)
     */
    public function validate(Request $request, PembayaranIuran $pembayaranIuran)
    {
        $validated = $request->validate([
            'status_validasi' => 'required|in:diterima,ditolak',
            'catatan_validasi' => 'nullable|string|max:500',
        ]);

        // Use PaymentValidationService to handle validation and accounting entry
        $this->paymentValidationService->validatePayment(
            $pembayaranIuran,
            $validated['status_validasi'],
            $validated['catatan_validasi'] ?? null
        );

        $message = $validated['status_validasi'] === 'diterima'
            ? 'Pembayaran berhasil disetujui dan dicatat ke dalam keuangan.'
            : 'Pembayaran berhasil ditolak.';

        // Check if request is from detail page
        if ($request->expectsJson() || $request->header('X-Inertia')) {
            return back()->with('success', $message);
        }

        return redirect()
            ->route('admin.pembayaran-iuran.index')
            ->with('success', $message);
    }

    /**
     * Bulk validate pembayaran
     */
    public function bulkValidate(Request $request)
    {
        try {
            $validated = $request->validate([
                'pembayaran_ids' => 'required|array',
                'pembayaran_ids.*' => 'exists:pembayaran_iuran,id',
                'status_validasi' => 'required|in:diterima,ditolak',
                'catatan_validasi' => 'nullable|string|max:500',
            ]);

            // Get pembayaran that need to be validated
            $pembayaranList = PembayaranIuran::whereIn('id', $validated['pembayaran_ids'])
                ->where('status_validasi', 'pending')
                ->get();

            $updated = 0;
            foreach ($pembayaranList as $pembayaran) {
                $this->paymentValidationService->validatePayment(
                    $pembayaran,
                    $validated['status_validasi'],
                    $validated['catatan_validasi']
                );
                $updated++;
            }

            $message = $validated['status_validasi'] === 'diterima'
                ? "Berhasil menyetujui {$updated} pembayaran dan mencatat ke keuangan."
                : "Berhasil menolak {$updated} pembayaran.";

            return back()->with('success', $message);
        } catch (\Exception $e) {
            Log::error('Error in PembayaranIuranController@bulkValidate: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memvalidasi pembayaran secara bulk.');
        }
    }

    /**
     * Get monthly payment reports for charts
     */
    public function reports(Request $request)
    {
        try {
            $tahun = $request->get('tahun', date('Y'));

            // Monthly data
            $monthlyData = [];
            for ($i = 1; $i <= 12; $i++) {
                $total = PembayaranIuran::where('tahun', $tahun)
                    ->where('bulan', $i)
                    ->where('status_validasi', 'diterima')
                    ->sum('nominal');

                $monthlyData[] = [
                    'bulan' => $i,
                    'nama_bulan' => Carbon::create()->month($i)->translatedFormat('F'),
                    'total' => $total
                ];
            }

            // Payment by jenis iuran
            $paymentByJenis = PembayaranIuran::with('jenisIuran')
                ->where('tahun', $tahun)
                ->where('status_validasi', 'diterima')
                ->get()
                ->groupBy('jenisIuran.nama_iuran')
                ->map(function ($group) {
                    return [
                        'nama' => $group->first()->jenisIuran->nama_iuran,
                        'total' => $group->sum('nominal'),
                        'count' => $group->count()
                    ];
                })->values();

            // Payment status summary
            $statusSummary = [
                'pending' => PembayaranIuran::where('tahun', $tahun)
                    ->where('status_validasi', 'pending')->count(),
                'diterima' => PembayaranIuran::where('tahun', $tahun)
                    ->where('status_validasi', 'diterima')->count(),
                'ditolak' => PembayaranIuran::where('tahun', $tahun)
                    ->where('status_validasi', 'ditolak')->count(),
            ];

            return response()->json([
                'monthlyData' => $monthlyData,
                'paymentByJenis' => $paymentByJenis,
                'statusSummary' => $statusSummary,
                'totalTahun' => collect($monthlyData)->sum('total')
            ]);
        } catch (\Exception $e) {
            Log::error('Error getting payment reports: ' . $e->getMessage());
            return response()->json(['error' => 'Terjadi kesalahan saat memuat laporan.'], 500);
        }
    }

    /**
     * Export pembayaran iuran data (GET: show page, POST: download file)
     */
    public function export(Request $request)
    {
        // Export langsung ke Excel
        $search = $request->get('search');
        $status = $request->get('status');
        $bulan = $request->get('bulan');
        $tahun = $request->get('tahun');

        $filename = 'pembayaran-iuran-' . now()->format('Y-m-d-H-i-s') . '.xlsx';

        return Excel::download(
            new \App\Exports\PembayaranIuranExport($search, $status, $bulan, $tahun),
            $filename,
            \Maatwebsite\Excel\Excel::XLSX,
            [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition' => 'attachment; filename="' . $filename . '"',
                'Cache-Control' => 'max-age=0',
            ]
        );
    }

    /**
     * Download export file
     */
    private function downloadExport(Request $request)
    {
        $format = $request->input('format', 'excel');
        $fields = $request->input('fields', []);

        // Get filtered data
        $query = PembayaranIuran::with(['jenisIuran', 'user.warga', 'validatedBy']);

        // Apply filters
        if ($request->filled('status') && $request->input('status') !== 'all') {
            $query->where('status_validasi', $request->input('status'));
        }
        if ($request->filled('bulan') && $request->input('bulan') !== 'all') {
            $query->where('bulan', $request->input('bulan'));
        }
        if ($request->filled('tahun')) {
            $query->where('tahun', $request->input('tahun'));
        }
        if ($request->filled('jenis_iuran_id')) {
            $query->where('jenis_iuran_id', $request->input('jenis_iuran_id'));
        }
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('kode_pembayaran', 'like', "%{$search}%")
                    ->orWhere('no_kk', 'like', "%{$search}%")
                    ->orWhereHas('user.warga', function ($warga) use ($search) {
                        $warga->where('nama_lengkap', 'like', "%{$search}%");
                    });
            });
        }
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->input('date_from'));
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->input('date_to'));
        }

        $data = $query->orderBy('created_at', 'desc')->get();

        // Format data based on selected fields
        $exportData = $this->formatExportData($data, $fields);

        $filename = 'pembayaran-iuran-' . date('Y-m-d-H-i-s');

        switch ($format) {
            case 'csv':
                return $this->exportCSV($exportData, $filename);
            case 'pdf':
                return $this->exportPDF($exportData, $filename);
            case 'excel':
            default:
                return $this->exportExcel($exportData, $filename);
        }
    }

    /**
     * Format data for export based on selected fields
     */
    private function formatExportData($data, $fields)
    {
        return $data->map(function ($item) use ($fields) {
            $row = [];

            if (isset($fields['kode_pembayaran'])) {
                $row['Kode Pembayaran'] = $item->kode_pembayaran;
            }
            if (isset($fields['warga_info'])) {
                $row['Nama Warga'] = $item->user->warga->nama_lengkap ?? $item->user->name;
                $row['No. KK'] = $item->no_kk;
            }
            if (isset($fields['jenis_iuran'])) {
                $row['Jenis Iuran'] = $item->jenisIuran->nama_iuran;
            }
            if (isset($fields['periode'])) {
                $row['Bulan'] = $item->bulan;
                $row['Tahun'] = $item->tahun;
                $row['Periode'] = $item->periode_label;
            }
            if (isset($fields['nominal'])) {
                $row['Nominal'] = $item->nominal;
            }
            if (isset($fields['metode_pembayaran'])) {
                $row['Metode Pembayaran'] = $item->metode_pembayaran_label;
            }
            if (isset($fields['status_validasi'])) {
                $row['Status'] = $item->status_label;
            }
            if (isset($fields['tanggal_pembayaran'])) {
                $row['Tanggal Pembayaran'] = $item->tgl_pembayaran ? $item->tgl_pembayaran->format('d/m/Y') : '-';
            }
            if (isset($fields['bukti_pembayaran'])) {
                $row['Bukti Pembayaran'] = $item->bukti_pembayaran ? 'Ada' : 'Tidak ada';
            }
            if (isset($fields['catatan_validasi'])) {
                $row['Catatan Validasi'] = $item->catatan_validasi ?: '-';
            }
            if (isset($fields['validator_info'])) {
                $row['Validator'] = $item->validatedBy->name ?? '-';
                $row['Tanggal Validasi'] = $item->validated_at ? $item->validated_at->format('d/m/Y H:i') : '-';
            }
            if (isset($fields['timestamps'])) {
                $row['Dibuat'] = $item->created_at->format('d/m/Y H:i');
                $row['Diupdate'] = $item->updated_at->format('d/m/Y H:i');
            }

            return $row;
        });
    }

    /**
     * Export to Excel
     */
    private function exportExcel($data, $filename)
    {
        return response()->streamDownload(function () use ($data) {
            $file = fopen('php://output', 'w');

            // Add BOM for UTF-8
            fprintf($file, chr(0xEF) . chr(0xBB) . chr(0xBF));

            if ($data->count() > 0) {
                // Header
                fputcsv($file, array_keys($data->first()), ';');

                // Data
                foreach ($data as $row) {
                    fputcsv($file, array_values($row), ';');
                }
            }

            fclose($file);
        }, "{$filename}.csv", [
            'Content-Type' => 'application/vnd.ms-excel',
            'Content-Disposition' => "attachment; filename=\"{$filename}.csv\"",
        ]);
    }

    /**
     * Export to CSV
     */
    private function exportCSV($data, $filename)
    {
        return response()->streamDownload(function () use ($data) {
            $file = fopen('php://output', 'w');

            // Add BOM for UTF-8
            fprintf($file, chr(0xEF) . chr(0xBB) . chr(0xBF));

            if ($data->count() > 0) {
                // Header
                fputcsv($file, array_keys($data->first()));

                // Data
                foreach ($data as $row) {
                    fputcsv($file, array_values($row));
                }
            }

            fclose($file);
        }, "{$filename}.csv", [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}.csv\"",
        ]);
    }

    /**
     * Export to PDF
     */
    private function exportPDF($data, $filename)
    {
        // Simple PDF implementation - you might want to use a proper PDF library
        $html = '<html><head><meta charset="UTF-8"><title>Data Pembayaran Iuran</title></head><body>';
        $html .= '<h1>Data Pembayaran Iuran</h1>';
        $html .= '<table border="1" cellpadding="5" cellspacing="0" style="border-collapse: collapse; width: 100%;">';

        if ($data->count() > 0) {
            // Header
            $html .= '<thead><tr style="background-color: #f0f0f0;">';
            foreach (array_keys($data->first()) as $header) {
                $html .= '<th>' . htmlspecialchars($header) . '</th>';
            }
            $html .= '</tr></thead>';

            // Data
            $html .= '<tbody>';
            foreach ($data as $row) {
                $html .= '<tr>';
                foreach (array_values($row) as $cell) {
                    $html .= '<td>' . htmlspecialchars($cell) . '</td>';
                }
                $html .= '</tr>';
            }
            $html .= '</tbody>';
        }

        $html .= '</table></body></html>';

        return response($html, 200, [
            'Content-Type' => 'text/html',
            'Content-Disposition' => "attachment; filename=\"{$filename}.html\"",
        ]);
    }

    /**
     * View payment proof inline
     */
    public function viewPaymentProof(PembayaranIuran $pembayaranIuran)
    {
        if (!$pembayaranIuran->bukti_pembayaran) {
            abort(404, 'Bukti pembayaran tidak ditemukan');
        }

        $filePath = storage_path('app/public/' . $pembayaranIuran->bukti_pembayaran);

        if (!file_exists($filePath)) {
            abort(404, 'File bukti pembayaran tidak ditemukan');
        }

        $mimeType = mime_content_type($filePath);

        return response()->file($filePath, [
            'Content-Type' => $mimeType,
            'Content-Disposition' => 'inline'
        ]);
    }

    /**
     * Download payment proof
     */
    public function downloadPaymentProof(PembayaranIuran $pembayaranIuran)
    {
        if (!$pembayaranIuran->bukti_pembayaran) {
            return redirect()->back()->withErrors([
                'message' => 'Bukti pembayaran tidak tersedia.'
            ]);
        }

        $filePath = storage_path('app/public/' . $pembayaranIuran->bukti_pembayaran);

        if (!file_exists($filePath)) {
            return redirect()->back()->withErrors([
                'message' => 'File bukti pembayaran tidak ditemukan.'
            ]);
        }

        $fileName = 'bukti_pembayaran_' . $pembayaranIuran->kode_pembayaran . '.' . pathinfo($pembayaranIuran->bukti_pembayaran, PATHINFO_EXTENSION);

        return response()->download($filePath, $fileName);
    }

    /**
     * Show form to create new billing/tagihan for warga
     */
    public function create()
    {
        try {
            // Get all active warga with their kartu keluarga
            $warga = \App\Models\Warga::with(['user', 'kartuKeluarga'])
                ->whereHas('user', function ($query) {
                    $query->where('is_active', true);
                })
                ->get()
                ->map(function ($w) {
                    return [
                        'id' => $w->id,
                        'user_id' => $w->user_id,
                        'name' => $w->nama_lengkap,
                        'email' => $w->user->email,
                        'no_kk' => $w->kartuKeluarga->no_kk ?? null,
                        'alamat' => $w->kartuKeluarga->alamat ?? null,
                    ];
                });

            // Get all jenis iuran
            $jenisIuran = \App\Models\JenisIuran::where('is_active', true)
                ->orderBy('nama_iuran')
                ->get()
                ->map(function ($jenis) {
                    return [
                        'id' => $jenis->id,
                        'name' => $jenis->nama_iuran,
                        'nominal_per_kk' => $jenis->nominal_per_kk,
                    ];
                });

            // Generate available months and years
            $months = collect(range(1, 12))->map(function ($month) {
                return [
                    'value' => $month,
                    'label' => Carbon::createFromFormat('m', $month)->format('F'),
                    'label_id' => Carbon::createFromFormat('m', $month)->locale('id')->format('F'),
                ];
            });

            $years = collect(range(date('Y') - 1, date('Y') + 1))->map(function ($year) {
                return [
                    'value' => $year,
                    'label' => $year,
                ];
            });

            return Inertia::render('admin/pembayaran-iuran/create', [
                'warga' => $warga,
                'jenisIuran' => $jenisIuran,
                'months' => $months,
                'years' => $years,
            ]);
        } catch (\Exception $e) {
            Log::error('Error in PembayaranIuranController@create: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat memuat form tagihan.');
        }
    }

    /**
     * Store new billing/tagihan for warga
     */
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'warga_ids' => 'required|array|min:1',
                'warga_ids.*' => 'exists:users,id',
                'jenis_iuran_id' => 'required|exists:jenis_iuran,id',
                'nominal' => 'required|numeric|min:1000',
                'bulan' => 'required|integer|between:1,12',
                'tahun' => 'required|integer|between:2020,2030',
                'catatan' => 'nullable|string|max:500',
                'batas_pembayaran' => 'nullable|date|after:today',
            ]);

            $created = 0;
            $skipped = 0;

            foreach ($validated['warga_ids'] as $userId) {
                // Check if payment already exists
                $existing = PembayaranIuran::where('user_id', $userId)
                    ->where('jenis_iuran_id', $validated['jenis_iuran_id'])
                    ->where('bulan', $validated['bulan'])
                    ->where('tahun', $validated['tahun'])
                    ->first();

                if ($existing) {
                    $skipped++;
                    continue;
                }

                // Get warga and no_kk
                $warga = \App\Models\Warga::where('user_id', $userId)->first();
                $noKk = $warga->kartuKeluarga->no_kk ?? '0000000000000000';

                // Generate kode pembayaran
                $kodePembayaran = 'PAY-' . date('Ymd') . '-' . str_pad(
                    PembayaranIuran::where('created_at', '>=', date('Y-m-d') . ' 00:00:00')->count() + 1,
                    4,
                    '0',
                    STR_PAD_LEFT
                );

                // Create pembayaran record
                PembayaranIuran::create([
                    'kode_pembayaran' => $kodePembayaran,
                    'no_kk' => $noKk,
                    'user_id' => $userId,
                    'jenis_iuran_id' => $validated['jenis_iuran_id'],
                    'nominal' => $validated['nominal'],
                    'bulan' => $validated['bulan'],
                    'tahun' => $validated['tahun'],
                    'tgl_pembayaran' => null, // Will be set when warga pays
                    'bukti_pembayaran' => null,
                    'metode_pembayaran' => 'transfer',
                    'status_validasi' => 'outstanding', // Changed from 'pending' to 'outstanding'
                    'catatan_validasi' => $validated['catatan'],
                    'validated_by' => null,
                    'validated_at' => null,
                    'batas_pembayaran' => $validated['batas_pembayaran'],
                ]);

                $created++;
            }

            $message = "Berhasil membuat {$created} tagihan.";
            if ($skipped > 0) {
                $message .= " {$skipped} tagihan dilewati karena sudah ada.";
            }

            return redirect()->route('admin.pembayaran-iuran.index')
                ->with('success', $message);
        } catch (\Exception $e) {
            Log::error('Error in PembayaranIuranController@store: ' . $e->getMessage());
            return back()->with('error', 'Terjadi kesalahan saat membuat tagihan.')
                ->withInput();
        }
    }
}

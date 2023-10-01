<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\EnumController;
use App\Enums\TipeTransaksi;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use App\Models\Keuangan;
use App\Models\JenisIuran;
use App\Models\PembayaranIuran;
use Illuminate\Support\Facades\Auth;

class KeuanganController extends Controller
{
    /**
     * Display a listing of keuangan entries.
     */
    public function index(Request $request)
    {
        $query = Keuangan::with(['jenisIuran', 'user', 'pembayaranIuran.user'])
            ->orderBy('tanggal', 'desc')
            ->orderBy('created_at', 'desc');

        // Filter berdasarkan tipe transaksi
        if ($request->filled('tipe_transaksi') && $request->tipe_transaksi !== 'all') {
            $query->where('tipe_transaksi', $request->tipe_transaksi);
        }

        // Filter berdasarkan jenis iuran
        if ($request->filled('jenis_iuran_id') && $request->jenis_iuran_id !== 'all') {
            $query->where('jenis_iuran_id', $request->jenis_iuran_id);
        }

        // Filter berdasarkan pencarian
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('kode_transaksi', 'like', "%{$search}%")
                    ->orWhere('deskripsi', 'like', "%{$search}%")
                    ->orWhereHas('jenisIuran', function ($q) use ($search) {
                        $q->where('nama_iuran', 'like', "%{$search}%");
                    });
            });
        }

        // Filter berdasarkan periode
        if ($request->filled('start_date')) {
            $query->whereDate('tanggal', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('tanggal', '<=', $request->end_date);
        }

        $keuangans = $query->paginate(10)->withQueryString();

        // Get statistics
        $stats = $this->getStatistics($request);

        // Get jenis iuran for filter
        $jenisIurans = JenisIuran::pluck('nama_iuran', 'id');

        return Inertia::render('admin/keuangan/index', [
            'keuangans' => $keuangans,
            'stats' => $stats,
            'jenisIurans' => $jenisIurans,
            'enumOptions' => EnumController::getFormOptions(),
            'filters' => $request->only(['tipe_transaksi', 'jenis_iuran_id', 'search', 'start_date', 'end_date']),
        ]);
    }

    /**
     * Get statistics for dashboard
     */
    private function getStatistics($request)
    {
        $query = Keuangan::query();

        // Apply same filters as index
        if ($request->filled('tipe_transaksi') && $request->tipe_transaksi !== 'all') {
            $query->where('tipe_transaksi', $request->tipe_transaksi);
        }
        if ($request->filled('jenis_iuran_id') && $request->jenis_iuran_id !== 'all') {
            $query->where('jenis_iuran_id', $request->jenis_iuran_id);
        }
        if ($request->filled('start_date')) {
            $query->whereDate('tanggal', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('tanggal', '<=', $request->end_date);
        }

        $totalPemasukan = (clone $query)->where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)->sum('nominal');
        $totalPengeluaran = (clone $query)->where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)->sum('nominal');
        $saldoBersih = $totalPemasukan - $totalPengeluaran;

        return [
            'total_pemasukan' => $totalPemasukan,
            'total_pengeluaran' => $totalPengeluaran,
            'saldo_bersih' => $saldoBersih,
            'formatted_total_pemasukan' => 'Rp ' . number_format($totalPemasukan, 0, ',', '.'),
            'formatted_total_pengeluaran' => 'Rp ' . number_format($totalPengeluaran, 0, ',', '.'),
            'formatted_saldo_bersih' => 'Rp ' . number_format($saldoBersih, 0, ',', '.'),
        ];
    }

    /**
     * Show the form for creating a new keuangan entry.
     */
    public function create()
    {
        $jenisIurans = JenisIuran::pluck('nama_iuran', 'id');
        return Inertia::render('admin/keuangan/create', [
            'jenisIurans' => $jenisIurans,
            'enumOptions' => [
                'tipeTransaksi' => TipeTransaksi::options(),
            ],
        ]);
    }

    /**
     * Store a newly created keuangan entry in storage.
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'tipe_transaksi'  => ['required', Rule::enum(TipeTransaksi::class)],
            'jenis_iuran_id'  => 'nullable|exists:jenis_iuran,id',
            'deskripsi'       => 'required|string',
            'nominal'         => 'required|numeric',
            'tanggal'         => 'required|date',
            'bukti_transaksi' => 'nullable|file|image',
            'sumber_dana'     => 'nullable|string',
        ]);

        if ($request->hasFile('bukti_transaksi')) {
            $data['bukti_transaksi'] = $request->file('bukti_transaksi')
                ->store('bukti_keuangan', 'public');
        }

        // Generate kode transaksi otomatis
        $data['kode_transaksi'] = 'TRX-' . date('ymd') . '-' . strtoupper(substr($data['tipe_transaksi'], 0, 3)) . '-' . sprintf('%03d', rand(1, 999));
        $data['created_by'] = Auth::id();

        Keuangan::create($data);
        return redirect()->route('admin.keuangan.index')
            ->with('success', 'Transaksi keuangan berhasil ditambahkan.');
    }

    /**
     * Display the specified keuangan entry.
     */
    public function show(Keuangan $keuangan)
    {
        $keuangan->load(['jenisIuran', 'user']);

        return Inertia::render('admin/keuangan/show', [
            'keuangan' => $keuangan,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Keuangan $keuangan)
    {
        $jenisIurans = JenisIuran::pluck('nama_iuran', 'id');
        return Inertia::render('admin/keuangan/edit', [
            'keuangan'   => $keuangan,
            'jenisIurans' => $jenisIurans,
            'enumOptions' => [
                'tipeTransaksi' => TipeTransaksi::options(),
            ],
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Keuangan $keuangan)
    {
        $data = $request->validate([
            'tipe_transaksi'  => ['required', Rule::enum(TipeTransaksi::class)],
            'jenis_iuran_id'  => 'nullable|exists:jenis_iuran,id',
            'deskripsi'       => 'required|string',
            'nominal'         => 'required|numeric',
            'tanggal'         => 'required|date',
            'bukti_transaksi' => 'nullable|file|image',
            'sumber_dana'     => 'nullable|string',
        ]);

        if ($request->hasFile('bukti_transaksi')) {
            $data['bukti_transaksi'] = $request->file('bukti_transaksi')
                ->store('bukti_keuangan', 'public');
        }
        $keuangan->update($data);

        return redirect()->route('admin.keuangan.index')
            ->with('success', 'Transaksi keuangan berhasil diperbarui.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Keuangan $keuangan)
    {
        $keuangan->delete();
        return redirect()->route('admin.keuangan.index')
            ->with('success', 'Transaksi keuangan berhasil dihapus.');
    }


    /**
     * Bulk delete multiple records
     */
    public function bulkDelete(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:keuangan,id'
        ]);

        Keuangan::whereIn('id', $request->ids)->delete();

        return redirect()->route('admin.keuangan.index')
            ->with('success', count($request->ids) . ' transaksi berhasil dihapus.');
    }

    /**
     * Import from pembayaran iuran
     */
    public function importFromPembayaran(Request $request)
    {
        $pembayaranIds = $request->validate([
            'pembayaran_ids' => 'required|array',
            'pembayaran_ids.*' => 'exists:pembayaran_iuran,id'
        ])['pembayaran_ids'];

        $imported = 0;
        foreach ($pembayaranIds as $pembayaranId) {
            $pembayaran = PembayaranIuran::with(['jenis_iuran', 'user'])->find($pembayaranId);

            if ($pembayaran && $pembayaran->status_validasi === 'diterima') {
                // Check if already imported
                $exists = Keuangan::where('pembayaran_iuran_id', $pembayaranId)->exists();

                if (!$exists) {
                    Keuangan::create([
                        'kode_transaksi' => 'TRX-' . date('ymd') . '-PEM-' . sprintf('%03d', rand(1, 999)),
                        'tipe_transaksi' => 'pemasukan',
                        'jenis_iuran_id' => $pembayaran->jenis_iuran_id,
                        'nominal' => $pembayaran->nominal,
                        'tanggal' => $pembayaran->tgl_pembayaran,
                        'deskripsi' => "Pembayaran {$pembayaran->jenis_iuran->nama_iuran} - {$pembayaran->user->name}",
                        'pembayaran_iuran_id' => $pembayaranId,
                        'created_by' => Auth::id(),
                    ]);
                    $imported++;
                }
            }
        }

        return redirect()->route('admin.keuangan.index')
            ->with('success', "$imported pembayaran berhasil diimpor ke transaksi keuangan.");
    }
}

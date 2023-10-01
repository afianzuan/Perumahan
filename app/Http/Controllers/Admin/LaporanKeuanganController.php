<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Controllers\EnumController;
use App\Enums\TipeTransaksi;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\JenisIuran;
use App\Models\Keuangan;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\LaporanKeuanganExport;

class LaporanKeuanganController extends Controller
{
    /**
     * Display a monthly financial report by category.
     */
    public function index(Request $request)
    {
        $month = $request->get('month', now()->month);
        $year = $request->get('year', now()->year);

        $categories = JenisIuran::pluck('nama_iuran', 'id')->toArray();

        $report = [];

        // Process transactions by jenis iuran categories
        foreach ($categories as $id => $name) {
            $incomes = Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)
                ->where('jenis_iuran_id', $id)
                ->whereMonth('tanggal', $month)
                ->whereYear('tanggal', $year)
                ->with('pembayaranIuran')
                ->get();

            $expenses = Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)
                ->where('jenis_iuran_id', $id)
                ->whereMonth('tanggal', $month)
                ->whereYear('tanggal', $year)
                ->get();

            $report[] = [
                'id'            => $id,
                'name'          => $name,
                'incomes'       => $incomes,
                'expenses'      => $expenses,
                'totalIncome'   => $incomes->sum('nominal'),
                'totalExpense'  => $expenses->sum('nominal'),
            ];
        }

        // Add transactions without jenis_iuran_id as "Lainnya" category
        $incomesWithoutCategory = Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)
            ->whereNull('jenis_iuran_id')
            ->whereMonth('tanggal', $month)
            ->whereYear('tanggal', $year)
            ->with('pembayaranIuran')
            ->get();

        $expensesWithoutCategory = Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)
            ->whereNull('jenis_iuran_id')
            ->whereMonth('tanggal', $month)
            ->whereYear('tanggal', $year)
            ->get();

        // Only add "Lainnya" category if there are transactions without category
        if ($incomesWithoutCategory->count() > 0 || $expensesWithoutCategory->count() > 0) {
            $report[] = [
                'id'            => 0, // Use 0 for uncategorized
                'name'          => 'Lainnya (Tanpa Kategori)',
                'incomes'       => $incomesWithoutCategory,
                'expenses'      => $expensesWithoutCategory,
                'totalIncome'   => $incomesWithoutCategory->sum('nominal'),
                'totalExpense'  => $expensesWithoutCategory->sum('nominal'),
            ];
        }

        return Inertia::render('admin/laporan-keuangan', [
            'report'     => $report,
            'month'      => $month,
            'year'       => $year,
            'enumOptions' => EnumController::getFormOptions(),
        ]);
    }

    /**
     * Export laporan keuangan to Excel
     */
    public function export(Request $request)
    {
        $month = $request->get('month', now()->month);
        $year = $request->get('year', now()->year);

        $filename = "laporan-keuangan-{$year}-{$month}-" . date('Y-m-d-H-i-s') . '.xlsx';

        return Excel::download(new LaporanKeuanganExport($month, $year), $filename);
    }
}

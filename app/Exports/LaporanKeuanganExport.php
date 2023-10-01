<?php

namespace App\Exports;

use App\Models\JenisIuran;
use App\Models\Keuangan;
use App\Enums\TipeTransaksi;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Carbon\Carbon;

class LaporanKeuanganExport implements FromArray, WithHeadings, WithStyles, ShouldAutoSize, WithEvents
{
    private $bulan;
    private $tahun;
    private $reportData;

    public function __construct($bulan = null, $tahun = null)
    {
        $this->bulan = $bulan ?? now()->month;
        $this->tahun = $tahun ?? now()->year;

        // Generate report data using same logic as LaporanKeuanganController
        $this->generateReportData();
    }

    /**
     * Generate report data using same logic as LaporanKeuanganController
     */
    private function generateReportData()
    {
        $categories = JenisIuran::pluck('nama_iuran', 'id')->toArray();
        $report = [];

        // Process transactions by jenis iuran categories
        foreach ($categories as $id => $name) {
            $incomes = Keuangan::where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)
                ->where('jenis_iuran_id', $id)
                ->whereMonth('tanggal', $this->bulan)
                ->whereYear('tanggal', $this->tahun)
                ->with(['pembayaranIuran.user'])
                ->get();

            $expenses = Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)
                ->where('jenis_iuran_id', $id)
                ->whereMonth('tanggal', $this->bulan)
                ->whereYear('tanggal', $this->tahun)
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
            ->whereMonth('tanggal', $this->bulan)
            ->whereYear('tanggal', $this->tahun)
            ->with(['pembayaranIuran.user'])
            ->get();

        $expensesWithoutCategory = Keuangan::where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)
            ->whereNull('jenis_iuran_id')
            ->whereMonth('tanggal', $this->bulan)
            ->whereYear('tanggal', $this->tahun)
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

        $this->reportData = ['laporan_per_jenis' => $report];
    }

    public function array(): array
    {
        $data = [];

        // Add section header
        $data[] = ['LAPORAN KEUANGAN PER KATEGORI'];
        $data[] = ['Periode: ' . Carbon::create($this->tahun, $this->bulan)->format('F Y')];
        $data[] = []; // Empty row

        foreach ($this->reportData['laporan_per_jenis'] as $kategori) {
            // Kategori header
            $data[] = ['KATEGORI: ' . strtoupper($kategori['name'])];
            $data[] = ['Total Pemasukan: Rp ' . number_format($kategori['totalIncome'], 0, ',', '.')];
            $data[] = ['Total Pengeluaran: Rp ' . number_format($kategori['totalExpense'], 0, ',', '.')];
            $data[] = ['Saldo Bersih: Rp ' . number_format($kategori['totalIncome'] - $kategori['totalExpense'], 0, ',', '.')];
            $data[] = []; // Empty row

            // Pemasukan section
            if (count($kategori['incomes']) > 0) {
                $data[] = ['PEMASUKAN:'];
                $data[] = [
                    'Kode Transaksi',
                    'Tanggal',
                    'Nominal',
                    'Deskripsi',
                    'Warga/Sumber'
                ];

                foreach ($kategori['incomes'] as $income) {
                    $sumber = '';
                    if ($income->pembayaranIuran && $income->pembayaranIuran->user) {
                        $sumber = $income->pembayaranIuran->user->name;
                    }

                    $data[] = [
                        $income->kode_transaksi,
                        Carbon::parse($income->tanggal)->format('d/m/Y'),
                        $income->nominal,
                        $income->deskripsi,
                        $sumber
                    ];
                }
            } else {
                $data[] = ['PEMASUKAN: Tidak ada transaksi'];
            }

            $data[] = []; // Empty row

            // Pengeluaran section
            if (count($kategori['expenses']) > 0) {
                $data[] = ['PENGELUARAN:'];
                $data[] = [
                    'Kode Transaksi',
                    'Tanggal',
                    'Nominal',
                    'Deskripsi',
                    'Sumber Dana'
                ];

                foreach ($kategori['expenses'] as $expense) {
                    $data[] = [
                        $expense->kode_transaksi,
                        Carbon::parse($expense->tanggal)->format('d/m/Y'),
                        $expense->nominal,
                        $expense->deskripsi,
                        $expense->sumber_dana ?? '-'
                    ];
                }
            } else {
                $data[] = ['PENGELUARAN: Tidak ada transaksi'];
            }

            $data[] = []; // Separator between categories
            $data[] = []; // Separator between categories
        }

        // Summary
        $totalPemasukan = collect($this->reportData['laporan_per_jenis'])->sum('totalIncome');
        $totalPengeluaran = collect($this->reportData['laporan_per_jenis'])->sum('totalExpense');
        $saldoBersih = $totalPemasukan - $totalPengeluaran;

        $data[] = ['RINGKASAN KESELURUHAN'];
        $data[] = ['Total Pemasukan:', 'Rp ' . number_format($totalPemasukan, 0, ',', '.')];
        $data[] = ['Total Pengeluaran:', 'Rp ' . number_format($totalPengeluaran, 0, ',', '.')];
        $data[] = ['Saldo Bersih:', 'Rp ' . number_format($saldoBersih, 0, ',', '.')];

        return $data;
    }

    public function headings(): array
    {
        return []; // No headings since we use custom formatting
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Style the header
            1 => [
                'font' => [
                    'bold' => true,
                    'size' => 16,
                ],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                ],
            ],
            2 => [
                'font' => [
                    'bold' => true,
                    'size' => 12,
                ],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                ],
            ]
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();

                // Auto-adjust column widths
                foreach (range('A', 'E') as $columnID) {
                    $sheet->getColumnDimension($columnID)->setAutoSize(true);
                }

                // Merge cells for headers
                $sheet->mergeCells('A1:E1');
                $sheet->mergeCells('A2:E2');
            }
        ];
    }
}

<?php

namespace App\Exports;

use App\Enums\TipeTransaksi;
use App\Models\Keuangan;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Events\AfterSheet;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Alignment;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Carbon\Carbon;

class KeuanganExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize, WithEvents
{
    protected $filters;

    public function __construct($filters = [])
    {
        $this->filters = $filters;
    }

    public function collection()
    {
        return Keuangan::with(['jenisIuran', 'user', 'pembayaranIuran.user', 'pembayaranIuran.jenisIuran'])
            ->orderBy('tanggal', 'desc')
            ->orderBy('created_at', 'desc')
            ->get();
    }

    public function headings(): array
    {
        return [
            'No',
            'Tanggal',
            'Kode Transaksi',
            'Deskripsi',
            'Jenis Iuran',
            'Tipe Transaksi',
            'Nominal',
            'Sumber Dana',
            'Warga',
            'Status',
            'Dibuat Oleh',
            'Dibuat Pada',
        ];
    }

    public function map($keuangan): array
    {
        static $no = 1;

        return [
            $no++,
            Carbon::parse($keuangan->tanggal)->format('d/m/Y'),
            $keuangan->kode_transaksi,
            $keuangan->deskripsi,
            $keuangan->jenisIuran ? $keuangan->jenisIuran->nama_iuran : ($keuangan->pembayaranIuran && $keuangan->pembayaranIuran->jenisIuran ? $keuangan->pembayaranIuran->jenisIuran->nama_iuran : '-'),
            ucfirst($keuangan->tipe_transaksi),
            $keuangan->nominal,
            $keuangan->sumber_dana ?? '-',
            $keuangan->pembayaranIuran && $keuangan->pembayaranIuran->user ? $keuangan->pembayaranIuran->user->name : '-',
            $keuangan->pembayaranIuran ? ucfirst($keuangan->pembayaranIuran->status_validasi) : '-',
            $keuangan->user ? $keuangan->user->name : '-',
            Carbon::parse($keuangan->created_at)->format('d/m/Y H:i'),
        ];
    }

    public function styles(Worksheet $sheet)
    {
        $lastRow = $this->collection()->count() + 1;
        $lastColumn = 'L'; // Updated from M to L since we removed one column

        return [
            // Header style
            1 => [
                'font' => [
                    'bold' => true,
                    'color' => ['rgb' => 'FFFFFF'],
                ],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '2563eb'],
                ],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                    'vertical' => Alignment::VERTICAL_CENTER,
                ],
            ],
            // All data borders
            "A1:{$lastColumn}{$lastRow}" => [
                'borders' => [
                    'allBorders' => [
                        'borderStyle' => Border::BORDER_THIN,
                        'color' => ['rgb' => '000000'],
                    ],
                ],
                'alignment' => [
                    'vertical' => Alignment::VERTICAL_CENTER,
                ],
            ],
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();

                // Get data for summary
                $data = $this->collection();
                $lastRow = $data->count() + 4;
                $totalPemasukan = $data->where('tipe_transaksi', TipeTransaksi::PEMASUKAN->value)->sum('nominal');
                $totalPengeluaran = $data->where('tipe_transaksi', TipeTransaksi::PENGELUARAN->value)->sum('nominal');
                $saldo = $totalPemasukan - $totalPengeluaran;

                $sheet->setCellValue("A{$lastRow}", 'RINGKASAN:');
                $sheet->setCellValue("A" . ($lastRow + 1), 'Total Pemasukan');
                $sheet->setCellValue("B" . ($lastRow + 1), number_format($totalPemasukan, 0, ',', '.'));
                $sheet->setCellValue("A" . ($lastRow + 2), 'Total Pengeluaran');
                $sheet->setCellValue("B" . ($lastRow + 2), number_format($totalPengeluaran, 0, ',', '.'));
                $sheet->setCellValue("A" . ($lastRow + 3), 'Saldo');
                $sheet->setCellValue("B" . ($lastRow + 3), number_format($saldo, 0, ',', '.'));

                // Summary styles
                $sheet->getStyle("A{$lastRow}:B" . ($lastRow + 3))->applyFromArray([
                    'font' => ['bold' => true],
                    'borders' => [
                        'allBorders' => [
                            'borderStyle' => Border::BORDER_THIN,
                            'color' => ['rgb' => '000000'],
                        ],
                    ],
                ]);
            },
        ];
    }
}

<?php

namespace App\Exports;

use App\Models\PembayaranIuran;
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

class PembayaranIuranExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize, WithEvents
{
    private $search;
    private $status;
    private $bulan;
    private $tahun;
    private $data;

    public function __construct($search = null, $status = null, $bulan = null, $tahun = null)
    {
        $this->search = $search;
        $this->status = $status;
        $this->bulan = $bulan;
        $this->tahun = $tahun;
    }

    public function collection()
    {
        $query = PembayaranIuran::with(['jenisIuran', 'user.warga', 'validatedBy'])
            ->orderBy('created_at', 'desc');

        // Apply filters
        if ($this->search) {
            $query->where(function ($q) {
                $q->where('kode_pembayaran', 'like', '%' . $this->search . '%')
                    ->orWhereHas('user', function ($userQuery) {
                        $userQuery->where('name', 'like', '%' . $this->search . '%')
                            ->orWhere('email', 'like', '%' . $this->search . '%');
                    });
            });
        }

        if ($this->status && $this->status !== 'all') {
            $query->where('status_validasi', $this->status);
        }

        if ($this->bulan && $this->bulan !== 'all') {
            $query->where('bulan', $this->bulan);
        }

        if ($this->tahun && $this->tahun !== 'all') {
            $query->where('tahun', $this->tahun);
        }

        $this->data = $query->get();

        return $this->data;
    }

    public function headings(): array
    {
        return [
            'No',
            'Kode Pembayaran',
            'Nama Warga',
            'Email',
            'No. KK',
            'Jenis Iuran',
            'Periode',
            'Nominal',
            'Tanggal Pembayaran',
            'Metode Pembayaran',
            'Status Validasi',
            'Catatan Validasi',
            'Divalidasi Oleh',
            'Tanggal Validasi',
            'Tanggal Dibuat',
        ];
    }

    public function map($pembayaran): array
    {
        static $no = 1;

        $bulanNames = [
            1 => 'Januari',
            2 => 'Februari',
            3 => 'Maret',
            4 => 'April',
            5 => 'Mei',
            6 => 'Juni',
            7 => 'Juli',
            8 => 'Agustus',
            9 => 'September',
            10 => 'Oktober',
            11 => 'November',
            12 => 'Desember'
        ];

        return [
            $no++,
            $pembayaran->kode_pembayaran,
            $pembayaran->user->name ?? '-',
            $pembayaran->user->email ?? '-',
            $pembayaran->no_kk ?? '-',
            $pembayaran->jenisIuran->nama_iuran ?? '-',
            ($bulanNames[$pembayaran->bulan] ?? '-') . ' ' . $pembayaran->tahun,
            'Rp ' . number_format($pembayaran->nominal, 0, ',', '.'),
            $pembayaran->tgl_pembayaran ? Carbon::parse($pembayaran->tgl_pembayaran)->format('d/m/Y') : '-',
            ucfirst($pembayaran->metode_pembayaran ?? '-'),
            $this->getStatusLabel($pembayaran->status_validasi),
            $pembayaran->catatan_validasi ?? '-',
            $pembayaran->validatedBy->name ?? '-',
            $pembayaran->validated_at ? Carbon::parse($pembayaran->validated_at)->format('d/m/Y H:i') : '-',
            Carbon::parse($pembayaran->created_at)->format('d/m/Y H:i'),
        ];
    }

    private function getStatusLabel($status)
    {
        $labels = [
            'pending' => 'Menunggu Validasi',
            'diproses' => 'Sedang Diproses',
            'diterima' => 'Diterima',
            'ditolak' => 'Ditolak',
        ];

        return $labels[$status] ?? ucfirst($status);
    }

    public function styles(Worksheet $sheet)
    {
        $lastRow = $this->data->count() + 1;
        $lastColumn = 'O';

        return [
            // Header style
            1 => [
                'font' => [
                    'bold' => true,
                    'color' => ['rgb' => 'FFFFFF'],
                ],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4F46E5'],
                ],
                'alignment' => [
                    'horizontal' => Alignment::HORIZONTAL_CENTER,
                    'vertical' => Alignment::VERTICAL_CENTER,
                ],
            ],
            // All data with borders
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
            // Center align specific columns
            "A2:A{$lastRow}" => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]], // No
            "H2:H{$lastRow}" => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_RIGHT]], // Nominal
            "K2:K{$lastRow}" => ['alignment' => ['horizontal' => Alignment::HORIZONTAL_CENTER]], // Status
        ];
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $event->sheet->getDelegate()->getRowDimension('1')->setRowHeight(25);

                // Set column widths
                $event->sheet->getDelegate()->getColumnDimension('A')->setWidth(5);   // No
                $event->sheet->getDelegate()->getColumnDimension('B')->setWidth(20);  // Kode
                $event->sheet->getDelegate()->getColumnDimension('C')->setWidth(25);  // Nama
                $event->sheet->getDelegate()->getColumnDimension('D')->setWidth(30);  // Email
                $event->sheet->getDelegate()->getColumnDimension('E')->setWidth(20);  // No KK
                $event->sheet->getDelegate()->getColumnDimension('F')->setWidth(20);  // Jenis Iuran
                $event->sheet->getDelegate()->getColumnDimension('G')->setWidth(15);  // Periode
                $event->sheet->getDelegate()->getColumnDimension('H')->setWidth(15);  // Nominal
                $event->sheet->getDelegate()->getColumnDimension('I')->setWidth(15);  // Tgl Bayar
                $event->sheet->getDelegate()->getColumnDimension('J')->setWidth(15);  // Metode
                $event->sheet->getDelegate()->getColumnDimension('K')->setWidth(20);  // Status
                $event->sheet->getDelegate()->getColumnDimension('L')->setWidth(30);  // Catatan
                $event->sheet->getDelegate()->getColumnDimension('M')->setWidth(20);  // Validated By
                $event->sheet->getDelegate()->getColumnDimension('N')->setWidth(20);  // Tgl Validasi
                $event->sheet->getDelegate()->getColumnDimension('O')->setWidth(20);  // Created At
            },
        ];
    }
}

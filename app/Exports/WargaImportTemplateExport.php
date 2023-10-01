<?php

namespace App\Exports;

use App\Enums\StatusDalamKeluarga;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Style\Color;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class WargaImportTemplateExport implements FromArray, WithHeadings, WithStyles, WithColumnWidths, WithTitle
{
    public function array(): array
    {
        return [
            // Contoh data 1 - Kepala Keluarga
            [
                '3201234567890123',      // NIK
                'Budi Santoso',          // Nama Lengkap
                'L',                     // Jenis Kelamin
                'Jakarta',               // Tempat Lahir
                '1990-01-15',           // Tanggal Lahir
                'Islam',                // Agama
                'Menikah',              // Status Pernikahan
                'Karyawan Swasta',      // Pekerjaan
                'S1',                   // Pendidikan
                StatusDalamKeluarga::KEPALA_KELUARGA->value, // Status Dalam Keluarga
                'active',               // Status Warga
                '081234567890',         // No Telp
                'budi.santoso@email.com', // Email
                '3201234567890001',     // No KK
                'Jl. Merdeka No. 123',  // Alamat
                '001',                  // RT
                '002',                  // RW
                'Suka Maju',           // Kelurahan
                'Kemayoran',           // Kecamatan
                'Jakarta Pusat',       // Kota
                'DKI Jakarta',         // Provinsi
                '10620',               // Kode Pos
                '123',                 // No Rumah
                'aktif',               // Status KK
                '',             // Username (optional)
                '',         // Password (optional)
            ],

            // Contoh data 2 - Istri
            [
                '3201234567890124',
                'Siti Aminah',
                'P',
                'Bandung',
                '1992-05-20',
                'Islam',
                'Menikah',
                'Ibu Rumah Tangga',
                'SMA',
                StatusDalamKeluarga::ISTRI->value,
                'active',
                '081234567891',
                'siti.aminah@email.com',
                '3201234567890001',     // No KK sama dengan kepala keluarga
                'Jl. Merdeka No. 123',
                '001',
                '002',
                'Suka Maju',
                'Kemayoran',
                'Jakarta Pusat',
                'DKI Jakarta',
                '10620',
                '123',
                'aktif',
                '',                     // Username kosong
                '',                     // Password kosong
            ],

            // Contoh data 3 - Anak
            [
                '3201234567890125',
                'Ahmad Fauzi',
                'L',
                'Jakarta',
                '2015-08-10',
                'Islam',
                'Belum Menikah',
                'Pelajar',
                'SD',
                StatusDalamKeluarga::ANAK->value,
                'active',
                '',                     // No telp kosong untuk anak
                '',                     // Email kosong untuk anak
                '3201234567890001',     // No KK sama dengan kepala keluarga
                'Jl. Merdeka No. 123',
                '001',
                '002',
                'Suka Maju',
                'Kemayoran',
                'Jakarta Pusat',
                'DKI Jakarta',
                '10620',
                '123',
                'aktif',
                '',                     // Username kosong
                '',                     // Password kosong
            ],
            [
                '3201234567890126',
                'Dewi Lestari',
                'P',
                'Bandung',
                '2018-03-05',
                'Islam',
                'Belum Menikah',
                'Pelajar',
                'TK',
                StatusDalamKeluarga::ANAK->value,
                'active',
                '',                     // No telp kosong untuk anak
                '',                     // Email kosong untuk anak
                '3201234567890001',     // No KK sama dengan kepala keluarga
                'Jl. Merdeka No. 123',
                '001',
                '002',
                'Suka Maju',
                'Kemayoran',
                'Jakarta Pusat',
                'DKI Jakarta',
                '10620',
                '123',
                'aktif',
                '',                     // Username kosong
                '',                     // Password kosong
            ],
        ];
    }

    public function headings(): array
    {
        return [
            'NIK *',
            'Nama Lengkap *',
            'Jenis Kelamin *',
            'Tempat Lahir *',
            'Tanggal Lahir *',
            'Agama *',
            'Status Pernikahan *',
            'Pekerjaan *',
            'Pendidikan *',
            'Status Dalam Keluarga *',
            'Status Warga *',
            'No Telp',
            'Email',
            'No KK *',
            'Alamat *',
            'RT *',
            'RW *',
            'Kelurahan *',
            'Kecamatan *',
            'Kota *',
            'Provinsi *',
            'Kode Pos',
            'No Rumah',
            'Status KK *',
            'Username',
            'Password',
        ];
    }

    public function styles(Worksheet $sheet)
    {
        // Header styles
        $sheet->getStyle('A1:Z1')->applyFromArray([
            'font' => [
                'bold' => true,
                'size' => 11,
                'color' => ['rgb' => 'FFFFFF']
            ],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '1976D2']
            ],
            'alignment' => [
                'horizontal' => 'center',
                'vertical' => 'center'
            ]
        ]);

        // Required fields with different color
        $requiredColumns = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'X'];
        foreach ($requiredColumns as $col) {
            $sheet->getStyle($col . '1')->applyFromArray([
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => 'D32F2F'] // Red for required
                ]
            ]);
        }

        // Data rows styling
        $sheet->getStyle('A2:Z100')->applyFromArray([
            'alignment' => [
                'wrapText' => true,
                'vertical' => 'top'
            ],
            'borders' => [
                'allBorders' => [
                    'borderStyle' => \PhpOffice\PhpSpreadsheet\Style\Border::BORDER_THIN,
                    'color' => ['rgb' => 'CCCCCC']
                ]
            ]
        ]);

        // Freeze first row
        $sheet->freezePane('A2');

        $sheet->getStyle('A102:A110')->applyFromArray([
            'font' => [
                'italic' => true,
                'size' => 9,
                'color' => ['rgb' => '666666']
            ]
        ]);

        return [];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 18,  // NIK
            'B' => 20,  // Nama Lengkap
            'C' => 12,  // Jenis Kelamin
            'D' => 15,  // Tempat Lahir
            'E' => 15,  // Tanggal Lahir
            'F' => 12,  // Agama
            'G' => 15,  // Status Pernikahan
            'H' => 18,  // Pekerjaan
            'I' => 15,  // Pendidikan
            'J' => 18,  // Status Dalam Keluarga
            'K' => 12,  // Status Warga
            'L' => 15,  // No Telp
            'M' => 25,  // Email
            'N' => 18,  // No KK
            'O' => 30,  // Alamat
            'P' => 8,   // RT
            'Q' => 8,   // RW
            'R' => 15,  // Kelurahan
            'S' => 15,  // Kecamatan
            'T' => 15,  // Kota
            'U' => 15,  // Provinsi
            'V' => 10,  // Kode Pos
            'W' => 10,  // No Rumah
            'X' => 12,  // Status KK
            'Y' => 15,  // Username
            'Z' => 15,  // Password
        ];
    }

    public function title(): string
    {
        return 'Template Import Warga';
    }
}

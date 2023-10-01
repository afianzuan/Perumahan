<?php

namespace App\Exports;

use App\Models\Warga;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class WargaExport implements FromQuery, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $filters;

    public function __construct($filters = [])
    {
        $this->filters = $filters;
    }

    public function query()
    {
        $query = Warga::with(['kartuKeluarga', 'user'])
            ->select([
                'id',
                'nik',
                'nama_lengkap',
                'jenis_kelamin',
                'tempat_lahir',
                'tanggal_lahir',
                'agama',
                'status_pernikahan',
                'pekerjaan',
                'pendidikan',
                'status_dalam_keluarga',
                'status_warga',
                'kartu_keluarga_id',
                'no_telp',
                'email',
                'user_id'
            ]);

        // Apply filters
        if (!empty($this->filters['search'])) {
            $search = $this->filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('nama_lengkap', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%")
                    ->orWhereHas('kartuKeluarga', function ($kk) use ($search) {
                        $kk->where('no_kk', 'like', "%{$search}%");
                    });
            });
        }

        if (!empty($this->filters['status_warga'])) {
            $query->where('status_warga', $this->filters['status_warga']);
        }

        if (!empty($this->filters['jenis_kelamin'])) {
            $query->where('jenis_kelamin', $this->filters['jenis_kelamin']);
        }

        if (!empty($this->filters['rt'])) {
            $query->whereHas('kartuKeluarga', function ($q) {
                $q->where('rt', $this->filters['rt']);
            });
        }

        if (!empty($this->filters['rw'])) {
            $query->whereHas('kartuKeluarga', function ($q) {
                $q->where('rw', $this->filters['rw']);
            });
        }

        return $query->orderBy('nama_lengkap');
    }

    public function map($warga): array
    {
        return [
            $warga->nik,
            $warga->nama_lengkap,
            $warga->jenis_kelamin,
            $warga->tempat_lahir,
            $warga->tanggal_lahir ? $warga->tanggal_lahir->format('Y-m-d') : '',
            $warga->agama,
            $warga->status_pernikahan,
            $warga->pekerjaan,
            $warga->pendidikan,
            $warga->status_dalam_keluarga,
            $warga->status_warga,
            $warga->kartuKeluarga->no_kk ?? '',
            $warga->kartuKeluarga->alamat ?? '',
            $warga->no_telp,
            $warga->email,
            $warga->user->name ?? '',
            $warga->user->email ?? '',
            '' // Password tidak boleh di-export
        ];
    }

    public function headings(): array
    {
        return [
            'NIK',
            'Nama Lengkap',
            'Jenis Kelamin (L/P)',
            'Tempat Lahir',
            'Tanggal Lahir (YYYY-MM-DD)',
            'Agama',
            'Status Pernikahan',
            'Pekerjaan',
            'Pendidikan',
            'Status Dalam Keluarga',
            'Status Warga',
            'No. Kartu Keluarga',
            'Alamat KK',
            'No. Telepon',
            'Email',
            'Nama User',
            'Email User',
            'Password User (Kosong untuk keamanan)'
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => [
                    'bold' => true,
                    'size' => 12
                ],
                'fill' => [
                    'fillType' => 'solid',
                    'startColor' => [
                        'rgb' => 'E3F2FD'
                    ]
                ]
            ],
            'A:R' => [
                'alignment' => [
                    'wrapText' => true,
                    'vertical' => 'top'
                ]
            ]
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 18, // NIK
            'B' => 25, // Nama Lengkap
            'C' => 12, // Jenis Kelamin
            'D' => 15, // Tempat Lahir
            'E' => 15, // Tanggal Lahir
            'F' => 12, // Agama
            'G' => 18, // Status Pernikahan
            'H' => 20, // Pekerjaan
            'I' => 15, // Pendidikan
            'J' => 20, // Status Dalam Keluarga
            'K' => 15, // Status Warga
            'L' => 18, // No. KK
            'M' => 30, // Alamat KK
            'N' => 15, // No. Telepon
            'O' => 25, // Email
            'P' => 20, // Nama User
            'Q' => 25, // Email User
            'R' => 25, // Password User
        ];
    }

    public function title(): string
    {
        return 'Data Warga';
    }
}

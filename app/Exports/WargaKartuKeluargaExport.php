<?php

namespace App\Exports;

use App\Models\Warga;
use App\Models\KartuKeluarga;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class WargaKartuKeluargaExport implements FromCollection, WithHeadings, WithMapping, WithStyles, ShouldAutoSize
{
    protected $filters;

    public function __construct(array $filters = [])
    {
        $this->filters = $filters;
    }

    public function collection()
    {
        $query = Warga::with(['kartuKeluarga', 'user'])
            ->orderBy('nama_lengkap');

        // Apply filters
        if (!empty($this->filters['status'])) {
            $query->where('status_warga', $this->filters['status']);
        }

        if (!empty($this->filters['jenis_kelamin'])) {
            $query->where('jenis_kelamin', $this->filters['jenis_kelamin']);
        }

        if (!empty($this->filters['search'])) {
            $search = $this->filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('nama_lengkap', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%")
                    ->orWhere('no_kk', 'like', "%{$search}%");
            });
        }

        return $query->get();
    }

    public function headings(): array
    {
        return [
            // Data Warga
            'NIK',
            'Nama Lengkap',
            'Jenis Kelamin',
            'Tempat Lahir',
            'Tanggal Lahir',
            'Agama',
            'Status Pernikahan',
            'Pekerjaan',
            'Pendidikan',
            'Status Dalam Keluarga',
            'Status Warga',
            'No. Telp',
            'Email',

            // Data Kartu Keluarga
            'No. KK',
            'Kepala Keluarga',
            'NIK Kepala Keluarga',
            'Alamat',
            'RT',
            'RW',
            'Kelurahan',
            'Kecamatan',
            'Kota',
            'Provinsi',
            'Kode Pos',
            'No. Rumah',
            'Status KK',

            // Additional Info
            'Tanggal Registrasi',

            // User Account Creation (Optional)
            'Buat User Login',
            'Username',
            'Password',
        ];
    }

    public function map($warga): array
    {
        $kk = $warga->kartuKeluarga;

        return [
            // Data Warga
            $warga->nik,
            $warga->nama_lengkap,
            $warga->jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan',
            $warga->tempat_lahir,
            $warga->tanggal_lahir ? $warga->tanggal_lahir->format('Y-m-d') : '',
            $warga->agama,
            $warga->status_pernikahan,
            $warga->pekerjaan,
            $warga->pendidikan,
            $warga->status_dalam_keluarga,
            ucfirst(str_replace('_', ' ', $warga->status_warga)),
            $warga->no_telp,
            $warga->email,

            // Data Kartu Keluarga
            $warga->no_kk,
            $kk ? $kk->kepala_keluarga : '',
            $kk ? $kk->kepala_keluarga_nik : '',
            $kk ? $kk->alamat : '',
            $kk ? $kk->rt : '',
            $kk ? $kk->rw : '',
            $kk ? $kk->kelurahan : '',
            $kk ? $kk->kecamatan : '',
            $kk ? $kk->kota : '',
            $kk ? $kk->provinsi : '',
            $kk ? $kk->kode_pos : '',
            $kk ? $kk->no_rumah : '',
            $kk ? ucfirst(str_replace('_', ' ', $kk->status_kk)) : '',

            // Additional Info
            $warga->created_at ? $warga->created_at->format('Y-m-d H:i:s') : '',

            // User Account Creation (Optional)
            '', // Buat User Login (Ya/Tidak)
            '', // Username (kosong untuk auto-generate)
            '', // Password (kosong untuk auto-generate)
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            // Style the first row as header
            1 => [
                'font' => [
                    'bold' => true,
                    'size' => 12,
                ],
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'color' => ['rgb' => 'E2E8F0']
                ],
            ],
        ];
    }
}

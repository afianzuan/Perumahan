<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class KategoriSurat extends Model
{
    use HasFactory;
    protected $table = 'kategori_surat';

    protected $fillable = [
        'nama_kategori',
        'deskripsi',
        'template_surat',
        'is_active',
        'template_fields',
        'template_header',
        'template_body',
        'template_footer',
        'use_official_letterhead',
        'template_type',
        'template_variables',
        'paper_size',
        'orientation',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'use_official_letterhead' => 'boolean',
        'template_fields' => 'array',
        'template_variables' => 'array',
    ];

    // Relationships
    public function pengaduan()
    {
        return $this->hasMany(Pengaduan::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    // Accessors
    public function getStatusLabelAttribute()
    {
        return $this->is_active ? 'Aktif' : 'Tidak Aktif';
    }

    public function getStatusColorAttribute()
    {
        return $this->is_active ? 'green' : 'red';
    }

    public function getCreatedAtFormattedAttribute()
    {
        return $this->created_at ? $this->created_at->format('d M Y H:i') : '';
    }

    public function getUpdatedAtFormattedAttribute()
    {
        return $this->updated_at ? $this->updated_at->format('d M Y H:i') : '';
    }

    public function getDefaultTemplateAttribute()
    {
        if ($this->template_surat) {
            return $this->template_surat;
        }

        // Default templates based on category name
        $defaultTemplates = [
            'surat domisili' => 'Dengan ini menerangkan bahwa yang tersebut namanya di bawah ini adalah benar penduduk di wilayah RT 03/RW 01 Kelurahan Delima, Kecamatan Binawidya, Kota Pekanbaru.

Adapun identitas yang bersangkutan adalah sebagai berikut:

Nama             : [NAMA_LENGKAP]
NIK              : [NIK]
Tempat/Tgl Lahir : [TEMPAT_LAHIR], [TANGGAL_LAHIR]
Jenis Kelamin    : [JENIS_KELAMIN]
Agama            : [AGAMA]
Pekerjaan        : [PEKERJAAN]
Alamat           : [ALAMAT_LENGKAP]

Surat keterangan domisili ini dibuat untuk keperluan [KEPERLUAN] dan berlaku sejak tanggal diterbitkan.',

            'surat izin kegiatan' => 'Dengan ini memberikan izin kepada [NAMA_PEMOHON] untuk melaksanakan kegiatan [JENIS_KEGIATAN] dengan ketentuan sebagai berikut:

Nama Kegiatan    : [NAMA_KEGIATAN]
Waktu            : [WAKTU_KEGIATAN]
Tempat           : [TEMPAT_KEGIATAN]
Peserta          : [JUMLAH_PESERTA] orang

Dengan syarat dan ketentuan:
1. Kegiatan harus dilaksanakan sesuai dengan peraturan yang berlaku
2. Menjaga keamanan, ketertiban, dan kebersihan lingkungan
3. Tidak mengganggu ketenangan warga sekitar
4. Bertanggung jawab atas segala resiko yang timbul

Izin ini berlaku untuk kegiatan tersebut di atas dan akan berakhir setelah kegiatan selesai dilaksanakan.',
        ];

        $categoryLower = strtolower($this->nama_kategori);
        foreach ($defaultTemplates as $key => $template) {
            if (strpos($categoryLower, $key) !== false) {
                return $template;
            }
        }

        return 'Template surat untuk kategori ' . $this->nama_kategori . ' belum tersedia. Silakan hubungi admin untuk menambahkan template.';
    }

    /**
     * Get the official letterhead
     */
    public function getOfficialLetterheadAttribute()
    {
        $letterhead = '
        <div style="display: flex; align-items: center; margin-bottom: 20px; padding: 20px 0;">
            <div style="flex: 0 0 120px; margin-right: 30px;">
                <img src="' . asset('assets/logo.png') . '" alt="Logo Perumahan" style="width: 100px; height: 100px; object-fit: contain;">
            </div>
            <div style="flex: 1; text-align: center;">
                <h1 style="margin: 0; font-size: 24px; font-weight: bold; color: #2c3e50; margin-bottom: 8px;">
                    PERUMAHAN VILLA WISDORO PERMAI
                </h1>
                <p style="margin: 0; font-size: 14px; color: #555; line-height: 1.6;">
                    Jl. Villa Wisdoro Permai, Kelurahan Delima<br>
                    Kecamatan Binawidya, Kota Pekanbaru, Riau 28292<br>
                    Telp: (0761) 123456 | Email: info@villawisdoro.com
                </p>
            </div>
        </div>
        <hr style="border: none; border-top: 3px solid #2c3e50; margin: 0 0 30px 0;">
        ';

        return $letterhead;
    }

    /**
     * Get the available template variables
     */
    public function getAvailableTemplateVariablesAttribute()
    {
        $variables = $this->template_variables ?? [
            'NAMA_LENGKAP' => 'Nama lengkap warga',
            'NIK' => 'Nomor Induk Kependudukan',
            'TEMPAT_LAHIR' => 'Tempat lahir',
            'TANGGAL_LAHIR' => 'Tanggal lahir (format: DD-MM-YYYY)',
            'JENIS_KELAMIN' => 'Jenis kelamin (Laki-laki/Perempuan)',
            'AGAMA' => 'Agama',
            'PEKERJAAN' => 'Pekerjaan',
            'ALAMAT_LENGKAP' => 'Alamat lengkap',
            'KEPERLUAN' => 'Keperluan surat',
            'TANGGAL_SURAT' => 'Tanggal surat (otomatis)',
            'NOMOR_SURAT' => 'Nomor surat',
            'NAMA_KEGIATAN' => 'Nama kegiatan/acara',
            'JENIS_KEGIATAN' => 'Jenis kegiatan',
            'WAKTU_KEGIATAN' => 'Waktu pelaksanaan kegiatan',
            'TEMPAT_KEGIATAN' => 'Tempat pelaksanaan kegiatan',
            'JUMLAH_PESERTA' => 'Jumlah peserta kegiatan',
            'NAMA_PEMOHON' => 'Nama pemohon surat',
            'JABATAN_PEMOHON' => 'Jabatan pemohon (jika ada)',
            'NAMA_ORGANISASI' => 'Nama organisasi/lembaga pemohon',
            'NAMA_PENANDATANGAN' => 'Nama penandatangan surat',
            'JABATAN_PENANDATANGAN' => 'Jabatan penandatangan',
        ];

        return $variables;
    }

    /**
     * Get the default template structure
     */
    public function getDefaultTemplateStructureAttribute()
    {
        return [
            'header' => $this->template_header ?? $this->official_letterhead,
            'body' => $this->template_body ?? $this->default_template,
            'footer' => $this->template_footer ?? $this->getDefaultFooter(),
        ];
    }

    /**
     * Get default footer template
     */
    protected function getDefaultFooter()
    {
        return '
        <div style="text-align: right; margin-top: 30px;">
            <div>Pekanbaru, [TANGGAL_SURAT]</div>
            <div>Ketua RT 03 / RW 01</div>
            <div style="height: 80px;"></div>
            <div style="font-weight: bold; text-decoration: underline;">[NAMA_PENANDATANGAN]</div>
        </div>
        ';
    }
}

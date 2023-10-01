<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Support\Facades\Schema;

class Pengaduan extends Model
{
    use HasFactory;

    /**
     * The table name is explicitly defined here because the migration creates
     * a table named 'pengaduan' (singular) which differs from Laravel's default
     * naming convention of 'pengaduans' (plural).
     */
    protected $table = 'pengaduan';

    protected $fillable = [
        'kode_pengaduan',
        'user_id', // Fixed from warga_id to user_id
        'kategori_surat_id',
        'judul', // Fixed from judul_pengaduan to judul
        'deskripsi', // Fixed from deskripsi_pengaduan to deskripsi
        'lokasi_pengaduan',
        'tanggal_kejadian',
        'nama_fasilitas',
        'prioritas',
        'status_penyelesaian',
        'catatan_admin',
        'file_pendukung',
        'file_surat_pdf',
        'pdf_path',
        'pdf_checksum',
        'pdf_generated_at',
        'tgl_pengaduan',
        'tgl_selesai',
        'verified_at',
        'verified_by',
        'rejected_at',
        'rejected_by',
        'digital_signature',
        'signed_at',
        'signed_by',
        'signature_checksum',
        'signature_metadata',
    ];

    protected $casts = [
        'tgl_pengaduan' => 'date',
        'tgl_selesai' => 'date',
        'tanggal_kejadian' => 'date',
        'verified_at' => 'datetime',
        'rejected_at' => 'datetime',
        'signed_at' => 'datetime',
        'pdf_generated_at' => 'datetime',
        'digital_signature' => 'array',
        'signature_metadata' => 'array',
    ];

    // Relationships - handle both warga_id and user_id structures
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function warga()
    {
        // Try direct relationship first (if warga_id exists)
        if (Schema::hasColumn('pengaduan', 'warga_id')) {
            return $this->belongsTo(Warga::class, 'warga_id');
        }
        // Fallback: go through user relationship since warga has user_id
        return $this->hasOneThrough(
            Warga::class,    // Final model we want
            User::class,     // Intermediate model
            'id',           // Foreign key on users table (user_id in pengaduan)
            'user_id',      // Foreign key on warga table (user_id in warga)
            'user_id',      // Local key on pengaduan table
            'id'            // Local key on users table
        );
    }

    public function kartuKeluarga()
    {
        // Get kartu keluarga through warga relationship
        return $this->hasOneThrough(
            KartuKeluarga::class,   // Final model we want
            Warga::class,           // Through the warga relationship
            'user_id',              // Foreign key on warga table (connects to users via user_id)
            'no_kk',                // Foreign key on kartu_keluarga table
            'user_id',              // Local key on pengaduan table
            'no_kk'                 // Local key on warga table
        );
    }

    public function kategoriSurat()
    {
        return $this->belongsTo(KategoriSurat::class);
    }

    public function verifiedBy()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    public function rejectedBy()
    {
        return $this->belongsTo(User::class, 'rejected_by');
    }

    public function signedBy()
    {
        return $this->belongsTo(User::class, 'signed_by');
    }

    // Scopes
    public function scopeByStatus($query, $status)
    {
        return $query->where('status_penyelesaian', $status);
    }

    public function scopeByPrioritas($query, $prioritas)
    {
        return $query->where('prioritas', $prioritas);
    }

    public function scopePending($query)
    {
        return $query->whereIn('status_penyelesaian', ['diproses', 'dalam_tindak_lanjut']);
    }

    // Accessors
    public function getStatusLabelAttribute()
    {
        $labels = [
            'diajukan' => 'Diajukan',
            'diproses' => 'Diproses',
            'dalam_tindak_lanjut' => 'Dalam Tindak Lanjut',
            'selesai' => 'Selesai',
            'ditolak' => 'Ditolak'
        ];

        return $labels[$this->status_penyelesaian] ?? ucfirst($this->status_penyelesaian);
    }

    public function getPrioritasLabelAttribute()
    {
        $labels = [
            'rendah' => 'Rendah',
            'sedang' => 'Sedang',
            'tinggi' => 'Tinggi',
            'darurat' => 'Darurat'
        ];

        return $labels[$this->prioritas] ?? ucfirst($this->prioritas);
    }

    public function getStatusBadgeAttribute()
    {
        $badges = [
            'diajukan' => ['class' => 'bg-blue-100 text-blue-800', 'text' => 'Diajukan'],
            'diproses' => ['class' => 'bg-yellow-100 text-yellow-800', 'text' => 'Diproses'],
            'dalam_tindak_lanjut' => ['class' => 'bg-orange-100 text-orange-800', 'text' => 'Dalam Tindak Lanjut'],
            'selesai' => ['class' => 'bg-green-100 text-green-800', 'text' => 'Selesai'],
            'ditolak' => ['class' => 'bg-red-100 text-red-800', 'text' => 'Ditolak'],
        ];

        return $badges[$this->status_penyelesaian] ?? $badges['diajukan'];
    }

    public function getPrioritasBadgeAttribute()
    {
        $badges = [
            'rendah' => ['class' => 'bg-gray-100 text-gray-800', 'text' => 'Rendah'],
            'sedang' => ['class' => 'bg-blue-100 text-blue-800', 'text' => 'Sedang'],
            'tinggi' => ['class' => 'bg-orange-100 text-orange-800', 'text' => 'Tinggi'],
            'darurat' => ['class' => 'bg-red-100 text-red-800', 'text' => 'Darurat'],
        ];

        return $badges[$this->prioritas] ?? $badges['sedang'];
    }

    public function getDurasiPenangananAttribute()
    {
        if ($this->status_penyelesaian === 'selesai' && $this->tgl_selesai) {
            return $this->tgl_pengaduan->diffInDays($this->tgl_selesai) . ' hari';
        }

        return optional($this->tgl_pengaduan)->diffInDays(now()) . ' hari (berjalan)';
    }

    public function getLaporanMasukFormattedAttribute()
    {
        return $this->tgl_pengaduan ? $this->tgl_pengaduan->format('d/m/Y') : '';
    }

    // Static Methods
    public static function generateKodePengaduan()
    {
        $prefix = 'PGD';
        $year = date('Y');
        $month = date('m');
        $lastNumber = self::where('kode_pengaduan', 'like', $prefix . $year . $month . '%')
            ->max('kode_pengaduan');

        if ($lastNumber) {
            $number = intval(substr($lastNumber, -4)) + 1;
        } else {
            $number = 1;
        }

        return $prefix . $year . $month . str_pad($number, 4, '0', STR_PAD_LEFT);
    }
}

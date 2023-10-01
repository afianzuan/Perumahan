<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pengaduan', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pengaduan', 20)->unique();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('kategori_surat_id');

            // Main pengaduan fields
            $table->string('judul');
            $table->text('deskripsi');
            $table->string('lokasi_pengaduan')->nullable();
            $table->date('tanggal_kejadian')->nullable();
            $table->string('nama_fasilitas')->nullable();

            // Classification fields
            $table->enum('tipe_pengaduan', ['lingkungan', 'kegiatan', 'administrasi']);
            $table->enum('sub_kategori', [
                'sampah',
                'keamanan',
                'fasilitas',
                'domisili',
                'kelahiran',
                'kematian',
                'izin_acara',
                'peminjaman_tempat'
            ]);
            $table->enum('prioritas', ['rendah', 'sedang', 'tinggi', 'darurat'])->default('sedang');

            // File attachments
            $table->string('file_pendukung')->nullable();
            $table->string('file_surat_pdf')->nullable();

            // Status and workflow
            $table->enum('status_penyelesaian', [
                'diajukan',
                'diproses',
                'dalam_tindak_lanjut',
                'selesai',
                'ditolak'
            ])->default('diajukan');
            $table->text('catatan_admin')->nullable();

            // Important dates
            $table->date('tgl_pengaduan');
            $table->date('tgl_selesai')->nullable();

            // Verification tracking
            $table->timestamp('verified_at')->nullable();
            $table->unsignedBigInteger('verified_by')->nullable();
            $table->timestamp('rejected_at')->nullable();
            $table->unsignedBigInteger('rejected_by')->nullable();

            // PDF management
            $table->string('pdf_path')->nullable();
            $table->string('pdf_checksum')->nullable();
            $table->timestamp('pdf_generated_at')->nullable();

            // Digital signature
            $table->json('digital_signature')->nullable();
            $table->timestamp('signed_at')->nullable();
            $table->unsignedBigInteger('signed_by')->nullable();
            $table->string('signature_checksum')->nullable();
            $table->json('signature_metadata')->nullable();

            $table->timestamps();

            // Foreign key constraints
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('kategori_surat_id')->references('id')->on('kategori_surat')->onDelete('cascade');
            $table->foreign('verified_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('rejected_by')->references('id')->on('users')->onDelete('set null');
            $table->foreign('signed_by')->references('id')->on('users')->onDelete('set null');

            // Indexes for performance
            $table->index(['kode_pengaduan']);
            $table->index(['status_penyelesaian']);
            $table->index(['tipe_pengaduan']);
            $table->index(['tgl_pengaduan']);
            $table->index(['user_id', 'status_penyelesaian']);
            $table->index(['prioritas']);
            $table->index(['created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pengaduan');
    }
};

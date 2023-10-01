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
        Schema::create('pengumuman', function (Blueprint $table) {
            $table->id();
            $table->string('judul');
            $table->text('konten');
            $table->enum('tipe_pengumuman', ['informasi', 'urgent', 'kegiatan', 'keuangan', 'umum', 'rapat', 'keamanan'])->default('informasi');
            $table->enum('target_audience', ['semua', 'kepala_keluarga', 'admin'])->default('semua');
            $table->boolean('is_published')->default(false);
            $table->date('publish_date')->nullable();
            $table->date('expire_date')->nullable();
            $table->string('foto_kegiatan')->nullable();
            $table->boolean('send_telegram')->default(false);
            $table->timestamp('telegram_sent_at')->nullable();
            $table->unsignedBigInteger('created_by');
            $table->timestamps();

            $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
            $table->index(['tipe_pengumuman']);
            $table->index(['is_published']);
            $table->index(['publish_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pengumuman');
    }
};

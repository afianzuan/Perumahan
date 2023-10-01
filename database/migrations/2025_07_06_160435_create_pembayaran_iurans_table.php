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
        Schema::create('pembayaran_iuran', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pembayaran', 20)->unique();
            $table->string('no_kk', 16);
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('jenis_iuran_id');
            $table->decimal('nominal', 15, 2);
            $table->tinyInteger('bulan');
            $table->year('tahun');
            $table->date('tgl_pembayaran');
            $table->string('bukti_pembayaran')->nullable();
            $table->string('metode_pembayaran', 100)->default('tunai');
            $table->string('status_validasi')->default('pending');
            $table->text('catatan_validasi')->nullable();
            $table->unsignedBigInteger('validated_by')->nullable();
            $table->timestamp('validated_at')->nullable();
            $table->timestamps();

            $table->foreign('no_kk')->references('no_kk')->on('kartu_keluarga')->onDelete('cascade');
            $table->foreign('user_id')->references('id')->on('users')->onDelete('cascade');
            $table->foreign('jenis_iuran_id')->references('id')->on('jenis_iuran')->onDelete('cascade');
            $table->foreign('validated_by')->references('id')->on('users')->onDelete('set null');
            $table->index(['kode_pembayaran']);
            $table->index(['bulan', 'tahun']);
            $table->index(['status_validasi']);
            $table->index(['tgl_pembayaran']);
            $table->index(['no_kk', 'bulan', 'tahun']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pembayaran_iuran');
    }
};

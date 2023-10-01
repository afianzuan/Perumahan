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
        Schema::create('keuangan', function (Blueprint $table) {
            $table->id();
            $table->string('kode_transaksi', 20)->unique();
            $table->enum('tipe_transaksi', ['pemasukan', 'pengeluaran']);
            // category relation
            $table->string('kategori', 100);
            $table->text('deskripsi');
            $table->decimal('nominal', 15, 2);
            $table->date('tanggal');
            $table->string('bukti_transaksi')->nullable();
            $table->string('sumber_dana', 100)->nullable();
            $table->unsignedBigInteger('pembayaran_iuran_id')->nullable();
            $table->unsignedBigInteger('created_by');
            $table->timestamps();

            $table->foreign('pembayaran_iuran_id')->references('id')->on('pembayaran_iuran')->onDelete('set null');
            $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');
            $table->index(['kode_transaksi']);
            $table->index(['tipe_transaksi']);
            $table->index(['kategori']);
            $table->index(['tanggal']);
            $table->index(['tanggal', 'tipe_transaksi']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('keuangan');
    }
};

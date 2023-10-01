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
        // Adjust keuangan table: add jenis_iuran_id and drop old kategori
        Schema::table('keuangan', function (Blueprint $table) {
            $table->unsignedBigInteger('jenis_iuran_id')->nullable()->after('tipe_transaksi');
        });
        Schema::table('keuangan', function (Blueprint $table) {
            $table->foreign('jenis_iuran_id')->references('id')->on('jenis_iuran')->onDelete('set null');
            $table->dropColumn('kategori');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('keuangan', function (Blueprint $table) {
            $table->string('kategori', 100)->after('tipe_transaksi');
            $table->dropForeign(['jenis_iuran_id']);
            $table->dropColumn('jenis_iuran_id');
        });
    }
};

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
        Schema::table('pengaduan', function (Blueprint $table) {
            // Modify the enum to add 'dibatalkan' status
            $table->enum('status_penyelesaian', [
                'diajukan',
                'diproses',
                'dalam_tindak_lanjut',
                'selesai',
                'ditolak',
                'dibatalkan'
            ])->default('diajukan')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pengaduan', function (Blueprint $table) {
            // Revert back to original enum without 'dibatalkan'
            $table->enum('status_penyelesaian', [
                'diajukan',
                'diproses',
                'dalam_tindak_lanjut',
                'selesai',
                'ditolak'
            ])->default('diajukan')->change();
        });
    }
};

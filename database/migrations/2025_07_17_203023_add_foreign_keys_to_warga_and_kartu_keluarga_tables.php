<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // The warga.no_kk foreign key already exists, so we only need to add
        // the foreign key constraint for kartu_keluarga.kepala_keluarga_nik -> warga.nik

        // First, make kepala_keluarga_nik nullable if it isn't already
        Schema::table('kartu_keluarga', function (Blueprint $table) {
            $table->string('kepala_keluarga_nik', 16)->nullable()->change();
        });

        // Then, ensure all existing kepala_keluarga_nik values are valid
        DB::statement('
            UPDATE kartu_keluarga
            SET kepala_keluarga_nik = NULL
            WHERE kepala_keluarga_nik NOT IN (SELECT nik FROM warga)
        ');

        Schema::table('kartu_keluarga', function (Blueprint $table) {
            $table->foreign('kepala_keluarga_nik')
                ->references('nik')
                ->on('warga')
                ->onDelete('set null')
                ->onUpdate('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('kartu_keluarga', function (Blueprint $table) {
            $table->dropForeign(['kepala_keluarga_nik']);
            $table->string('kepala_keluarga_nik', 16)->nullable(false)->change();
        });
    }
};

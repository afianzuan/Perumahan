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
        Schema::table('kartu_keluarga', function (Blueprint $table) {
            $table->string('nama_kepala_keluarga', 100)->nullable()->after('kepala_keluarga_nik');
            $table->string('nama_istri', 100)->nullable()->after('nama_kepala_keluarga');
            $table->text('nama_anak')->nullable()->after('nama_istri')->comment('Nama anak-anak dipisahkan dengan koma');
            $table->string('blok_rumah', 20)->nullable()->after('no_rumah');
            $table->string('status_rumah', 50)->nullable()->after('blok_rumah');
            $table->json('plat_kendaraan')->nullable()->after('status_rumah')->comment('Array plat kendaraan dalam JSON');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('kartu_keluarga', function (Blueprint $table) {
            $table->dropColumn([
                'nama_kepala_keluarga',
                'nama_istri',
                'nama_anak',
                'blok_rumah',
                'status_rumah',
                'plat_kendaraan'
            ]);
        });
    }
};

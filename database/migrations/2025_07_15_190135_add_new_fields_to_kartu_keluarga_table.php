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
            // Cek jika kolom belum ada baru tambahkan
            if (!Schema::hasColumn('kartu_keluarga', 'nama_kepala_keluarga')) {
                $table->string('nama_kepala_keluarga', 100)->nullable()->after('alamat');
            }
            if (!Schema::hasColumn('kartu_keluarga', 'nama_istri')) {
                $table->string('nama_istri', 100)->nullable()->after('nama_kepala_keluarga');
            }
            if (!Schema::hasColumn('kartu_keluarga', 'nama_anak')) {
                $table->text('nama_anak')->nullable()->after('nama_istri')->comment('Nama anak-anak dipisahkan dengan koma');
            }
            if (!Schema::hasColumn('kartu_keluarga', 'blok_rumah')) {
                $table->string('blok_rumah', 20)->nullable()->after('alamat');
            }
            if (!Schema::hasColumn('kartu_keluarga', 'status_rumah')) {
                $table->string('status_rumah', 50)->nullable()->after('blok_rumah');
            }
            if (!Schema::hasColumn('kartu_keluarga', 'plat_kendaraan')) {
                $table->json('plat_kendaraan')->nullable()->after('status_rumah')->comment('Array plat kendaraan dalam JSON');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('kartu_keluarga', function (Blueprint $table) {
            $columns = ['nama_kepala_keluarga', 'nama_istri', 'nama_anak', 'blok_rumah', 'status_rumah', 'plat_kendaraan'];
            foreach ($columns as $column) {
                if (Schema::hasColumn('kartu_keluarga', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};

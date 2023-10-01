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
        Schema::create('warga', function (Blueprint $table) {
            $table->id();
            $table->string('nik', 16)->unique();
            $table->string('no_kk', 16)
                ->nullable();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('nama_lengkap');
            $table->string('jenis_kelamin', 10)->nullable();
            $table->string('tempat_lahir', 100)->nullable();
            $table->date('tanggal_lahir')->nullable();
            $table->string('agama', 50)->nullable();
            $table->string('status_pernikahan', 50)->default('Menikah');
            $table->string('pekerjaan', 100)->nullable();
            $table->string('pendidikan', 100)->nullable();
            $table->string('status_dalam_keluarga', 50);
            $table->string('status_warga', 20)->default('aktif');
            $table->date('tgl_pindah')->nullable();
            $table->date('tgl_meninggal')->nullable();
            $table->string('no_telp', 20)->nullable();
            $table->string('email')->nullable();
            $table->string('foto_profil')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            $table->index(['nama_lengkap']);
            $table->index(['status_warga']);
            $table->index(['jenis_kelamin']);
            $table->index(['no_kk', 'status_warga']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('warga');
    }
};

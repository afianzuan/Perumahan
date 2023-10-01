<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        // Add fulltext search indexes
        DB::statement('ALTER TABLE warga ADD FULLTEXT(nama_lengkap)');
        DB::statement('ALTER TABLE pengaduan ADD FULLTEXT(judul, deskripsi)');
        DB::statement('ALTER TABLE pengumuman ADD FULLTEXT(judul, konten)');
    }

    public function down()
    {
        // Remove fulltext indexes dengan try-catch untuk menghindari error jika index tidak ada
        try {
            DB::statement('ALTER TABLE warga DROP INDEX nama_lengkap');
        } catch (\Exception $e) {
            // Index might not exist
        }

        try {
            DB::statement('ALTER TABLE pengaduan DROP INDEX judul');
        } catch (\Exception $e) {
            // Index might not exist
        }

        try {
            DB::statement('ALTER TABLE pengumuman DROP INDEX judul');
        } catch (\Exception $e) {
            // Index might not exist
        }
    }
};

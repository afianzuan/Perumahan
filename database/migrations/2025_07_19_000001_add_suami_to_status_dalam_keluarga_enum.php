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
        // Add 'Suami' to the status_dalam_keluarga enum
        DB::statement("ALTER TABLE warga MODIFY COLUMN status_dalam_keluarga ENUM(
            'Kepala Keluarga',
            'Istri',
            'Suami',
            'Anak',
            'Menantu',
            'Cucu',
            'Orang Tua',
            'Mertua',
            'Famili Lain',
            'Pembantu',
            'Lainnya'
        ) NOT NULL");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revert back to original enum without 'Suami'
        DB::statement("ALTER TABLE warga MODIFY COLUMN status_dalam_keluarga ENUM(
            'Kepala Keluarga',
            'Istri',
            'Anak',
            'Menantu',
            'Cucu',
            'Orang Tua',
            'Mertua',
            'Famili Lain',
            'Pembantu',
            'Lainnya'
        ) NOT NULL");
    }
};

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
        Schema::table('pembayaran_iuran', function (Blueprint $table) {
            $table->string('periode_pembayaran', 7)->nullable()->after('tahun'); // Format: 2025-01
            $table->index('periode_pembayaran');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pembayaran_iuran', function (Blueprint $table) {
            $table->dropIndex(['periode_pembayaran']);
            $table->dropColumn('periode_pembayaran');
        });
    }
};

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
            $table->unsignedBigInteger('keuangan_id')->nullable()->after('validated_at');
            $table->foreign('keuangan_id')->references('id')->on('keuangan')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('pembayaran_iuran', function (Blueprint $table) {
            $table->dropForeign(['keuangan_id']);
            $table->dropColumn('keuangan_id');
        });
    }
};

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
        Schema::table('warga', function (Blueprint $table) {
            // Update status_warga column to include pending status
            $table->string('status_warga')->default('pending')->change();

            // Add approval related columns
            $table->timestamp('verified_at')->nullable()->after('status_warga');
            $table->unsignedBigInteger('verified_by')->nullable()->after('verified_at');
            $table->text('verification_notes')->nullable()->after('verified_by');

            // Add foreign key for verified_by (admin user)
            $table->foreign('verified_by')->references('id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('warga', function (Blueprint $table) {
            // Drop foreign key and columns
            $table->dropForeign(['verified_by']);
            $table->dropColumn(['verified_at', 'verified_by', 'verification_notes']);

            // Revert status_warga default
            $table->string('status_warga')->default('aktif')->change();
        });
    }
};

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
        Schema::create('billing_cycles', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // e.g., "Januari 2025"
            $table->integer('month'); // 1-12
            $table->integer('year'); // 2025
            $table->date('billing_date'); // Tanggal generate tagihan
            $table->date('due_date'); // Tanggal jatuh tempo
            $table->enum('status', ['draft', 'active', 'closed'])->default('draft');
            $table->text('description')->nullable();
            $table->decimal('total_amount', 15, 2)->default(0); // Total tagihan periode ini
            $table->integer('total_residents')->default(0); // Total warga yang ditagih
            $table->integer('paid_count')->default(0); // Jumlah yang sudah bayar
            $table->integer('pending_count')->default(0); // Jumlah yang belum bayar
            $table->timestamps();

            // Indexes
            $table->unique(['month', 'year']);
            $table->index(['status', 'due_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('billing_cycles');
    }
};

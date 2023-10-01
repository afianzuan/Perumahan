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
        Schema::create('jenis_iuran', function (Blueprint $table) {
            $table->id();
            $table->string('nama_iuran', 100);
            $table->text('deskripsi')->nullable();
            $table->decimal('nominal_per_kk', 15, 2)->default(0);
            $table->enum('periode', ['bulanan', 'tahunan', 'sekali'])->default('bulanan');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['nama_iuran']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jenis_iuran');
    }
};

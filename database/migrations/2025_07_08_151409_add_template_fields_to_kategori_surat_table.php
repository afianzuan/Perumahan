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
        Schema::table('kategori_surat', function (Blueprint $table) {
            $table->json('template_fields')->nullable()->comment('JSON fields for dynamic template');
            $table->text('template_header')->nullable()->comment('Custom header template');
            $table->text('template_body')->nullable()->comment('Custom body template');
            $table->text('template_footer')->nullable()->comment('Custom footer template');
            $table->boolean('use_official_letterhead')->default(true)->comment('Use official letterhead');
            $table->string('template_type')->default('official')->comment('Template type: official, custom');
            $table->json('template_variables')->nullable()->comment('Available template variables');
            $table->string('paper_size')->default('A4')->comment('Paper size for PDF');
            $table->string('orientation')->default('portrait')->comment('Page orientation');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('kategori_surat', function (Blueprint $table) {
            $table->dropColumn([
                'template_fields',
                'template_header',
                'template_body',
                'template_footer',
                'use_official_letterhead',
                'template_type',
                'template_variables',
                'paper_size',
                'orientation'
            ]);
        });
    }
};

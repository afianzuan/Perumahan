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
        Schema::create('page_sections', function (Blueprint $table) {
            $table->id();
            $table->string('page_type')->default('landing'); // landing, about, etc
            $table->string('section_id')->unique(); // unique identifier for section
            $table->string('component_type'); // hero, text, image, video, map, slider, etc
            $table->json('content'); // component configuration and content
            $table->json('styles')->nullable(); // custom styles (classes, colors, spacing)
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_visible')->default(true);
            $table->json('responsive_settings')->nullable(); // mobile, tablet, desktop settings
            $table->json('animation_settings')->nullable(); // animation configs
            $table->timestamps();

            $table->index(['page_type', 'is_active', 'sort_order']);
            $table->index(['section_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('page_sections');
    }
};

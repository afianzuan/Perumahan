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
        Schema::table('telegram_log', function (Blueprint $table) {
            $table->enum('message_type', ['text', 'photo', 'document', 'notification', 'connection'])->change();
            $table->string('chat_id')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('telegram_log', function (Blueprint $table) {
            $table->enum('message_type', ['text', 'photo', 'document', 'notification'])->change();
            $table->string('chat_id')->nullable()->change();
        });
    }
};

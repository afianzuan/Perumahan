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
        Schema::create('telegram_log', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('chat_id');
            $table->enum('message_type', ['text', 'photo', 'document', 'notification']);
            $table->text('message_content');
            $table->string('telegram_message_id')->nullable();
            $table->enum('status', ['sent', 'failed', 'delivered'])->default('sent');
            $table->text('error_message')->nullable();
            $table->unsignedBigInteger('pengumuman_id')->nullable();
            $table->timestamps();

            $table->foreign('user_id')->references('id')->on('users')->onDelete('set null');
            $table->foreign('pengumuman_id')->references('id')->on('pengumuman')->onDelete('set null');
            $table->index(['chat_id']);
            $table->index(['message_type']);
            $table->index(['status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('telegram_log');
    }
};

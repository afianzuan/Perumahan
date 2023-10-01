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
        // Convert all users with role 'pengurus' to 'admin'
        DB::table('users')
            ->where('role', 'pengurus')
            ->update(['role' => 'admin']);

        // Update the enum constraint to remove 'pengurus'
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'warga') NOT NULL DEFAULT 'warga'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Restore the enum constraint with 'pengurus'
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'pengurus', 'warga') NOT NULL DEFAULT 'warga'");

        // Note: We don't convert admin back to pengurus as it's not deterministic
        // which admins were originally pengurus
    }
};

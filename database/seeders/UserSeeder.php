<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create Admin User
        $admin = User::create([
            'name' => 'Administrator',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Create Warga User untuk testing
        $warga = User::create([
            'name' => 'John Doe',
            'email' => 'warga@test.com',
            'password' => Hash::make('password'),
            'role' => 'warga',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);

        // Create Warga User 2 untuk testing
        $warga2 = User::create([
            'name' => 'Jane Smith',
            'email' => 'warga2@test.com',
            'password' => Hash::make('password'),
            'role' => 'warga',
            'is_active' => true,
            'email_verified_at' => now(),
        ]);
    }
}

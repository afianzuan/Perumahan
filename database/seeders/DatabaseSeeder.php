<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            JenisIuranSeeder::class,
            KategoriSuratSeeder::class,
            SistemConfigSeeder::class,
            UserSeeder::class,
            LandingPageSectionsSeeder::class,
            LandingPageContentSeeder::class,
        ]);
    }
}

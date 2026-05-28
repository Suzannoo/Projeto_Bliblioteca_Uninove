<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name'       => 'Admin',
                'password'   => 'admin',
                'role'       => 'admin',
                'consent_at' => now(),
            ]
        );

        User::factory()->librarian()->count(3)->create();
        User::factory()->reader()->withCpf()->count(20)->create();
    }
}

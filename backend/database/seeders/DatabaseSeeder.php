<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Ordem importa: categorias → livros → usuários → empréstimos
        $this->call([
            UserSeeder::class,
            CategorySeeder::class,
            BookSeeder::class,
            LoanSeeder::class,
        ]);
    }
}

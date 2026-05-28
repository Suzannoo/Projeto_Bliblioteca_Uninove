<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\Category;
use Illuminate\Database\Seeder;

class BookSeeder extends Seeder
{
    public function run(): void
    {
        $categories = Category::all();
        if ($categories->isEmpty()) {
            return;
        }

        Book::factory()
            ->count(20)
            ->sequence(fn ($seq) => ['category_id' => $categories->random()->id])
            ->create();
    }
}

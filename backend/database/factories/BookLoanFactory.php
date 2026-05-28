<?php

namespace Database\Factories;

use App\Models\Book;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class BookLoanFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id'     => User::factory()->reader(),
            'book_id'     => Book::factory(),
            'borrowed_at' => now()->subDays(rand(1, 20)),
            'due_date'    => now()->addDays(14)->toDateString(),
            'returned_at' => null,
        ];
    }

    public function active(): static
    {
        return $this->state([
            'borrowed_at' => now()->subDays(3),
            'due_date'    => now()->addDays(11)->toDateString(),
            'returned_at' => null,
        ]);
    }

    public function overdue(): static
    {
        return $this->state([
            'borrowed_at' => now()->subDays(20),
            'due_date'    => now()->subDays(6)->toDateString(),
            'returned_at' => null,
        ]);
    }

    public function returned(): static
    {
        return $this->state([
            'borrowed_at' => now()->subDays(15),
            'due_date'    => now()->subDays(1)->toDateString(),
            'returned_at' => now()->subDays(2),
        ]);
    }
}

<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

class BookFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title'       => fake()->unique()->sentence(3),
            'author'      => fake()->name(),
            'quantity'    => fake()->numberBetween(0, 10),
            'category_id' => Category::factory(),
        ];
    }

    public function outOfStock(): static
    {
        return $this->state(['quantity' => 0]);
    }
}

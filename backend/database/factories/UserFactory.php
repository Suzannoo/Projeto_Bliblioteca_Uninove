<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class UserFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name'       => fake()->name(),
            'email'      => fake()->unique()->safeEmail(),
            'password'   => 'password',
            'role'       => 'leitor',
            'cpf'        => null,
            'phone'      => fake()->numerify('###########'),
            'consent_at' => now(),
        ];
    }

    public function admin(): static
    {
        return $this->state(['role' => 'admin']);
    }

    public function librarian(): static
    {
        return $this->state(['role' => 'bibliotecario']);
    }

    public function reader(): static
    {
        return $this->state(['role' => 'leitor']);
    }

    public function withCpf(): static
    {
        return $this->state(fn () => [
            'cpf' => str_pad((string) random_int(10000000000, 99999999999), 11, '0', STR_PAD_LEFT),
        ]);
    }
}

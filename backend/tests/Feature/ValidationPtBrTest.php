<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Tests\TestCase;

class ValidationPtBrTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ThrottleRequests::class);
    }

    private function admin(): User { return User::factory()->admin()->create(); }

    public function test_required_validation_in_portuguese(): void
    {
        $res = $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/users', [])
            ->assertStatus(422);

        $errors = $res->json('errors');
        $this->assertStringContainsString('obrigatório', $errors['name'][0]);
        $this->assertStringContainsString('obrigatório', $errors['email'][0]);
    }

    public function test_email_validation_in_portuguese(): void
    {
        $res = $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/users', ['name' => 'Test', 'email' => 'nao-e-email', 'password' => 'senha123', 'role' => 'leitor'])
            ->assertStatus(422);

        $errors = $res->json('errors');
        $this->assertStringContainsString('e-mail', strtolower($errors['email'][0]));
    }

    public function test_leitor_without_password_is_created(): void
    {
        $res = $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/users', [
                'name'  => 'Leitor Sem Senha',
                'email' => 'leitor_sem_senha@test.com',
                'role'  => 'leitor',
            ])
            ->assertStatus(201);

        $this->assertEquals('leitor', $res->json('data.role'));
    }

    public function test_non_leitor_without_password_returns_422(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/users', [
                'name'  => 'Admin Sem Senha',
                'email' => 'admin_sem_senha@test.com',
                'role'  => 'admin',
            ])
            ->assertStatus(422);
    }
}

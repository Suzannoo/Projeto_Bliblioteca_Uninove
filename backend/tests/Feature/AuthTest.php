<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Routing\Middleware\ThrottleRequests;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use DatabaseTransactions;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ThrottleRequests::class);
    }

    public function test_login_with_valid_credentials_returns_token(): void
    {
        $user = User::factory()->admin()->create(['password' => 'secret123']);

        $this->postJson('/api/auth/login', [
            'email'    => $user->email,
            'password' => 'secret123',
        ])->assertStatus(200)
          ->assertJsonStructure(['data' => ['token', 'user' => ['id', 'name', 'email', 'role']]]);
    }

    public function test_login_with_invalid_credentials_returns_401(): void
    {
        User::factory()->create(['email' => 'x@test.com', 'password' => 'correct']);

        $this->postJson('/api/auth/login', ['email' => 'x@test.com', 'password' => 'wrong'])
            ->assertStatus(401)
            ->assertJsonPath('status', 401);
    }

    public function test_logout_revokes_token(): void
    {
        $user  = User::factory()->admin()->create();
        $token = $user->createToken('spa')->plainTextToken;

        $this->withToken($token)->postJson('/api/auth/logout')->assertStatus(204);

        $tokenHash = hash('sha256', explode('|', $token)[1] ?? $token);
        $this->assertDatabaseMissing('personal_access_tokens', ['token' => $tokenHash]);
    }

    public function test_me_returns_authenticated_user(): void
    {
        $user  = User::factory()->admin()->create();
        $token = $user->createToken('spa')->plainTextToken;

        $this->withToken($token)->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('data.id', $user->id);
    }

    public function test_reader_cannot_login(): void
    {
        $reader = User::factory()->reader()->create(['password' => 'senha123']);

        $this->postJson('/api/auth/login', [
            'email'    => $reader->email,
            'password' => 'senha123',
        ])->assertStatus(403)->assertJsonPath('status', 403);
    }

    public function test_protected_route_without_token_returns_401(): void
    {
        $this->getJson('/api/v1/users')->assertStatus(401);
    }
}

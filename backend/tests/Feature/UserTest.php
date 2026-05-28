<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class UserTest extends TestCase
{
    use DatabaseTransactions;

    private function actingAsAdmin(): User
    {
        return User::factory()->admin()->create();
    }

    private function actingAsLibrarian(): User
    {
        return User::factory()->librarian()->create();
    }

    // --- index ---

    public function test_admin_can_list_all_users(): void
    {
        $admin = $this->actingAsAdmin();
        User::factory()->reader()->count(5)->create();

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/v1/users')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta' => ['pagination']]);
    }

    public function test_librarian_can_list_users(): void
    {
        $lib = $this->actingAsLibrarian();

        $this->actingAs($lib, 'sanctum')
            ->getJson('/api/v1/users')
            ->assertStatus(200);
    }

    // --- store ---

    public function test_admin_can_create_user_with_any_role(): void
    {
        $admin = $this->actingAsAdmin();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/users', [
                'name'     => 'Novo Bibl',
                'email'    => 'bibl@test.com',
                'password' => 'senha1234',
                'role'     => 'bibliotecario',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.role', 'bibliotecario');
    }

    public function test_librarian_can_only_create_reader(): void
    {
        $lib = $this->actingAsLibrarian();

        $this->actingAs($lib, 'sanctum')
            ->postJson('/api/v1/users', [
                'name'     => 'Leitor',
                'email'    => 'l@test.com',
                'password' => 'senha1234',
                'role'     => 'leitor',
            ])
            ->assertStatus(201);
    }

    public function test_librarian_cannot_create_admin(): void
    {
        $lib = $this->actingAsLibrarian();

        $this->actingAs($lib, 'sanctum')
            ->postJson('/api/v1/users', [
                'name'     => 'Hacker',
                'email'    => 'h@test.com',
                'password' => 'senha1234',
                'role'     => 'admin',
            ])
            ->assertStatus(422);
    }

    // --- destroy ---

    public function test_admin_can_soft_delete_and_anonymize_user(): void
    {
        $admin  = $this->actingAsAdmin();
        $target = User::factory()->reader()->create();

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/users/{$target->id}")
            ->assertStatus(204);

        $this->assertSoftDeleted('users', ['id' => $target->id]);

        $anon = User::withTrashed()->find($target->id);
        $this->assertEquals('Usuário Removido', $anon->name);
        $this->assertNull($anon->cpf);
        $this->assertNull($anon->phone);
    }

    public function test_admin_cannot_delete_self(): void
    {
        $admin = $this->actingAsAdmin();

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/users/{$admin->id}")
            ->assertStatus(403);
    }

    public function test_librarian_cannot_delete_user(): void
    {
        $lib    = $this->actingAsLibrarian();
        $reader = User::factory()->reader()->create();

        $this->actingAs($lib, 'sanctum')
            ->deleteJson("/api/v1/users/{$reader->id}")
            ->assertStatus(403);
    }

    // --- update ---

    public function test_admin_can_update_any_user(): void
    {
        $admin  = $this->actingAsAdmin();
        $target = User::factory()->reader()->create();

        $this->actingAs($admin, 'sanctum')
            ->putJson("/api/v1/users/{$target->id}", ['name' => 'Updated Name', 'role' => 'bibliotecario'])
            ->assertStatus(200)
            ->assertJsonPath('data.role', 'bibliotecario');
    }

    public function test_librarian_cannot_change_role(): void
    {
        $lib    = $this->actingAsLibrarian();
        $reader = User::factory()->reader()->create();

        $this->actingAs($lib, 'sanctum')
            ->putJson("/api/v1/users/{$reader->id}", ['name' => 'New Name', 'role' => 'admin'])
            ->assertStatus(200)
            ->assertJsonPath('data.role', 'leitor');
    }

    // --- validation ---

    public function test_duplicate_email_returns_422(): void
    {
        $admin = $this->actingAsAdmin();
        User::factory()->create(['email' => 'dup@test.com']);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/users', [
                'name'     => 'Dup',
                'email'    => 'dup@test.com',
                'password' => 'senha1234',
                'role'     => 'leitor',
            ])
            ->assertStatus(422);
    }
}

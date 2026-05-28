<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class CategoryTest extends TestCase
{
    use DatabaseTransactions;

    private function admin(): User  { return User::factory()->admin()->create(); }
    private function librarian(): User { return User::factory()->librarian()->create(); }

    public function test_admin_lists_categories(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/categories')
            ->assertStatus(200)
            ->assertJsonStructure(['data']);
    }

    public function test_librarian_can_create_category(): void
    {
        $name = 'Categoria Teste ' . uniqid();
        $this->actingAs($this->librarian(), 'sanctum')
            ->postJson('/api/v1/categories', ['name' => $name])
            ->assertStatus(201)
            ->assertJsonPath('data.name', $name);
    }

    public function test_duplicate_name_returns_422(): void
    {
        Category::factory()->create(['name' => 'Ficção']);
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/categories', ['name' => 'Ficção'])
            ->assertStatus(422);
    }

    public function test_admin_updates_category(): void
    {
        $cat = Category::factory()->create(['name' => 'Velho']);
        $this->actingAs($this->admin(), 'sanctum')
            ->putJson("/api/v1/categories/{$cat->id}", ['name' => 'Novo'])
            ->assertStatus(200)
            ->assertJsonPath('data.name', 'Novo');
    }

    public function test_delete_category_without_books(): void
    {
        $cat = Category::factory()->create();
        $this->actingAs($this->admin(), 'sanctum')
            ->deleteJson("/api/v1/categories/{$cat->id}")
            ->assertStatus(204);
        $this->assertSoftDeleted('categories', ['id' => $cat->id]);
    }

    public function test_delete_category_with_active_books_returns_422(): void
    {
        $cat  = Category::factory()->create();
        Book::factory()->create(['category_id' => $cat->id]);

        $this->actingAs($this->admin(), 'sanctum')
            ->deleteJson("/api/v1/categories/{$cat->id}")
            ->assertStatus(422);
    }
}

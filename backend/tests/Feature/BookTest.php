<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class BookTest extends TestCase
{
    use DatabaseTransactions;

    private function admin(): User     { return User::factory()->admin()->create(); }
    private function librarian(): User { return User::factory()->librarian()->create(); }
    private function category(): Category { return Category::factory()->create(); }

    public function test_admin_lists_books_paginated(): void
    {
        Book::factory()->count(5)->for($this->category())->create();
        $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/books')
            ->assertStatus(200)
            ->assertJsonStructure(['data', 'meta' => ['pagination']]);
    }

    public function test_librarian_creates_book(): void
    {
        $cat = $this->category();
        $this->actingAs($this->librarian(), 'sanctum')
            ->postJson('/api/v1/books', [
                'title'       => 'Dom Quixote',
                'author'      => 'Cervantes',
                'quantity'    => 3,
                'category_id' => $cat->id,
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.title', 'Dom Quixote');
    }

    public function test_quantity_zero_is_allowed(): void
    {
        $cat = $this->category();
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/books', ['title' => 'Livro Z', 'author' => 'Autor', 'quantity' => 0, 'category_id' => $cat->id])
            ->assertStatus(201)
            ->assertJsonPath('data.quantity', 0);
    }

    public function test_negative_quantity_returns_422(): void
    {
        $cat = $this->category();
        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/books', ['title' => 'X', 'author' => 'Y', 'quantity' => -1, 'category_id' => $cat->id])
            ->assertStatus(422);
    }

    public function test_duplicate_title_author_returns_422(): void
    {
        $cat = $this->category();
        Book::factory()->create(['title' => 'Dup', 'author' => 'Auth', 'category_id' => $cat->id]);

        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/books', ['title' => 'Dup', 'author' => 'Auth', 'quantity' => 1, 'category_id' => $cat->id])
            ->assertStatus(422);
    }

    public function test_soft_delete_book(): void
    {
        $book = Book::factory()->for($this->category())->create();
        $this->actingAs($this->admin(), 'sanctum')
            ->deleteJson("/api/v1/books/{$book->id}")
            ->assertStatus(204);
        $this->assertSoftDeleted('books', ['id' => $book->id]);

        $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/books')
            ->assertJsonMissing(['id' => $book->id]);
    }

    public function test_filter_by_category(): void
    {
        $cat1 = $this->category();
        $cat2 = Category::factory()->create();
        Book::factory()->create(['title' => 'Book A', 'author' => 'A1', 'category_id' => $cat1->id, 'quantity' => 1]);
        Book::factory()->create(['title' => 'Book B', 'author' => 'B1', 'category_id' => $cat2->id, 'quantity' => 1]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson("/api/v1/books?category_id={$cat1->id}")
            ->assertStatus(200);

        $this->assertCount(1, $res->json('data'));
        $this->assertEquals('Book A', $res->json('data.0.title'));
    }

    public function test_search_by_title(): void
    {
        $cat = $this->category();
        Book::factory()->create(['title' => 'Senhor dos Anéis', 'author' => 'Tolkien', 'category_id' => $cat->id, 'quantity' => 1]);
        Book::factory()->create(['title' => 'Harry Potter',     'author' => 'Rowling',  'category_id' => $cat->id, 'quantity' => 1]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/books?search=tolkien')
            ->assertStatus(200);

        $this->assertCount(1, $res->json('data'));
        $this->assertEquals('Senhor dos Anéis', $res->json('data.0.title'));
    }

    public function test_admin_updates_book(): void
    {
        $book = Book::factory()->for($this->category())->create(['quantity' => 1]);
        $this->actingAs($this->admin(), 'sanctum')
            ->putJson("/api/v1/books/{$book->id}", ['quantity' => 5])
            ->assertStatus(200)
            ->assertJsonPath('data.quantity', 5);
    }
}

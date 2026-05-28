<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\BookLoan;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class ExportTest extends TestCase
{
    use DatabaseTransactions;

    private function admin(): User { return User::factory()->admin()->create(); }

    private function book(): Book
    {
        return Book::factory()->for(Category::factory()->create())->create(['quantity' => 3]);
    }

    public function test_export_returns_csv_content_type(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->get('/api/v1/reports/loans/export')
            ->assertStatus(200)
            ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
    }

    public function test_export_contains_header_row(): void
    {
        $res = $this->actingAs($this->admin(), 'sanctum')
            ->get('/api/v1/reports/loans/export');

        $content = $res->streamedContent();
        $this->assertStringContainsString('Leitor', $content);
        $this->assertStringContainsString('Livro', $content);
        $this->assertStringContainsString('Status', $content);
    }

    public function test_export_includes_loan_data(): void
    {
        $reader = User::factory()->reader()->create(['name' => 'Leitor Export Test']);
        $book   = $this->book();
        BookLoan::factory()->returned()->create(['user_id' => $reader->id, 'book_id' => $book->id]);

        $content = $this->actingAs($this->admin(), 'sanctum')
            ->get('/api/v1/reports/loans/export')
            ->streamedContent();

        $this->assertStringContainsString('Leitor Export Test', $content);
    }

    public function test_export_filters_by_status(): void
    {
        $reader  = User::factory()->reader()->create();
        $book1   = $this->book();
        $book2   = $this->book();

        BookLoan::factory()->active()->create(['user_id' => $reader->id, 'book_id' => $book1->id]);
        BookLoan::factory()->overdue()->create(['user_id' => $reader->id, 'book_id' => $book2->id]);

        $content = $this->actingAs($this->admin(), 'sanctum')
            ->get('/api/v1/reports/loans/export?status=overdue')
            ->streamedContent();

        $lines = array_filter(explode("\n", $content));
        // header + BOM + at least 1 data line with 'Em atraso'
        $this->assertStringContainsString('Em atraso', $content);
        $this->assertStringNotContainsString('Ativo', str_replace('Status', '', $content));
    }

    public function test_unauthenticated_cannot_export(): void
    {
        $this->getJson('/api/v1/reports/loans/export')->assertStatus(401);
    }
}

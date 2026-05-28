<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\BookLoan;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class ReportTest extends TestCase
{
    use DatabaseTransactions;

    private function admin(): User { return User::factory()->admin()->create(); }

    private function book(int $qty = 3): Book
    {
        return Book::factory()->for(Category::factory()->create())->create(['quantity' => $qty]);
    }

    public function test_dashboard_returns_expected_structure(): void
    {
        $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/reports/dashboard')
            ->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'cards' => ['total_books_quantity', 'total_readers', 'active_loans', 'overdue_loans'],
                    'loans_by_month',
                    'top_books',
                    'overdue_readers',
                ],
            ]);
    }

    public function test_cards_active_loans_count_correctly(): void
    {
        $reader = User::factory()->reader()->create();
        $book1  = $this->book();
        $book2  = $this->book();

        BookLoan::factory()->active()->create(['user_id' => $reader->id, 'book_id' => $book1->id]);
        BookLoan::factory()->overdue()->create(['user_id' => $reader->id, 'book_id' => $book2->id]);
        BookLoan::factory()->returned()->create(['user_id' => $reader->id, 'book_id' => $book2->id]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/reports/dashboard')
            ->assertStatus(200);

        $cards = $res->json('data.cards');
        $this->assertGreaterThanOrEqual(1, $cards['active_loans']);
        $this->assertGreaterThanOrEqual(1, $cards['overdue_loans']);
    }

    public function test_top_books_ordered_by_loans_count(): void
    {
        $reader = User::factory()->reader()->create();
        $bookA  = $this->book(5);
        $bookB  = $this->book(5);

        // bookA: 3 loans, bookB: 1 loan
        BookLoan::factory()->returned()->count(3)->create(['user_id' => $reader->id, 'book_id' => $bookA->id]);
        BookLoan::factory()->returned()->count(1)->create(['user_id' => $reader->id, 'book_id' => $bookB->id]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/reports/dashboard')
            ->assertStatus(200);

        $topBooks = collect($res->json('data.top_books'));
        $this->assertNotEmpty($topBooks);

        // First entry should have the highest count
        if ($topBooks->count() > 1) {
            $this->assertGreaterThanOrEqual(
                $topBooks->last()['loans_count'],
                $topBooks->first()['loans_count']
            );
        }
    }

    public function test_overdue_readers_have_days_overdue(): void
    {
        $reader = User::factory()->reader()->create();
        $book   = $this->book();
        BookLoan::factory()->overdue()->create(['user_id' => $reader->id, 'book_id' => $book->id]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/reports/dashboard')
            ->assertStatus(200);

        $overdue = $res->json('data.overdue_readers');
        $this->assertNotEmpty($overdue);
        $this->assertGreaterThan(0, $overdue[0]['days_overdue']);
        $this->assertArrayNotHasKey('cpf', $overdue[0]);
    }

    public function test_unauthenticated_cannot_access_dashboard(): void
    {
        $this->getJson('/api/v1/reports/dashboard')->assertStatus(401);
    }
}

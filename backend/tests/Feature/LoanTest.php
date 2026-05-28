<?php

namespace Tests\Feature;

use App\Models\Book;
use App\Models\BookLoan;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class LoanTest extends TestCase
{
    use DatabaseTransactions;

    private function admin(): User     { return User::factory()->admin()->create(); }
    private function librarian(): User { return User::factory()->librarian()->create(); }
    private function reader(): User    { return User::factory()->reader()->create(); }

    private function bookWithStock(int $qty = 3): Book
    {
        return Book::factory()->for(Category::factory()->create())->create(['quantity' => $qty]);
    }

    public function test_create_loan_decrements_book_quantity(): void
    {
        $book   = $this->bookWithStock(3);
        $reader = $this->reader();

        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/loans', ['user_id' => $reader->id, 'book_id' => $book->id])
            ->assertStatus(201)
            ->assertJsonPath('data.status', 'active');

        $this->assertEquals(2, $book->fresh()->quantity);
    }

    public function test_loan_due_date_is_14_days(): void
    {
        $book   = $this->bookWithStock();
        $reader = $this->reader();

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/loans', ['user_id' => $reader->id, 'book_id' => $book->id])
            ->assertStatus(201);

        $due = \Carbon\Carbon::parse($res->json('data.due_date'));
        $this->assertTrue($due->isSameDay(now()->addDays(14)));
    }

    public function test_book_with_zero_quantity_cannot_be_loaned(): void
    {
        $book   = $this->bookWithStock(0);
        $reader = $this->reader();

        $this->actingAs($this->admin(), 'sanctum')
            ->postJson('/api/v1/loans', ['user_id' => $reader->id, 'book_id' => $book->id])
            ->assertStatus(422);

        $this->assertEquals(0, $book->fresh()->quantity);
    }

    public function test_reader_with_max_active_loans_cannot_borrow(): void
    {
        $reader = $this->reader();
        $admin  = $this->admin();

        // Create 3 active loans (LOAN_MAX_ACTIVE default)
        for ($i = 0; $i < 3; $i++) {
            $book = $this->bookWithStock(2);
            BookLoan::factory()->active()->create(['user_id' => $reader->id, 'book_id' => $book->id]);
            $book->decrement('quantity');
        }

        $newBook = $this->bookWithStock(2);
        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/v1/loans', ['user_id' => $reader->id, 'book_id' => $newBook->id])
            ->assertStatus(422);
    }

    public function test_return_loan_increments_book_quantity(): void
    {
        $book   = $this->bookWithStock(1);
        $reader = $this->reader();
        $loan   = BookLoan::factory()->active()->create(['user_id' => $reader->id, 'book_id' => $book->id]);
        $book->decrement('quantity'); // simulate the loan decrement

        $this->actingAs($this->admin(), 'sanctum')
            ->postJson("/api/v1/loans/{$loan->id}/return")
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'returned');

        $this->assertEquals(1, $book->fresh()->quantity);
        $this->assertNotNull(BookLoan::find($loan->id)->returned_at);
    }

    public function test_cannot_return_already_returned_loan(): void
    {
        $book = $this->bookWithStock();
        $loan = BookLoan::factory()->returned()->create([
            'user_id' => $this->reader()->id,
            'book_id' => $book->id,
        ]);

        $this->actingAs($this->admin(), 'sanctum')
            ->postJson("/api/v1/loans/{$loan->id}/return")
            ->assertStatus(422);
    }

    public function test_filter_by_status_overdue(): void
    {
        $reader = $this->reader();
        $book1  = $this->bookWithStock();
        $book2  = $this->bookWithStock();

        BookLoan::factory()->active()->create(['user_id' => $reader->id, 'book_id' => $book1->id]);
        BookLoan::factory()->overdue()->create(['user_id' => $reader->id, 'book_id' => $book2->id]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson('/api/v1/loans?status=overdue')
            ->assertStatus(200);

        foreach ($res->json('data') as $loan) {
            $this->assertEquals('overdue', $loan['status']);
        }
    }

    public function test_filter_by_user_id(): void
    {
        $reader1 = $this->reader();
        $reader2 = $this->reader();
        $book    = $this->bookWithStock(5);

        BookLoan::factory()->active()->create(['user_id' => $reader1->id, 'book_id' => $book->id]);
        BookLoan::factory()->active()->create(['user_id' => $reader2->id, 'book_id' => $book->id]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson("/api/v1/loans?user_id={$reader1->id}")
            ->assertStatus(200);

        foreach ($res->json('data') as $loan) {
            $this->assertEquals($reader1->id, $loan['user_id']);
        }
    }

    public function test_loan_status_overdue_calculated_correctly(): void
    {
        $book   = $this->bookWithStock();
        $reader = $this->reader();
        $loan   = BookLoan::factory()->overdue()->create(['user_id' => $reader->id, 'book_id' => $book->id]);

        $res = $this->actingAs($this->admin(), 'sanctum')
            ->getJson("/api/v1/loans/{$loan->id}")
            ->assertStatus(200);

        $this->assertEquals('overdue', $res->json('data.status'));
    }
}

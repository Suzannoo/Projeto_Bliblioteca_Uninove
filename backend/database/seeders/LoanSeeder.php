<?php

namespace Database\Seeders;

use App\Models\Book;
use App\Models\BookLoan;
use App\Models\User;
use Illuminate\Database\Seeder;

class LoanSeeder extends Seeder
{
    public function run(): void
    {
        $readers = User::where('role', 'leitor')->get();
        $books   = Book::where('quantity', '>', 0)->get();

        if ($readers->isEmpty() || $books->isEmpty()) {
            return;
        }

        // 10 empréstimos devolvidos
        for ($i = 0; $i < 10; $i++) {
            $book = $books->random();
            BookLoan::factory()->returned()->create([
                'user_id' => $readers->random()->id,
                'book_id' => $book->id,
            ]);
        }

        // 8 empréstimos ativos — decrementa quantity
        $activeCount = 0;
        foreach ($readers->shuffle()->take(8) as $reader) {
            $book = $books->where('quantity', '>', 0)->random();
            if (!$book) break;
            BookLoan::factory()->active()->create([
                'user_id' => $reader->id,
                'book_id' => $book->id,
            ]);
            $book->decrement('quantity');
            $books = Book::where('quantity', '>', 0)->get();
            if (++$activeCount >= 8 || $books->isEmpty()) break;
        }

        // 5 em atraso
        for ($i = 0; $i < 5; $i++) {
            $books = Book::where('quantity', '>', 0)->get();
            if ($books->isEmpty()) break;
            $book = $books->random();
            BookLoan::factory()->overdue()->create([
                'user_id' => $readers->random()->id,
                'book_id' => $book->id,
            ]);
            $book->decrement('quantity');
        }
    }
}

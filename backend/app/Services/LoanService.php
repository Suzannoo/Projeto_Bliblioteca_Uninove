<?php

namespace App\Services;

use App\Models\Book;
use App\Models\BookLoan;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class LoanService
{
    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return BookLoan::with(['user', 'book.category'])
            ->when(isset($filters['user_id']), fn ($q) => $q->where('user_id', $filters['user_id']))
            ->when(isset($filters['status']), function ($q) use ($filters) {
                match ($filters['status']) {
                    'active'   => $q->whereNull('returned_at')->whereDate('due_date', '>=', now()),
                    'overdue'  => $q->whereNull('returned_at')->whereDate('due_date', '<', now()),
                    'returned' => $q->whereNotNull('returned_at'),
                    default    => null,
                };
            })
            ->orderByDesc('borrowed_at')
            ->paginate($perPage);
    }

    public function create(array $data): BookLoan
    {
        return DB::transaction(function () use ($data) {
            /** @var Book $book */
            $book = Book::lockForUpdate()->findOrFail($data['book_id']);

            if ($book->quantity < 1) {
                throw ValidationException::withMessages([
                    'book_id' => ['Este livro não possui exemplares disponíveis.'],
                ]);
            }

            $activeLoans = BookLoan::where('user_id', $data['user_id'])
                ->whereNull('returned_at')
                ->count();

            $maxActive = (int) env('LOAN_MAX_ACTIVE', 3);
            if ($activeLoans >= $maxActive) {
                throw ValidationException::withMessages([
                    'user_id' => ["Leitor já possui {$maxActive} empréstimos ativos."],
                ]);
            }

            $book->decrement('quantity');

            $loanDays = (int) env('LOAN_DEFAULT_DAYS', 14);

            return BookLoan::with(['user', 'book.category'])->find(
                BookLoan::create([
                    'user_id'     => $data['user_id'],
                    'book_id'     => $data['book_id'],
                    'borrowed_at' => now(),
                    'due_date'    => now()->addDays($loanDays)->toDateString(),
                ])->id
            );
        });
    }

    public function returnLoan(BookLoan $loan): BookLoan
    {
        return DB::transaction(function () use ($loan) {
            if ($loan->returned_at !== null) {
                throw ValidationException::withMessages([
                    'loan' => ['Este empréstimo já foi devolvido.'],
                ]);
            }

            $loan->update(['returned_at' => now()]);
            $loan->book()->withTrashed()->first()->increment('quantity');

            return $loan->load(['user', 'book.category']);
        });
    }
}

<?php

namespace App\Services;

use Illuminate\Support\Facades\DB;

class ReportService
{
    public function dashboard(): array
    {
        return [
            'cards'           => $this->cards(),
            'loans_by_month'  => $this->loansByMonth(),
            'top_books'       => $this->topBooks(),
            'overdue_readers' => $this->overdueReaders(),
        ];
    }

    private function cards(): array
    {
        $totalQuantity = DB::table('books')
            ->whereNull('deleted_at')
            ->sum('quantity');

        $totalReaders = DB::table('users')
            ->where('role', 'leitor')
            ->whereNull('deleted_at')
            ->count();

        $activeLoans = DB::table('book_loans')
            ->whereNull('returned_at')
            ->whereDate('due_date', '>=', now())
            ->count();

        $overdueLoans = DB::table('book_loans')
            ->whereNull('returned_at')
            ->whereDate('due_date', '<', now())
            ->count();

        return [
            'total_books_quantity' => (int) $totalQuantity,
            'total_readers'        => (int) $totalReaders,
            'active_loans'         => (int) $activeLoans,
            'overdue_loans'        => (int) $overdueLoans,
        ];
    }

    private function loansByMonth(): array
    {
        $rows = DB::table('book_loans')
            ->selectRaw("TO_CHAR(borrowed_at, 'YYYY-MM') AS month, COUNT(*) AS count")
            ->where('borrowed_at', '>=', now()->subMonths(6)->startOfMonth())
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return $rows->map(fn ($r) => [
            'month' => $r->month,
            'count' => (int) $r->count,
        ])->values()->toArray();
    }

    private function topBooks(): array
    {
        $rows = DB::table('books as b')
            ->join('book_loans as bl', 'bl.book_id', '=', 'b.id')
            ->whereNull('b.deleted_at')
            ->selectRaw('b.id, b.title, b.author, COUNT(bl.id) AS loans_count')
            ->groupBy('b.id', 'b.title', 'b.author')
            ->orderByDesc('loans_count')
            ->limit(5)
            ->get();

        return $rows->map(fn ($r) => [
            'id'          => $r->id,
            'title'       => $r->title,
            'author'      => $r->author,
            'loans_count' => (int) $r->loans_count,
        ])->values()->toArray();
    }

    private function overdueReaders(): array
    {
        $rows = DB::table('book_loans as bl')
            ->join('users as u', 'u.id', '=', 'bl.user_id')
            ->join('books as b', 'b.id', '=', 'bl.book_id')
            ->whereNull('bl.returned_at')
            ->whereDate('bl.due_date', '<', now())
            ->selectRaw('bl.id AS loan_id, u.name AS reader_name, u.email AS reader_email,
                         b.title AS book_title, bl.due_date,
                         (CURRENT_DATE - bl.due_date::date) AS days_overdue')
            ->orderBy('bl.due_date')
            ->get();

        return $rows->map(fn ($r) => [
            'loan_id'      => $r->loan_id,
            'reader_name'  => $r->reader_name,
            'reader_email' => $r->reader_email,
            'book_title'   => $r->book_title,
            'due_date'     => $r->due_date,
            'days_overdue' => (int) $r->days_overdue,
        ])->values()->toArray();
    }

    public function loansExport(array $filters): \Generator
    {
        $query = DB::table('book_loans as bl')
            ->join('users as u',      'u.id',  '=', 'bl.user_id')
            ->join('books as b',      'b.id',  '=', 'bl.book_id')
            ->join('categories as c', 'c.id',  '=', 'b.category_id')
            ->when(isset($filters['status']), function ($q) use ($filters) {
                match ($filters['status']) {
                    'active'   => $q->whereNull('bl.returned_at')->whereDate('bl.due_date', '>=', now()),
                    'overdue'  => $q->whereNull('bl.returned_at')->whereDate('bl.due_date', '<', now()),
                    'returned' => $q->whereNotNull('bl.returned_at'),
                    default    => null,
                };
            })
            ->when(isset($filters['user_id']), fn ($q) => $q->where('bl.user_id', $filters['user_id']))
            ->when(isset($filters['from']),    fn ($q) => $q->whereDate('bl.borrowed_at', '>=', $filters['from']))
            ->when(isset($filters['to']),      fn ($q) => $q->whereDate('bl.borrowed_at', '<=', $filters['to']))
            ->selectRaw("
                u.name       AS leitor,
                u.email      AS email_leitor,
                b.title      AS livro,
                b.author     AS autor,
                c.name       AS categoria,
                bl.borrowed_at,
                bl.due_date,
                bl.returned_at,
                CASE
                    WHEN bl.returned_at IS NOT NULL THEN 'Devolvido'
                    WHEN bl.due_date < CURRENT_DATE  THEN 'Em atraso'
                    ELSE 'Ativo'
                END AS status,
                CASE
                    WHEN bl.returned_at IS NULL AND bl.due_date < CURRENT_DATE
                    THEN (CURRENT_DATE - bl.due_date::date)
                    ELSE 0
                END AS dias_atraso
            ")
            ->orderBy('bl.borrowed_at', 'desc');

        foreach ($query->cursor() as $row) {
            yield [
                $row->leitor,
                $row->email_leitor,
                $row->livro,
                $row->autor,
                $row->categoria,
                $row->borrowed_at ? \Carbon\Carbon::parse($row->borrowed_at)->format('d/m/Y') : '',
                $row->due_date    ? \Carbon\Carbon::parse($row->due_date)->format('d/m/Y')    : '',
                $row->returned_at ? \Carbon\Carbon::parse($row->returned_at)->format('d/m/Y') : '',
                $row->status,
                (int) $row->dias_atraso,
            ];
        }
    }
}

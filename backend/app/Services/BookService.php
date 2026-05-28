<?php

namespace App\Services;

use App\Models\Book;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class BookService
{
    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return Book::with('category')
            ->when(isset($filters['category_id']), fn ($q) => $q->where('category_id', $filters['category_id']))
            ->when(isset($filters['search']), function ($q) use ($filters) {
                $term = '%' . $filters['search'] . '%';
                $q->where(fn ($q) => $q->where('title', 'ilike', $term)->orWhere('author', 'ilike', $term));
            })
            ->orderBy('title')
            ->paginate($perPage);
    }

    public function create(array $data): Book
    {
        return Book::with('category')->find(Book::create($data)->id);
    }

    public function update(Book $book, array $data): Book
    {
        $book->update($data);
        return $book->load('category');
    }

    public function delete(Book $book): void
    {
        $book->delete();
    }
}

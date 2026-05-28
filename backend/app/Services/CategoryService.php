<?php

namespace App\Services;

use App\Models\Category;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Validation\ValidationException;

class CategoryService
{
    public function list(): Collection
    {
        return Category::withCount(['activeBooks as books_count'])
            ->orderBy('name')
            ->get();
    }

    public function create(array $data): Category
    {
        return Category::create($data);
    }

    public function update(Category $category, array $data): Category
    {
        $category->update($data);
        return $category->fresh();
    }

    public function delete(Category $category): void
    {
        if ($category->activeBooks()->exists()) {
            throw ValidationException::withMessages([
                'category' => ['Não é possível excluir uma categoria com livros ativos.'],
            ]);
        }
        $category->delete();
    }
}

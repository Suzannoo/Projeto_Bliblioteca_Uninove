<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBookRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $bookId = $this->route('book')?->id;
        return [
            'title' => [
                'sometimes', 'string', 'max:200',
                function ($attr, $val, $fail) use ($bookId) {
                    $author = $this->author ?? \App\Models\Book::find($bookId)?->author;
                    if (\App\Models\Book::where('title', $val)->where('author', $author)->where('id', '!=', $bookId)->exists()) {
                        $fail('Já existe um livro com este título e autor.');
                    }
                },
            ],
            'author'      => ['sometimes', 'string', 'max:150'],
            'quantity'    => ['sometimes', 'integer', 'min:0'],
            'category_id' => ['sometimes', 'exists:categories,id'],
        ];
    }
}

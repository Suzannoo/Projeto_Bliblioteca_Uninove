<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBookRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'title' => [
                'required', 'string', 'max:200',
                function ($attr, $val, $fail) {
                    if (\App\Models\Book::where('title', $val)->where('author', $this->author)->exists()) {
                        $fail('Já existe um livro com este título e autor.');
                    }
                },
            ],
            'author'      => ['required', 'string', 'max:150'],
            'quantity'    => ['required', 'integer', 'min:0'],
            'category_id' => ['required', 'exists:categories,id'],
        ];
    }
}

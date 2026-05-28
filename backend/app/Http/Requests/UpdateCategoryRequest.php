<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateCategoryRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('category')?->id;
        return [
            'name' => ['required', 'string', 'min:2', 'max:80', "unique:categories,name,{$id}"],
        ];
    }
}

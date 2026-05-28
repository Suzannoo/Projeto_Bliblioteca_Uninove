<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $userId = $this->route('user')?->id;

        return [
            'name'     => ['sometimes', 'string', 'min:2', 'max:100'],
            'email'    => ['sometimes', 'email', "unique:users,email,{$userId}"],
            'password' => ['nullable', Password::min(8)],
            'role'     => ['sometimes', 'in:admin,bibliotecario,leitor'],
            'cpf'      => ['nullable', 'string', 'size:11', "unique:users,cpf,{$userId}"],
            'phone'    => ['nullable', 'string', 'max:20'],
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class StoreUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $roles = $this->user()->isAdmin()
            ? 'in:admin,bibliotecario,leitor'
            : 'in:leitor';

        return [
            'name'     => ['required', 'string', 'min:2', 'max:100'],
            'email'    => ['required', 'email', 'unique:users,email'],
            'password' => $this->input('role') === 'leitor'
                ? ['nullable', Password::min(8)]
                : ['required', Password::min(8)],
            'role'     => ['required', $roles],
            'cpf'      => ['nullable', 'string', 'size:11', 'unique:users,cpf'],
            'phone'    => ['nullable', 'string', 'max:20'],
        ];
    }
}

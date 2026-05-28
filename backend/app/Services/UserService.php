<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class UserService
{
    public function list(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return User::query()
            ->when(isset($filters['role']), fn ($q) => $q->where('role', $filters['role']))
            ->orderBy('name')
            ->paginate($perPage);
    }

    public function create(array $data): User
    {
        $data['consent_at'] = now();
        // Leitores não acessam o sistema — gera senha aleatória se não fornecida
        if (($data['role'] ?? '') === 'leitor' && empty($data['password'])) {
            $data['password'] = Str::random(16);
        }
        return User::create($data);
    }

    public function update(User $user, array $data): User
    {
        if (empty($data['password'])) {
            unset($data['password']);
        }
        $user->update($data);
        return $user->fresh();
    }

    public function delete(User $user): void
    {
        $user->update([
            'name'  => 'Usuário Removido',
            'email' => 'removed_' . Str::random(10) . '@deleted.local',
            'cpf'   => null,
            'phone' => null,
        ]);
        $user->tokens()->delete();
        $user->delete();
    }
}

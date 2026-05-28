<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $auth): bool
    {
        return in_array($auth->role, ['admin', 'bibliotecario']);
    }

    public function view(User $auth, User $target): bool
    {
        if ($auth->isAdmin()) {
            return true;
        }
        if ($auth->isLibrarian()) {
            return $target->role === 'leitor';
        }
        return false;
    }

    public function create(User $auth): bool
    {
        return in_array($auth->role, ['admin', 'bibliotecario']);
    }

    public function update(User $auth, User $target): bool
    {
        if ($auth->isAdmin()) {
            return true;
        }
        if ($auth->isLibrarian()) {
            return $target->role === 'leitor';
        }
        return false;
    }

    public function delete(User $auth, User $target): bool
    {
        return $auth->isAdmin() && $auth->id !== $target->id;
    }
}

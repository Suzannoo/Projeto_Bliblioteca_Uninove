<?php

namespace App\Policies;

use App\Models\User;

class BookPolicy
{
    private function canManage(User $user): bool
    {
        return in_array($user->role, ['admin', 'bibliotecario']);
    }

    public function viewAny(User $user): bool { return $this->canManage($user); }
    public function view(User $user): bool    { return $this->canManage($user); }
    public function create(User $user): bool  { return $this->canManage($user); }
    public function update(User $user): bool  { return $this->canManage($user); }
    public function delete(User $user): bool  { return $this->canManage($user); }
}

<?php

namespace App\Providers;

use App\Models\Book;
use App\Models\BookLoan;
use App\Models\Category;
use App\Models\User;
use App\Policies\BookPolicy;
use App\Policies\CategoryPolicy;
use App\Policies\LoanPolicy;
use App\Policies\UserPolicy;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        App::setLocale('pt_BR');

        Gate::policy(User::class,     UserPolicy::class);
        Gate::policy(Category::class, CategoryPolicy::class);
        Gate::policy(Book::class,     BookPolicy::class);
        Gate::policy(BookLoan::class, LoanPolicy::class);
    }
}
